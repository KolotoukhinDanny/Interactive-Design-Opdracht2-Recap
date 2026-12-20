"use strict";

// ===== Instellingen =====
const TIK_MAX_MS = 200; // korter = tik (navigeren), langer = ingedrukt houden (pauze)
const ZONE_TERUG = 0.3; // linkse 30% gaat terug, de rest gaat verder

// ===== Elementen =====
const stage = document.querySelector(".stage");
const schermen = [...document.querySelectorAll(".screen")];
const progress = document.querySelector(".progress");

// ===== Status =====
let huidigScherm = 0;
const beantwoord = new Set(); // indexen van interactieve schermen die al een antwoord kregen
let wachtOpAntwoord = false; // balkje is vol, maar het interactieve scherm wacht nog op een antwoord
let indrukStart = null; // tijdstip van pointerdown, null = niet ingedrukt

// Media die mee pauzeren (Stap 4: muziek, Lottie-animaties)
const muziek = document.querySelector("audio.muziek");
const lottieAnimaties = []; // push hier je Lottie-instanties in

// ===== Stap 2: voortgangsbalkjes aanmaken (één per scherm) =====
const balkjes = schermen.map(() => {
  const balk = document.createElement("span");
  balk.className = "progress__balk";
  const vulling = document.createElement("span");
  vulling.className = "progress__vulling";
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
    scherm.classList.toggle("is-actief", actief);
    scherm.setAttribute("aria-hidden", String(!actief));
  });

  balkjes.forEach((balk, index) => {
    balk.classList.toggle("is-klaar", index < huidigScherm);
    balk.classList.remove("is-actief");
  });

  // Actief balkje herstarten vanaf 0 (ook bij teruggaan)
  const actieveBalk = balkjes[huidigScherm];
  const duur = Number(schermen[huidigScherm].dataset.duur) || 5000;
  actieveBalk.style.setProperty("--duur", `${duur}ms`);
  void actieveBalk.offsetWidth; // reflow forceren zodat de animatie echt opnieuw start
  actieveBalk.classList.add("is-actief");
}

function volgende() {
  if (huidigScherm < schermen.length - 1) toonScherm(huidigScherm + 1);
}

// Interactieve schermen: pas verder na een antwoord (ook niet via tikken of pijltjes)
function magVerder() {
  const scherm = schermen[huidigScherm];
  return !("interactief" in scherm.dataset) || beantwoord.has(huidigScherm);
}

function vorige() {
  toonScherm(huidigScherm - 1);
}

// ===== Stap 3: automatisch doorlopen, gestuurd door het balkje (één klok) =====
progress.addEventListener("animationend", (e) => {
  // Alleen het balkje van het huidige scherm telt (oude events negeren)
  if (e.animationName !== "vul") return;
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
  if (stage.classList.contains("is-gepauzeerd")) return; // al gepauzeerd
  stage.classList.add("is-gepauzeerd");
  muziekLiep = muziek ? !muziek.paused : false;
  muziek?.pause();
  lottieAnimaties.forEach((anim) => anim.pause());
}

function hervat() {
  if (gepauzeerdMetKnop) return;
  stage.classList.remove("is-gepauzeerd");
  if (muziekLiep) muziek?.play();
  lottieAnimaties.forEach((anim) => anim.play());
}

// ===== Stap 5: zichtbare pauzeknop (WCAG 2.2.2) =====
const pauzeKnop = document.querySelector(".pauze-knop");

pauzeKnop.addEventListener("click", () => {
  gepauzeerdMetKnop = !gepauzeerdMetKnop;
  if (gepauzeerdMetKnop) pauzeer();
  else hervat();
  pauzeKnop.setAttribute("aria-pressed", String(gepauzeerdMetKnop));
  pauzeKnop.setAttribute("aria-label", gepauzeerdMetKnop ? "Verder afspelen" : "Pauzeren");
});

// ===== Tikken en ingedrukt houden =====
function isBediening(target) {
  // Knoppen (mute, pauze, antwoorden) zitten buiten de tikzones
  return target.closest("button, a, input, select, textarea, label");
}

stage.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || isBediening(e.target)) return;
  indrukStart = performance.now();
  pauzeer();
});

stage.addEventListener("pointerup", (e) => {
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

stage.addEventListener("pointerleave", annuleerIndruk);
stage.addEventListener("pointercancel", annuleerIndruk);
stage.addEventListener("contextmenu", (e) => e.preventDefault());

// ===== Stap 1: pijltjestoetsen =====
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" && magVerder()) volgende();
  if (e.key === "ArrowLeft") vorige();
});

// ===== Schermen =====
// Knoppen met data-verder (Get started, Continue): beantwoorden het scherm en gaan verder
// Stap 4: start de muziek bij de eerste klik op "Get started"
document.querySelectorAll("[data-verder]").forEach((knop) => {
  knop.addEventListener("click", () => {
    beantwoord.add(huidigScherm);
    volgende();
  });
});

// ===== Tellers (count-up) =====
// Gebruikt de tijd van het actieve balkje als klok: pauzeert dus mee
// en begint opnieuw vanaf 0 als je terugkomt op het scherm.
const minderBeweging = matchMedia("(prefers-reduced-motion: reduce)");

function formatGetal(n) {
  // 3275875 -> "3. 275. 875" (zoals in Figma)
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ". ");
}

function verstrekenTijd() {
  const anim = balkjes[huidigScherm].firstElementChild.getAnimations()[0];
  return anim ? Number(anim.currentTime) : 0;
}

// Teller die items telt (bv. landen): telt hoeveel items hun --t al voorbij zijn.
// Gebruikt dezelfde klok (het balkje), dus pauzeert mee en begint opnieuw bij 0.
function updateItemTellers(t) {
  schermen[huidigScherm].querySelectorAll("[data-tel-items]").forEach((el) => {
    const items = schermen[huidigScherm].querySelectorAll(el.dataset.telItems);
    let aantal = 0;
    items.forEach((item) => {
      const start = parseFloat(item.style.getPropertyValue("--t")) * 1000 || 0;
      if (minderBeweging.matches || t >= start) aantal++;
    });
    if (el.textContent !== String(aantal)) el.textContent = aantal;
  });
}

function updateTellers() {
  updateItemTellers(verstrekenTijd());
  const tellers = schermen[huidigScherm].querySelectorAll("[data-teller]");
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

// ===== Start =====
toonScherm(0);
