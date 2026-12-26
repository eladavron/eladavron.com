// Build-time filters that turn the plain HTML rendered from Markdown into the
// markup the site's CSS expects, so page content can stay pure Markdown.
// Each filter is applied by the layout of the same name in src/_layouts.
const { Window } = require("happy-dom");

function withDocument(html, edit) {
  const window = new Window();
  try {
    const { document } = window;
    document.body.innerHTML = html;
    edit(document, document.body);
    return document.body.innerHTML;
  } finally {
    window.close();
  }
}

function element(document, tag, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}

const isBlank = (node) => node.nodeType === 3 && !node.textContent.trim();
const contentOf = (el) => [...el.childNodes].filter((node) => !isBlank(node));
const childrenOf = (el, tag) => [...el.children].filter((child) => child.tagName === tag);
const isHeading = (node, maxLevel) =>
  node.nodeType === 1 && /^H[1-6]$/.test(node.tagName) && Number(node.tagName[1]) <= maxLevel;

// Puts `start` and the siblings after it into `wrapper`, up to the first sibling matching `isEnd`.
function wrapRun(start, wrapper, isEnd) {
  start.before(wrapper);
  for (let node = start; node && (node === start || !isEnd(node));) {
    const next = node.nextSibling;
    wrapper.append(node);
    node = next;
  }
  return wrapper;
}

function retag(document, el, tag, className) {
  const replacement = element(document, tag, className);
  replacement.append(...el.childNodes);
  el.replaceWith(replacement);
  return replacement;
}

function trimEdges(el) {
  const first = el.firstChild;
  const last = el.lastChild;
  if (first?.nodeType === 3) first.textContent = first.textContent.trimStart();
  if (last?.nodeType === 3) last.textContent = last.textContent.trimEnd();
}

// A leading `# Heading` followed by a blockquote becomes the hero; the quote's
// last paragraph is its attribution. A paragraph holding only an image becomes the profile picture.
function home(html) {
  return withDocument(html, (document, root) => {
    const heading = root.firstElementChild;
    const quote = heading?.nextElementSibling;
    if (heading?.tagName === "H1" && quote?.tagName === "BLOCKQUOTE") {
      const hero = element(document, "div", "hero");
      heading.before(hero);
      hero.append(heading, quote);
      quote.className = "hero-quote";
      const paragraphs = childrenOf(quote, "P");
      if (paragraphs.length > 1) retag(document, paragraphs.pop(), "div", "quote-attribution");
      for (const p of paragraphs) p.replaceWith(...p.childNodes);
    }

    for (const p of childrenOf(root, "P")) {
      const [image, ...rest] = contentOf(p);
      if (image?.tagName === "IMG" && rest.length === 0) {
        image.className = "profile-pic";
        p.replaceWith(image);
      }
    }
  });
}

// Every `##` section becomes a timeline and every `###` in it an entry. An entry
// heading holds the logo, an optional name, and the dates in *emphasis*.
function timeline(html) {
  return withDocument(html, (document, root) => {
    for (const heading of childrenOf(root, "H2")) {
      const section = wrapRun(heading, element(document, "div", "timeline-section"), (n) => isHeading(n, 2));
      const list = element(document, "ol", "timeline");
      for (const entryHeading of childrenOf(section, "H3")) {
        const entry = wrapRun(entryHeading, element(document, "li", "timeline-item"), (n) => isHeading(n, 3));
        if (!list.parentNode) entry.before(list);
        list.append(entry);
        timelineHeader(document, entryHeading);
      }
    }
  });
}

function timelineHeader(document, heading) {
  const header = element(document, "div", "timeline-header");
  heading.before(header);
  header.append(heading);

  const dates = heading.querySelector("em");
  if (dates) {
    const span = element(document, "span", "timeline-date");
    span.append(...dates.childNodes);
    dates.remove();
    header.append(span);
  }

  const logo = heading.querySelector("img");
  if (logo) logo.classList.add("timeline-logo");
  const name = element(document, "span");
  name.append(...[...heading.childNodes].filter((node) => node !== logo));
  trimEdges(name);
  heading.replaceChildren(...(logo ? [logo] : []), ...(name.textContent.trim() ? [name] : []));
}

// A `##` section whose heading starts with an icon becomes a project card, and
// consecutive cards share a grid. Inside a card, a paragraph of image links
// becomes the badge row and a paragraph of plain links becomes the card's links.
function projects(html) {
  return withDocument(html, (document, root) => {
    for (const heading of childrenOf(root, "H2")) {
      const icon = contentOf(heading)[0];
      if (icon?.tagName !== "IMG") continue;
      icon.classList.add("project-icon");
      const card = wrapRun(heading, element(document, "div", "project-card"), (n) => isHeading(n, 2));

      for (const p of childrenOf(card, "P")) {
        const links = contentOf(p);
        if (!links.every((node) => node.tagName === "A")) continue;
        if (links.every(isImageLink)) {
          retag(document, p, "div", "project-badges");
        } else if (!links.some((link) => link.querySelector("img"))) {
          for (const link of links) link.classList.add("project-link");
          p.replaceWith(...p.childNodes);
        }
      }

      const previous = card.previousElementSibling;
      if (previous?.classList.contains("projects-grid")) {
        previous.append(card);
      } else {
        const grid = element(document, "div", "projects-grid");
        card.before(grid);
        grid.append(card);
      }
    }
  });
}

function isImageLink(link) {
  const content = contentOf(link);
  return content.length === 1 && content[0].tagName === "IMG";
}

const contactIcons = [
  [/^mailto:/, "fas fa-envelope"],
  [/^https?:\/\/(www\.)?github\.com\//, "fab fa-github"],
  [/^https?:\/\/(www\.)?linkedin\.com\//, "fab fa-linkedin"],
  [/^https?:\/\/(www\.)?bsky\.app\//, "fab fa-bluesky"],
];

// A `###` heading followed by a list becomes a contact card. Each item gets
// the icon matching its link, and web links open in a new tab.
function contact(html) {
  return withDocument(html, (document, root) => {
    for (const heading of childrenOf(root, "H3")) {
      const list = heading.nextElementSibling;
      if (list?.tagName !== "UL") continue;
      const card = element(document, "div", "contact-info");
      heading.before(card);
      card.append(heading, list);

      for (const item of childrenOf(list, "LI")) {
        const link = item.querySelector("a[href]");
        if (!link) continue;
        const href = link.getAttribute("href");
        const icon = contactIcons.find(([pattern]) => pattern.test(href));
        if (icon) item.prepend(element(document, "i", icon[1]), " ");
        if (/^https?:/.test(href)) {
          link.setAttribute("target", "_blank");
          link.setAttribute("rel", "noopener");
        }
      }
    }
  });
}

module.exports = { home, timeline, projects, contact };
