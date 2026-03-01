const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('startButton');
const gameOverScreen = document.getElementById('gameOverScreen');
const highScoresList = document.getElementById('highScores');

const GRID_SIZE = 20;
const SNAKE_SPEED = 210;
let score = 0;
let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let gameLoop;
let highScores = JSON.parse(localStorage.getItem('snakeHighScores')) || [];

// Initialize high scores display
updateHighScoresDisplay();

startButton.addEventListener('click', startGame);

function startGame() {
    // Reset game state
    canvas.style.display = 'block';
    scoreElement.style.display = 'block';
    gameOverScreen.style.display = 'none';
   
    snake = [{ x: 200, y: 200 }];
    score = 0;
    dx = GRID_SIZE;
    dy = 0;
    scoreElement.textContent = `Score: ${score}`;
    food = generateFood();
   
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, SNAKE_SPEED);
}

function generateFood() {
    return {
        x: Math.floor(Math.random() * (canvas.width / GRID_SIZE)) * GRID_SIZE,
        y: Math.floor(Math.random() * (canvas.height / GRID_SIZE)) * GRID_SIZE
    };
}

function updateHighScores() {
    highScores.push(score);
    highScores.sort((a, b) => b - a);
    highScores = highScores.slice(0, 5);
    localStorage.setItem('snakeHighScores', JSON.stringify(highScores));
    updateHighScoresDisplay();
}

function updateHighScoresDisplay() {
    highScoresList.innerHTML = highScores
        .map((score, index) => `<li>${index + 1}. ${score}</li>`)
        .join('');
}

function gameOver() {
    clearInterval(gameLoop);
    canvas.style.display = 'none';
    scoreElement.style.display = 'none';
    gameOverScreen.style.display = 'block';
    updateHighScores();
}

function changeDirection(event) {
    if (event.repeat) return;
   
    const goingRight = dx === GRID_SIZE;
    const goingLeft = dx === -GRID_SIZE;
    const goingUp = dy === -GRID_SIZE;
    const goingDown = dy === GRID_SIZE;

    switch(event.key) {
        case 'ArrowLeft':
            if (!goingRight) {
                dx = -GRID_SIZE;
                dy = 0;
            }
            break;
        case 'ArrowUp':
            if (!goingDown) {
                dx = 0;
                dy = -GRID_SIZE;
            }
            break;
        case 'ArrowRight':
            if (!goingLeft) {
                dx = GRID_SIZE;
                dy = 0;
            }
            break;
        case 'ArrowDown':
            if (!goingUp) {
                dx = 0;
                dy = GRID_SIZE;
            }
            break;
    }
}

function update() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Collision checks
    if (head.x < 0 || head.x >= canvas.width ||
        head.y < 0 || head.y >= canvas.height ||
        snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    // Food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = `Score: ${score}`;
        food = generateFood();
    } else {
        snake.pop();
    }

    snake.unshift(head);
    draw();
}

function draw() {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake
    ctx.fillStyle = '#2ecc71';
    snake.forEach(segment => {
        ctx.fillRect(segment.x + 1, segment.y + 1, GRID_SIZE - 2, GRID_SIZE - 2);
    });

    // Draw food
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(food.x + 1, food.y + 1, GRID_SIZE - 2, GRID_SIZE - 2);
}

// Event listeners
document.addEventListener('keydown', changeDirection);
