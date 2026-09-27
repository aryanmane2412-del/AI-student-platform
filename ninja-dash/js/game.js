// ===== Ninja Dash - Stage 1 =====
// This file sets up the basic game structure.
// Gameplay (player, enemies, coins, jumping) will be added in later stages.

// ----- Get the HTML elements we need -----
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-button");
const gameCanvas = document.getElementById("game-canvas");

// The "context" is the tool we use to draw on the canvas
const ctx = gameCanvas.getContext("2d");

// ----- Game state -----
// Keeps track of whether the game has started
let isGameRunning = false;

// ----- Start the game -----
// Called when the player clicks "Start Game"
function startGame() {
  isGameRunning = true;

  // Hide the start screen and show the canvas
  startScreen.classList.add("hidden");
  gameCanvas.classList.remove("hidden");

  drawPlaceholderScreen();
}

// ----- Temporary drawing -----
// Shows a simple message so we can see the canvas is working.
// This will be replaced with real gameplay in later stages.
function drawPlaceholderScreen() {
  // Clear the canvas and fill it with a dark background
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  // Draw a centered message
  ctx.fillStyle = "#ff4757";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Game Started!", gameCanvas.width / 2, gameCanvas.height / 2 - 20);

  ctx.fillStyle = "#9aa0b4";
  ctx.font = "18px Arial";
  ctx.fillText("Gameplay coming in the next stage...", gameCanvas.width / 2, gameCanvas.height / 2 + 25);
}

// ----- Event listeners -----
// Run startGame() when the Start Game button is clicked
startButton.addEventListener("click", startGame);
