// Draws the name in grid squares and runs Conway's Game of Life around it.
// Moving the pointer over the grid brings squares to life.

const LETTERS = {
  R: ["1110", "1001", "1001", "1110", "1010", "1001", "1001"],
  i: ["1", "0", "1", "1", "1", "1", "1"],
  c: ["000", "000", "011", "100", "100", "100", "011"],
  h: ["1000", "1000", "1110", "1001", "1001", "1001", "1001"],
  a: ["0000", "0000", "0110", "0001", "0111", "1001", "0111"],
  r: ["000", "000", "101", "110", "100", "100", "100"],
  d: ["0001", "0001", "0111", "1001", "1001", "1001", "0111"],
  H: ["1001", "1001", "1001", "1111", "1001", "1001", "1001"],
  e: ["0000", "0000", "0110", "1001", "1111", "1000", "0111"],
};

const canvas = document.querySelector("canvas");
const paint = canvas.getContext("2d");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let colors; // from the current theme in style.css
let cols, rows, cell;
let shift; // moves the grid so a column starts exactly at the page margin
let name; // squares that spell the name
let blocked; // the name plus a one-square margin; life never enters, so it stays readable
let alive; // 1 where a square is living
let glow; // 0 to 1, eases toward alive so squares fade in and out

function readColors() {
  const style = getComputedStyle(document.documentElement);
  const rgb = (variable) => {
    const hex = style.getPropertyValue(variable).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  };
  colors = { empty: rgb("--cell"), alive: rgb("--alive"), name: rgb("--ink") };
}

function wordWidth(word) {
  return [...word].reduce((width, letter) => width + LETTERS[letter][0].length + 1, -1);
}

function writeWord(word, left, top) {
  for (const letter of word) {
    LETTERS[letter].forEach((line, y) => {
      [...line].forEach((bit, x) => {
        if (bit === "1") name[(top + y) * cols + left + x] = 1;
      });
    });
    left += LETTERS[letter][0].length + 1;
  }
}

function setUp() {
  const width = canvas.clientWidth;
  const narrow = width < 600;
  const page = document.querySelector(".intro").getBoundingClientRect();
  cell = page.width / (narrow ? 30 : 52);
  rows = narrow ? 22 : 13;
  const left = Math.ceil(page.left / cell); // columns before the page margin
  shift = page.left - left * cell;
  cols = Math.ceil((width - shift) / cell);

  const ratio = window.devicePixelRatio || 1;
  canvas.style.height = rows * cell + "px";
  canvas.width = width * ratio;
  canvas.height = rows * cell * ratio;
  paint.setTransform(ratio, 0, 0, ratio, 0, 0);

  name = new Uint8Array(cols * rows);
  alive = new Uint8Array(cols * rows);
  glow = new Float32Array(cols * rows);
  if (narrow) {
    writeWord("Richard", left, 3);
    writeWord("He", left, 12);
  } else {
    writeWord("Richard", left, 3);
    writeWord("He", left + wordWidth("Richard") + 4, 3);
  }
  blocked = name.map((_, i) => (neighbors(name, i % cols, Math.floor(i / cols)) > 0 || name[i] ? 1 : 0));
}

// Edges wrap around, so a square leaving on the right returns on the left
function at(x, y) {
  return ((y + rows) % rows) * cols + ((x + cols) % cols);
}

function neighbors(grid, x, y) {
  let count = -grid[at(x, y)];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) count += grid[at(x + dx, y + dy)];
  }
  return count;
}

function wake(x, y) {
  if (!blocked[at(x, y)]) alive[at(x, y)] = 1;
}

// Brings a random 5 by 5 patch to life
function seed() {
  const x = Math.floor(Math.random() * cols);
  const y = Math.floor(Math.random() * rows);
  for (let i = 0; i < 25; i++) {
    if (Math.random() < 0.45) wake(x + (i % 5), y + Math.floor(i / 5));
  }
}

// Conway's rules: a square is born with 3 neighbors and survives with 2 or 3.
// Left alone, the grid settles and stops, so new life is added when little moves.
function step() {
  let changed = 0;
  const next = new Uint8Array(alive.length);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const near = neighbors(alive, x, y);
      const i = at(x, y);
      next[i] = !blocked[i] && (near === 3 || (near === 2 && alive[i])) ? 1 : 0;
      if (next[i] !== alive[i]) changed++;
    }
  }
  alive = next;
  if (changed < alive.length / 40) seed();
}

function draw(sweep) {
  const size = cell * 0.82;
  paint.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < alive.length; i++) {
    const x = i % cols;
    const color = name[i] ? colors.name : colors.alive;
    const target = name[i] ? Number(x < sweep) : alive[i];
    glow[i] = still ? target : glow[i] + (target - glow[i]) * 0.14;
    const mix = colors.empty.map((from, k) => Math.round(from + (color[k] - from) * glow[i]));
    paint.fillStyle = `rgb(${mix})`;
    paint.fillRect(shift + x * cell, Math.floor(i / cols) * cell, size, size);
  }
}

let start, lastStep = 0;

function frame(now) {
  start ??= now;
  if (now - lastStep > 130) {
    step();
    lastStep = now;
  }
  draw(((now - start) / 900) * cols); // the name fills in from left to right
  requestAnimationFrame(frame);
}

canvas.hidden = false;
readColors();
setUp();

let lastWidth = canvas.clientWidth;
window.addEventListener("resize", () => {
  if (canvas.clientWidth === lastWidth) return; // phones resize when the address bar hides
  lastWidth = canvas.clientWidth;
  setUp();
  if (still) draw(cols);
});

if (still) {
  draw(cols);
} else {
  canvas.addEventListener("pointermove", (event) => {
    const x = Math.floor((event.offsetX - shift) / cell);
    const y = Math.floor(event.offsetY / cell);
    wake(x, y);
    wake(x + 1, y);
    wake(x, y + 1);
  });
  requestAnimationFrame(frame);
}
