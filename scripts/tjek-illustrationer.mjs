#!/usr/bin/env node
// Verificerer BUAT-11 del 2 (action-drawings) mod det byggede Astro-site i dist/
// og de statiske illustrationer i public/tegninger/6000x3350/illustrationer/.
// Kilde: brugerens ønske om tegninger på alle byggesteps samt BUAT-11-specifikationen.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DIST = join(ROOT, 'dist');
const ILLU_DIR = join(ROOT, 'public', 'tegninger', '6000x3350', 'illustrationer');

const REQUIRED_NOTICE = 'Vejledende illustration. Ikke en savtegning.';

// Kun mål som allerede er offentliggjort i projektets trin, materialeliste eller model.
const ALLOWED_DIMENSIONS = new Set([
  '45 × 195 mm',
  '45 × 145 mm',
  '45 × 70 mm',
  '32 × 180 mm',
  '23 × 121 mm',
  '15 × 95 mm',
  '25 × 50 mm',
  '38 × 73 mm',
  '145 mm',
  '600 mm',
  '60 cm',
  '2 mm',
  '5,12°',
]);

const EXPECTED_ACTIONS = {
  bundrem: [1, 2, 3, 4, 5],
  'spaer-og-regler': [1, 2, 3, 4, 5],
  gulv: [1, 2, 3, 4, 5],
  loft: [1, 2, 3, 4, 5],
  'vaegge-og-isolering': [1, 2, 3, 4, 5],
  'vinduer-og-doere': [1, 2, 3, 4, 5],
  tag: [1, 2, 3, 4, 5],
  yderbeklaedning: [1, 2, 3, 4, 5],
  'lerpuds-af-vaegge': [1, 2, 3, 4],
};

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function checkGuideSvgs() {
  assert.ok(existsSync(ILLU_DIR), `Mangler mappe: ${ILLU_DIR}`);
  const files = readdirSync(ILLU_DIR)
    .filter((f) => f.endsWith('.svg'))
    .sort();
  assert.equal(files.length, 43, `Forventede 43 guide-SVG'er, fandt ${files.length}`);

  const dimPattern = /\b(?:\d+\s*[×x]\s*\d+\s*mm|\d+\s*(?:mm|cm)|[MØ]\s*\d+)\b/g;

  for (const file of files) {
    const svg = readFileSync(join(ILLU_DIR, file), 'utf8');
    assert.ok(svg.startsWith('<svg ') && svg.trimEnd().endsWith('</svg>'), `${file}: ugyldig SVG-rod`);
    assert.ok(svg.includes(REQUIRED_NOTICE), `${file}: mangler teksten "${REQUIRED_NOTICE}"`);

    const textMatches = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) =>
      stripTags(m[1]),
    );
    const visibleText = textMatches.join(' | ');

    assert.ok(
      !/gavlrem/i.test(visibleText),
      `${file}: må ikke mærke gavlremshøjde før BUAT-13 er afklaret`,
    );

    for (const match of visibleText.matchAll(dimPattern)) {
      const token = match[0].replace(/\s+/g, ' ').trim();
      assert.ok(
        ALLOWED_DIMENSIONS.has(token),
        `${file}: uautoriseret eller opfundet mål "${token}" i tekst`,
      );
    }
  }
  return files;
}

function checkBuiltStepPages() {
  assert.ok(existsSync(DIST), 'dist/ findes ikke – kør npm run build først');

  for (const [slug, actions] of Object.entries(EXPECTED_ACTIONS)) {
    const htmlPath = join(DIST, 'steps', slug, 'index.html');
    assert.ok(existsSync(htmlPath), `Mangler bygget side: ${htmlPath}`);
    const html = readFileSync(htmlPath, 'utf8');

    // Overblik ved #tegninger-overskrift
    const overviewMatch = html.match(/id="tegninger-overskrift"[\s\S]*?<\/section>/);
    assert.ok(overviewMatch, `${slug}: mangler tegningssektion`);
    assert.ok(overviewMatch[0].includes('<figure'), `${slug}: mangler overbliksfigur øverst`);

    // Nummererede handlinger i <ol>
    const olMatch = html.match(/<ol>([\s\S]*?)<\/ol>/);
    assert.ok(olMatch, `${slug}: mangler nummereret handlingsliste <ol>`);
    const items = [...olMatch[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    assert.equal(items.length, 5, `${slug}: forventede 5 handlinger, fandt ${items.length}`);

    for (const nr of actions) {
      assert.ok(
        items[nr - 1].includes('<figure'),
        `${slug}: handling ${nr} mangler en figur under <li>`,
      );
    }

    // Alle refererede SVG-billeder skal findes i dist/
    for (const m of html.matchAll(/src="\/build-a-tinyhouse\/(tegninger\/[^"]+\.svg)"/g)) {
      const assetPath = join(DIST, m[1]);
      assert.ok(existsSync(assetPath), `${slug}: mangler bygget SVG ${m[1]}`);
    }
  }

  // Method-note: gulv, loft og vægge skal alle forklare hvor dette hus adskilte sig
  for (const slug of ['gulv', 'loft', 'vaegge-og-isolering']) {
    const html = readFileSync(join(DIST, 'steps', slug, 'index.html'), 'utf8');
    assert.ok(html.includes('I dette hus'), `${slug}: mangler note om hvor dette hus adskilte sig`);
  }

  // Tag-trinnet må ikke indeholde ordet "rygning"
  const tagHtml = readFileSync(join(DIST, 'steps', 'tag', 'index.html'), 'utf8');
  assert.ok(!/rygning/i.test(tagHtml), 'tag: siden må ikke nævne "rygning" (ensidigt tagfald)');

  // De to eksisterende fotos skal stadig være bygget ind på bundrem og vinduer-og-doere
  const bundremHtml = readFileSync(join(DIST, 'steps', 'bundrem', 'index.html'), 'utf8');
  assert.ok(
    bundremHtml.includes('bundrem-paa-byggekursus'),
    'bundrem: eksisterende foto mangler',
  );
  const vinduerHtml = readFileSync(join(DIST, 'steps', 'vinduer-og-doere', 'index.html'), 'utf8');
  assert.ok(
    vinduerHtml.includes('vinduer-monteret-i-vaeg'),
    'vinduer-og-doere: eksisterende foto mangler',
  );
}

const files = checkGuideSvgs();
checkBuiltStepPages();
console.log(`OK: ${files.length} guide-SVG'er og alle 9 byggetrin verificeret.`);
