const mode = document.querySelector(".mode");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
let preference;
try {
  preference = localStorage.getItem("theme");
} catch { /* Storage is optional. */ }

function updateTheme() {
  const dark = preference ? preference === "dark" : systemTheme.matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  mode.querySelector("use").setAttribute("href", dark ? "#sun" : "#moon");
  mode.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
}
updateTheme();
systemTheme.addEventListener("change", updateTheme);
mode.hidden = false;
mode.addEventListener("click", () => {
  preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  updateTheme();
  try {
    localStorage.setItem("theme", preference);
  } catch { /* Keep the preference for this page. */ }
});

const search = document.querySelector("search");
const input = search.querySelector("input");
const statusLine = document.querySelector(".count");
const empty = document.querySelector("#empty");
const collections = Array.from(document.querySelectorAll("article"), article => {
  const description = article.querySelector(".summary").textContent;
  const sources = Array.from(article.querySelectorAll(".sources a"));
  const sourceLinks = document.createElement("p");
  sourceLinks.className = "matching-sources";
  article.querySelector(".inventory").after(sourceLinks);
  const repo = article.querySelector("a").pathname;
  const text = [description, repo, ...sources.map(link => link.textContent)].join(" ").toLowerCase();
  return { article, text, sources, sourceLinks };
});

function filterDirectory() {
  const query = input.value.toLowerCase().trim();
  const words = query.split(/\s+/);
  let matches = 0;
  for (const {article, text, sources, sourceLinks} of collections) {
    article.hidden = !words.every(word => text.includes(word));
    sourceLinks.replaceChildren();
    if (article.hidden) continue;
    matches++;
    if (!query) continue;

    const found = sources.filter(link =>
      words.every(word => link.textContent.toLowerCase().includes(word)));
    if (found.length) {
      sourceLinks.append(found.length === 1 ? "Matching source " : "Matching sources ");
      found.forEach((link, i) => {
        if (i) sourceLinks.append(", ");
        sourceLinks.append(link.cloneNode(true));
      });
    }
  }
  empty.hidden = matches > 0;
  statusLine.textContent = query ? matches + (matches === 1 ? " collection" : " collections") : "";
}
search.hidden = false;
input.addEventListener("input", filterDirectory);
window.addEventListener("pageshow", filterDirectory);
empty.querySelector("button").addEventListener("click", () => {
  input.value = "";
  filterDirectory();
  input.focus();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey &&
      event.target !== input && !document.querySelector("dialog[open]")) {
    event.preventDefault();
    input.focus();
  }
});

// The collection and quick-start links lead straight to GitHub without dialogs.
for (const link of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(link.dataset.dialog);
  if (!dialog?.showModal) continue;
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    link.closest("dialog")?.close();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

if (navigator.clipboard?.writeText) {
  for (const code of document.querySelectorAll("pre code")) {
    const copy = document.createElement("button");
    copy.setAttribute("aria-label", "Copy commands");
    copy.innerHTML = '<svg aria-hidden="true"><use href="#copy"/></svg><span role="status"></span>';
    const notice = copy.querySelector("span");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        notice.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        notice.textContent = "Selected";
      }
      setTimeout(() => { notice.textContent = ""; }, 2000);
    });
    code.after(copy);
  }
}
