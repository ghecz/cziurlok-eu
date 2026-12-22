// ==========================================
// SNAKE GAME - CZIURLOK ARCADE
// ==========================================

const canvas = document.getElementById("snake-board");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highscoreElement = document.getElementById("highscore");
const levelElement = document.getElementById("level");
const statusElement = document.getElementById("game-status");

const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const restartButton = document.getElementById("restart-button");

// ==========================================
// EINSTELLUNGEN
// ==========================================

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;

const STORAGE_KEY = "snakeHighscore";

let snake;
let food;
let direction;
let nextDirection;

let score = 0;
let level = 1;

let gameRunning = false;
let gamePaused = false;
let gameOver = false;

let gameTimer = null;
let turnQueued = false;

let highscore = 0;

try {
  highscore = Number(localStorage.getItem(STORAGE_KEY)) || 0;
} catch {
  highscore = 0;
}

highscoreElement.textContent = highscore;


// ==========================================
// SPIEL INITIALISIEREN
// ==========================================

function resetGame() {

  clearTimeout(gameTimer);
  gameTimer = null;

  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];

  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };

  score = 0;
  level = 1;

  gameRunning = false;
  gamePaused = false;
  gameOver = false;
  turnQueued = false;

  food = createFood();

  updateStats();
  updateButtons();

  statusElement.textContent = "Bereit zum Spielen!";

  drawGame();
}


// ==========================================
// FUTTER ERZEUGEN
// ==========================================

function createFood() {

  const freeCells = [];

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {

      const occupied = snake.some(
        segment => segment.x === x && segment.y === y
      );

      if (!occupied) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(Math.random() * freeCells.length);

  return freeCells[index];
}


// ==========================================
// PUNKTE UND LEVEL
// ==========================================

function updateStats() {

  scoreElement.textContent = score;
  levelElement.textContent = level;
  highscoreElement.textContent = highscore;
}

function updateButtons() {

  startButton.disabled = gameRunning && !gamePaused;
  pauseButton.disabled = !gameRunning;

  pauseButton.replaceChildren(siteIcon(gamePaused ? "play" : "pause"),
    gamePaused ? "Fortsetzen" : "Pause");
}

function getSpeed() {
  return Math.max(70, 180 - (level - 1) * 12);
}


// ==========================================
// SPIEL ZEICHNEN
// ==========================================

function drawGame() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#10141d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Spielfeldlinien

  ctx.strokeStyle = "#1c2534";
  ctx.lineWidth = 1;

  for (let i = 0; i <= GRID_SIZE; i++) {

    const pos = i * CELL_SIZE;

    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }

  // Futter

  if (food) {

    ctx.fillStyle = "#ff6b6b";

    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE * 0.38,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Schlange

  snake.forEach((segment, index) => {

    ctx.fillStyle = index === 0
      ? "#eab308"
      : "#24dc98";

    ctx.fillRect(
      segment.x * CELL_SIZE + 2,
      segment.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4
    );
  });
}


// ==========================================
// SPIELSCHRITT
// ==========================================

function gameStep() {

  if (!gameRunning || gamePaused) {
    return;
  }

  direction = { ...nextDirection };
  turnQueued = false;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Wandkollision

  if (
    head.x < 0 ||
    head.x >= GRID_SIZE ||
    head.y < 0 ||
    head.y >= GRID_SIZE
  ) {
    endGame();
    return;
  }

  const eating = food &&
    head.x === food.x &&
    head.y === food.y;

  // Bei normaler Bewegung verlässt das Schwanzende
  // gleichzeitig sein bisheriges Feld.

  const bodyToCheck = eating
    ? snake
    : snake.slice(0, -1);

  const collision = bodyToCheck.some(
    segment => segment.x === head.x && segment.y === head.y
  );

  if (collision) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (eating) {

    score += 10;
    level = Math.floor(score / 50) + 1;

    if (score > highscore) {

      highscore = score;

      try {
        localStorage.setItem(STORAGE_KEY, String(highscore));
      } catch {
        // Spiel funktioniert auch ohne Local Storage.
      }
    }

    food = createFood();

    if (!food) {
      endGame(true);
      return;
    }

  } else {
    snake.pop();
  }

  updateStats();
  drawGame();

  gameTimer = setTimeout(gameStep, getSpeed());
}


// ==========================================
// START / PAUSE / ENDE
// ==========================================

function startGame() {

  if (gameOver) {
    resetGame();
  }

  if (gameRunning && !gamePaused) {
    return;
  }

  gameRunning = true;
  gamePaused = false;

  statusElement.replaceChildren(siteIcon("snake"), "Spiel läuft!");

  updateButtons();

  clearTimeout(gameTimer);
  gameTimer = setTimeout(gameStep, getSpeed());
}

function togglePause() {

  if (!gameRunning) {
    return;
  }

  gamePaused = !gamePaused;

  clearTimeout(gameTimer);

  if (gamePaused) {

    statusElement.replaceChildren(siteIcon("pause"), "Pausiert");

  } else {

    statusElement.replaceChildren(siteIcon("snake"), "Spiel läuft!");
    gameTimer = setTimeout(gameStep, getSpeed());

  }

  updateButtons();
}

function endGame(won = false) {

  clearTimeout(gameTimer);
  gameTimer = null;

  gameRunning = false;
  gamePaused = false;
  gameOver = true;

  updateStats();
  updateButtons();

  statusElement.replaceChildren(siteIcon(won ? "trophy" : "alert"),
    won ? "Gewonnen! Das Spielfeld ist voll!" : "Game Over! Punkte: " + score);
}


// ==========================================
// STEUERUNG
// ==========================================

function changeDirection(newDirection) {

  if (!gameRunning || gamePaused || turnQueued) {
    return;
  }

  // Direktes Umdrehen verhindern

  if (
    newDirection.x === -direction.x &&
    newDirection.y === -direction.y
  ) {
    return;
  }

  nextDirection = newDirection;
  turnQueued = true;
}

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },

  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 }
};

document.addEventListener("keydown", event => {

  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  if (directions[key]) {

    if (gameRunning) {
      event.preventDefault();
      changeDirection(directions[key]);
    }

  } else if (
    event.code === "Space" &&
    event.target.tagName !== "INPUT" &&
    event.target.tagName !== "BUTTON"
  ) {

    event.preventDefault();
    togglePause();

  }
});

document.querySelectorAll(".direction-button").forEach(button => {

  button.addEventListener("click", () => {

    const directionName = button.dataset.direction;

    const mapping = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };

    changeDirection(mapping[directionName]);
  });

});


// ==========================================
// BUTTONS
// ==========================================

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);

restartButton.addEventListener("click", () => {
  resetGame();
  startGame();
});


// ==========================================
// SPIEL STARTBEREIT MACHEN
// ==========================================

resetGame();
