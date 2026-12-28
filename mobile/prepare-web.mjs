import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

const files = ['index.html', 'app.js', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png', 'icon-192-v3.png', 'icon-512-v3.png'];
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(www, f));

let html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
const tag = '<script src="app.js?v=33"></script>';
if (!html.includes(tag)) throw new Error('Balise script app.js introuvable dans index.html');
html = html.replace(tag, tag + '<script src="android-native.js"></script>');
fs.writeFileSync(path.join(www, 'index.html'), html);

let app = fs.readFileSync(path.join(www, 'app.js'), 'utf8');
const sw = "if('serviceWorker'in navigator){";
if (!app.includes(sw)) throw new Error('Enregistrement du service worker introuvable dans app.js');
app = app.replace(sw, "if(false&&'serviceWorker'in navigator){");
fs.writeFileSync(path.join(www, 'app.js'), app);

console.log('www pret : ' + fs.readdirSync(www).join(', '));
