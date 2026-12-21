import { useEffect, useRef, useState } from 'react';
import { Pose } from '@mediapipe/pose';

export function usePosePreview(videoRef, canvasRef, onResults, onError) {
  const [source, setSource] = useState({ mode: 'model' });
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState('idle');
  const [capture, setCapture] = useState('off');
  const callbacks = useRef();
  callbacks.current = { onResults, onError };

  function changeMode(mode, file, reason = 'off') {
    setCapture(mode === 'camera' ? 'requesting' : reason);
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
      stream?.getTracks().forEach(track => {
        track.onended = track.onmute = track.onunmute = null;
        track.stop();
      });
      if (video && video.srcObject === stream) video.srcObject = null;
      if (pose) {
        pose.close().catch(() => {});
        pose = null;
      }
    }

    function failed(error) {
      if (cancelled) return;
      cancelled = true;
      if (live) changeMode('model', null, error?.name === 'NotAllowedError' ? 'denied' :
        error?.type === 'ended' ? 'ended' : 'failed');
      else if (!photoReady) changeMode('model');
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
        const tracks = stream.getVideoTracks();
        if (!tracks.length || tracks.some(track => track.readyState !== 'live')) return failed();
        const report = () => {
          if (!cancelled) setCapture(tracks.some(track => track.muted) ? 'muted' : 'live');
        };
        for (const track of tracks) {
          track.onended = failed;
          track.onmute = track.onunmute = report;
        }
        report();
        video.srcObject = stream;
        await video.play();
      } else {
        url = source.file === 'sample'
          ? import.meta.env.BASE_URL + 'models/female.png'
          : URL.createObjectURL(source.file);
        image = new Image();
        image.src = url;
        await image.decode();
        if (cancelled) return;
        photoReady = true;
        setPhoto(url);
      }
      if (cancelled) return;
      pose = new Pose({ locateFile: file => import.meta.env.BASE_URL + 'pose/' + file });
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

    function endVideo() {
      if (cancelled) return;
      cancelled = true;
      release();
      changeMode('model');
      callbacks.current.onError('Camera stopped because the page was hidden.');
    }

    function onVisibilityChange() {
      if (document.hidden) endVideo();
    }

    if (live) {
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('pagehide', endVideo);
      onVisibilityChange();
    }
    if (!cancelled) start().catch(failed);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', endVideo);
      cancelled = true;
      release();
      if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      canvas?.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [source, videoRef, canvasRef]);

  return { mode: source.mode, photo, status, capture, changeMode };
}
