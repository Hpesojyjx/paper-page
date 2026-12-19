const get = selector => document.querySelector(selector);
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name) {
  const paths = {
    paper: "M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6m-6 4h6",
    code: "M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18",
    model: "M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5l10 5.6 10-5.6M12 13v10M7 5l10 5.5",
    image: "M2 4h20v16H2z M2 17l6-6 5 5 3-3 6 6 M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
    video: "M2 5h13v14H2zM15 10l7-4v12l-7-4",
    copy: "M8 8h13v14H8z M4 16H2V2h13v2",
    link: "M13 3h8v8 M21 3 9 15 M10 5H3v16h16v-7",
  };
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name] || paths.link);
  svg.append(path);
  return svg;
}

function link(label, url) {
  const node = element(url ? "a" : "span", "", label);
  if (url) node.href = url;
  return node;
}

function heading() {
  document.title = paper.title;
  const h1 = get("h1");
  h1.textContent = paper.shortTitle || paper.title;
  h1.classList.toggle("long", h1.textContent.length > 15);
  get(".headline p").textContent = paper.subtitle;
  const title = get("#title");
  title.append(element("h2", "", paper.title));
  const authors = element("div", "authors");
  for (const person of paper.authors) {
    const author = link(person.name, person.url);
    if (person.affiliation) author.append(element("sup", "", person.affiliation));
    authors.append(author);
  }
  const affiliations = element("div", "affiliations");
  paper.affiliations.forEach((name, index) => {
    const institution = element("span", "", name);
    institution.prepend(element("sup", "", index + 1));
    affiliations.append(institution);
  });
  const links = element("div", "links");
  for (const item of paper.links) {
    const node = link(item.label, item.url);
    if (!item.url) node.title = "Link placeholder";
    node.prepend(icon(item.icon));
    links.append(node);
  }
  if (authors.childElementCount) title.append(authors);
  if (affiliations.childElementCount) title.append(affiliations);
  if (paper.note) title.append(element("p", "note", paper.note));
  if (links.childElementCount) title.append(links);
}

function media(item) {
  const figure = element("figure");
  if (item.video) {
    const player = element("video");
    player.controls = player.playsInline = true;
    player.preload = "metadata";
    if (item.poster) player.poster = item.poster;
    player.src = item.video;
    player.setAttribute("aria-label", item.caption || "Video");
    figure.append(player);
  } else if (item.image) {
    const image = element("img");
    image.loading = "lazy";
    image.src = item.image;
    image.alt = item.alt || "";
    figure.append(image);
  } else {
    const kind = "video" in item ? "video" : "image";
    const slot = element("div", "placeholder " + kind, item.alt || item.caption);
    slot.prepend(icon(kind));
    figure.append(slot);
  }
  if (item.caption && (item.image || item.video || item.alt)) {
    figure.append(element("figcaption", "", item.caption));
  }
  return figure;
}

function comparison(item) {
  const figure = element("figure");
  const container = element("div", "scroll");
  const table = element("table");
  table.setAttribute("aria-label", item.caption || "Results");
  const head = table.createTHead();
  const body = table.createTBody();
  item.table.forEach((values, i) => {
    const row = (i ? body : head).insertRow();
    values.forEach((value, j) => {
      const cell = element(i && j ? "td" : "th", "", String(value));
      if (!i || !j) cell.scope = i ? "row" : "col";
      row.append(cell);
    });
  });
  container.append(table);
  figure.append(container);
  if (item.caption) figure.append(element("figcaption", "", item.caption));
  return figure;
}

function gallery(items) {
  const figure = element("div");
  const buttons = element("div", "tabs");
  const panel = element("div");
  figure.append(buttons, panel);
  items.forEach((item, index) => {
    const button = element("button", "", item.label || "Example " + (index + 1));
    button.onclick = () => {
      for (const tab of buttons.children) tab.setAttribute("aria-pressed", tab === button);
      panel.replaceChildren(media(item));
    };
    buttons.append(button);
    if (!index) button.click();
    else button.setAttribute("aria-pressed", "false");
  });
  return figure;
}

function citation(value) {
  const box = element("div", "citation");
  const button = element("button", "copy");
  const label = element("span", "", "Copy BibTeX");
  label.setAttribute("aria-live", "polite");
  button.append(icon("copy"), label);
  const code = element("pre", "", value);
  let timer;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value);
      label.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      label.textContent = "Selected · copy with ⌘C or Ctrl+C";
    }
    clearTimeout(timer);
    timer = setTimeout(() => label.textContent = "Copy BibTeX", 3000);
  };
  box.append(button, code);
  return box;
}

function renderBlock(item) {
  if ("text" in item) return element("p", "", item.text);
  if (item.list) {
    const list = element("ul");
    for (const text of item.list) list.append(element("li", "", text));
    return list;
  }
  if (item.table) return comparison(item);
  if (item.gallery) return gallery(item.gallery);
  if (item.bibtex) return citation(item.bibtex);
  return media(item);
}

heading();
const contents = get("#contents");
contents.append(link("Title", "#title"));
for (const data of paper.sections) {
  const section = element("section");
  section.id = data.id;
  section.append(element("h2", "", data.title), ...data.blocks.map(renderBlock));
  get("#sections").append(section);
  contents.append(link(data.title, "#" + data.id));
}

const menu = get(".menu");
const closeMenu = () => menu.setAttribute("aria-expanded", "false");
menu.onclick = () => menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
const anchors = [...contents.children];
const targets = anchors.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
let current;
function updateContents() {
  const last = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = last ? anchors.length - 1 : targets.findLastIndex(s => s.getBoundingClientRect().top <= 100);
  const next = anchors[Math.max(0, index)];
  if (current !== next) {
    current?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    current = next;
  }
}
addEventListener("scroll", updateContents, { passive: true });
addEventListener("resize", updateContents);
updateContents();
