'use strict';

// ===== Instellingen =====
const TIK_MAX_MS = 200; // korter = tik (navigeren), langer = ingedrukt houden (pauze)
const ZONE_TERUG = 0.3; // linkse 30% gaat terug, de rest gaat verder

// Muziek
const MUZIEK_VOLUME = 0.2; // zacht op de achtergrond

// Quizgeluiden (Web Audio): kort en zacht
const GELUID_VOLUME = 0.15;
const GELUID_JUIST = [
  { freq: 660, start: 0, duur: 0.12 }, // twee stijgende tonen
  { freq: 990, start: 0.1, duur: 0.18 },
];
const GELUID_FOUT = [{ freq: 440, naar: 220, start: 0, duur: 0.2 }]; // één dalende toon
const GELUID_GOLF = 'sine';

// ===== Elementen =====
const stage = document.querySelector('.stage');
const schermen = [...document.querySelectorAll('.screen')];
const progress = document.querySelector('.progress');

// ===== Status =====
let huidigScherm = 0;
const beantwoord = new Set(); // indexen van interactieve schermen die al een antwoord kregen
let wachtOpAntwoord = false; // balkje is vol, maar het interactieve scherm wacht nog op een antwoord
let indrukStart = null; // tijdstip van pointerdown, null = niet ingedrukt

// Media die mee pauzeren (Stap 4: muziek, Lottie-animaties)
const muziek = document.querySelector('audio.muziek');
const lottieAnimaties = []; // push hier je Lottie-instanties in

// ===== Stap 2: voortgangsbalkjes aanmaken (één per scherm) =====
const balkjes = schermen.map(() => {
  const balk = document.createElement('span');
  balk.className = 'progress__balk';
  const vulling = document.createElement('span');
  vulling.className = 'progress__vulling';
  balk.append(vulling);
  progress.append(balk);
  return balk;
});

// ===== Stap 1: één functie die het juiste scherm toont =====
function toonScherm(i) {
  // Begrenzen: niet vóór scherm 0, niet na het laatste
  huidigScherm = Math.max(0, Math.min(i, schermen.length - 1));
  wachtOpAntwoord = false;

  schermen.forEach((scherm, index) => {
    const actief = index === huidigScherm;
    scherm.classList.toggle('is-actief', actief);
    scherm.setAttribute('aria-hidden', String(!actief));
  });

  balkjes.forEach((balk, index) => {
    balk.classList.toggle('is-klaar', index < huidigScherm);
    balk.classList.remove('is-actief');
  });

  // Actief balkje herstarten vanaf 0 (ook bij teruggaan)
  const actieveBalk = balkjes[huidigScherm];
  const duur = Number(schermen[huidigScherm].dataset.duur) || 5000;
  actieveBalk.style.setProperty('--duur', `${duur}ms`);
  void actieveBalk.offsetWidth; // reflow forceren zodat de animatie echt opnieuw start
  actieveBalk.classList.add('is-actief');
}

function volgende() {
  if (huidigScherm < schermen.length - 1) toonScherm(huidigScherm + 1);
}

// Interactieve schermen: pas verder na een antwoord (ook niet via tikken of pijltjes)
function magVerder() {
  const scherm = schermen[huidigScherm];
  return !('interactief' in scherm.dataset) || beantwoord.has(huidigScherm);
}

function vorige() {
  toonScherm(huidigScherm - 1);
}

// ===== Stap 3: automatisch doorlopen, gestuurd door het balkje (één klok) =====
progress.addEventListener('animationend', (e) => {
  // Alleen het balkje van het huidige scherm telt (oude events negeren)
  if (e.animationName !== 'vul') return;
  if (e.target.parentElement !== balkjes[huidigScherm]) return;

  if (!magVerder()) {
    wachtOpAntwoord = true; // interactieve schermen lopen pas door na een antwoord
    return;
  }
  volgende();
});

// Roep dit aan vanuit een interactief scherm zodra de gebruiker geantwoord heeft
function markeerBeantwoord() {
  beantwoord.add(huidigScherm);
  if (wachtOpAntwoord) volgende();
}

// ===== Stap 3: pauzeren =====
let muziekLiep = false;
let gepauzeerdMetKnop = false; // pauzeknop staat aan: loslaten na ingedrukt houden hervat niet

function pauzeer() {
  if (stage.classList.contains('is-gepauzeerd')) return; // al gepauzeerd
  stage.classList.add('is-gepauzeerd');
  muziekLiep = muziek ? !muziek.paused : false;
  muziek?.pause();
  lottieAnimaties.forEach((anim) => anim.pause());
}

function hervat() {
  if (gepauzeerdMetKnop) return;
  stage.classList.remove('is-gepauzeerd');
  if (muziekLiep) muziek?.play();
  lottieAnimaties.forEach((anim) => anim.play());
}

// ===== Stap 5: zichtbare pauzeknop (WCAG 2.2.2) =====
const pauzeKnop = document.querySelector('.pauze-knop');

pauzeKnop.addEventListener('click', () => {
  gepauzeerdMetKnop = !gepauzeerdMetKnop;
  if (gepauzeerdMetKnop) pauzeer();
  else hervat();
  pauzeKnop.setAttribute('aria-pressed', String(gepauzeerdMetKnop));
  pauzeKnop.setAttribute('aria-label', gepauzeerdMetKnop ? 'Verder afspelen' : 'Pauzeren');
});

// ===== Tikken en ingedrukt houden =====
function isBediening(target) {
  // Knoppen (mute, pauze, antwoorden) zitten buiten de tikzones
  return target.closest('button, a, input, select, textarea, label');
}

stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || isBediening(e.target)) return;
  indrukStart = performance.now();
  pauzeer();
});

stage.addEventListener('pointerup', (e) => {
  if (indrukStart === null) return;
  const duur = performance.now() - indrukStart;
  indrukStart = null;
  hervat();

  if (duur >= TIK_MAX_MS) return; // ingedrukt gehouden: niet navigeren

  const rect = stage.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  if (x < ZONE_TERUG) vorige();
  else if (magVerder()) volgende();
});

function annuleerIndruk() {
  if (indrukStart === null) return;
  indrukStart = null;
  hervat();
}

stage.addEventListener('pointerleave', annuleerIndruk);
stage.addEventListener('pointercancel', annuleerIndruk);
stage.addEventListener('contextmenu', (e) => e.preventDefault());

// ===== Stap 1: pijltjestoetsen =====
document.addEventListener('keydown', (e) => {
  if (stage.hidden) return; // recap is dicht: Tab/Enter werken gewoon op de banner
  if (e.key === 'Escape') sluitRecap();
  if (e.key === 'ArrowRight' && magVerder()) volgende();
  if (e.key === 'ArrowLeft') vorige();
});

// ===== Schermen =====
// Knoppen met data-verder (Get started, Continue): beantwoorden het scherm en gaan verder
document.querySelectorAll('[data-verder]').forEach((knop) => {
  knop.addEventListener('click', () => {
    startMuziek();
    beantwoord.add(huidigScherm);
    volgende();
  });
});

// ===== Stap 4: muziek en dempen =====
let gedempt = false;
let muziekGestart = false;

if (muziek) {
  muziek.volume = MUZIEK_VOLUME;
}

// Browsers spelen pas geluid af na een klik: daarom start de muziek bij de klik op de banner
function startMuziek() {
  if (!muziek || muziekGestart) return;
  muziekGestart = true;
  muziek.muted = gedempt;
  if (stage.classList.contains('is-gepauzeerd')) {
    muziekLiep = true; // gepauzeerd: start pas bij hervatten
    return;
  }
  muziek.play().catch(() => {
    muziekGestart = false; // afspelen geweigerd: bij de volgende klik opnieuw proberen
  });
}

const geluidKnop = document.querySelector('.geluid-knop');
geluidKnop.addEventListener('click', () => {
  gedempt = !gedempt;
  if (muziek) muziek.muted = gedempt; // muziek loopt door, alleen stil
  geluidKnop.setAttribute('aria-pressed', String(gedempt));
});

// ===== Geluidseffecten (Web Audio) =====
// Eén AudioContext voor de hele pagina, pas aangemaakt bij de eerste klik
// (browsers laten geluid pas toe na een klik). Elke toon krijgt een nieuwe oscillator.
let audioCtx = null;

function geefAudioCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function speelTonen(tonen) {
  if (gedempt) return; // dempknop staat aan
  const ctx = geefAudioCtx();
  const nu = ctx.currentTime;

  tonen.forEach(({ freq, naar, start, duur }) => {
    const osc = ctx.createOscillator();
    const volume = ctx.createGain();
    const begin = nu + start;
    const einde = begin + duur;

    osc.type = GELUID_GOLF;
    osc.frequency.setValueAtTime(freq, begin);
    if (naar) osc.frequency.exponentialRampToValueAtTime(naar, einde); // dalende toon

    // Envelope vanaf 0.0001 (niet 0) zodat er geen klik hoorbaar is
    volume.gain.setValueAtTime(0.0001, begin);
    volume.gain.exponentialRampToValueAtTime(GELUID_VOLUME, begin + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, einde);

    osc.connect(volume).connect(ctx.destination);
    osc.start(begin);
    osc.stop(einde + 0.02);
  });
}

// ===== Quiz =====
// Na een keuze: juist antwoord blauw, fout antwoord grijs (zonder het juiste te verklappen).
// Het scherm gaat verder zodra de feedback-animatie van het gekozen antwoord klaar is
// (een CSS-animatie, dus ze pauzeert mee met ingedrukt houden of de pauzeknop).
document.querySelectorAll('.quiz').forEach((quiz) => {
  const knoppen = [...quiz.querySelectorAll('.quiz__antwoord')];
  const juist = quiz.querySelector('.quiz__antwoord[data-juist]');
  const feedback = quiz.querySelector('.quiz__feedback');
  let wachtOpFeedback = false;

  knoppen.forEach((knop) => {
    knop.addEventListener('click', () => {
      if (quiz.classList.contains('is-beantwoord')) return; // maar één keer antwoorden
      quiz.classList.add('is-beantwoord');
      // Fout: het juiste antwoord niet tonen, dat is voor het volgende scherm
      knop.classList.add(knop === juist ? 'is-juist' : 'is-fout');
      speelTonen(knop === juist ? GELUID_JUIST : GELUID_FOUT); // tegelijk met de feedback-animatie
      knoppen.forEach((k) => k.setAttribute('aria-pressed', String(k === knop)));
      feedback.textContent = knop === juist ? "That's right!" : `Not quite!`;
      beantwoord.add(schermen.indexOf(quiz));
      wachtOpFeedback = true;
    });
  });

  // Verder zodra de feedback-animatie van het gekozen antwoord klaar is
  quiz.addEventListener('animationend', (e) => {
    if (!['quiz-juist', 'quiz-fout', 'quiz-stil'].includes(e.animationName)) return;
    if (!wachtOpFeedback || schermen[huidigScherm] !== quiz) return;
    wachtOpFeedback = false;
    volgende();
  });
});

// ===== Einde: SHARE-knop =====
// Deelt de recap via het deelmenu van het toestel; anders wordt de link gekopieerd.
const deelKnop = document.querySelector('.einde__deel');
if (deelKnop) {
  const labels = deelKnop.querySelectorAll('.knop__label');
  const zetLabel = (tekst) => labels.forEach((label) => (label.textContent = tekst));

  deelKnop.addEventListener('click', async () => {
    const gegevens = { title: 'My 2026 Recap', text: 'Check out my 2026 recap!', url: location.href };
    try {
      if (navigator.share) {
        await navigator.share(gegevens);
      } else {
        await navigator.clipboard.writeText(location.href);
        zetLabel('LINK COPIED');
        setTimeout(() => zetLabel('SHARE'), 2000);
      }
    } catch (fout) {
      // Delen geannuleerd: niets doen
    }
  });
}

// ===== Tellers (count-up) =====
// Gebruikt de tijd van het actieve balkje als klok: pauzeert dus mee
// en begint opnieuw vanaf 0 als je terugkomt op het scherm.
const minderBeweging = matchMedia('(prefers-reduced-motion: reduce)');

function formatGetal(n) {
  // 3275875 -> "3. 275. 875" (zoals in Figma)
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '. ');
}

function verstrekenTijd() {
  const anim = balkjes[huidigScherm].firstElementChild.getAnimations()[0];
  return anim ? Number(anim.currentTime) : 0;
}

// Teller die items telt (bv. landen): telt hoeveel items hun --t al voorbij zijn.
// Gebruikt dezelfde klok (het balkje), dus pauzeert mee en begint opnieuw bij 0.
function updateItemTellers(t) {
  schermen[huidigScherm].querySelectorAll('[data-tel-items]').forEach((el) => {
    const items = schermen[huidigScherm].querySelectorAll(el.dataset.telItems);
    let aantal = 0;
    items.forEach((item) => {
      const start = parseFloat(item.style.getPropertyValue('--t')) * 1000 || 0;
      if (minderBeweging.matches || t >= start) aantal++;
    });
    if (el.textContent !== String(aantal)) el.textContent = aantal;
  });
}

function updateTellers() {
  updateItemTellers(verstrekenTijd());
  const tellers = schermen[huidigScherm].querySelectorAll('[data-teller]');
  if (tellers.length) {
    const t = verstrekenTijd();
    tellers.forEach((el) => {
      const doel = Number(el.dataset.teller);
      let waarde = doel; // minder beweging: meteen het eindgetal
      if (!minderBeweging.matches) {
        const start = Number(el.dataset.tellerStart) || 0;
        const duur = Number(el.dataset.tellerDuur) || 2000;
        const p = Math.min(Math.max((t - start) / duur, 0), 1);
        waarde = doel * p ** 3; // ease-in: traag beginnen, dan steeds sneller
      }
      const tekst = formatGetal(waarde);
      if (el.textContent !== tekst) el.textContent = tekst;
    });
  }
  requestAnimationFrame(updateTellers);
}
requestAnimationFrame(updateTellers);

// ===== Stap 6: instapbanner =====
// Klik op "GET STARTED": de knop groeit uit tot de recap (View Transition), de muziek start.
// Zonder View Transitions (of met minder beweging) faadt de recap gewoon in.
const banner = document.querySelector('.banner');
const bannerKnop = banner.querySelector('.intro__knop');
const sluitKnop = document.querySelector('.sluit-knop');

function wissel(update) {
  if (document.startViewTransition && !minderBeweging.matches) {
    document.startViewTransition(update);
  } else {
    update();
    stage.classList.remove('is-infaden');
    void stage.offsetWidth; // reflow: fade opnieuw starten
    stage.classList.add('is-infaden');
  }
}

// Alles terug naar het begin (ook de quizzen), zodat "opnieuw bekijken" echt opnieuw is
function resetStory() {
  beantwoord.clear();
  gepauzeerdMetKnop = false;
  stage.classList.remove('is-gepauzeerd');
  pauzeKnop.setAttribute('aria-pressed', 'false');
  pauzeKnop.setAttribute('aria-label', 'Pauzeren');
  document.querySelectorAll('.quiz').forEach((quiz) => {
    quiz.classList.remove('is-beantwoord');
    quiz.querySelectorAll('.quiz__antwoord').forEach((knop) => {
      knop.classList.remove('is-juist', 'is-fout');
      knop.removeAttribute('aria-pressed');
    });
    quiz.querySelector('.quiz__feedback').textContent = '';
  });
}

function openRecap() {
  resetStory();
  startMuziek(); // binnen de klik, anders blokkeert de browser het geluid
  wissel(() => {
    banner.hidden = true;
    stage.hidden = false;
    toonScherm(0);
    stage.focus(); // toetsenbord: focus gaat mee naar de story
  });
}

function sluitRecap() {
  // Muziek stopt en begint de volgende keer opnieuw vanaf het begin
  if (muziek) {
    muziek.pause();
    muziek.currentTime = 0;
  }
  muziekGestart = false;
  muziekLiep = false;
  wissel(() => {
    stage.hidden = true;
    banner.hidden = false;
    // "Bekijk opnieuw": zelfde knop, ander label
    bannerKnop.querySelectorAll('.knop__label').forEach((label) => (label.textContent = 'WATCH AGAIN ↻'));
    bannerKnop.focus(); // focus terug naar de banner
  });
}

bannerKnop.addEventListener('click', openRecap);
sluitKnop.addEventListener('click', sluitRecap);

// ===== Start =====
// De recap blijft dicht tot er op de banner geklikt wordt.
