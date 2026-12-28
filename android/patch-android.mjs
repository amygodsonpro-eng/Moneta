import fs from 'node:fs';

const gradle = 'android/app/build.gradle';
let s = fs.readFileSync(gradle, 'utf8');

if (!s.includes('signingConfigs')) {
  s = s.replace(/buildTypes\s*\{/, [
    'signingConfigs {',
    '        release {',
    "            storeFile file('../../android-signing/moneta-release.jks')",
    "            storePassword 'moneta2026'",
    "            keyAlias 'moneta'",
    "            keyPassword 'moneta2026'",
    '        }',
    '    }',
    '    buildTypes {'
  ].join('\n'));
  s = s.replace(/buildTypes\s*\{[\s\S]*?release\s*\{/, (m) => m + '\n            signingConfig signingConfigs.release');
}
const run = process.env.GITHUB_RUN_NUMBER || '1';
s = s.replace(/versionCode\s+\d+/, 'versionCode ' + run);
s = s.replace(/versionName\s+"[^"]*"/, 'versionName "4.0"');
fs.writeFileSync(gradle, s);
console.log('build.gradle adapte (versionCode ' + run + ')');
