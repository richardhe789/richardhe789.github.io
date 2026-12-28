// Lays the page out like a neural network: skills connect to the work that used
// them, and the chosen work connects to its details. Everything is built from the
// <article> blocks in index.html, so this file needs no edits to add a project.

const network = document.querySelector(".network");
const panels = [...network.querySelectorAll("article")];
const uses = panels.map((panel) => panel.dataset.skills.split(",").map((name) => name.trim()).filter(Boolean));
const names = [...new Set(uses.flat())]; // each skill once, in the order it first appears

function add(parent, tag, className = "", text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

const edges = document.createElementNS("http://www.w3.org/2000/svg", "svg");
edges.classList.add("edges");
edges.setAttribute("aria-hidden", "true");

const skillColumn = document.createElement("section");
skillColumn.className = "skills";
add(skillColumn, "h2", "", "Skills");
const skillList = add(skillColumn, "ul");
const skills = names.map((name) => {
  const skill = add(skillList, "li");
  add(skill, "span", "", name);
  add(skill, "i", "node");
  return skill;
});

const workColumn = document.createElement("div");
workColumn.className = "work";
const items = [];
network.querySelectorAll("section").forEach((group) => {
  const column = add(workColumn, "section");
  column.append(group.querySelector("h2"));
  group.querySelectorAll("article").forEach((panel) => {
    const item = add(column, "a", "item");
    item.href = `#${panel.id}`;
    add(item, "strong", "", panel.querySelector("h3").textContent);
    add(item, "small", "", panel.querySelector(".subtitle").textContent);
    items.push(item);
  });
});

const details = document.createElement("div");
details.className = "details";
details.append(...panels);
network.replaceChildren(edges, skillColumn, workColumn, details);
network.classList.add("on");

const stacked = window.matchMedia("(max-width: 900px)"); // same width as in style.css
const linked = () => panels.findIndex((panel) => `#${panel.id}` === location.hash);
let open = Math.max(0, linked()); // a link such as /#packed opens that project
let hovered = null; // item under the mouse; its connections show until it leaves

function update() {
  const shown = hovered ?? open;
  skills.forEach((skill, s) => {
    const active = uses[shown].includes(names[s]);
    skill.classList.toggle("active", active);
  });
  items.forEach((item, i) => {
    item.ariaCurrent = i === open;
    panels[i].classList.toggle("open", i === open);
  });
  edges.querySelectorAll(".signal").forEach((path) => {
    path.classList.toggle("lit", +path.dataset.i === (path.classList.contains("last") ? open : shown));
  });
}

function drawEdges() {
  const origin = network.getBoundingClientRect();
  const box = (element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left: left - origin.left, right: right - origin.left, top: top - origin.top, bottom: bottom - origin.top, middle: (top + bottom) / 2 - origin.top };
  };
  const curve = (x1, y1, x2, y2) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
  const from = skills.map(box);
  const faint = [];
  const signals = [];
  items.forEach((element, i) => {
    const item = box(element);
    const title = box(panels[i].querySelector("h3"));
    from.forEach((skill, s) => {
      if (!uses[i].includes(names[s])) return;
      const d = curve(skill.right, skill.middle, item.left, item.middle);
      faint.push(`<path d="${d}"/>`);
      signals.push(`<path class="signal" pathLength="1" data-i="${i}" d="${d}"/>`);
    });
    signals.push(`<path class="signal last" pathLength="1" data-i="${i}" d="${curve(item.right, item.middle, title.left - 14, title.middle)}"/>`);
  });
  edges.innerHTML = faint.join("") + signals.join("");
  edges.querySelectorAll(".signal").forEach((line) => {
    const stream = line.cloneNode();
    stream.classList.replace("signal", "stream");
    stream.removeAttribute("pathLength");
    edges.append(stream);
  });
  edges.getBoundingClientRect(); // so the first signals animate instead of appearing
  update();
}

// Sends one stream of squares from the skills into an item and, if that item is
// open, on to its title
const STREAM = 79; // length of the five squares, same as in style.css
const SPEED = 0.3; // pixels per millisecond
let streams = [];
let target; // the item they are heading for

function stop() {
  streams.forEach((stream) => stream.cancel());
  streams = [];
}

function send(i) {
  if (still) return;
  // Clicking an item whose stream is already on its way only adds the last part
  const underway = target === i && streams.some((stream) => stream.playState === "running");
  const elapsed = underway ? streams[0].currentTime : 0;
  if (!underway) stop();
  target = i;

  const flow = (line, delay) => {
    const length = line.getTotalLength();
    const offsets = [{ strokeDashoffset: STREAM }, { strokeDashoffset: -length }];
    streams.push(line.animate(offsets, { duration: (length + STREAM) / SPEED, delay }));
  };
  const lines = [...edges.querySelectorAll(`.stream[data-i="${i}"]`)];
  const last = lines.pop();
  const arrival = Math.min(...lines.map((line) => line.getTotalLength())) / SPEED; // of the first square
  if (!underway) lines.forEach((line) => flow(line, 0));
  if (i === open) flow(last, Math.max(0, arrival - elapsed));
}

items.forEach((item, i) => {
  item.addEventListener("click", (event) => {
    event.preventDefault();
    // Keep the part of the page on screen, so a shorter project can't pull it up
    network.style.minHeight = window.innerHeight - network.getBoundingClientRect().top + "px";
    const changed = open !== i;
    open = i;
    update();
    if (changed) send(i);
    // On phones the details sit below the buttons, so bring them up if they are out of view
    const title = panels[i].querySelector("h3").getBoundingClientRect();
    if (stacked.matches && title.bottom > window.innerHeight) {
      panels[i].scrollIntoView({ behavior: still ? "auto" : "smooth" });
    }
  });
  item.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return; // taps would leave it stuck
    hovered = i;
    update();
    send(i);
  });
  item.addEventListener("pointerleave", () => {
    hovered = null;
    update();
    if (target !== open) stop(); // its lines are no longer lit
  });
});

window.addEventListener("hashchange", () => {
  if (linked() < 0) return;
  open = linked();
  update();
});

// Opening a project changes the page's height but moves no lines, so only redraw
// when they really move; redrawing would cut the stream short
let drawn;
const resized = new ResizeObserver(() => {
  const size = `${network.clientWidth} ${workColumn.offsetHeight}`;
  if (size === drawn) return;
  drawn = size;
  drawEdges();
});
resized.observe(network);
resized.observe(workColumn);
document.fonts.ready.then(drawEdges); // the web font can move things without resizing the network
