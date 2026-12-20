// theme-init.js — подключается в <head> без defer, чтобы тема применилась
// до первой отрисовки страницы (без белой вспышки в тёмной теме).
// Основное переключение темы (класс на <body>) делает common.js.
(function applySavedThemeEarly() {
  try {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (saved === "dark" || (saved !== "light" && prefersDark)) {
      document.documentElement.classList.add("dark");
    }
  } catch (error) {
    // если localStorage недоступен, остаётся светлая тема
  }
})();
