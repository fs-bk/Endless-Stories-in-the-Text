/* Assemble the single-file game: 字里千秋.html */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, '..', '字里千秋.html');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');

const template = read('index.template.html');
const css = read('styles.css');
const contentScript = read('compiled-content.js');
const scenes = read('scenes.js');
const music = read('music.js');
const app = read('app.js');
const compiled = JSON.parse(read('compiled.json'));

let html = template;
const put = (marker, value) => {
  if (!html.includes(marker)) throw new Error('Missing marker: ' + marker);
  html = html.split(marker).join(value);
};

put('/*__STYLES__*/', css);
put('/*__CONTENT__*/', contentScript);
put('/*__SCENES__*/', scenes);
put('/*__MUSIC__*/', music);
put('/*__APP__*/', app);
put('{{EVENT_COUNT}}', String(compiled.stats.eventCount));
put('{{UNIQUE_CHARS}}', String(compiled.stats.uniqueChars));
put('{{MAX_SCORE}}', String(compiled.stats.maxScore));

// Guard against accidentally closing the inline script early.
if (/<\/script/i.test(contentScript) || /<\/script/i.test(scenes) || /<\/script/i.test(music) || /<\/script/i.test(app)) {
  throw new Error('Inline script contains a closing script tag.');
}

fs.writeFileSync(OUT, html, 'utf8');
console.log('Built:', OUT);
console.log('Size:', (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1) + ' KB');
console.log('Events:', compiled.stats.eventCount, '| characters:', compiled.stats.hanziTotal, '| unique:', compiled.stats.uniqueChars);
