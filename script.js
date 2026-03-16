// ===== Lista de cores =====
const allColors = [
  { en: "red",    pt: "vermelho",  value: "#e53935" },
  { en: "green",  pt: "verde",     value: "#43a047" },
  { en: "purple", pt: "roxo",      value: "#8e24aa" },
  { en: "yellow", pt: "amarelo",   value: "#fdd835" },
  { en: "black",  pt: "preto",     value: "#000000" },
  { en: "brown",  pt: "marrom",    value: "#8d6e63" },
  { en: "orange", pt: "laranja",   value: "#fb8c00" },
  { en: "white",  pt: "branco",    value: "#ffffff" },
  { en: "pink",   pt: "rosa",      value: "#ec407a" },
  { en: "gray",   pt: "cinza",     value: "#9e9e9e" },
  { en: "blue",   pt: "azul",      value: "#1e88e5" }
];

// ===== Sons (mantidos do projeto original) =====
const flipSound = new Audio("sounds/flip.mp3");
const matchSound = new Audio("sounds/match.mp3");
const wrongSound = new Audio("sounds/wrong.mp3");
const celebrationSound = new Audio("sounds/celebration.mp3");
celebrationSound.volume = 1.0;

// ===== Estado do jogo =====
let selected = [];
let matched = [];
let isLocked = false;
let cards = [];

// ===== Início da rodada (4 cores → 8 cartas) =====
function startGame() {
  const grid = document.getElementById("gameGrid");
  grid.innerHTML = "";
  selected = [];
  matched = [];
  isLocked = false;
  grid.className = "grid fixed-grid";

  speak("Vamos treinar as cores? Encontre os pares!", "pt-BR");

  // 4 cores aleatórias, duplicadas e embaralhadas
  const colors = shuffleArray(allColors).slice(0, 4);
  cards = [...colors, ...colors].sort(() => 0.5 - Math.random());

  cards.forEach((color, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.index = index;
    // Estado inicial: carta "fechada" (sem conteúdo)
    card.innerHTML = "";
    card.onclick = () => flipCard(card, color);
    grid.appendChild(card);
  });
}

// ===== Virar carta =====
function flipCard(card, color) {
  if (isLocked || matched.includes(card.dataset.index) || selected.includes(card)) return;

  // Renderiza conteúdo da carta virada (quadrado + rótulos)
  card.innerHTML = `
    <div class="color-box" style="background:${color.value}"></div>
    <div class="label-en">${color.en}</div>
    <div class="label-pt">${color.pt}</div>
  `;

  flipSound.currentTime = 0;
  flipSound.play();

  // Fala apenas ao virar a primeira carta do par
  if (selected.length === 0) {
    speak(color.en, "en-US");
    setTimeout(() => speak(color.pt, "pt-BR"), 1200);
  }

  selected.push(card);

  if (selected.length === 2) {
    isLocked = true;
    const [card1, card2] = selected;

    // Checa se são o mesmo par pela comparação do texto em inglês
    const name1 = card1.querySelector(".label-en")?.textContent || "";
    const name2 = card2.querySelector(".label-en")?.textContent || "";

    if (name1 === name2 && card1 !== card2) {
      matched.push(card1.dataset.index, card2.dataset.index);
      card1.classList.add("matched");
      card2.classList.add("matched");
      matchSound.currentTime = 0;
      matchSound.play();
      isLocked = false;

      // Fim do jogo?
      if (matched.length === cards.length) {
        setTimeout(() => {
          speechSynthesis.cancel();
          celebrationSound.currentTime = 0;
          celebrationSound.play();
          document.getElementById("congratsScreen").style.display = "flex";
        }, 600);
      }
      selected = [];
    } else {
      // Par incorreto → repete o áudio da segunda carta e esconde após um tempo
      speak(color.en, "en-US");
      setTimeout(() => speak(color.pt, "pt-BR"), 1200);
      wrongSound.currentTime = 0;
      wrongSound.play();

      setTimeout(() => {
        card1.innerHTML = "";
        card2.innerHTML = "";
        isLocked = false;
        selected = [];
      }, 1800);
    }
  }
}

// ===== Fala (Speech Synthesis) =====
function speak(text, lang = "en-US") {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  speechSynthesis.speak(utterance);
}

// ===== Util =====
function shuffleArray(array) {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

function restartGame() {
  document.getElementById("congratsScreen").style.display = "none";
  document.querySelector(".menu").style.display = "block";
  document.getElementById("gameGrid").innerHTML = "";
  startGame();
}