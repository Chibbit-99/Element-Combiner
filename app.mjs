import { elements, families, bySymbol } from "./elements.mjs";
import { combine, recoverCompound } from "./chemistry.mjs";
import { reactions } from "./reactivity.mjs";

const icons = {
  flask: '<path d="M9 3h6m-5 0v6L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3M8 15h8"/><path d="M10 18h.01m3-1h.01"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  book: '<path d="M12 6.5C9.5 4.5 6.5 4 3 5v14c3.5-1 6.5-.5 9 1.5 2.5-2 5.5-2.5 9-1.5V5c-3.5-1-6.5-.5-9 1.5zm0 0v14"/>',
  shuffle: '<path d="M3 6h3c4 0 6 12 10 12h5m-4-4 4 4-4 4M3 18h3c1.4 0 2.6-1.7 3.8-4m4.4-4C15.4 7.7 16.6 6 18 6h3m-4-4 4 4-4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  atom: '<circle cx="12" cy="12" r="1.2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const get = id => document.getElementById(id);
const button = (label, className = "") => {
  const node = document.createElement("button");
  node.type = "button";
  node.className = className;
  node.setAttribute("aria-label", label);
  return node;
};
const storageKey = "mixmatter.discoveries.v1";
const discoveries = new Map();
const ingredients = [];
let benchVisible = true;
const benchJump = get("bench-jump");
const benchObserver = new IntersectionObserver(([entry]) => {
  benchVisible = entry.isIntersecting;
  updateBenchJump();
});
benchObserver.observe(get("mix-actions"));

function updateBenchJump() {
  benchJump.hidden = benchVisible || ingredients.length === 0;
  benchJump.textContent = `View bench · ${ingredients.length}`;
}
let familyFilter = "";
let journalFilter = "all";
let latest;
let latestWasNew;
let storageNotice = "";

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  if (Array.isArray(saved)) {
    for (const entry of saved) {
      const item = recoverCompound(typeof entry === "string" ? entry : entry?.key);
      if (!item) continue;
      item.events = Array.isArray(entry?.events) ? [...new Set(entry.events.filter(id => reactions.has(id)))] : [];
      discoveries.set(item.key, item);
    }
  }
} catch {
  storageNotice = "Saved discoveries could not be read.";
}

function saveDiscoveries() {
  try {
    const entries = Array.from(discoveries.values(), ({ key, events }) => events.length ? { key, events } : key);
    localStorage.setItem(storageKey, JSON.stringify(entries));
    storageNotice = "";
  } catch {
    storageNotice = "New discoveries could not be saved on this device.";
  }
}

const status = message => { get("game-status").textContent = message; };
const help = get("help-dialog");
for (const placeholder of document.querySelectorAll("[data-icon]")) {
  placeholder.innerHTML = icon(placeholder.dataset.icon);
}
get("help-button").addEventListener("click", () => help.showModal());

function addIngredient(item) {
  ingredients.push(item);
  renderTray();
  get("mix-tray").scrollLeft = get("mix-tray").scrollWidth;
  status(`Added ${item.name}. ${ingredients.length} ingredients on the bench.`);
}

function renderTray() {
  const nodes = ingredients.map((item, index) => {
    const chip = document.createElement("div");
    chip.className = "ingredient";
    const tile = document.createElement("span");
    tile.className = `ingredient-tile family-${item.family ?? "compound"}`;
    tile.textContent = item.symbol ?? item.formula;
    tile.title = item.formula ?? item.name;
    const name = document.createElement("span");
    name.className = "ingredient-name";
    name.textContent = item.name;
    const remove = button(`Remove ${item.name}`, "remove-ingredient");
    remove.innerHTML = icon("close");
    remove.addEventListener("click", () => {
      ingredients.splice(index, 1);
      renderTray();
      const buttons = get("mix-tray").querySelectorAll("button");
      (buttons[index] ?? buttons[index - 1] ?? get("element-search")).focus();
      status(`Removed ${item.name}. ${ingredients.length} ingredients remain.`);
    });
    chip.append(tile, name, remove);
    return chip;
  });

  while (nodes.length < 3) {
    const placeholder = document.createElement("div");
    placeholder.className = "empty-slot";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.innerHTML = `<span>${icon("plus")}</span><small>Add ingredient</small>`;
    nodes.push(placeholder);
  }
  const tray = get("mix-tray");
  const previousScroll = tray.scrollLeft;
  const layout = document.createDocumentFragment();
  nodes.forEach((node, index) => {
    if (index > 0) {
      const separator = document.createElement("span");
      separator.className = "tray-plus";
      separator.setAttribute("aria-hidden", "true");
      separator.textContent = "+";
      layout.append(separator);
    }
    layout.append(node);
  });
  tray.replaceChildren(layout);
  tray.scrollLeft = previousScroll;
  get("mix-button").disabled = ingredients.length < 2;
  get("clear-button").disabled = !ingredients.length;
  updateBenchJump();
}

function setIngredients(items) {
  ingredients.splice(0, ingredients.length, ...items);
  renderTray();
  get("mix-tray").scrollLeft = 0;
  status(items.length ? `Loaded ${items.map(item => item.name).join(", ")}.` : "Bench cleared.");
}

get("clear-button").addEventListener("click", () => {
  setIngredients([]);
  get("element-search").focus();
});
get("random-button").addEventListener("click", () => {
  const pool = [...elements, ...discoveries.values()];
  const count = 2 + Math.floor(Math.random() * 3);
  setIngredients(Array.from({ length: count }, () => pool[Math.floor(Math.random() * pool.length)]));
});
for (const recipe of document.querySelectorAll("[data-recipe]")) {
  recipe.addEventListener("click", () => {
    setIngredients(recipe.dataset.recipe.split(",").map(symbol => bySymbol.get(symbol)));
    get("mix-button").focus();
  });
}

const familyButtons = new Map();
for (const [family, label] of Object.entries(families)) {
  const control = button(`Filter by ${label}`, `legend-button family-${family}`);
  control.setAttribute("aria-pressed", "false");
  const dot = document.createElement("span");
  control.append(dot, label);
  control.addEventListener("click", () => {
    familyFilter = familyFilter === family ? "" : family;
    for (const [key, item] of familyButtons) item.setAttribute("aria-pressed", key === familyFilter);
    filterElements();
  });
  familyButtons.set(family, control);
  get("legend").append(control);
}

const grid = get("element-grid");
const tiles = elements.map(element => {
  const label = `${element.name} (${element.symbol}), atomic number ${element.number}`;
  const tile = button(`Add ${label}`, `element family-${element.family}`);
  tile.title = label;
  tile.style.setProperty("--position", `${element.row} / ${element.column}`);
  tile.innerHTML = `<small>${element.number}</small><strong>${element.symbol}</strong><span>${element.name}</span>`;
  tile.addEventListener("click", () => addIngredient(element));
  grid.append(tile);
  return tile;
});
for (const [index, [label, range]] of [["Ln", "57–71"], ["An", "89–103"]].entries()) {
  const tile = document.createElement("span");
  tile.className = `series family-${index === 0 ? "lanthanide" : "actinide"}`;
  tile.style.setProperty("--position", `${index + 6} / 3`);
  tile.innerHTML = `<small>${range}</small><strong>${label}↓</strong>`;
  grid.append(tile);
}

function filterElements() {
  const search = get("element-search").value.trim().toLowerCase();
  grid.classList.toggle("search-results", Boolean(search));
  if (search) grid.parentElement.scrollLeft = 0;
  let matches = 0;
  elements.forEach((element, index) => {
    const visible = (!familyFilter || element.family === familyFilter) &&
      (element.name.toLowerCase().includes(search) || element.symbol.toLowerCase().includes(search) ||
        String(element.number) === search || (element.symbol === "Al" && "aluminum".includes(search)) ||
        (element.symbol === "Cs" && "cesium".includes(search)));
    tiles[index].classList.toggle("dimmed", !visible);
    tiles[index].disabled = !visible;
    if (visible) matches++;
  });
  get("table-empty").hidden = matches > 0;
}

get("element-search").addEventListener("input", filterElements);
get("element-search").addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.ctrlKey || event.metaKey) return;
  const matches = tiles.filter(tile => !tile.disabled);
  if (matches.length === 1) matches[0].click();
});

function discoveryBadge(item) {
  const badge = document.createElement("span");
  badge.className = `discovery-badge ${item.real ? "real" : "fictional"}`;
  badge.textContent = item.real ? (item.kind === "molecule" ? "Real molecule" : "Real compound") : `Fictional · ${item.chaos}`;
  return badge;
}

function reactionReport(event) {
  const report = document.createElement("div");
  report.className = `reaction-report effect-${event.effect}`;
  const details = document.createElement("div");
  const level = document.createElement("p");
  level.className = "eyebrow";
  level.textContent = event.level.toUpperCase();
  const title = document.createElement("h4");
  title.textContent = event.title;
  const description = document.createElement("p");
  description.textContent = event.description;
  details.append(level, title, description);
  if (event.context) {
    const context = document.createElement("p");
    context.className = "reaction-context";
    context.textContent = event.context;
    details.append(context);
  }
  const graphic = document.createElement("span");
  graphic.className = "reaction-graphic";
  graphic.textContent = event.effect === "fizz" ? "◌" : "✷";
  graphic.setAttribute("aria-hidden", "true");
  report.append(details, graphic);
  return report;
}

function renderLatest() {
  const target = get("latest-result");
  target.hidden = false;
  target.replaceChildren();
  target.classList.remove("revealed");
  const notes = document.createElement("div");
  const headline = document.createElement("p");
  headline.className = "eyebrow";
  headline.textContent = latestWasNew ? "✧ NEW DISCOVERY" : "✧ ALREADY DISCOVERED";
  const name = document.createElement("h3");
  name.textContent = latest.name;
  const formula = document.createElement("p");
  formula.className = "result-formula";
  formula.textContent = latest.formula;
  notes.append(headline, name, formula);
  if (latest.description) {
    const description = document.createElement("p");
    description.className = "result-description";
    description.textContent = latest.description;
    notes.append(description);
  }
  const side = document.createElement("div");
  side.className = "result-actions";
  const reuse = button(`Add ${latest.name} back to the bench`, "secondary");
  reuse.innerHTML = `${icon("plus")} Use again`;
  const product = latest;
  reuse.addEventListener("click", () => addIngredient(product));
  side.append(discoveryBadge(latest), reuse);
  if (latest.reaction) target.append(reactionReport(reactions.get(latest.reaction)));
  target.append(notes, side);
  requestAnimationFrame(() => target.classList.add("revealed"));
}

function renderJournal() {
  const count = discoveries.size;
  get("nav-count").textContent = count;
  get("journal-count").textContent = count;
  get("journal-count").setAttribute("aria-label", `${count} discoveries`);
  const target = get("journal-body");
  target.replaceChildren();
  const items = [...discoveries.values()].reverse().filter(item =>
    journalFilter === "all" || item.real === (journalFilter === "real")
  );
  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "journal-empty";
    empty.innerHTML = `<span class="empty-atom">${icon("atom")}<i>✦</i><b>✧</b></span>
      <h3>${count ? "Nothing here yet" : "No discoveries yet"}</h3>
      <p>${count ? "Try another filter or keep experimenting." : "Your discoveries will show up here after your first reaction."}</p>`;
    target.append(empty);
  } else {
    const list = document.createElement("ul");
    list.className = "discovery-list";
    list.setAttribute("aria-label", "Discovered compounds");
    for (const item of items) {
      const row = document.createElement("li");
      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = item.name;
      const formula = document.createElement("p");
      formula.textContent = item.formula;
      formula.title = item.formula;
      details.append(title, formula, discoveryBadge(item));
      for (const id of item.events) {
        const event = document.createElement("span");
        event.className = "reaction-tag";
        event.textContent = "✷ " + reactions.get(id).title;
        details.append(event);
      }
      const add = button(`Add ${item.name} to the bench`, "icon-button add-discovery");
      add.innerHTML = icon("plus");
      add.addEventListener("click", () => addIngredient(item));
      row.append(details, add);
      list.append(row);
    }
    target.append(list);
  }
  if (storageNotice) {
    const notice = document.createElement("p");
    notice.className = "storage-notice";
    notice.textContent = storageNotice;
    target.append(notice);
  }
}

function react() {
  if (ingredients.length < 2) return;
  latest = combine(ingredients);
  const existing = discoveries.get(latest.key);
  latestWasNew = !existing;
  const events = existing?.events ?? [];
  const newEvent = latest.reaction && !events.includes(latest.reaction);
  if (latestWasNew || newEvent) {
    discoveries.set(latest.key, { ...latest, events: newEvent ? [...events, latest.reaction] : events });
    saveDiscoveries();
    const visibleFilter = latest.real ? "real" : "fictional";
    if (journalFilter !== "all" && visibleFilter !== journalFilter) setJournalFilter("all");
    renderJournal();
  }
  ingredients.length = 0;
  renderTray();
  renderLatest();
  get("latest-result").querySelector("button").focus({ preventScroll: true });
  const event = reactions.get(latest.reaction);
  const announcement = event ? `${event.level}. ${event.title}. ` : "";
  status(announcement + `${latestWasNew ? "Discovered" : "Already discovered"} ${latest.name}. ${latest.real ? "Real" : "Fictional"}.`);
}

function setJournalFilter(filter) {
  journalFilter = filter;
  for (const control of get("journal-filters").querySelectorAll("button")) {
    control.setAttribute("aria-pressed", control.dataset.filter === filter);
  }
}

for (const control of get("journal-filters").querySelectorAll("button")) {
  control.addEventListener("click", () => {
    setJournalFilter(control.dataset.filter);
    renderJournal();
  });
}

get("mix-button").addEventListener("click", react);
document.addEventListener("keydown", event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !help.open && ingredients.length >= 2) {
    event.preventDefault();
    react();
  }
});

renderTray();
renderJournal();
