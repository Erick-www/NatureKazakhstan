// common.js — подключается на каждой странице.
// Здесь: R1 бургер-меню, R2 тёмная/светлая тема, Extra — кнопка «Наверх».

/* ================================================
   R1 · Бургер-меню
   Кнопка открывает и закрывает меню на телефоне.
   Клик по ссылке в открытом меню закрывает его.
   Автор: Әсіреп Ералы
   ================================================ */
const burger = document.getElementById("burger");
const menu = document.getElementById("nav-menu");

function setMenuState(isOpen) {
  menu.classList.toggle("open", isOpen);
  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
}

if (burger && menu) {
  burger.addEventListener("click", () => {
    setMenuState(!menu.classList.contains("open"));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  // если окно расширили до планшета/ПК — меню сбрасываем
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      setMenuState(false);
    }
  });
}

/* ================================================
   R2 · Тёмная / светлая тема с запоминанием
   Класс "dark" на <body>, выбор хранится в localStorage
   (строка "dark" или "light") и применяется на всех страницах.
   Автор: Кенжабай Равиль
   ================================================ */
const THEME_KEY = "theme";
const themeButton = document.getElementById("theme-toggle");

// Если тему ещё не выбирали, берём настройку устройства (тёмная или светлая)
function getSystemTheme() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light" ? saved : getSystemTheme();
  } catch (error) {
    return getSystemTheme();
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  document.documentElement.classList.toggle("dark", isDark); // та же тема для <html>, см. theme-init.js
  if (themeButton) {
    themeButton.textContent = isDark ? "☀️" : "🌙";
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute(
      "title",
      isDark ? "Включить светлую тему" : "Включить тёмную тему"
    );
  }
}

function toggleTheme() {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
  try {
    localStorage.setItem(THEME_KEY, newTheme);
  } catch (error) {
    console.warn("Не удалось сохранить тему:", error);
  }
}

applyTheme(getSavedTheme());

if (themeButton) {
  themeButton.addEventListener("click", toggleTheme);
}

/* ================================================
   Extra · Кнопка «Наверх»
   Появляется после прокрутки вниз и плавно возвращает к началу.
   Автор: Әсіреп Ералы
   ================================================ */
const scrollTopButton = document.createElement("button");
scrollTopButton.type = "button";
scrollTopButton.className = "scroll-top";
scrollTopButton.textContent = "↑";
scrollTopButton.setAttribute("aria-label", "Прокрутить страницу наверх");
document.body.appendChild(scrollTopButton);

function updateScrollTopButton() {
  scrollTopButton.classList.toggle("visible", window.scrollY > 400);
}

window.addEventListener("scroll", updateScrollTopButton);
scrollTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
updateScrollTopButton();

/* ================================================
   Extra · Анимация появления при прокрутке
   Элемент плавно появляется, когда попадает в экран.
   ================================================ */
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver =
  "IntersectionObserver" in window && !reducedMotion
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      )
    : null;

function observeReveal(element) {
  element.classList.add("reveal");
  if (revealObserver) {
    revealObserver.observe(element);
  } else {
    element.classList.add("visible");
  }
}

document.querySelectorAll(".reveal-on-scroll").forEach(observeReveal);
