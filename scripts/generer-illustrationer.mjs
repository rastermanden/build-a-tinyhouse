#!/usr/bin/env node
// Genererer statiske, vejledende SVG-illustrationer til alle 9 byggetrin.
// Ingen opfundne savmål; kun mål der allerede er offentliggjort på sitet.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'public', 'tegninger', '6000x3350', 'illustrationer');
mkdirSync(OUT_DIR, { recursive: true });

export const NOTICE = 'Vejledende illustration. Ikke en savtegning.';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const DEFS = `
  <defs>
    <pattern id="iso" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#f3e1c4"/>
      <path d="M0 4 Q4 0 8 4 T16 4 M0 12 Q4 8 8 12 T16 12" fill="none" stroke="#c09058" stroke-width="1.2"/>
    </pattern>
    <pattern id="mesh" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M0 0 L10 0 M0 0 L0 10" fill="none" stroke="#85583c" stroke-width="0.9" opacity="0.75"/>
    </pattern>
    <pattern id="ground" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="14" stroke="#b5a898" stroke-width="1.2"/>
    </pattern>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.5 L9 5 L1 8.5 Z" fill="#5b3d2f"/>
    </marker>
    <marker id="arr-air" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.5 L9 5 L1 8.5 Z" fill="#2b6f96"/>
    </marker>
    <marker id="arr-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.5 L9 5 L1 8.5 Z" fill="#b5482a"/>
    </marker>
    <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.5 L9 5 L1 8.5 Z" fill="#3f613b"/>
    </marker>
  </defs>`;

const STYLES = `
  <style>
    .bg { fill: #fcfaf6; }
    .hdr { fill: #f3ebdf; }
    .ftr { fill: #f3ebdf; }
    .sep { stroke: #e0cfb8; stroke-width: 1.2; }
    .title { font: 700 17px system-ui, -apple-system, sans-serif; fill: #4a3023; }
    .tag { font: 600 12.5px system-ui, -apple-system, sans-serif; fill: #4a6046; text-anchor: end; }
    .notice { font: 600 13px system-ui, -apple-system, sans-serif; fill: #6d4835; }
    .lbl { font: 600 14px system-ui, -apple-system, sans-serif; fill: #3f2a1f; }
    .lbl-sm { font: 500 12.5px system-ui, -apple-system, sans-serif; fill: #6d4835; }
    .lbl-hi { font: 700 14px system-ui, -apple-system, sans-serif; fill: #2f4d2c; }
    .lbl-warn { font: 700 13.5px system-ui, -apple-system, sans-serif; fill: #a63d22; }
    .lbl-blue { font: 700 13.5px system-ui, -apple-system, sans-serif; fill: #225a7a; }
    .wood { fill: #e7d1b1; stroke: #5b3d2f; stroke-width: 1.8; stroke-linejoin: round; }
    .wood-light { fill: #f2e4cc; stroke: #6d4835; stroke-width: 1.5; stroke-linejoin: round; }
    .wood-hi { fill: #cfe0c8; stroke: #3f613b; stroke-width: 2.4; stroke-linejoin: round; }
    .wood-x { stroke: #9d7a58; stroke-width: 1; opacity: 0.65; }
    .steel { fill: #cfd6dc; stroke: #4b5563; stroke-width: 1.8; stroke-linejoin: round; }
    .barrier { fill: #3b3b3b; stroke: #1f1f1f; stroke-width: 1.2; }
    .vapor { stroke: #226491; stroke-width: 3.5; fill: none; }
    .wind { fill: #d7e4d3; stroke: #3f613b; stroke-width: 1.8; }
    .tape { fill: #d65a31; stroke: #8f3518; stroke-width: 1.2; }
    .iso-box { fill: url(#iso); stroke: #a87943; stroke-width: 1.6; }
    .iso-hi { fill: url(#iso); stroke: #3f613b; stroke-width: 2.6; }
    .plaster-base { fill: #dfc5a5; stroke: #7d583c; stroke-width: 1.6; }
    .plaster-fin { fill: #f2e5d3; stroke: #8c6648; stroke-width: 1.6; }
    .lead { stroke: #6d4835; stroke-width: 1.3; fill: none; }
    .lead-hi { stroke: #3f613b; stroke-width: 1.6; fill: none; }
    .air { stroke: #2b6f96; stroke-width: 2.2; stroke-dasharray: 6 4; fill: none; marker-end: url(#arr-air); }
    .muted { opacity: 0.45; }
  </style>`;

function svgDoc(title, body, rightTag = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" role="img" aria-label="${esc(title)}">${DEFS}${STYLES}
  <rect class="bg" width="800" height="420" rx="8"/>
  <rect class="hdr" width="800" height="42" rx="8"/>
  <rect class="hdr" y="20" width="800" height="22"/>
  <line class="sep" x1="0" y1="42" x2="800" y2="42"/>
  <text class="title" x="22" y="27">${esc(title)}</text>
  ${rightTag ? `<text class="tag" x="778" y="26">${esc(rightTag)}</text>` : ''}
  ${body}
  <rect class="ftr" y="384" width="800" height="36" rx="8"/>
  <rect class="ftr" y="384" width="800" height="16"/>
  <line class="sep" x1="0" y1="384" x2="800" y2="384"/>
  <text class="notice" x="22" y="407">${esc(NOTICE)}</text>
</svg>
`;
}

function timberBox(x, y, w, h, cls = 'wood') {
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>
  <line class="wood-x" x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}"/>
  <line class="wood-x" x1="${x + w}" y1="${y}" x2="${x}" y2="${y + h}"/>`;
}

function callout(x1, y1, x2, y2, label, sub = '', anchor = 'start', hi = false) {
  const dx = anchor === 'end' ? -6 : 6;
  const cls = hi ? 'lbl-hi' : 'lbl';
  const lcls = hi ? 'lead-hi' : 'lead';
  return `<line class="${lcls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
  <circle cx="${x1}" cy="${y1}" r="3.2" fill="${hi ? '#3f613b' : '#6d4835'}"/>
  <text class="${cls}" x="${x2 + dx}" y="${y2 + 4}" text-anchor="${anchor}">${esc(label)}</text>
  ${sub ? `<text class="lbl-sm" x="${x2 + dx}" y="${y2 + 21}" text-anchor="${anchor}">${esc(sub)}</text>` : ''}`;
}

function writeSvg(name, content) {
  writeFileSync(join(OUT_DIR, name), content, 'utf8');
}

// ─── TRIN 1: BUNDREM (3 ekstra små handlingstegninger) ────────────────────────
function buildBundrem() {
  // 1. Fugtspærre
  writeSvg(
    'bundrem_fugtspaerre.svg',
    svgDoc(
      '1 · Fugtspærre mellem underlag og bundrem',
      `
      <!-- Trailer / sokkel -->
      <rect class="steel" x="150" y="275" width="320" height="44" rx="3"/>
      <rect fill="url(#ground)" x="150" y="319" width="320" height="24"/>
      <text class="lbl" x="310" y="302" text-anchor="middle">Trailer, sokkel eller punktfundament</text>

      <!-- Fugtspærre (fremhævet) -->
      <rect x="178" y="256" width="264" height="21" rx="3" fill="#fbe8df" stroke="#b5482a" stroke-width="1.4" stroke-dasharray="4 3"/>
      <rect class="barrier" x="188" y="263" width="244" height="9" rx="2"/>

      <!-- Bundrem (dobbelt) -->
      ${timberBox(218, 128, 86, 135, 'wood')}
      ${timberBox(304, 128, 86, 135, 'wood')}
      <text class="lbl-sm" x="304" y="114" text-anchor="middle">Bundrem (træ på højkant)</text>

      <!-- Callouts -->
      ${callout(432, 267, 500, 232, 'Fugtspærre / underlagspap', 'Skiller træ fra stål eller beton', 'start', true)}
      ${callout(390, 175, 500, 152, 'Tørt konstruktionstræ', 'Suger ikke fugt nedefra', 'start')}
      <path d="M122 332 L122 282" stroke="#2b6f96" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#arr-air)"/>
      <text class="lbl-blue" x="112" y="312" text-anchor="end">Fugt stoppes</text>
      `,
      'Trin 1 · Handling 1',
    ),
  );

  // 3. Diagonaler
  writeSvg(
    'bundrem_diagonaler.svg',
    svgDoc(
      '3 · Kontrollér vinklen med begge diagonaler',
      `
      <!-- Retvinklet ramme set oppefra -->
      <rect class="wood" x="110" y="90" width="360" height="220" fill="none" stroke-width="14"/>
      <rect fill="#f9f4ec" stroke="#5b3d2f" stroke-width="1.6" x="117" y="97" width="346" height="206"/>
      <!-- 90° vinkelmærker -->
      <path d="M117 119 L139 119 L139 97" fill="none" stroke="#3f613b" stroke-width="2"/>
      <path d="M441 97 L441 119 L463 119" fill="none" stroke="#3f613b" stroke-width="2"/>
      <path d="M117 281 L139 281 L139 303" fill="none" stroke="#3f613b" stroke-width="2"/>
      <path d="M441 303 L441 281 L463 281" fill="none" stroke="#3f613b" stroke-width="2"/>

      <!-- Diagonaler -->
      <line x1="112" y1="92" x2="468" y2="308" stroke="#3f613b" stroke-width="2.6" stroke-dasharray="8 5" marker-start="url(#arr-green)" marker-end="url(#arr-green)"/>
      <line x1="468" y1="92" x2="112" y2="308" stroke="#b5482a" stroke-width="2.6" stroke-dasharray="8 5" marker-start="url(#arr-accent)" marker-end="url(#arr-accent)"/>
      <rect x="242" y="182" width="96" height="34" rx="6" fill="#fcfaf6" stroke="#3f613b" stroke-width="1.6"/>
      <text class="lbl-hi" x="290" y="204" text-anchor="middle">d₁ = d₂</text>

      <!-- Forklaringsboks til højre -->
      <rect x="515" y="102" width="250" height="196" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl-hi" x="535" y="132">Sådan tjekker du</text>
      <text class="lbl-sm" x="535" y="158">1. Mål fra hjørne til hjørne (d₁).</text>
      <text class="lbl-sm" x="535" y="182">2. Mål den anden diagonal (d₂).</text>
      <text class="lbl-sm" x="535" y="206">3. Er målene ens, er rammen</text>
      <text class="lbl-sm" x="548" y="224">i vinkel (90° i alle hjørner).</text>
      <text class="lbl-sm" x="535" y="254">4. Skub rammen let og mål igen,</text>
      <text class="lbl-sm" x="548" y="272">også efter skruerne er i.</text>
      `,
      'Trin 1 · Handling 3',
    ),
  );

  // 5. Fastgørelse til underlag (INGEN opfundet boltstørrelse!)
  writeSvg(
    'bundrem_fastgoerelse.svg',
    svgDoc(
      '5 · Fastgør bundremmen til underlaget',
      `
      <!-- Underlag / trailer -->
      <rect class="steel" x="120" y="270" width="350" height="40" rx="3"/>
      <!-- Fugtspærre -->
      <rect class="barrier" x="160" y="261" width="270" height="9"/>
      <!-- Bundrem -->
      ${timberBox(175, 136, 95, 125, 'wood')}
      ${timberBox(270, 136, 95, 125, 'wood')}
      <!-- Fastgørelsesbeslag / gennemgående bolt (uden opfundet dimension) -->
      <rect class="wood-hi" x="257" y="118" width="26" height="12" rx="2"/>
      <rect fill="#3f613b" x="265" y="130" width="10" height="188" rx="1"/>
      <rect class="wood-hi" x="255" y="310" width="30" height="11" rx="2"/>
      <text class="lbl" x="295" y="346" text-anchor="middle">Trailerchassis eller fundament</text>
      <!-- Spændingspile -->
      <line x1="226" y1="110" x2="226" y2="146" stroke="#3f613b" stroke-width="2" marker-end="url(#arr-green)"/>
      <line x1="314" y1="110" x2="314" y2="146" stroke="#3f613b" stroke-width="2" marker-end="url(#arr-green)"/>

      ${callout(282, 124, 485, 126, 'Fastgørelse gennem ramme', 'Tilpasses trailer eller sokkel', 'start', true)}
      ${callout(430, 265, 485, 214, 'Fugtspærre bevares hel', 'Mellem træ og underlag', 'start')}
      ${callout(285, 315, 485, 294, 'Låst til underlaget', 'Rammen må ikke kunne forskyde sig', 'start', true)}
      `,
      'Trin 1 · Handling 5',
    ),
  );
}

// ─── TRIN 2: SPÆR OG REGLER (1 fælles skråstiver-illustration) ─────────────────
function buildSpaer() {
  writeSvg(
    'spaer_skraastiver.svg',
    svgDoc(
      'Midlertidig afstivning med skråstivere',
      `
      <!-- Gulv / bundrem -->
      <rect class="wood" x="70" y="310" width="440" height="24"/>
      <text class="lbl-sm" x="290" y="327" text-anchor="middle">Bundrem</text>

      <!-- Rejste vægregler + topskinne -->
      <rect class="wood-light" x="105" y="102" width="18" height="208"/>
      <rect class="wood-light" x="205" y="102" width="18" height="208"/>
      <rect class="wood-light" x="305" y="102" width="18" height="208"/>
      <rect class="wood-light" x="405" y="102" width="18" height="208"/>
      <rect class="wood" x="95" y="84" width="340" height="18"/>

      <!-- Midlertidig skråstiver (fremhævet) -->
      <polygon class="wood-hi" points="116,120 132,110 388,302 372,312"/>
      <!-- Skruepunkter -->
      <circle cx="124" cy="117" r="4" fill="#b5482a"/>
      <circle cx="214" cy="184" r="4" fill="#b5482a"/>
      <circle cx="314" cy="259" r="4" fill="#b5482a"/>
      <circle cx="378" cy="306" r="4" fill="#b5482a"/>

      <!-- Lodkontrol -->
      <line x1="82" y1="90" x2="82" y2="305" stroke="#226491" stroke-width="2" stroke-dasharray="5 4"/>
      <text class="lbl-blue" x="74" y="200" text-anchor="end">I lod</text>

      <!-- Callouts -->
      ${callout(255, 212, 470, 148, 'Midlertidig skråstiver', 'Låser væggen mod at vælte og vippe', 'start', true)}
      ${callout(378, 306, 470, 232, 'Fastgøres til bundrem og regler', 'Sættes på hver væg ved rejsning', 'start')}
      <rect x="465" y="278" width="305" height="72" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl-hi" x="482" y="303">Bliver siddende indtil beklædning</text>
      <text class="lbl-sm" x="482" y="324">Fjern først skråstiverne, når vindspærre</text>
      <text class="lbl-sm" x="482" y="340">eller plader låser hele skelettet fast.</text>
      `,
      'Trin 2 · Handling 2 og 5',
    ),
  );
}

// ─── TRIN 3: GULV (handling 1, 2, 3 og 5; handling 4 har FreeCAD) ─────────────
function gulvSection(highlight) {
  const m = (k) => (highlight === k ? '' : ' muted');
  return `
    <!-- Underplade / vindspærre -->
    <g class="${m('under')}">
      <rect class="${highlight === 'under' ? 'wood-hi' : 'wood-light'}" x="90" y="290" width="390" height="18"/>
    </g>
    <!-- Strøer (c/c 600 mm) -->
    ${timberBox(105, 175, 42, 115, 'wood')}
    ${timberBox(265, 175, 42, 115, 'wood')}
    ${timberBox(425, 175, 42, 115, 'wood')}
    <!-- Isolering mellem strøer -->
    <g class="${m('iso')}">
      <rect class="${highlight === 'iso' ? 'iso-hi' : 'iso-box'}" x="148" y="177" width="116" height="111"/>
      <rect class="${highlight === 'iso' ? 'iso-hi' : 'iso-box'}" x="308" y="177" width="116" height="111"/>
    </g>
    <!-- Dampbremse + tape -->
    <g class="${m('vapor')}">
      <line class="vapor" x1="90" y1="170" x2="480" y2="170"/>
      <rect class="tape" x="260" y="164" width="52" height="10" rx="2"/>
    </g>
    <!-- Gulvbrædder ovenpå -->
    <g class="${m('boards')}">
      <rect class="wood-light" x="90" y="140" width="128" height="26"/>
      <rect class="wood-light" x="220" y="140" width="128" height="26"/>
      <rect class="wood-light" x="350" y="140" width="130" height="26"/>
    </g>
    <text class="lbl-sm" x="286" y="330" text-anchor="middle">Strøer pr. 60 cm (skrevet metode)</text>
  `;
}

function buildGulv() {
  writeSvg(
    'gulv_underplade.svg',
    svgDoc(
      '1 · Underplade eller vindspærre under strøerne',
      `
      ${gulvSection('under')}
      ${callout(480, 299, 520, 275, 'Underplade / vindspærre', 'Bærer isoleringen nedefra', 'start', true)}
      ${callout(446, 220, 520, 195, 'Strøer (bundrem)', 'Bærer gulvets lag', 'start')}
      <rect x="515" y="95" width="255" height="68" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="530" y="119">I dette hus</text>
      <text class="lbl-sm" x="530" y="139">23 × 121 mm undersidebrædder blev</text>
      <text class="lbl-sm" x="530" y="154">allerede monteret på bundremstrinnet.</text>
      `,
      'Trin 3 · Skrevet metode',
    ),
  );

  writeSvg(
    'gulv_isolering.svg',
    svgDoc(
      '2 · Træfiberisolering mellem strøerne',
      `
      ${gulvSection('iso')}
      ${callout(366, 232, 520, 225, 'Træfiberisolering', 'Slutter tæt uden sammenpresning', 'start', true)}
      ${callout(468, 299, 520, 295, 'Hviler på underplade', 'Falder ikke ned mellem strøerne', 'start')}
      <rect x="515" y="95" width="255" height="72" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="530" y="119">I dette hus</text>
      <text class="lbl-sm" x="530" y="139">Indkøbslisten har ingen gulvisolering;</text>
      <text class="lbl-sm" x="530" y="155">her lå gulvpap + 32 × 180 mm brædder.</text>
      `,
      'Trin 3 · Skrevet metode',
    ),
  );

  writeSvg(
    'gulv_dampbremse.svg',
    svgDoc(
      '3 · Dampbremse på den varme side, tapet tæt',
      `
      ${gulvSection('vapor')}
      ${callout(286, 169, 520, 145, 'Tapet samling', 'Alle overlæg og kanter tapes tæt', 'start', true)}
      ${callout(460, 170, 520, 212, 'Dampbremse (varm side)', 'Lægges oven på isoleringen', 'start', true)}
      <rect x="515" y="264" width="255" height="72" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="530" y="288">I dette hus</text>
      <text class="lbl-sm" x="530" y="308">Her blev brugt gulvpap under</text>
      <text class="lbl-sm" x="530" y="324">32 × 180 mm massive gulvbrædder.</text>
      `,
      'Trin 3 · Skrevet metode',
    ),
  );

  writeSvg(
    'gulv_planhed.svg',
    svgDoc(
      '5 · Kontrollér at gulvet er helt plant',
      `
      <!-- Gulvbrædder + strøer -->
      <rect class="wood-light" x="85" y="230" width="120" height="28"/>
      <rect class="wood-light" x="205" y="230" width="120" height="28"/>
      <rect class="wood-light" x="325" y="230" width="120" height="28"/>
      <rect class="wood-light" x="445" y="230" width="120" height="28"/>
      ${timberBox(120, 258, 36, 70, 'wood')}
      ${timberBox(305, 258, 36, 70, 'wood')}
      ${timberBox(490, 258, 36, 70, 'wood')}

      <!-- Langt vaterpas / retholt (fremhævet) -->
      <rect class="wood-hi" x="110" y="190" width="430" height="36" rx="4"/>
      <!-- Libelle i midten -->
      <rect x="295" y="199" width="60" height="18" rx="9" fill="#fcfaf6" stroke="#3f613b" stroke-width="1.6"/>
      <line x1="316" y1="199" x2="316" y2="217" stroke="#3f613b" stroke-width="1.2"/>
      <line x1="334" y1="199" x2="334" y2="217" stroke="#3f613b" stroke-width="1.2"/>
      <ellipse cx="325" cy="208" rx="7" ry="5" fill="#7ab55c"/>

      ${callout(325, 190, 325, 115, 'Langt vaterpas på tværs og langs', 'Ingen lunker eller vrid før vægge og inventar', 'middle', true)}
      ${callout(565, 244, 585, 244, 'Gulvflade', 'Reference for næste trin', 'start')}
      `,
      'Trin 3 · Handling 5',
    ),
  );
}

// ─── TRIN 4: LOFT (overblik + handling 1-5) ──────────────────────────────────
function loftSection(highlight) {
  const m = (k) => (highlight && highlight !== k ? ' muted' : '');
  // Skråt tagfald 5,12° (høj front til venstre, lav bag til højre)
  return `
    <g transform="translate(80, 125) rotate(5.12)">
      <!-- Luftspalte over isolering -->
      <rect x="0" y="0" width="380" height="24" fill="#eef6fa" stroke="#a6c7d9" stroke-dasharray="5 4"/>
      <path class="air" d="M355 12 L35 12"/>

      <!-- Spær + isolering mellem spær -->
      <g class="${m('iso')}">
        <rect class="${highlight === 'iso' ? 'iso-hi' : 'iso-box'}" x="0" y="24" width="380" height="84"/>
      </g>
      <rect class="wood" x="0" y="24" width="380" height="16" opacity="0.85"/>
      <text class="lbl-sm" x="190" y="36" text-anchor="middle">Spær (tagfald 5,12°)</text>

      <!-- Loftregler / lægter 45 x 70 mm -->
      <g class="${m('laegter')}">
        ${timberBox(25, 108, 46, 32, highlight === 'laegter' ? 'wood-hi' : 'wood')}
        ${timberBox(167, 108, 46, 32, highlight === 'laegter' ? 'wood-hi' : 'wood')}
        ${timberBox(309, 108, 46, 32, highlight === 'laegter' ? 'wood-hi' : 'wood')}
      </g>

      <!-- Dampbremse + tape -->
      <g class="${m('vapor')}">
        <line class="vapor" x1="0" y1="145" x2="380" y2="145"/>
        <rect class="tape" x="165" y="139" width="50" height="10" rx="2"/>
      </g>

      <!-- Loftbeklædning -->
      <g class="${m('beklaedning')}">
        <rect class="${highlight === 'beklaedning' ? 'wood-hi' : 'wood-light'}" x="0" y="150" width="124" height="20"/>
        <rect class="${highlight === 'beklaedning' ? 'wood-hi' : 'wood-light'}" x="126" y="150" width="126" height="20"/>
        <rect class="${highlight === 'beklaedning' ? 'wood-hi' : 'wood-light'}" x="254" y="150" width="126" height="20"/>
      </g>
    </g>
  `;
}

function buildLoft() {
  writeSvg(
    'loft_opbygning.svg',
    svgDoc(
      'Overblik · Loftets lag under spærene',
      `
      ${loftSection(null)}
      ${callout(455, 165, 505, 100, 'Ventilation over isolering', 'Fugt kan slippe ud opad', 'start')}
      ${callout(455, 205, 505, 162, 'Træfiberisolering', 'Mellem spær og loftregler', 'start')}
      ${callout(430, 260, 505, 224, 'Loftregler (45 × 70 mm)', 'På tværs af spærene', 'start')}
      ${callout(450, 290, 505, 282, 'Dampbremse, tapet tæt', 'På den varme inderside', 'start')}
      ${callout(445, 315, 505, 336, 'Loftbeklædning', 'I dette hus: 15 × 95 mm brædder', 'start', true)}
      `,
      'Trin 4 · Overblik',
    ),
  );

  writeSvg(
    'loft_laegter.svg',
    svgDoc(
      '1 · Loftregler (45 × 70 mm) på tværs af spærene',
      `
      ${loftSection('laegter')}
      ${callout(420, 268, 505, 210, 'Loftregler 45 × 70 mm', 'Skrues på tværs under spærene', 'start', true)}
      <rect x="500" y="275" width="275" height="76" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="516" y="299">I dette hus</text>
      <text class="lbl-sm" x="516" y="319">Her blev 15 × 95 mm granrustik</text>
      <text class="lbl-sm" x="516" y="336">skruet direkte op under spærene.</text>
      `,
      'Trin 4 · Handling 1',
    ),
  );

  writeSvg(
    'loft_isolering.svg',
    svgDoc(
      '2 · Træfiberisolering i et jævnt, tæt lag',
      `
      ${loftSection('iso')}
      ${callout(450, 200, 505, 175, 'Træfiberisolering', 'Uden luftlommer og uden klemning', 'start', true)}
      ${callout(445, 165, 505, 110, 'Bevar luftspalten over', 'Ventilation mod taget', 'start')}
      `,
      'Trin 4 · Handling 2',
    ),
  );

  writeSvg(
    'loft_dampbremse.svg',
    svgDoc(
      '3 · Dampbremse på varm side med tapede samlinger',
      `
      ${loftSection('vapor')}
      ${callout(260, 286, 505, 210, 'Tapet overlæg', 'Alle samlinger og kanter tætnes', 'start', true)}
      ${callout(445, 294, 505, 285, 'Dampbremse (varm side)', 'Hæftes jævnt før beklædningen', 'start', true)}
      `,
      'Trin 4 · Handling 3',
    ),
  );

  writeSvg(
    'loft_beklaedning.svg',
    svgDoc(
      '4 · Loftbeklædning som synlig indvendig flade',
      `
      ${loftSection('beklaedning')}
      ${callout(440, 315, 505, 235, 'Loftbeklædning', 'Brædder eller træfiberplader', 'start', true)}
      <rect x="500" y="278" width="275" height="72" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="516" y="302">I dette hus</text>
      <text class="lbl-sm" x="516" y="322">15 × 95 mm granrustik loftbrædder</text>
      <text class="lbl-sm" x="516" y="338">med endenot under spærene.</text>
      `,
      'Trin 4 · Handling 4',
    ),
  );

  writeSvg(
    'loft_gennemfoering.svg',
    svgDoc(
      '5 · Tæt gennemføring gennem dampbremsen',
      `
      <!-- Loftsnit ved rør/kabelgennemføring -->
      <rect class="iso-box" x="110" y="100" width="340" height="110"/>
      <text class="lbl-sm" x="126" y="126">Træfiberisolering</text>
      <!-- Dampbremse -->
      <line class="vapor" x1="110" y1="218" x2="255" y2="218"/>
      <line class="vapor" x1="305" y1="218" x2="450" y2="218"/>
      <!-- Loftbeklædning -->
      <rect class="wood-light" x="110" y="232" width="145" height="24"/>
      <rect class="wood-light" x="305" y="232" width="145" height="24"/>

      <!-- Rør / kabel gennem loft -->
      <rect class="steel" x="266" y="84" width="28" height="218" rx="3"/>
      <text class="lbl-sm" x="280" y="322" text-anchor="middle">Rør eller kabel (fx lys / ventilation)</text>

      <!-- Manchet / tætningstape (fremhævet) -->
      <path class="tape" d="M232 212 L266 212 L266 190 L274 190 L274 224 L232 224 Z"/>
      <path class="tape" d="M328 212 L294 212 L294 190 L286 190 L286 224 L328 224 Z"/>

      ${callout(308, 214, 495, 165, 'Tape / manchet rundt om røret', 'Slutter lufttæt mod dampbremsen', 'start', true)}
      ${callout(445, 218, 495, 232, 'Dampbremse', 'Må ikke stå åben ved gennemføringer', 'start')}
      ${callout(445, 244, 495, 294, 'Loftbeklædning', 'Skæres til omkring gennemføringen', 'start')}
      `,
      'Trin 4 · Handling 5',
    ),
  );
}

// ─── TRIN 5: VÆGGE OG ISOLERING (overblik + handling 1-5) ────────────────────
function vaegSection(highlight) {
  const m = (k) => (highlight && highlight !== k ? ' muted' : '');
  // Vandret snit gennem væg: YDERSIDE til venstre, INDERSIDE til højre
  return `
    <text class="lbl-sm" x="118" y="74" text-anchor="middle">UDVENDIGT (kold side)</text>
    <text class="lbl-sm" x="425" y="74" text-anchor="middle">INDVENDIGT (varm side)</text>

    <!-- Vindspærre / vindtæt plade -->
    <g class="${m('vind')}">
      <rect class="${highlight === 'vind' ? 'wood-hi' : 'wind'}" x="112" y="92" width="26" height="248"/>
    </g>

    <!-- Vægregler 45 x 145 mm (c/c 60 cm) -->
    ${timberBox(138, 92, 165, 38, 'wood')}
    ${timberBox(138, 302, 165, 38, 'wood')}

    <!-- 145 mm træfiberisolering -->
    <g class="${m('iso')}">
      <rect class="${highlight === 'iso' ? 'iso-hi' : 'iso-box'}" x="140" y="132" width="161" height="168"/>
      <text class="lbl-sm" x="220" y="220" text-anchor="middle">145 mm</text>
      <text class="lbl-sm" x="220" y="238" text-anchor="middle">træfiber</text>
    </g>

    <!-- Dampbremse + tape -->
    <g class="${m('vapor')}">
      <line class="vapor" x1="309" y1="92" x2="309" y2="340"/>
      <rect class="tape" x="303" y="192" width="12" height="48" rx="2"/>
    </g>

    <!-- Indvendig træfiberplade (kun skrevet metode) -->
    <g class="${m('plade')}">
      <rect class="${highlight === 'plade' ? 'wood-hi' : 'wood-light'}" x="318" y="92" width="24" height="248"/>
    </g>

    <text class="lbl-sm" x="220" y="362" text-anchor="middle">Regler 45 × 145 mm pr. 60 cm</text>
  `;
}

function buildVaegge() {
  writeSvg(
    'vaeg_opbygning.svg',
    svgDoc(
      'Overblik · Væggens lag udefra og ind',
      `
      ${vaegSection(null)}
      ${callout(125, 165, 420, 114, '1. Vindspærre / vindtæt plade', 'Stopper træk i isoleringen', 'start')}
      ${callout(240, 185, 420, 174, '2. 145 mm træfiberisolering', 'Mellem reglerne (60 cm modul)', 'start')}
      ${callout(309, 216, 420, 234, '3. Dampbremse, tapet tæt', 'På den varme inderside', 'start')}
      ${callout(342, 290, 420, 296, '4. Indvendig plade (skrevet metode)', 'Ikke på indkøbslisten for dette hus', 'start', true)}
      `,
      'Trin 5 · Overblik',
    ),
  );

  writeSvg(
    'vaeg_vindspaerre.svg',
    svgDoc(
      '1 · Vindspærre på ydersiden af væggene',
      `
      ${vaegSection('vind')}
      ${callout(125, 210, 420, 172, 'Vindspærre / vindtæt plade', 'Beskytter isoleringen mod blæst udefra', 'start', true)}
      <rect x="415" y="236" width="355" height="78" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="432" y="261">I dette hus</text>
      <text class="lbl-sm" x="432" y="282">Vindspærreplader (Steico Universal) med</text>
      <text class="lbl-sm" x="432" y="299">fer og not i 600 mm modul.</text>
      `,
      'Trin 5 · Handling 1',
    ),
  );

  writeSvg(
    'vaeg_isolering.svg',
    svgDoc(
      '2 · 145 mm træfiberisolering mellem reglerne',
      `
      ${vaegSection('iso')}
      ${callout(255, 215, 420, 180, '145 mm træfiberisolering', 'Skæres let i overmål for tæt pasform', 'start', true)}
      ${callout(220, 110, 420, 258, 'Regler pr. 60 cm', 'Passer til isoleringsbatts uden spild', 'start')}
      `,
      'Trin 5 · Handling 2',
    ),
  );

  writeSvg(
    'vaeg_dampbremse.svg',
    svgDoc(
      '3 · Dampbremse indvendigt med tapede samlinger',
      `
      ${vaegSection('vapor')}
      ${callout(315, 216, 420, 172, 'Tape over samlinger og hjørner', 'Også ved vinduer og gennemføringer', 'start', true)}
      ${callout(309, 285, 420, 250, 'Dampbremse på varm side', 'Holder fugtig indeluft ude af væggen', 'start', true)}
      `,
      'Trin 5 · Handling 3',
    ),
  );

  writeSvg(
    'vaeg_indvendig_plade.svg',
    svgDoc(
      '4 · Indvendige træfiberplader (skrevet metode)',
      `
      ${vaegSection('plade')}
      ${callout(342, 215, 420, 168, 'Indvendig træfiberplade', 'Skrevet metode: underlag til lerpuds', 'start', true)}
      <rect x="415" y="230" width="355" height="82" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl" x="432" y="255">I dette hus</text>
      <text class="lbl-sm" x="432" y="276">Der står ikke separate indvendige</text>
      <text class="lbl-sm" x="432" y="294">træfiberplader på fakturaens indkøbsliste.</text>
      `,
      'Trin 5 · Skrevet metode',
    ),
  );

  writeSvg(
    'vaeg_lufttaethed.svg',
    svgDoc(
      '5 · Tjek lufttætheden før pladerne monteres',
      `
      <!-- Indvendig vægflade med dampbremse og tjekpunkter -->
      <rect x="90" y="88" width="340" height="248" fill="#e8f1f7" stroke="#226491" stroke-width="2.5"/>
      <!-- Lodret overlæg med tape -->
      <rect class="tape" x="248" y="88" width="16" height="248"/>
      <!-- Hjørnetape -->
      <rect class="tape" x="90" y="88" width="14" height="248"/>
      <!-- Vinduesåbning med tape -->
      <rect x="305" y="135" width="84" height="96" fill="#fcfaf6" stroke="#8f3518" stroke-width="6"/>
      <!-- Gennemføring -->
      <circle cx="176" cy="252" r="14" fill="#d65a31" stroke="#8f3518" stroke-width="1.6"/>
      <circle cx="176" cy="252" r="6" fill="#cfd6dc" stroke="#4b5563"/>

      <!-- Tjekmarkeringer -->
      ${callout(97, 130, 470, 118, '1. Hjørner og overgange', 'Tape klemt fast uden folder', 'start', true)}
      ${callout(256, 175, 470, 184, '2. Overlæg i dampbremsen', 'Hel, ubrudt tape hele vejen', 'start', true)}
      ${callout(389, 183, 470, 250, '3. Vindues- og dørovergang', 'Ingen huller i hjørnerne', 'start', true)}
      ${callout(190, 252, 470, 316, '4. Gennemføringer', 'Tætnet før plader lukker væggen', 'start', true)}
      `,
      'Trin 5 · Handling 5',
    ),
  );
}

// ─── TRIN 6: VINDUER OG DØRE (overblik + handling 1-5, INGEN opfundet bredde) ─
function buildVinduer() {
  writeSvg(
    'vindue_princip.svg',
    svgDoc(
      'Overblik · Tætningsprincip ved vindue og dør',
      `
      <text class="lbl-sm" x="155" y="72" text-anchor="middle">UDVENDIGT</text>
      <text class="lbl-sm" x="395" y="72" text-anchor="middle">INDVENDIGT</text>

      <!-- Vægregel -->
      ${timberBox(175, 92, 165, 110, 'wood')}
      <text class="lbl-sm" x="257" y="152" text-anchor="middle">Vægregel</text>
      <!-- Vindspærre + dampbremse -->
      <rect class="wind" x="152" y="92" width="23" height="110"/>
      <line class="vapor" x1="344" y1="92" x2="344" y2="202"/>

      <!-- Fuge + kile -->
      <polygon class="wood-hi" points="225,204 295,204 295,222 225,214"/>
      <rect x="175" y="204" width="22" height="20" fill="#7c8791" stroke="#374151" stroke-width="1.2"/>

      <!-- Karm -->
      <rect class="wood-light" x="180" y="224" width="150" height="72"/>
      <text class="lbl" x="255" y="264" text-anchor="middle">Vindues- eller dørkarm</text>
      <!-- Glas -->
      <rect x="236" y="296" width="38" height="46" fill="#d9eef8" stroke="#226491" stroke-width="1.6"/>

      <!-- Tape ude og inde -->
      <path class="tape" d="M160 170 L170 170 L170 232 L182 232 L182 242 L160 242 Z"/>
      <path class="tape" d="M330 232 L340 232 L340 170 L350 170 L350 242 L330 242 Z"/>

      <!-- Skrue gennem kile -->
      <line x1="262" y1="246" x2="262" y2="165" stroke="#3f613b" stroke-width="3" marker-end="url(#arr-green)"/>

      ${callout(186, 214, 430, 120, 'Komprimeringsbånd udvendigt', 'Tætner mod slagregn og vind', 'start')}
      ${callout(165, 224, 430, 178, 'Tape til vindspærre (ude)', 'Samler klimaskærm og karm', 'start', true)}
      ${callout(262, 212, 430, 236, 'Kile + monteringsskrue', 'Skrues gennem kilen ind i reglen', 'start')}
      ${callout(345, 224, 430, 294, 'Tape til dampbremse (inde)', 'Lufttæt samling mod varm side', 'start', true)}
      <text class="lbl-sm" x="436" y="346">Ingen fast åbningsbredde – tilpas til dine elementer.</text>
      `,
      'Trin 6 · Princip',
    ),
  );

  writeSvg(
    'vindue_aabning.svg',
    svgDoc(
      '1 · Åbning i vægrammen med plads til kiler og fuge',
      `
      <!-- Vægramme med udveksling -->
      <rect class="wood" x="105" y="88" width="28" height="252"/>
      <rect class="wood" x="392" y="88" width="28" height="252"/>
      <rect class="wood" x="133" y="102" width="259" height="24"/>
      <rect class="wood" x="133" y="294" width="259" height="24"/>

      <!-- Karmen vist stiplet inde i åbningen -->
      <rect x="155" y="148" width="215" height="124" fill="#eef6fa" stroke="#3f613b" stroke-width="2.2" stroke-dasharray="7 4"/>
      <text class="lbl-hi" x="262" y="206" text-anchor="middle">Vindue eller dør</text>
      <text class="lbl-sm" x="262" y="226" text-anchor="middle">(efter dit elements karmmål)</text>

      <!-- Fremhævet fugezone hele vejen rundt -->
      <rect x="135" y="128" width="255" height="18" fill="#fbe8df" stroke="#b5482a" stroke-dasharray="3 3"/>
      <rect x="135" y="274" width="255" height="18" fill="#fbe8df" stroke="#b5482a" stroke-dasharray="3 3"/>
      <rect x="135" y="146" width="18" height="128" fill="#fbe8df" stroke="#b5482a" stroke-dasharray="3 3"/>
      <rect x="372" y="146" width="18" height="128" fill="#fbe8df" stroke="#b5482a" stroke-dasharray="3 3"/>

      ${callout(381, 210, 465, 165, 'Plads til kiler og fuge', 'Hele vejen rundt om karmen', 'start', true)}
      ${callout(392, 114, 465, 240, 'Vægrammens åbning', 'Bygges efter det valgte vindue', 'start')}
      `,
      'Trin 6 · Handling 1',
    ),
  );

  writeSvg(
    'vindue_kiler_lod.svg',
    svgDoc(
      '2 · Kil elementet op i lod, vater og plan',
      `
      <!-- Åbning -->
      <rect class="wood" x="110" y="88" width="24" height="246"/>
      <rect class="wood" x="396" y="88" width="24" height="246"/>
      <rect class="wood" x="134" y="96" width="262" height="22"/>
      <rect class="wood" x="134" y="300" width="262" height="22"/>

      <!-- Karm -->
      <rect class="wood-light" x="154" y="138" width="222" height="142" stroke-width="2.2"/>
      <rect x="172" y="156" width="186" height="106" fill="#e5f2f8" stroke="#5b3d2f" stroke-width="1.4"/>

      <!-- Kiler (fremhævet) -->
      <polygon class="wood-hi" points="168,280 202,280 202,299 168,299"/>
      <polygon class="wood-hi" points="328,280 362,280 362,299 328,299"/>
      <polygon class="wood-hi" points="135,156 153,156 153,182 135,182"/>
      <polygon class="wood-hi" points="377,156 395,156 395,182 377,182"/>

      <!-- Vaterpas -->
      <rect x="200" y="120" width="130" height="15" rx="3" fill="#cfe0c8" stroke="#3f613b" stroke-width="1.5"/>
      <circle cx="265" cy="127.5" r="4" fill="#3f613b"/>

      ${callout(265, 120, 465, 128, 'Kontrollér vater og lod', 'Både vandret, lodret og i vægplanet', 'start', true)}
      ${callout(345, 290, 465, 224, 'Kiler under og ved siderne', 'Støtter karmen uden at klemme den skæv', 'start', true)}
      `,
      'Trin 6 · Handling 2',
    ),
  );

  writeSvg(
    'vindue_skrue_kile.svg',
    svgDoc(
      '3 · Fastgør karmen gennem kilerne',
      `
      <!-- Vægregel -->
      ${timberBox(135, 108, 130, 200, 'wood')}
      <text class="lbl" x="200" y="214" text-anchor="middle">Vægregel</text>

      <!-- Kilepar mellem regel og karm -->
      <polygon class="wood-hi" points="267,168 308,186 267,186"/>
      <polygon class="wood-hi" points="308,168 267,168 308,186"/>
      <polygon class="wood-hi" points="267,246 308,264 267,264"/>
      <polygon class="wood-hi" points="308,246 267,246 308,264"/>

      <!-- Karm -->
      <rect class="wood-light" x="310" y="108" width="90" height="200"/>
      <text class="lbl" x="355" y="214" text-anchor="middle">Karm</text>

      <!-- Monteringsskruer gennem kiler -->
      <line x1="390" y1="177" x2="215" y2="177" stroke="#b5482a" stroke-width="3.2" marker-end="url(#arr-accent)"/>
      <line x1="390" y1="255" x2="215" y2="255" stroke="#b5482a" stroke-width="3.2" marker-end="url(#arr-accent)"/>

      ${callout(288, 177, 455, 152, 'Skrue gennem kilen', 'Karmen trækkes ikke skæv ved spænding', 'start', true)}
      ${callout(288, 255, 455, 245, 'Fast opklodsning ved hvert punkt', 'Sættes ved både top og bund', 'start')}
      `,
      'Trin 6 · Handling 3',
    ),
  );

  writeSvg(
    'vindue_taetning.svg',
    svgDoc(
      '4 · Tætn hele vejen rundt (ude og inde)',
      `
      <text class="lbl-sm" x="155" y="76" text-anchor="middle">UDVENDIGT</text>
      <text class="lbl-sm" x="385" y="76" text-anchor="middle">INDVENDIGT</text>

      <!-- Væg + isolering -->
      <rect class="wind" x="130" y="96" width="24" height="120"/>
      <rect class="iso-box" x="154" y="96" width="190" height="120"/>
      <line class="vapor" x1="348" y1="96" x2="348" y2="216"/>

      <!-- Karm -->
      <rect class="wood-light" x="175" y="246" width="150" height="72"/>
      <text class="lbl" x="250" y="286" text-anchor="middle">Karm</text>

      <!-- Komprimeringsbånd (udvendigt) -->
      <rect x="175" y="218" width="28" height="26" fill="#4b5563" stroke="#1f2937" stroke-width="1.6"/>
      <!-- Isoleringsstop i fuge -->
      <rect class="iso-box" x="205" y="218" width="118" height="26"/>

      <!-- Tape ude (vindspærre -> karm) -->
      <path class="tape" d="M142 178 L154 178 L154 256 L176 256 L176 268 L142 268 Z"/>
      <!-- Tape inde (dampbremse -> karm) -->
      <path class="tape" d="M324 256 L342 256 L342 178 L354 178 L354 268 L324 268 Z"/>

      ${callout(189, 231, 435, 134, 'Komprimeringsbånd (ude)', 'Tætner fuge mod vind og vand', 'start', true)}
      ${callout(148, 250, 435, 204, 'Tape til vindspærre', 'Udvendig vindtætning rundt om karmen', 'start', true)}
      ${callout(348, 250, 435, 278, 'Tape til dampbremse', 'Indvendig lufttætning mod varm side', 'start', true)}
      `,
      'Trin 6 · Handling 4',
    ),
  );

  writeSvg(
    'vindue_inddaekning.svg',
    svgDoc(
      '5 · Lister og inddækning ude og inde',
      `
      <text class="lbl-sm" x="155" y="76" text-anchor="middle">UDVENDIGT</text>
      <text class="lbl-sm" x="385" y="76" text-anchor="middle">INDVENDIGT</text>

      <!-- Væg -->
      <rect class="wind" x="135" y="96" width="22" height="122"/>
      <rect class="iso-box" x="157" y="96" width="185" height="122"/>
      <line class="vapor" x1="346" y1="96" x2="346" y2="218"/>

      <!-- Karm + glas -->
      <rect class="wood-light" x="178" y="238" width="144" height="68"/>
      <rect x="232" y="306" width="36" height="36" fill="#d9eef8" stroke="#226491" stroke-width="1.5"/>

      <!-- Inddækning ude (fremhævet) -->
      <path class="wood-hi" d="M118 190 L135 190 L135 256 L178 256 L178 272 L118 272 Z"/>
      <!-- Inddækning inde (fremhævet) -->
      <path class="wood-hi" d="M348 190 L368 190 L368 272 L322 272 L322 256 L348 256 Z"/>

      ${callout(126, 232, 435, 165, 'Udvendig inddækning', 'Beskytter fuge og tape mod regn og sol', 'start', true)}
      ${callout(362, 232, 435, 248, 'Indvendig gerigt / liste', 'Giver pæn afslutning mod vægfladen', 'start', true)}
      `,
      'Trin 6 · Handling 5',
    ),
  );
}

// ─── TRIN 7: TAG (ensidigt tagfald 5,12°, høj front -> lav bag, INGEN rygning) ─
function tagSection(highlight) {
  const m = (k) => (highlight && highlight !== k ? ' muted' : '');
  // Høj forvæg til venstre, lav bagvæg til højre (5,12° ensidigt tagfald)
  return `
    <text class="lbl-sm" x="115" y="74" text-anchor="middle">HØJ FORKANT</text>
    <text class="lbl-sm" x="455" y="74" text-anchor="middle">LAV BAGKANT (fald 5,12°)</text>
    <g transform="translate(80, 128) rotate(5.12)">
      <!-- Tagdækning -->
      <g class="${m('daekning')}">
        <path d="M-8 0 L396 0 L396 14 L-8 14 Z" class="${highlight === 'daekning' ? 'wood-hi' : 'steel'}"/>
      </g>
      <!-- Taglægter 38 x 73 mm (på tværs) -->
      <g class="${m('laegter')}">
        ${timberBox(16, 14, 42, 24, highlight === 'laegter' ? 'wood-hi' : 'wood')}
        ${timberBox(128, 14, 42, 24, highlight === 'laegter' ? 'wood-hi' : 'wood')}
        ${timberBox(240, 14, 42, 24, highlight === 'laegter' ? 'wood-hi' : 'wood')}
        ${timberBox(342, 14, 42, 24, highlight === 'laegter' ? 'wood-hi' : 'wood')}
      </g>
      <!-- Afstandsliste 25 x 50 mm langs spær (ventilationsspalte) -->
      <g class="${m('afstand')}">
        <rect class="${highlight === 'afstand' ? 'wood-hi' : 'wood-light'}" x="0" y="38" width="388" height="20"/>
        <path class="air" d="M368 48 L22 48"/>
      </g>
      <!-- Diffusionsåbent undertag -->
      <g class="${m('undertag')}">
        <line x1="-6" y1="62" x2="394" y2="62" stroke="${highlight === 'undertag' ? '#3f613b' : '#226491'}" stroke-width="4.5"/>
      </g>
      <!-- Spær 45 x 195 mm -->
      <rect class="wood" x="0" y="66" width="388" height="72"/>
      <text class="lbl-sm" x="194" y="108" text-anchor="middle">Tagspær (45 × 195 mm)</text>
    </g>
  `;
}

function buildTag() {
  writeSvg(
    'tag_opbygning.svg',
    svgDoc(
      'Overblik · Ensidigt tag med ventileret opbygning',
      `
      ${tagSection(null)}
      ${callout(468, 168, 515, 108, 'Tagdækning', 'Leder regn mod lav bagkant', 'start')}
      ${callout(455, 192, 515, 164, 'Taglægter (38 × 73 mm)', 'På tværs af spærene', 'start')}
      ${callout(455, 214, 515, 220, 'Afstandslister (25 × 50 mm)', 'Ventileret luftspalte langs spær', 'start', true)}
      ${callout(455, 232, 515, 276, 'Diffusionsåbent undertag', 'Oven på spærene', 'start')}
      <rect x="495" y="302" width="288" height="66" rx="8" fill="#f3ebdf" stroke="#d6bb98" stroke-width="1.4"/>
      <text class="lbl-sm" x="508" y="324">Ét samlet tagfald (5,12°), front til bag.</text>
      <text class="lbl-sm" x="508" y="343">I dette hus: trapezplader på</text>
      <text class="lbl-sm" x="508" y="359">38 × 73 mm taglægter.</text>
      `,
      'Trin 7 · Ensidigt fald',
    ),
  );

  writeSvg(
    'tag_undertag.svg',
    svgDoc(
      '1 · Undertag med overlæg i faldets retning',
      `
      <!-- To baner undertag med overlæg fra lav bagkant op mod høj forkant -->
      <g transform="translate(80, 128) rotate(5.12)">
        <rect class="wood" x="0" y="88" width="388" height="62"/>
        <!-- Nederste bane (mod lav bagkant) -->
        <rect x="175" y="76" width="220" height="12" fill="#cfe0c8" stroke="#3f613b" stroke-width="2"/>
        <!-- Øverste bane (overlapper ovenpå) -->
        <rect x="-8" y="64" width="242" height="12" fill="#9bc28f" stroke="#2f4d2c" stroke-width="2.2"/>
        <!-- Vandretning -->
        <path d="M70 50 L315 50" stroke="#2b6f96" stroke-width="2.4" marker-end="url(#arr-air)"/>
        <text class="lbl-blue" x="190" y="40" text-anchor="middle">Vand løber ned mod lav bagkant</text>
      </g>
      ${callout(290, 214, 510, 178, 'Øverste bane overlapper nederste', 'Vand ledes altid ud over samlingen', 'start', true)}
      ${callout(445, 240, 510, 256, 'Hæftes på spærene', 'Strammes jævnt inden afstandslister', 'start')}
      `,
      'Trin 7 · Handling 1',
    ),
  );

  writeSvg(
    'tag_afstandsliste.svg',
    svgDoc(
      '2 · Afstandslister langs spærene giver luftspalte',
      `
      ${tagSection('afstand')}
      ${callout(445, 214, 510, 178, 'Afstandsliste (25 × 50 mm)', 'Lægges langs hvert spær over undertaget', 'start', true)}
      ${callout(270, 196, 510, 256, 'Ventileret luftspalte', 'Luft stiger fra bagkant til forkant', 'start')}
      `,
      'Trin 7 · Handling 2',
    ),
  );

  writeSvg(
    'tag_laegter.svg',
    svgDoc(
      '3 · Taglægter på tværs til tagdækningen',
      `
      ${tagSection('laegter')}
      ${callout(440, 192, 510, 178, 'Taglægter (38 × 73 mm)', 'Skrues på tværs oven på afstandslisterne', 'start', true)}
      ${callout(230, 170, 510, 256, 'Lægteafstand efter tagdækning', 'Følg leverandørens anvisning for pladerne', 'start')}
      `,
      'Trin 7 · Handling 3',
    ),
  );

  writeSvg(
    'tag_daekning.svg',
    svgDoc(
      '4 · Læg tagdækningen nedefra og op',
      `
      <g transform="translate(80, 140) rotate(5.12)">
        <rect class="wood" x="0" y="88" width="388" height="54"/>
        ${timberBox(20, 66, 40, 22, 'wood-light')}
        ${timberBox(132, 66, 40, 22, 'wood-light')}
        ${timberBox(244, 66, 40, 22, 'wood-light')}
        ${timberBox(342, 66, 40, 22, 'wood-light')}
        <!-- Nederste plade først -->
        <rect class="steel" x="180" y="50" width="216" height="16"/>
        <!-- Øverste plade lægges ovenpå -->
        <rect class="wood-hi" x="-8" y="34" width="234" height="16"/>
        <!-- Monteringsretning nedefra og op -->
        <path d="M350 18 L55 18" stroke="#3f613b" stroke-width="2.4" marker-end="url(#arr-green)"/>
        <text class="lbl-hi" x="200" y="9" text-anchor="middle">Montageretning: fra lav bagkant mod høj forkant</text>
      </g>
      ${callout(290, 196, 510, 188, 'Overlæg leder vandet udad', 'Øverste plade ligger over nederste', 'start', true)}
      ${callout(460, 232, 510, 266, 'Start ved den lave bagkant', 'Arbejd op mod den høje forkant', 'start')}
      `,
      'Trin 7 · Handling 4',
    ),
  );

  writeSvg(
    'tag_kanter.svg',
    svgDoc(
      '5 · Afslutning ved høj forkant og lav bagkant',
      `
      <g transform="translate(95, 148) rotate(5.12)">
        <rect class="wood" x="0" y="56" width="365" height="56"/>
        <rect class="wood-light" x="0" y="38" width="365" height="18"/>
        <rect class="steel" x="-4" y="24" width="374" height="14"/>
        <!-- Inddækning ved høj forkant (ingen rygning!) -->
        <path class="wood-hi" d="M-18 18 L34 18 L34 26 L-10 26 L-10 92 L-18 92 Z"/>
        <!-- Drypkant ved lav bagkant -->
        <path class="wood-hi" d="M342 22 L378 22 L384 52 L376 54 L371 30 L342 30 Z"/>
      </g>
      ${callout(86, 195, 22, 108, 'Høj forkant (vindskede/kantprofil)', 'Lukker toppen af det ensidige tag mod regn', 'start', true)}
      ${callout(465, 222, 515, 210, 'Lav bagkant (drypkant)', 'Leder vand fri af facaden', 'start', true)}
      ${callout(455, 248, 515, 290, 'Ventilationsåbning bevares', 'Med insektnet mod smådyr', 'start')}
      `,
      'Trin 7 · Handling 5',
    ),
  );
}

// ─── TRIN 8: YDERBEKLÆDNING (overblik + handling 1-5) ─────────────────────────
function facadeSection(highlight) {
  const m = (k) => (highlight && highlight !== k ? ' muted' : '');
  // Lodret snit: UDVENDIGT til venstre, VÆG til højre
  return `
    <text class="lbl-sm" x="155" y="72" text-anchor="middle">UDVENDIGT</text>
    <text class="lbl-sm" x="355" y="72" text-anchor="middle">VÆGKONSTRUKTION</text>

    <!-- Væg + vindspærre -->
    <rect class="iso-box" x="305" y="95" width="100" height="240"/>
    <text class="lbl-sm" x="355" y="218" text-anchor="middle">Væg</text>
    <g class="${m('vind')}">
      <rect class="${highlight === 'vind' ? 'wood-hi' : 'wind'}" x="277" y="95" width="28" height="240"/>
    </g>

    <!-- Lodret afstandsliste 25 x 50 mm -->
    <g class="${m('afstand')}">
      <rect class="${highlight === 'afstand' ? 'wood-hi' : 'wood'}" x="245" y="108" width="32" height="214"/>
    </g>

    <!-- Synlig luftspalte + luftstrøm mellem afstandsliste og brædder -->
    <g class="${m('vent')}">
      <rect x="209" y="108" width="36" height="214" fill="#eef6fa"/>
      <path class="air" d="M227 336 L227 86"/>
    </g>

    <!-- Facadebrædder (nedefra og op) -->
    <g class="${m('braedder')}">
      <rect class="${highlight === 'braedder' ? 'wood-hi' : 'wood-light'}" x="181" y="112" width="28" height="44"/>
      <rect class="${highlight === 'braedder' ? 'wood-hi' : 'wood-light'}" x="181" y="162" width="28" height="44"/>
      <rect class="${highlight === 'braedder' ? 'wood-hi' : 'wood-light'}" x="181" y="212" width="28" height="44"/>
      <rect class="${highlight === 'braedder' ? 'wood-hi' : 'wood-light'}" x="181" y="262" width="28" height="44"/>
    </g>
  `;
}

function buildFacade() {
  writeSvg(
    'facade_opbygning.svg',
    svgDoc(
      'Overblik · Ventileret yderbeklædning',
      `
      ${facadeSection(null)}
      ${callout(195, 184, 445, 130, 'Facadebrædder', 'Regnskærm monteret nedefra og op', 'start')}
      ${callout(261, 150, 445, 198, 'Lodret afstandsliste (25 × 50 mm)', 'Skaber luftspalte bag brædderne', 'start', true)}
      ${callout(291, 245, 445, 266, 'Hel, tapet vindspærre', 'Beskytter isoleringen bag spalten', 'start')}
      ${callout(227, 326, 445, 330, 'Åben for neden og for oven', 'Luft tørrer konstruktionen ud', 'start', true)}
      `,
      'Trin 8 · Overblik',
    ),
  );

  writeSvg(
    'facade_vindspaerre.svg',
    svgDoc(
      '1 · Kontrollér at vindspærren er hel og tapet',
      `
      ${facadeSection('vind')}
      <rect class="tape" x="275" y="194" width="32" height="14" rx="2"/>
      ${callout(291, 201, 445, 175, 'Vindspærre tjekkes før beklædning', 'Samlinger og skader tapes tæt', 'start', true)}
      ${callout(305, 280, 445, 255, 'Beskytter isoleringen', 'Ingen kold vind må trænge ind', 'start')}
      `,
      'Trin 8 · Handling 1',
    ),
  );

  writeSvg(
    'facade_afstandslister.svg',
    svgDoc(
      '2 · Lodrette afstandslister (25 × 50 mm)',
      `
      ${facadeSection('afstand')}
      ${callout(261, 210, 445, 175, 'Lodrette afstandslister (25 × 50 mm)', 'Skrues ind i vægreglerne pr. 60 cm', 'start', true)}
      ${callout(227, 280, 445, 255, 'Luftspalte bag beklædningen', 'Fugt kan løbe af og tørre væk', 'start')}
      `,
      'Trin 8 · Handling 2',
    ),
  );

  writeSvg(
    'facade_braedder.svg',
    svgDoc(
      '3 · Sæt facadebrædderne op nedefra og op',
      `
      <!-- Facade set forfra med brædder nedefra og op -->
      <rect class="wind" x="100" y="92" width="310" height="248"/>
      <!-- Lodrette afstandslister -->
      <rect class="wood" x="122" y="92" width="18" height="248"/>
      <rect class="wood" x="246" y="92" width="18" height="248"/>
      <rect class="wood" x="370" y="92" width="18" height="248"/>
      <!-- Brædder sat op nedefra -->
      <rect class="wood-hi" x="96" y="290" width="318" height="36"/>
      <rect class="wood-hi" x="96" y="246" width="318" height="36"/>
      <rect class="wood-hi" x="96" y="202" width="318" height="36"/>
      <rect class="wood-light" x="96" y="158" width="318" height="36" stroke-dasharray="6 4"/>
      <!-- Retningspil opad -->
      <line x1="74" y1="322" x2="74" y2="162" stroke="#3f613b" stroke-width="2.6" marker-end="url(#arr-green)"/>
      <text class="lbl-hi" x="64" y="246" text-anchor="end">Op</text>

      ${callout(414, 264, 465, 175, 'Monteres nedefra og op', 'Kontrollér løbende med vaterpas', 'start', true)}
      ${callout(414, 240, 465, 250, 'Jævn fuge / afstand', 'Brug afstandsklods mellem brædderne', 'start')}
      ${callout(379, 220, 465, 316, 'Skrues i afstandslisterne', 'Brug rustfrie skruer eller søm', 'start')}
      `,
      'Trin 8 · Handling 3',
    ),
  );

  writeSvg(
    'facade_ventilation.svg',
    svgDoc(
      '4 · Luftåbning for neden og for oven',
      `
      ${facadeSection('vent')}
      <rect x="209" y="90" width="36" height="18" fill="#eef6fa" stroke="#2b6f96" stroke-width="1.6" stroke-dasharray="4 3"/>
      <rect x="209" y="322" width="36" height="18" fill="#eef6fa" stroke="#2b6f96" stroke-width="1.6" stroke-dasharray="4 3"/>
      ${callout(245, 99, 445, 138, 'Åben udluftning for oven', 'Varm, fugtig luft slipper ud', 'start', true)}
      ${callout(227, 210, 445, 215, 'Fri luftspalte hele vejen', 'Må ikke lukkes af isolering eller fugemasse', 'start')}
      ${callout(245, 331, 445, 294, 'Åben indtagning for neden', 'Gerne med insektnet mod mus og hvepse', 'start', true)}
      `,
      'Trin 8 · Handling 4',
    ),
  );

  writeSvg(
    'facade_hjoerne.svg',
    svgDoc(
      '5 · Hjørne- og afslutningslister (set oppefra)',
      `
      <!-- Vandret snit i udvendigt hjørne -->
      <rect class="iso-box" x="215" y="165" width="180" height="165"/>
      <text class="lbl-sm" x="305" y="252" text-anchor="middle">Væghjørne</text>
      <!-- Vindspærre -->
      <rect class="wind" x="193" y="143" width="202" height="22"/>
      <rect class="wind" x="193" y="165" width="22" height="165"/>
      <!-- Luftspalte bag facadebrædder -->
      <rect x="163" y="205" width="30" height="125" fill="#eef6fa"/>
      <rect x="255" y="113" width="140" height="30" fill="#eef6fa"/>
      <!-- Afstandslister -->
      <rect class="wood" x="163" y="175" width="30" height="30"/>
      <rect class="wood" x="225" y="113" width="30" height="30"/>
      <!-- Facadebrædder -->
      <rect class="wood-light" x="139" y="165" width="24" height="165"/>
      <rect class="wood-light" x="215" y="89" width="180" height="24"/>
      <!-- Hjørnelister (fremhævet) -->
      <polygon class="wood-hi" points="117,67 225,67 225,89 139,89 139,175 117,175"/>

      ${callout(128, 78, 445, 135, 'Hjørneliste i to brædder', 'Dækker endetræ og lukker hjørnet pænt', 'start', true)}
      ${callout(178, 260, 445, 215, 'Luftspalte bag facaden', 'Bevares åben ved top og bund', 'start')}
      ${callout(310, 101, 445, 288, 'Facadebrædder', 'Slutter ind bag hjørnelisten', 'start')}
      `,
      'Trin 8 · Handling 5',
    ),
  );
}

// ─── TRIN 9: LERPUDS AF VÆGGE (overblik + handling 1-4, INGEN opfundet mm) ───
function pudsSection(highlight) {
  const m = (k) => (highlight && highlight !== k ? ' muted' : '');
  // Vandret snit i vægoverflade: træfiberplader -> armeringsvæv -> grundpuds -> finpuds
  return `
    <!-- To indvendige træfiberplader med samling i midten -->
    <rect class="wood-light" x="95" y="95" width="85" height="118"/>
    <rect class="wood-light" x="95" y="217" width="85" height="118"/>
    <line x1="95" y1="215" x2="180" y2="215" stroke="#b5482a" stroke-width="2.5"/>
    <text class="lbl-sm" x="137" y="158" text-anchor="middle">Plade</text>
    <text class="lbl-sm" x="137" y="280" text-anchor="middle">Plade</text>

    <!-- Grundpuds -->
    <g class="${m('grund')}">
      <rect class="${highlight === 'grund' ? 'wood-hi' : 'plaster-base'}" x="180" y="95" width="76" height="240"/>
    </g>

    <!-- Armeringsvæv over pladesamlingen -->
    <g class="${m('vaev')}">
      <rect x="192" y="150" width="22" height="130" fill="url(#mesh)" stroke="${highlight === 'vaev' ? '#3f613b' : '#85583c'}" stroke-width="${highlight === 'vaev' ? '2.4' : '1.4'}"/>
    </g>

    <!-- Finpuds -->
    <g class="${m('fin')}">
      <rect class="${highlight === 'fin' ? 'wood-hi' : 'plaster-fin'}" x="256" y="95" width="44" height="240"/>
    </g>
    <text class="lbl-sm" x="348" y="218" text-anchor="middle">Indvendigt rum</text>
  `;
}

function buildPuds() {
  writeSvg(
    'puds_opbygning.svg',
    svgDoc(
      'Overblik · Lerpuds i lag over pladesamlinger',
      `
      ${pudsSection(null)}
      ${callout(137, 215, 435, 126, 'Pladesamling', 'Rene, faste indvendige plader', 'start')}
      ${callout(203, 195, 435, 190, 'Armeringsvæv', 'Indlejres over samlinger og hjørner', 'start', true)}
      ${callout(236, 250, 435, 254, 'Grundpuds', 'Bærende, udjævnende lerlag', 'start')}
      ${callout(282, 300, 435, 318, 'Finpuds', 'Glattet eller filtset slutlag', 'start', true)}
      `,
      'Trin 9 · Overblik',
    ),
  );

  writeSvg(
    'puds_forberedelse.svg',
    svgDoc(
      '1 · Dæk af og klargør underlaget',
      `
      <!-- Væg med vindueskarm + gulvafdækning -->
      <rect class="wood-light" x="100" y="88" width="290" height="214"/>
      <line x1="245" y1="88" x2="245" y2="302" stroke="#9d7a58" stroke-width="1.4" stroke-dasharray="5 4"/>
      <!-- Vindueskarm afdækket -->
      <rect x="278" y="128" width="84" height="96" fill="#d9eef8" stroke="#5b3d2f" stroke-width="2"/>
      <rect x="272" y="122" width="96" height="108" fill="none" stroke="#d65a31" stroke-width="5"/>
      <!-- Gulv + afdækning -->
      <rect class="wood" x="85" y="302" width="320" height="26"/>
      <rect class="wood-hi" x="85" y="294" width="320" height="10" rx="2"/>

      ${callout(368, 176, 450, 152, 'Afdækning af karme', 'Tape langs vinduer og døre før puds', 'start', true)}
      ${callout(180, 190, 450, 224, 'Rene, faste plader', 'Støvsug og tjek skruer før du pudser', 'start')}
      ${callout(360, 299, 450, 296, 'Afdækning af gulvet', 'Beskytter gulvet mod stænk og spild', 'start', true)}
      `,
      'Trin 9 · Handling 1',
    ),
  );

  writeSvg(
    'puds_armeringsvaev.svg',
    svgDoc(
      '2 · Armeringsvæv over pladesamlinger og hjørner',
      `
      ${pudsSection('vaev')}
      ${callout(203, 215, 435, 175, 'Armeringsvæv over samlingen', 'Overlapper godt på begge sider af fugen', 'start', true)}
      ${callout(180, 215, 435, 255, 'Forebygger revner', 'Lægges også i indvendige hjørner', 'start')}
      `,
      'Trin 9 · Handling 2',
    ),
  );

  writeSvg(
    'puds_grundpuds.svg',
    svgDoc(
      '3 · Påfør grundpuds i et jævnt lag',
      `
      ${pudsSection('grund')}
      ${callout(225, 200, 435, 175, 'Grundpuds i jævnt lag', 'Dækker plader og armeringsvæv helt', 'start', true)}
      ${callout(256, 265, 435, 255, 'Lad laget trække', 'Giver fast bund inden finpudsen lægges på', 'start')}
      `,
      'Trin 9 · Handling 3',
    ),
  );

  writeSvg(
    'puds_finpuds.svg',
    svgDoc(
      '4 · Finpuds glattes eller filtses til slut',
      `
      ${pudsSection('fin')}
      ${callout(280, 190, 435, 175, 'Finpuds oven på grundpuds', 'Glattes med stålbræt eller filtses med svamp', 'start', true)}
      ${callout(280, 275, 435, 255, 'Diffusionsåben overflade', 'Tørrer langsomt uden træk og høj varme', 'start')}
      `,
      'Trin 9 · Handling 4',
    ),
  );
}

buildBundrem();
buildSpaer();
buildGulv();
buildLoft();
buildVaegge();
buildVinduer();
buildTag();
buildFacade();
buildPuds();

console.log('Generated 43 guide illustrations in', OUT_DIR);
