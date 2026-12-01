"use strict";

const grids = {
  cinematics: document.getElementById("cinematics-grid"),
  unity: document.getElementById("unity-grid"),
  print: document.getElementById("print-grid"),
  more: document.getElementById("more-grid")
};
const dialog = document.getElementById("case");
const dialogBody = document.getElementById("case-body");
const projects = new Map([...Object.values(portfolio).flat(), roomProject, ...achievements, ...games].map((project) => [project.id, project]));

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function asset(name) {
  return "assets/" + name + ".webp";
}

function image([name, caption], decorative = false) {
  const media = document.createElement("img");
  media.src = asset(name);
  media.alt = decorative ? "" : caption;
  media.loading = "lazy";
  media.decoding = "async";
  return media;
}

function card(project) {
  const classes = ["project"];
  if (project.wide) classes.push("wide");
  if (!project.images?.length) classes.push("has-no-media");
  const article = element("article", classes.join(" "));
  article.id = project.id;

  if (project.images?.length) {
    const media = element("div", project.contain ? "project-media contain" : "project-media");
    if (project.collage) {
      media.classList.add("project-collage");
      for (const [file, label] of project.collage) {
        const panel = element("div", "collage-panel");
        panel.append(image([file, label], true), element("span", "", label));
        media.append(panel);
      }
    } else {
      media.append(image(project.images[0], true));
    }
    article.append(media);
  }

  const copy = element("div", "project-copy");
  copy.append(element("div", "project-type", project.type), element("h3", "", project.title), element("p", "", project.summary));
  if (project.detail || project.images?.length || project.videos?.length || project.links?.length) {
    const button = element("button", "case-trigger", "Подробнее");
    button.type = "button";
    button.setAttribute("aria-label", "Подробнее о проекте «" + project.title + "»");
    button.addEventListener("click", () => openCase(project));
    copy.append(button);
  }
  article.append(copy);
  return article;
}

function renderGrid(key, items) {
  grids[key].replaceChildren(...items.map(card));
}

function galleryFor(project) {
  const gallery = element("div", "gallery");
  for (const [file, caption, poster] of project.videos || []) {
    const figure = element("figure", "case-video");
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.src = "assets/" + file;
    video.poster = asset(poster);
    video.setAttribute("aria-label", caption);
    figure.append(video, element("figcaption", "", caption));
    gallery.append(figure);
  }
  for (const item of project.images || []) {
    const figure = document.createElement("figure");
    figure.append(image(item), element("figcaption", "", item[1]));
    gallery.append(figure);
  }
  return gallery;
}

let previousFocus;

function openCase(project) {
  previousFocus = document.activeElement;
  const copy = element("section", "case-copy");
  const title = element("h2", "", project.title);
  title.id = "case-title";
  copy.append(element("div", "case-type", project.type), title);
  if (project.detail) copy.append(element("p", "", project.detail));

  if (project.facts?.length) {
    const list = document.createElement("ul");
    for (const fact of project.facts) list.append(element("li", "", fact));
    copy.append(list);
  }
  if (project.links?.length) {
    const links = element("div", "case-links");
    for (const [label, url] of project.links) {
      const link = element("a", "text-link", label);
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      links.append(link);
    }
    copy.append(links);
  }

  dialogBody.replaceChildren(copy);
  if (project.images?.length || project.videos?.length) dialogBody.append(galleryFor(project));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector(".close").focus();
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  dialogBody.replaceChildren();
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
});

const viewFormat = new Intl.NumberFormat("ru-RU");
const viewPlural = new Intl.PluralRules("ru-RU");
const viewLabels = {one: "просмотр", few: "просмотра", many: "просмотров", other: "просмотра"};
const modelGrid = document.getElementById("work-grid");
const modelItems = sketchfabModels.map((model) => {
  const item = element("li", "model-item");
  const link = element("a", "model-link");
  link.href = model.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const media = document.createElement("img");
  media.src = "assets/sketchfab/" + model.image;
  media.alt = "";
  media.loading = "lazy";
  media.decoding = "async";
  media.width = 660;
  media.height = 371;
  const caption = element("div", "model-caption");
  caption.append(
    element("h3", "", model.name),
    element("span", "model-views", viewFormat.format(model.views) + " " + viewLabels[viewPlural.select(model.views)])
  );
  link.append(media, caption);
  item.append(link);
  return item;
});

const MODEL_PREVIEW = 8;
const modelToggle = document.getElementById("work-toggle");
modelGrid.replaceChildren(...modelItems.slice(0, MODEL_PREVIEW));
if (modelToggle) {
  if (modelItems.length <= MODEL_PREVIEW) modelToggle.hidden = true;
  modelToggle.addEventListener("click", () => {
    const expanded = modelToggle.getAttribute("aria-expanded") === "true";
    modelGrid.replaceChildren(...(expanded ? modelItems.slice(0, MODEL_PREVIEW) : modelItems));
    modelToggle.setAttribute("aria-expanded", String(!expanded));
    modelToggle.textContent = expanded ? "Смотреть все модели" : "Свернуть каталог";
    if (expanded) modelGrid.scrollIntoView({block: "start"});
  });
}

for (const key of Object.keys(grids)) renderGrid(key, portfolio[key]);
document.querySelectorAll("button[data-case]").forEach((button) => {
  button.addEventListener("click", () => openCase(projects.get(button.dataset.case)));
});

const initialAnchor = document.getElementById(location.hash.slice(1));
if (initialAnchor) {
  requestAnimationFrame(() => initialAnchor.scrollIntoView({behavior: "instant"}));
}
