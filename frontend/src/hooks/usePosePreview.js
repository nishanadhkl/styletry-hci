import { useEffect, useRef, useState } from 'react';
import { Pose } from '@mediapipe/pose';

export function usePosePreview(videoRef, canvasRef, onResults, onError) {
  const [source, setSource] = useState({ mode: 'model' });
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState('idle');
  const callbacks = useRef();
  callbacks.current = { onResults, onError };

  function changeMode(mode, file) {
    setStatus('idle');
    setPhoto(null);
    setSource({ mode, file });
  }

  useEffect(() => {
    if (source.mode === 'model') return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const live = source.mode === 'camera';
    let cancelled = false;
    let photoReady = false;
    let stream, pose, frame, url;

    function release() {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach(track => track.stop());
      if (video && video.srcObject === stream) video.srcObject = null;
      if (pose) {
        pose.close().catch(() => {});
        pose = null;
      }
    }

    function failed() {
      if (cancelled) return;
      if (live || !photoReady) changeMode('model');
      else setStatus('error');
      callbacks.current.onError(live ? 'Camera or pose tracking unavailable. Camera stopped.' : 'Unable to align the photo.');
      release();
    }

    async function nextFrame() {
      if (cancelled) return;
      try {
        await pose.send({ image: video });
        if (!cancelled) frame = requestAnimationFrame(nextFrame);
      } catch { failed(); }
    }

    async function start() {
      setStatus('loading');
      let image;
      if (live) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
        if (cancelled) return release();
        stream.getVideoTracks()[0].onended = failed;
        video.srcObject = stream;
        await video.play();
      } else {
        url = URL.createObjectURL(source.file);
        image = new Image();
        image.src = url;
        await image.decode();
        if (cancelled) return;
        photoReady = true;
        setPhoto(url);
      }
      if (cancelled) return;
      pose = new Pose({ locateFile: file => 'https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/' + file });
      pose.setOptions({ modelComplexity: 1, smoothLandmarks: live, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      pose.onResults(results => {
        if (!cancelled) callbacks.current.onResults(results, live, setStatus);
      });
      await pose.initialize();
      if (cancelled) return;
      setStatus('detecting');
      if (live) return nextFrame();
      const input = document.createElement('canvas');
      input.width = canvas.width;
      input.height = canvas.height;
      const scale = Math.min(input.width / image.width, input.height / image.height);
      const w = image.width * scale, h = image.height * scale;
      input.getContext('2d').drawImage(image, (input.width - w) / 2, (input.height - h) / 2, w, h);
      await pose.send({ image: input });
    }

    start().catch(failed);
    return () => {
      cancelled = true;
      release();
      if (url) URL.revokeObjectURL(url);
      canvas?.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [source, videoRef, canvasRef]);

  return { mode: source.mode, photo, status, changeMode };
}
