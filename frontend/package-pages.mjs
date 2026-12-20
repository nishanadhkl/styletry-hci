// Include only known files. A developer's local public directory can contain extra media.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const out = 'dist/pages/styletry-hci';
const read = file => readFileSync(file, 'utf8');
const samples = JSON.parse(read('src/samples.json'));
mkdirSync(out + '/models', { recursive: true });
for (const name of ['male', 'female', ...samples.map(row => row[2])]) {
  if (!/^[a-zA-Z ]+$/.test(name)) throw Error('Unexpected sample name');
  copyFileSync('public/models/' + name + '.png', out + '/models/' + name + '.png');
}
mkdirSync(out + '/pose', { recursive: true });
for (const file of [
  'pose_landmark_full.tflite', 'pose_solution_packed_assets.data',
  'pose_solution_packed_assets_loader.js', 'pose_web.binarypb', 'pose_solution_simd_wasm_bin.data',
  ...['simd_wasm', 'wasm'].flatMap(type =>
    ['js', 'wasm'].map(ext => 'pose_solution_' + type + '_bin.' + ext)),
]) copyFileSync('node_modules/@mediapipe/pose/' + file, out + '/pose/' + file);

const licenses = ['react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom',
  'cookie', 'set-cookie-parser', '@fontsource-variable/dm-sans', '@fontsource-variable/playfair-display',
  '@mediapipe/pose'].map(name => {
  const root = 'node_modules/' + name + '/';
  const { version, license } = JSON.parse(read(root + 'package.json'));
  // The pose package declares Apache 2.0 but omits the standard license text.
  const file = name === '@mediapipe/pose' ? 'node_modules/playwright-core/LICENSE'
    : root + (name.startsWith('react-router') ? 'LICENSE.md' : 'LICENSE');
  return [name, version, license].join(' · ') + '\n\n' + read(file);
});
writeFileSync(out + '/licenses.txt', licenses.join('\n\n'));
writeFileSync(out + '/.nojekyll', '');
