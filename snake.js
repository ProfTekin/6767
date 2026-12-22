// The board is a 17 x 17 grid. Each square is 30 pixels wide.
const board = document.querySelector('canvas');
const pen = board.getContext('2d');
const size = 17;
const tile = board.width / size;
const start = document.querySelector('#start');
const restart = document.querySelector('#restart');
const message = document.querySelector('#status');
const score = document.querySelector('#score');
const best = document.querySelector('#best');

const directions = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  ArrowUp: [0, -1], ArrowDown: [0, 1]
};
const letters = { a: 'ArrowLeft', d: 'ArrowRight', w: 'ArrowUp', s: 'ArrowDown' };
let snake, food, direction, turns, state, timer;

function reset() {
  clearInterval(timer);
  snake = [{x: 8, y: 8}, {x: 7, y: 8}, {x: 6, y: 8}];
  direction = directions.ArrowRight;
  turns = [];
  food = {x: 12, y: 8};
  score.textContent = 0;
  state = 'ready';
  start.textContent = 'Start game';
  restart.hidden = true;
  message.textContent = 'Ready for a slice?';
  draw();
}

function play() {
  state = 'playing';
  start.textContent = 'Pause';
  restart.hidden = false;
  message.textContent = 'Grab the pizza!';
  timer = setInterval(move, 170);
}

function pause() {
  clearInterval(timer);
  state = 'paused';
  start.textContent = 'Resume';
  message.textContent = 'Paused. Your pizza is safe.';
}

function toggleGame() {
  if (state === 'playing') return pause();
  if (state === 'over') reset();
  play();
}

function finish(text) {
  clearInterval(timer);
  state = 'over';
  start.textContent = 'Play again';
  restart.hidden = true;
  message.textContent = text;
}

// Pick a free square so a slice never lands on the snake.
function placePizza() {
  const free = [];
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      if (!snake.some(part => part.x === x && part.y === y)) free.push({x, y});
    }
  }
  return free[Math.floor(Math.random() * free.length)];
}

function move() {
  if (turns.length) direction = turns.shift();
  const head = {x: snake[0].x + direction[0], y: snake[0].y + direction[1]};
  const eating = head.x === food.x && head.y === food.y;
  const wall = head.x < 0 || head.x >= size || head.y < 0 || head.y >= size;
  // When moving without eating, the last square becomes free.
  const body = eating ? snake : snake.slice(0, -1);
  if (wall || body.some(part => part.x === head.x && part.y === head.y)) {
    finish('Game over. You’re cooked!');
    return;
  }

  snake.unshift(head);
  if (eating) {
    const points = snake.length - 3;
    score.textContent = points;
    best.textContent = Math.max(points, Number(best.textContent));
    message.textContent = points >= 67 ? 'SIX SEVEN! Maximum aura.' : '+1 slice. Keep cooking!';
    food = placePizza();
    if (!food) finish('You filled the board! Absolute legend.');
  } else {
    snake.pop();
  }
  draw();
}

// Draw the board, the snake and one tiny pepperoni slice.
function draw() {
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      pen.fillStyle = (x + y) % 2 ? '#211e32' : '#2c2840';
      pen.fillRect(x * tile, y * tile, tile, tile);
    }
  }
  snake.forEach((part, i) => {
    pen.fillStyle = i === 0 ? '#fff133' : '#99f081';
    pen.beginPath();
    pen.roundRect(part.x * tile + 1, part.y * tile + 1, tile - 2, tile - 2, 7);
    pen.fill();
  });
  pen.fillStyle = '#17131b';
  for (const side of [-1, 1]) {
    const x = snake[0].x * tile + 15 + direction[0] * 5 + side * direction[1] * 6;
    const y = snake[0].y * tile + 15 + direction[1] * 5 + side * direction[0] * 6;
    pen.beginPath();
    pen.arc(x, y, 3, 0, Math.PI * 2);
    pen.fill();
  }
  if (!food) return;
  pen.save();
  pen.translate(food.x * tile + 15, food.y * tile + 15);
  pen.rotate(0.35);
  pen.fillStyle = '#ffdb4a';
  pen.beginPath();
  pen.moveTo(-13, -10);
  pen.lineTo(13, -10);
  pen.lineTo(0, 15);
  pen.fill();
  pen.fillStyle = '#ff914d';
  pen.fillRect(-13, -12, 26, 5);
  pen.fillStyle = '#cc2634';
  pen.beginPath();
  pen.arc(-4, -3, 3, 0, 2 * Math.PI);
  pen.arc(2, 3, 2.5, 0, 2 * Math.PI);
  pen.fill();
  pen.restore();
}

function turn(key) {
  const next = directions[key];
  const last = turns.at(-1) || direction;
  // Block U-turns and keep at most two moves queued.
  if (next[0] === -last[0] && next[1] === -last[1]) return;
  if (state === 'ready') play();
  if (state === 'playing' && next !== last && turns.length < 2) turns.push(next);
}

start.addEventListener('click', toggleGame);
restart.addEventListener('click', () => { reset(); play(); });
for (const button of document.querySelectorAll('.pad button')) {
  button.addEventListener('click', () => turn(button.dataset.key));
}
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = letters[event.key.toLowerCase()] || event.key;
  if (Object.hasOwn(directions, key)) {
    event.preventDefault();
    turn(key);
  } else if (event.code === 'Space') {
    event.preventDefault();
    if (!event.repeat) toggleGame();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') pause();
});
reset();
