import fs from 'node:fs';
import sharp from 'sharp';

fs.mkdirSync('assets', { recursive: true });
const src = 'icon-512-v3.png';
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

await sharp(src).resize(1024, 1024, { fit: 'contain', background: transparent }).png().toFile('assets/icon.png');
fs.copyFileSync('assets/icon.png', 'assets/icon-only.png');

// Ecran de demarrage : portrait 1280x1920, fond noir, logo centre a ~20 % de la largeur.
// Le generateur Capacitor Assets recadre ensuite cette image pour chaque densite,
// sans jamais deformer le logo.
const logo = await sharp(src).resize(380, 380, { fit: 'contain', background: transparent }).png().toBuffer();
await sharp({ create: { width: 1280, height: 1920, channels: 3, background: '#000000' } })
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toFile('assets/splash.png');
fs.copyFileSync('assets/splash.png', 'assets/splash-dark.png');

await sharp('icon-192-v3.png').resize(96, 96).toFile('android/app/src/main/res/drawable/ic_stat_moneta.png');
console.log('assets ok');
