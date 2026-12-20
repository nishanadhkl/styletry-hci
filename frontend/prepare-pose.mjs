// Serve the installed model and runtime at the app origin in dev and production.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
const source = 'node_modules/@mediapipe/pose';
mkdirSync('public/pose', { recursive: true });
for (const file of readdirSync(source)) {
  if (/^pose_.*\.(js|wasm|data|binarypb|tflite)$/.test(file)) {
    copyFileSync(source + '/' + file, 'public/pose/' + file);
  }
}
