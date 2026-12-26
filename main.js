"use strict";
const root = document.documentElement;
const header = document.querySelector("header");
const nav = document.querySelector("nav");
const sectionLinks = [...nav.querySelectorAll("a")];
const sections = sectionLinks.map(a => document.querySelector(a.hash));
const byId = id => document.getElementById(id);
const menu = byId("menu");
const language = byId("language");
const theme = byId("theme");
const copy = byId("copy");
const statusText = byId("status");
const abstract = byId("abstract");
const expand = byId("abstract-toggle");

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function tr(en, zh) { return root.lang === "en" ? en : zh; }
function label(button, text) {
  button.title = text;
  button.setAttribute("aria-label", text);
}
function translateControls() {
  document.title = tr("Jiahao Liu 刘家豪 · Beijing Jiaotong University", "刘家豪 Jiahao Liu · 北京交通大学");
  nav.setAttribute("aria-label", tr("Main", "主导航"));
  label(language, tr("切换到中文", "Switch to English"));
  label(menu, tr("Menu", "导航菜单"));
  label(copy, tr("Copy email address", "复制邮箱地址"));
  const dark = root.dataset.theme === "dark";
  label(theme, dark ? tr("Light mode", "浅色模式") : tr("Dark mode", "深色模式"));
  theme.querySelector("use").setAttribute("href", dark ? "#i-sun" : "#i-moon");
}

language.addEventListener("click", () => {
  const active = nav.querySelector("[aria-current]");
  const prevSection = active && document.querySelector(active.hash);
  const atTop = window.scrollY < header.offsetHeight;
  const before = prevSection?.getBoundingClientRect().top;
  root.lang = tr("zh-CN", "en");
  const code = tr("en", "zh");
  save("language", code);
  try {
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    history.replaceState(null, "", url);
  } catch {}
  translateControls();
  if (!atTop && prevSection) {
    window.scrollBy({top:prevSection.getBoundingClientRect().top - before, behavior:"instant"});
  }
  highlight();
});
theme.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  save("theme",root.dataset.theme);
  translateControls();
});
function setMenu(open) {
  header.classList.toggle("expanded", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!header.classList.contains("expanded")));
document.addEventListener("click", e => {
  if (!header.contains(e.target) || e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && header.classList.contains("expanded")) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener("focusout", e => { if (!header.contains(e.relatedTarget)) setMenu(false); });
expand.addEventListener("click", () => {
  abstract.hidden = !abstract.hidden;
  expand.setAttribute("aria-expanded", String(!abstract.hidden));
  highlight();
});

let resetStatus;
copy.addEventListener("click", async () => {
  const email = document.querySelector(".links a[href^='mailto:']");
  let ok = false;
  try {
    await navigator.clipboard.writeText(email.textContent);
    ok = true;
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(email);
    try { ok = document.execCommand("copy"); } catch {}
    if (ok) selection.removeAllRanges();
  }
  const shape = copy.querySelector("use");
  shape.setAttribute("href", ok ? "#i-check" : "#i-copy");
  statusText.textContent = ok ? tr("Email copied", "邮箱已复制") : tr("Select and copy the address", "请选中邮箱复制");
  clearTimeout(resetStatus);
  resetStatus = setTimeout(() => {
    statusText.textContent = "";
    shape.setAttribute("href","#i-copy");
  }, 2100);
});

// If several sections fit in the last viewport, keep the link the visitor chose.
function highlight() {
  const edge = header.offsetHeight + 45;
  const end = window.innerHeight + window.scrollY >= root.scrollHeight - 3;
  const target = sections.find(s => "#" + s.id === location.hash);
  let current = sections.filter(s => s.getBoundingClientRect().top <= edge).pop() || sections[0];
  if (end && window.scrollY > 2) {
    current = target && target.getBoundingClientRect().top >= header.offsetHeight - 2 ? target : sections.at(-1);
  }
  sectionLinks.forEach((a, i) => {
    if (sections[i] === current) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll",highlight,{passive:true});
window.addEventListener("hashchange",highlight);
window.addEventListener("resize",() => {
  if (window.innerWidth > 780) setMenu(false);
  highlight();
});
translateControls();
highlight();
