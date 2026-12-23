"use strict";

let cardData = null;
let playerName = "";
let cardCount = 12;
let rounds = 0;
let pairs = 0;
let openCards = [];
let locked = false;
let timer = null;
let keyBuffer = "";
let musicOn = false;
let currentTrack = "";

// HTML-Elemente holen
const startView = document.getElementById("start-view");
const gameView = document.getElementById("game-view");
const winView = document.getElementById("win-view");
const startForm = document.getElementById("start-form");
const nameInput = document.getElementById("player-name");
const errorBox = document.getElementById("load-error");
const board = document.getElementById("game-board");
const eggNote = document.getElementById("easter-egg-note");
const radios = document.querySelectorAll('input[name="card-count"]');
const musicBtn = document.getElementById("music-btn");
const bgMusic = new Audio();
bgMusic.loop = true;
bgMusic.volume = 0.2;
const matchSound = new Audio();
matchSound.volume = 0.4;
const wrongSound = new Audio();
wrongSound.volume = 0.4;

// Kartendaten aus JSON laden
fetch("data/cards.json")
  .then(function (res) {
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    return res.json();
  })
  .then(function (data) {
    cardData = data;
    renderCredits(data);
    if (data.menuMusic && data.menuMusic.file) {
      playTrack(data.menuMusic.file);
    }
    if (data.soundEffects) {
      if (data.soundEffects.match && data.soundEffects.match.file) {
        matchSound.src = data.soundEffects.match.file;
        matchSound.load();
      }
      if (data.soundEffects.wrong && data.soundEffects.wrong.file) {
        wrongSound.src = data.soundEffects.wrong.file;
        wrongSound.load();
      }
    }
  })
  .catch(function () {
    showError(
      "Karten konnten nicht geladen werden. Bitte über einen lokalen Webserver öffnen.",
    );
  });

// Events
startForm.addEventListener("submit", handleStart);
document.getElementById("back-btn").addEventListener("click", backToStart);
document.getElementById("restart-btn").addEventListener("click", startBoard);
document.addEventListener("keydown", handleCheatKey);
musicBtn.addEventListener("click", toggleMusic);

for (let i = 0; i < radios.length; i++) {
  radios[i].addEventListener("change", updateThemeSelection);
}

function showView(view) {
  startView.classList.add("hidden");
  gameView.classList.add("hidden");
  winView.classList.add("hidden");
  view.classList.remove("hidden");
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.toggle("hidden", !msg);
}

function updateThemeSelection() {
  document.body.classList.remove("theme-12", "theme-16", "theme-20");

  for (let i = 0; i < radios.length; i++) {
    const active = radios[i].checked;
    radios[i].parentElement.classList.toggle("selected", active);
    if (active) {
      cardCount = Number(radios[i].value);
    }
  }
  document.body.classList.add("theme-" + cardCount);
}

function handleStart(event) {
  event.preventDefault(); // verhindert Neuladen

  const name = nameInput.value.trim();
  if (!name) {
    showError("Bitte gib deinen Namen ein.");
    nameInput.focus();
    return;
  }
  if (!cardData) {
    showError("Kartendaten sind noch nicht geladen.");
    return;
  }

  playerName = name;
  updateThemeSelection();
  showError("");
  startBoard();
}

function backToStart() {
  clearTimeout(timer);
  timer = null;
  locked = false;
  openCards = [];
  eggNote.classList.add("hidden");
  if (cardData && cardData.menuMusic && cardData.menuMusic.file) {
    playTrack(cardData.menuMusic.file);
  }
  showView(startView);
}

function startBoard() {
  clearTimeout(timer);
  timer = null;
  rounds = 0;
  pairs = 0;
  openCards = [];
  locked = false;
  keyBuffer = "";
  eggNote.classList.add("hidden");

  const level = cardData[cardCount];
  if (level.music && level.music.file) {
    playTrack(level.music.file);
  }
  const deck = shuffle(level.cards.concat(level.cards));

  document.getElementById("display-name").textContent = playerName;
  document.getElementById("display-theme").textContent = level.theme;
  document.getElementById("display-round").textContent = "0";
  document.getElementById("display-pairs").textContent =
    "0 / " + level.cards.length;

  board.textContent = "";
  board.classList.toggle("grid-20", cardCount === 20);

  for (let i = 0; i < deck.length; i++) {
    const card = deck[i];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "memory-card";
    btn.dataset.id = card.id;

    const back = document.createElement("span");
    back.className = "card-back";
    back.textContent = "?";

    const img = document.createElement("img");
    img.className = "card-image";
    img.src = card.image;
    img.alt = card.name;

    const caption = document.createElement("span");
    caption.className = "card-caption";
    caption.textContent = card.name;

    btn.appendChild(back);
    btn.appendChild(img);
    btn.appendChild(caption);
    btn.addEventListener("click", function () {
      flipCard(btn);
    });
    board.appendChild(btn);
  }

  showView(gameView);
}

// Array mischen
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function flipCard(card) {
  if (
    locked ||
    card.classList.contains("open") ||
    card.classList.contains("matched")
  ) {
    return;
  }

  card.classList.add("open");
  openCards.push(card);

  if (openCards.length < 2) return;

  rounds++;
  document.getElementById("display-round").textContent = String(rounds);

  const first = openCards[0];
  const second = openCards[1];
  openCards = [];

  if (first.dataset.id === second.dataset.id) {
    first.classList.remove("open");
    second.classList.remove("open");
    first.classList.add("matched");
    second.classList.add("matched");
    playEffect(matchSound);
    pairs++;

    const total = cardCount / 2;
    document.getElementById("display-pairs").textContent =
      pairs + " / " + total;

    if (pairs === total) {
      locked = true;
      timer = setTimeout(finishGame, 600);
    }
  } else {
    playEffect(wrongSound);
    // kurz sperren, sonst kann man zu schnell weiterklicken
    locked = true;
    timer = setTimeout(function () {
      first.classList.remove("open");
      second.classList.remove("open");
      locked = false;
    }, 900);
  }
}

function finishGame() {
  const theme = cardData[cardCount].theme;
  document.getElementById("win-message").textContent =
    "Super, " +
    playerName +
    "! Du hast alle Paare in " +
    rounds +
    " Runden gefunden.";
  document.getElementById("highscore-title").textContent =
    "Bestenliste - " + theme;

  const scores = loadScores(cardCount);
  scores.push({ name: playerName, cards: cardCount, rounds: rounds });
  scores.sort(function (a, b) {
    return a.rounds - b.rounds;
  });
  const top5 = scores.slice(0, 5);

  try {
    localStorage.setItem("memoryHighscores_" + cardCount, JSON.stringify(top5));
  } catch (e) {
    // egal, falls Storage blockiert ist
  }

  const tbody = document.getElementById("highscore-body");
  tbody.textContent = "";

  for (let i = 0; i < top5.length; i++) {
    const row = document.createElement("tr");
    const values = [
      i + 1,
      top5[i].name,
      top5[i].cards || cardCount,
      top5[i].rounds,
    ];

    for (let c = 0; c < values.length; c++) {
      const td = document.createElement("td");
      td.textContent = String(values[c]);
      row.appendChild(td);
    }
    tbody.appendChild(row);
  }

  showView(winView);
}

function loadScores(count) {
  try {
    return JSON.parse(
      localStorage.getItem("memoryHighscores_" + count) || "[]",
    );
  } catch (e) {
    return [];
  }
}

function addCreditSection(box, title, entries) {
  const heading = document.createElement("h3");
  heading.className = "credits-heading";
  heading.textContent = title;
  box.appendChild(heading);

  const ul = document.createElement("ul");
  ul.className = "credits-list";

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry) continue;

    const li = document.createElement("li");
    if (entry.prefix) {
      li.appendChild(document.createTextNode(entry.prefix + " - "));
    }

    if (entry.source && entry.source.startsWith("http")) {
      const link = document.createElement("a");
      link.href = entry.source;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = entry.label;
      li.appendChild(link);
    } else {
      li.appendChild(document.createTextNode(entry.label));
    }

    li.appendChild(
      document.createTextNode(": " + entry.author + ", " + entry.license),
    );
    ul.appendChild(li);
  }

  box.appendChild(ul);
}

function renderCredits(data) {
  const box = document.getElementById("credits-container");
  box.textContent = "";

  const levels = ["12", "16", "20"];
  for (let l = 0; l < levels.length; l++) {
    const level = data[levels[l]];
    if (!level || !level.cards) continue;

    const cardEntries = [];
    for (let i = 0; i < level.cards.length; i++) {
      const item = level.cards[i];
      cardEntries.push({
        label: item.name,
        author: item.author,
        license: item.license,
        source: item.source,
      });
    }
    addCreditSection(
      box,
      level.theme + " (" + levels[l] + " Karten)",
      cardEntries,
    );
  }

  const musicEntries = [];
  if (data.menuMusic) {
    musicEntries.push({
      prefix: "Hauptmenü",
      label: data.menuMusic.title,
      author: data.menuMusic.author,
      license: data.menuMusic.license,
      source: data.menuMusic.source,
    });
  }
  for (let l = 0; l < levels.length; l++) {
    const level = data[levels[l]];
    if (level && level.music) {
      musicEntries.push({
        prefix: level.theme,
        label: level.music.title,
        author: level.music.author,
        license: level.music.license,
        source: level.music.source,
      });
    }
  }
  if (musicEntries.length > 0) {
    addCreditSection(box, "Hintergrundmusik", musicEntries);
  }

  if (data.soundEffects) {
    const sfxEntries = [];
    if (data.soundEffects.match) {
      sfxEntries.push({
        prefix: "Richtiges Paar",
        label: data.soundEffects.match.title,
        author: data.soundEffects.match.author,
        license: data.soundEffects.match.license,
        source: data.soundEffects.match.source,
      });
    }
    if (data.soundEffects.wrong) {
      sfxEntries.push({
        prefix: "Falsches Paar",
        label: data.soundEffects.wrong.title,
        author: data.soundEffects.wrong.author,
        license: data.soundEffects.wrong.license,
        source: data.soundEffects.wrong.source,
      });
    }
    if (sfxEntries.length > 0) {
      addCreditSection(box, "Soundeffekte", sfxEntries);
    }
  }
}

// Easter Egg: "dhbw"
function handleCheatKey(event) {
  if (
    gameView.classList.contains("hidden") ||
    locked ||
    event.key.length !== 1
  ) {
    return;
  }

  keyBuffer = (keyBuffer + event.key.toLowerCase()).slice(-4);
  if (keyBuffer !== "dhbw") return;

  keyBuffer = "";
  locked = true;
  eggNote.classList.remove("hidden");

  const cards = board.querySelectorAll(".memory-card");
  for (let i = 0; i < cards.length; i++) {
    if (!cards[i].classList.contains("matched")) {
      cards[i].classList.add("peek");
    }
  }

  timer = setTimeout(function () {
    for (let i = 0; i < cards.length; i++) {
      cards[i].classList.remove("peek");
    }
    eggNote.classList.add("hidden");
    locked = false;
  }, 1500);
}

function toggleMusic() {
  musicOn = !musicOn;

  if (musicOn) {
    musicBtn.textContent = "Musik: An";
    musicBtn.setAttribute("aria-pressed", "true");
    if (currentTrack) {
      bgMusic.play().catch(function () {
        // falls Browser blockiert oder Datei fehlt
      });
    }
  } else {
    musicBtn.textContent = "Musik: Aus";
    musicBtn.setAttribute("aria-pressed", "false");
    bgMusic.pause();
  }
}

function playTrack(file) {
  if (currentTrack !== file) {
    bgMusic.src = file;
    currentTrack = file;
  }
  if (musicOn) {
    bgMusic.play().catch(function () {
      // falls Browser blockiert oder Datei fehlt
    });
  }
}

function playEffect(sound) {
  if (!sound.getAttribute("src")) return;
  sound.currentTime = 0;
  sound.play().catch(function () {
    // ignorieren, falls Datei fehlt oder Browser blockiert
  });
}
