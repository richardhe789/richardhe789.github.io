// Small looping scenes for work without a screenshot, drawn in the same squares
// as the name. In index.html: <canvas class="shot scene" data-scene="carry" hidden>

const WIDE = 78; // squares; css/style.css uses the same shape, 39 / 19
const TALL = 38;

// Moving Out's pieces, seen from above. x and y are the middle of each one.
function disc(fill, x, y, halfWidths, color) {
  const top = y - (halfWidths.length - 1) / 2;
  halfWidths.forEach((half, row) => fill(x - half, top + row, half * 2 + 1, 1, color));
}

function player(fill, x, y, color, look) {
  disc(fill, x, y, [2, 4, 4, 5, 5, 5, 5, 5, 4, 4, 2], "name");
  disc(fill, x, y, [2, 3, 4, 4, 4, 4, 4, 3, 2], color);
  for (const side of [-2, 2]) {
    fill(x + side + look - 1, y - 2, 3, 3, "empty");
    fill(x + side + look, y - 1, 1, 2, "name");
  }
}

function crate(fill, x, y) {
  fill(x - 5, y - 5, 11, 11, "name");
  fill(x - 4, y - 4, 9, 9, "empty");
  for (let i = -4; i <= 4; i++) {
    fill(x + i, y + i, 1, 1, "name");
    fill(x + i, y - i, 1, 1, "name");
  }
}

// A speech bubble with a moving sound wave, above a player at x, y
function voice(fill, x, y, step) {
  fill(x - 6, y - 15, 13, 8, "name");
  fill(x - 5, y - 14, 11, 6, "empty");
  fill(x, y - 7, 1, 1, "name");
  for (let bar = 0; bar < 5; bar++) {
    const loud = Number("1423142"[(step + bar * 3) % 7]);
    fill(x - 4 + bar * 2, y - 9 - loud, 1, loud, "name");
  }
}

// Each scene is given the step number and marks squares with fill(x, y, w, h, color)
const SCENES = {
  // Robotics lab: two players talk while carrying a crate through a doorway to
  // the drop zone
  carry(step, fill) {
    const time = step % 122;
    const between = (from, to) => Math.min(Math.max(time - from, 0), to - from);
    const walked = between(0, 18); // to the crate
    const lifted = between(36, 44); // up, level with the doorway
    const carried = between(54, 96); // through it
    const x = 18 + carried;
    const y = 27 - lifted;
    const dropped = time >= 96;

    fill(0, 0, 78, 38, "alive"); // outer wall
    fill(1, 1, 76, 36, "empty");
    fill(38, 1, 4, 10, "alive"); // wall with a doorway
    fill(38, 28, 4, 9, "alive");
    for (let i = 0; i < 17; i++) {
      if (i % 4 > 1 && !dropped) continue; // dashed until the crate arrives
      const color = dropped ? "name" : "alive";
      fill(52 + i, 11, 1, 1, color);
      fill(52 + i, 27, 1, 1, color);
      fill(52, 11 + i, 1, 1, color);
      fill(68, 11 + i, 1, 1, color);
    }

    crate(fill, x, y);
    const height = y - 18 + walked;
    player(fill, x - 11, height, "name", 1);
    player(fill, x + 11, height, "alive", time < 54 || dropped ? -1 : 1);

    if ((time >= 19 && time < 27) || (time >= 97 && time < 105)) voice(fill, x - 11, height, step);
    if ((time >= 28 && time < 36) || (time >= 45 && time < 53) || (time >= 106 && time < 114)) {
      voice(fill, x + 11, height, step);
    }
  },

  // Navy Federal: fields are read off a document, lined up in a table and checked
  extract(step, fill) {
    const time = step % 90;
    const fields = [[10, 13], [15, 9], [20, 15], [25, 7], [30, 11]]; // y, width

    fill(5, 2, 29, 34, "name"); // page
    fill(6, 3, 27, 32, "empty");
    for (let i = 0; i < 6; i++) {
      fill(29 + i, 2 + i, 6 - i, 1, "empty"); // cut the corner, then fold it
      fill(28 + i, 2 + i, 1, 1, "name");
    }
    fill(28, 2, 1, 6, "name");
    fill(28, 7, 6, 1, "name");
    fill(9, 5, 13, 2, "name"); // heading

    for (let y = 8; y <= 33; y += 5) fill(43, y, 32, 1, "alive"); // table
    for (const x of [43, 64, 74]) fill(x, 8, 1, 26, "alive");

    for (const [y, width] of fields) {
      fill(9, y, 4, 2, "alive");
      fill(15, y, width, 2, "alive");
      if (y < 30) fill(9, y + 3, 21, 1, "alive");
    }
    if (time < 38) fill(2, 1 + time, 35, 1, "name"); // scan line
    for (const [y, width] of fields) {
      const since = time - y - 1; // steps since the scan line passed
      if (since < 0) continue;
      const moved = Math.min(1, since / 12);
      const eased = moved * moved * (3 - 2 * moved);
      fill(Math.round(15 + 31 * eased), y, width, 2, "name");
      if (since < 17) continue;
      [2, 3, 2, 1, 0].forEach((down, i) => fill(67 + i, y - 1 + down, 1, 1, "name")); // check mark
    }
  },
};

document.querySelectorAll(".scene").forEach((canvas) => {
  const paint = canvas.getContext("2d");
  const scene = SCENES[canvas.dataset.scene];
  const shown = Array.from({ length: WIDE * TALL }, () => [...colors.empty]); // colors on screen now
  let step = 60; // a good still picture for visitors who turned motion off
  let last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!canvas.closest(".open")) return;
    if (!still && now - last > 130) {
      step++;
      last = now;
    }

    const target = Array(WIDE * TALL).fill(colors.empty);
    scene(step, (left, top, width, height, color) => {
      for (let y = top; y < top + height; y++) {
        for (let x = left; x < left + width; x++) target[y * WIDE + x] = colors[color];
      }
    });

    const pixels = Math.round(canvas.clientWidth * window.devicePixelRatio);
    if (canvas.width !== pixels) {
      canvas.width = pixels;
      canvas.height = Math.round((pixels * TALL) / WIDE);
    }
    const size = canvas.width / WIDE;
    paint.clearRect(0, 0, canvas.width, canvas.height);
    shown.forEach((color, i) => {
      for (let k = 0; k < 3; k++) color[k] += (target[i][k] - color[k]) * (still ? 1 : 0.25);
      paint.fillStyle = `rgb(${color.map(Math.round)})`;
      paint.fillRect((i % WIDE) * size, Math.floor(i / WIDE) * size, size * 0.82, size * 0.82);
    });
  }

  canvas.hidden = false;
  requestAnimationFrame(frame);
});
