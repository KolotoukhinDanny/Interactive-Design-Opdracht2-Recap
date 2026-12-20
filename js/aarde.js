'use strict';

// ===== Pixelaarde op het LED-raster (slaapschermen) =====
// De aarde, zon en maan zijn geen afbeeldingen die draaien, maar LED-puntjes op hetzelfde
// raster als de achtergrond (7px bolletjes om de 9px). Elk frame rekenen we per LED-puntje uit
// welke kleur er "onder" ligt na de draaiing, en kleuren we dat puntje in. Zo blijft alles
// op het raster staan, zoals een echt LED-scherm.
// Klok: het balkje van het actieve scherm (verstrekenTijd), dus pauzeert mee.

// Figma (Instagram story - 16): aarde 1323 x 1323 op (-121.5, 1369.5), middelpunt (540, 2031).
// Aarde draait 1x per 20 s tegen de klok in, zon en maan 2x per 20 s met de klok mee.
const AARDE_RONDE = 20; // seconden
const AARDE_MIDDEN = { x: 540, y: 2031 };
const AARDE_HOEK = { x: -121.5, y: 1369.5 };
const AARDE_BLOK = 27; // de aarde bestaat uit blokken van 3 x 3 LED-puntjes
const BAAN_HOEK = { x: -300, y: 1191 }; // linkerbovenhoek van de baan (1680 x 1680)
const ZON_POS = { x: 781.5, y: -58.5 }; // binnen de baan
const MAAN_POS = { x: 799.5, y: 1639.5 };
const LED_STAP = 9;
const LED_STRAAL = 3.5;
const LED_START = { x: 4.5, y: 6 }; // middelpunt van het eerste LED-puntje
const AARDE_BOVEN = 1125; // het canvas begint hier (alles daarboven blijft leeg)
const AARDE_GLOED = 8; // px vervaging voor de gloed

const AARDE_KLEUREN = { o: '#0ff', l: '#39ff14', i: '#fff', z: '#ffd60a', m: '#e6e6f5' };

// Kaart van de aarde (Figma "Ocean", "Land", "Ice cap"): o = oceaan, l = land, i = ijs, . = leeg
const AARDE_KAART = [
  "..................ooooooooooooo..................",
  "...............ooooooooooooooooooo...............",
  ".............ooooooooooooooooooooooo.............",
  "...........ooooooooooooooooooooooooooo...........",
  "..........ooooooooooooooooooooooooooooo..........",
  "........ooooooooooooooooooooooooooooooooo........",
  ".......ooooooooooooooooooooooooooooooooooo.......",
  "......ooooooooooooooooooooooooooooooooooooo......",
  ".....ooooooooooooooooooooooooooooooooooooooo.....",
  ".....oooooooooooooooooooooooooooooollllooooo.....",
  "....ooooooooooooooooooooooooolloooolooolooooo....",
  "...ooooooooooooooooloooooooolllooolooooolooooo...",
  "...ooooooooooooooolllooooolllooooolllllllooooo...",
  "..oooooooooooooooollloooollllllooollllllloolloo..",
  "..oooollllooooooolllllollllllllllllllllllollllo..",
  ".ooollllllllllllllllllooollllllllllllllllllllloo.",
  ".oolllllllllllllllllllooooollllllllllllllllllllo.",
  ".oollllllllllllllllloooooooollllllllllllllllllll.",
  "olllllllllllllllllooooooooooollllllllllllllllllll",
  "ollllllllllllllllloooooiiioololllllllllllllllllll",
  "ollllllllllllllllllooiiiiiiioolllllllllllllllllll",
  "llllllllllllllllllooiiiiiiiiioollllllllllllllllll",
  "oollllllllllllllloloiiiiiiiiiolllllllllllllllllll",
  "loolllllllllllllllliiiiiiiiiiillllllllllllllllllo",
  "lollllllllloolllllliiiiiiiiiiiolllllllllllllllllo",
  "loollllllloooollllliiiiiiiiiiioollllllllllllllllo",
  "ooollllllloooooolooliiiiiiiiiooollllllllllllllllo",
  "oolllllllllllolllooliiiiiiiiiooollllllllllllllllo",
  "oooolllllllllollooolliiiiiiioololllllllllllllllll",
  "olooolllllllloooolllllliiioooooolllllllllllllllll",
  "loooooollllllooolllllloooooooooolllllllllllllllll",
  ".ooooooolllloooollllllooooooooolllllllllllllllll.",
  ".ooooooolollooollllllooooooolllllllllllllllllllo.",
  ".looooooooloooooooooooooooollllllllllllllllllloo.",
  "..oooooooolooooooooollooooolllllllllllllllllloo..",
  "..oooooooooooooooooooooooollolllllllllllllllloo..",
  "...ooooooooooooooooooooooolllolllllllloolllloo...",
  "...ooooooooooooooooooooooollollllllllllllllllo...",
  "....ooooooooooooooooooolooloolllllllllllllllo....",
  ".....ooooooooooooooooolllolllllllloollllllll.....",
  ".....oooooooooooooooooollllllllllollllllllll.....",
  "......oooooooooooooooooollllllllllllollllll......",
  ".......ooooooooooooooooolllllolloooollllll.......",
  "........ooooooooooooollllooooooooolllllll........",
  "..........oooooooooooolloolloooolllllll..........",
  "...........oooooooooolllllllllllllllll...........",
  ".............ooooollllllllllllllllll.............",
  "...............oolllllllllllllllll...............",
  "..................lllllllllllll.................."
];

const ZON_KAART = [
  "......x......",
  "......x......",
  "..x.......x..",
  ".....xxx.....",
  "....xxxxx....",
  "...xxxxxxx...",
  "xx.xxxxxxx.xx",
  "...xxxxxxx...",
  "....xxxxx....",
  ".....xxx.....",
  "..x.......x..",
  "......x......",
  "......x......"
];
const MAAN_KAART = [
  "...xx...",
  ".xxx....",
  ".xx.....",
  "xxx.....",
  "xxx.....",
  "xxxx....",
  ".xxxx...",
  ".xxxxxxx",
  "...xxx.."
];

const aardeCanvassen = [...document.querySelectorAll('.aarde__canvas')];
const aardeHulp = document.createElement('canvas'); // tekenen zonder gloed, daarna 2x op het echte canvas

function kaartKleur(kaart, x, y, celGrootte, letter) {
  const kolom = Math.floor(x / celGrootte);
  const rij = Math.floor(y / celGrootte);
  if (rij < 0 || rij >= kaart.length || kolom < 0 || kolom >= kaart[rij].length) return null;
  const teken = kaart[rij][kolom];
  if (teken === '.') return null;
  return letter || teken;
}

// Draai punt (x, y) rond middelpunt m over hoek a (radialen)
function draai(x, y, m, a) {
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const dx = x - m.x;
  const dy = y - m.y;
  return { x: m.x + dx * cos - dy * sin, y: m.y + dx * sin + dy * cos };
}

function tekenAarde(canvas, seconden) {
  const breedte = canvas.clientWidth;
  if (!breedte) return;
  const dpr = window.devicePixelRatio || 1;
  const schaal = (breedte * dpr) / 1080;
  const w = Math.round(1080 * schaal);
  const h = Math.round((1920 - AARDE_BOVEN) * schaal);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  aardeHulp.width = w;
  aardeHulp.height = h;

  const aardeHoek = (-2 * Math.PI * seconden) / AARDE_RONDE; // tegen de klok in
  const baanHoek = (2 * 2 * Math.PI * seconden) / AARDE_RONDE; // 2x zo snel, met de klok mee

  // Per kleur één pad: veel sneller dan elk puntje apart vullen
  const paden = {};
  for (const letter in AARDE_KLEUREN) paden[letter] = new Path2D();

  const eersteRij = Math.ceil((AARDE_BOVEN - LED_START.y) / LED_STAP);
  for (let rij = eersteRij; LED_START.y + rij * LED_STAP < 1920 + LED_STAP; rij++) {
    const y = LED_START.y + rij * LED_STAP;
    for (let kolom = 0; kolom < 120; kolom++) {
      const x = LED_START.x + kolom * LED_STAP;

      // Zon en maan liggen vóór de aarde
      const inBaan = draai(x, y, AARDE_MIDDEN, -baanHoek); // terugdraaien naar de beginstand
      const bx = inBaan.x - BAAN_HOEK.x;
      const by = inBaan.y - BAAN_HOEK.y;
      let letter =
        kaartKleur(ZON_KAART, bx - ZON_POS.x, by - ZON_POS.y, LED_STAP, 'z') ||
        kaartKleur(MAAN_KAART, bx - MAAN_POS.x, by - MAAN_POS.y, LED_STAP, 'm');

      if (!letter) {
        const inAarde = draai(x, y, AARDE_MIDDEN, -aardeHoek);
        letter = kaartKleur(AARDE_KAART, inAarde.x - AARDE_HOEK.x, inAarde.y - AARDE_HOEK.y, AARDE_BLOK);
      }
      if (!letter) continue;

      const pad = paden[letter];
      const py = y - AARDE_BOVEN;
      pad.moveTo(x + LED_STRAAL, py);
      pad.arc(x, py, LED_STRAAL, 0, Math.PI * 2);
    }
  }

  const hulp = aardeHulp.getContext('2d');
  hulp.setTransform(schaal, 0, 0, schaal, 0, 0);
  for (const letter in paden) {
    hulp.fillStyle = AARDE_KLEUREN[letter];
    hulp.fill(paden[letter]);
  }

  // Eerst een vervaagde kopie (gloed), dan de scherpe puntjes erover
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.filter = `blur(${AARDE_GLOED * schaal}px)`;
  ctx.globalAlpha = 0.6;
  ctx.drawImage(aardeHulp, 0, 0);
  ctx.filter = 'none';
  ctx.globalAlpha = 1;
  ctx.drawImage(aardeHulp, 0, 0);
}

// Opnieuw tekenen heeft pas zin als de puntjes verspringen: aan de rand van de aarde
// gebeurt dat ongeveer om de 40 ms. Gepauzeerd = zelfde tijd = niets te doen.
const AARDE_MIN_STAP = 0.04; // seconden
let aardeLaatste = { canvas: null, t: -1 };

function aardeLus() {
  const canvas = aardeCanvassen.find((c) => schermen[huidigScherm].contains(c));
  if (canvas && !stage.hidden) {
    // Elk scherm begint waar het vorige ongeveer stopte (data-start in seconden)
    const start = Number(canvas.dataset.start) || 0;
    const t = minderBeweging.matches ? start : start + verstrekenTijd() / 1000;
    const anderCanvas = canvas !== aardeLaatste.canvas || canvas.width !== Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
    if (anderCanvas || Math.abs(t - aardeLaatste.t) >= AARDE_MIN_STAP) {
      tekenAarde(canvas, t);
      aardeLaatste = { canvas, t };
    }
  }
  requestAnimationFrame(aardeLus);
}
requestAnimationFrame(aardeLus);
