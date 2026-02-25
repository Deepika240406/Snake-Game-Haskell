window.onload = function() {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const speedSlider = document.getElementById("speedSlider");
  const speedValue = document.getElementById("speedValue");
  const replayButton = document.getElementById("replayButton");

  const snakeHeadColorInput = document.getElementById("snakeHeadColor");
  const snakeBodyColorInput = document.getElementById("snakeBodyColor");
  const wallColorInput = document.getElementById("wallColor");
  const backgroundColorInput = document.getElementById("backgroundColor");

  let score = 0;
  let speed = parseInt(speedSlider.value);
  let gameInterval;

  // Snake settings
  let snake = [
    { x: 160, y: 160 },
    { x: 140, y: 160 },
    { x: 120, y: 160 }
  ];

  let direction = "RIGHT";
  let food = { x: 0, y: 0 };

  // Walls (Fixed positions)
  const walls = [
    { x: 100, y: 100 }, { x: 120, y: 100 }, { x: 140, y: 100 }, { x: 160, y: 100 }, { x: 180, y: 100 },
    { x: 100, y: 300 }, { x: 120, y: 300 }, { x: 140, y: 300 }, { x: 160, y: 300 }, { x: 180, y: 300 },
    { x: 300, y: 200 }, { x: 300, y: 220 }, { x: 300, y: 240 }, { x: 300, y: 260 }, { x: 300, y: 280 }
  ];

  // Load sound effects
  const eatSound = new Audio("sounds/eat.mp3");
  const gameOverSound = new Audio("sounds/gameover.mp3");
  const moveSound = new Audio("sounds/move.mp3");

  // Get colors from user input
  let snakeHeadColor = snakeHeadColorInput.value;
  let snakeBodyColor = snakeBodyColorInput.value;
  let wallColor = wallColorInput.value;
  let backgroundColor = backgroundColorInput.value;

  // Update colors dynamically when user changes inputs
  snakeHeadColorInput.addEventListener("input", () => snakeHeadColor = snakeHeadColorInput.value);
  snakeBodyColorInput.addEventListener("input", () => snakeBodyColor = snakeBodyColorInput.value);
  wallColorInput.addEventListener("input", () => wallColor = wallColorInput.value);
  backgroundColorInput.addEventListener("input", () => backgroundColor = backgroundColorInput.value);

  // Generate random food location (excluding walls)
  function randomFood() {
    let position;
    do {
      position = {
        x: Math.floor(Math.random() * (canvas.width / 20)) * 20,
        y: Math.floor(Math.random() * (canvas.height / 20)) * 20
      };
    } while (isOccupied(position));
    food = position;
  }

  // Check if a position is occupied by the snake or a wall
  function isOccupied(position) {
    return (
      snake.some(segment => segment.x === position.x && segment.y === position.y) ||
      walls.some(wall => wall.x === position.x && wall.y === position.y)
    );
  }

  // Draw the snake
  function drawSnake() {
    snake.forEach((segment, index) => {
      const color = index === 0 ? snakeHeadColor : snakeBodyColor;
      ctx.fillStyle = color;
      ctx.fillRect(segment.x, segment.y, 20, 20);
    });
  }

  // Draw food
  function drawFood() {
    ctx.fillStyle = "red";
    ctx.fillRect(food.x, food.y, 20, 20);
  }

  // Draw walls
  function drawWalls() {
    ctx.fillStyle = wallColor;
    walls.forEach(wall => {
      ctx.fillRect(wall.x, wall.y, 20, 20);
    });
  }

  // Move the snake
  function moveSnake() {
    const head = { ...snake[0] };

    if (direction === "UP") head.y -= 20;
    if (direction === "DOWN") head.y += 20;
    if (direction === "LEFT") head.x -= 20;
    if (direction === "RIGHT") head.x += 20;

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      document.getElementById("score").innerText = score;
      eatSound.play();
      randomFood();
    } else {
      snake.pop();
    }

    if (
      head.x < 0 || head.y < 0 ||
      head.x >= canvas.width || head.y >= canvas.height ||
      snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y) ||
      walls.some(wall => wall.x === head.x && wall.y === head.y) // Collision with walls
    ) {
      clearInterval(gameInterval);
      gameOverSound.play();
      alert(`Game Over! Your score is: ${score}`);
      replayButton.style.display = "block";
    }
  }

  // Change direction based on keyboard input
  function changeDirection(event) {
    if (event.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
    if (event.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
    if (event.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
    if (event.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
    moveSound.play();
  }

  // Restart game loop
  function restartGameLoop() {
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
  }

  // Reset the game
  function resetGame() {
    snake = [{ x: 160, y: 160 }, { x: 140, y: 160 }, { x: 120, y: 160 }];
    score = 0;
    document.getElementById("score").innerText = score;
    direction = "RIGHT";
    replayButton.style.display = "none";
    randomFood();
    restartGameLoop();
  }

  function gameLoop() {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawWalls();
    drawSnake();
    drawFood();
    moveSnake();
  }

  randomFood();
  restartGameLoop();
  document.addEventListener("keydown", changeDirection);
  replayButton.addEventListener("click", resetGame);
};
