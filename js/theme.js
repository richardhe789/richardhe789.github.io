// Light/dark button. The new theme spreads out from the button one square at a
// time, the way a breadth-first search explores a grid.

const SUN = ["0001000", "0100010", "0011100", "1011101", "0011100", "0100010", "0001000"];
const MOON = ["0011100", "0111000", "1110000", "1110000", "1110001", "0111111", "0011110"];

const root = document.documentElement;
const button = document.querySelector(".theme");

function drawIcon() {
  let squares = "";
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const shapes = [SUN[y][x] === "1" && "sun", MOON[y][x] === "1" && "moon"].filter(Boolean);
      if (!shapes.length) continue;
      const order = Math.abs(x - 3) + Math.abs(y - 3); // center squares change first
      squares += `<rect class="${shapes.join(" ")}" style="--order:${order}" x="${x + 0.08}" y="${y + 0.08}" width=".84" height=".84"/>`;
    }
  }
  button.innerHTML = `<svg viewBox="0 0 7 7" aria-hidden="true">${squares}</svg>`;
}

// Every square reachable in `steps` moves: a diamond with stair-stepped edges
function reached(steps, size, left, top) {
  const corners = [];
  const add = (x, y) => corners.push(`${left + x * size}px ${top + y * size}px`);
  for (let i = 0; i <= steps; i++) add(i + 1, i - steps), add(i + 1, i - steps + 1);
  for (let i = 0; i <= steps; i++) add(steps - i + 1, i + 1), add(steps - i, i + 1);
  for (let i = 0; i <= steps; i++) add(-i, steps - i + 1), add(-i, steps - i);
  for (let i = 0; i <= steps; i++) add(i - steps, -i), add(i - steps + 1, -i);
  return `polygon(${corners.join()})`;
}

function setTheme(dark) {
  if (dark) root.dataset.theme = "dark";
  else delete root.dataset.theme;
  button.ariaPressed = dark;
  readColors(); // from life.js
  draw(cols);
}

button.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {} // private browsing: the theme just won't be remembered

  if (still || !document.startViewTransition) {
    setTheme(dark);
    return;
  }

  const box = button.getBoundingClientRect();
  const size = Math.max(24, window.innerWidth / 40);
  const left = box.left + (box.width - size) / 2;
  const top = box.top + (box.height - size) / 2;
  const farthest = Math.ceil((Math.max(left, window.innerWidth - left) + Math.max(top, window.innerHeight - top)) / size) + 1;
  const frames = Array.from({ length: farthest + 1 }, (_, steps) => ({ clipPath: reached(steps, size, left, top) }));

  const transition = document.startViewTransition(() => setTheme(dark));

  // While the theme spreads, the page can't be clicked and every click lands on
  // <html>. End the animation and pass the click on to what is under the mouse.
  const passOn = (event) => {
    if (event.target !== root) return;
    removeEventListener("click", passOn);
    transition.skipTransition();
    requestAnimationFrame(() => {
      document.elementFromPoint(event.clientX, event.clientY)?.dispatchEvent(new MouseEvent("click", event));
    });
  };
  addEventListener("click", passOn);
  transition.finished.finally(() => removeEventListener("click", passOn));

  transition.ready.then(
    () => root.animate(frames, { duration: 1000, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }),
    () => {}, // skipped before it began; the theme is still set
  );
});

drawIcon();
button.ariaPressed = root.dataset.theme === "dark";
button.hidden = false;
