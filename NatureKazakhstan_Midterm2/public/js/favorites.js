// favorites.js — избранные места. Подключается на всех страницах.
// Хранение: localStorage, ключ "favorites", значение — JSON-массив id мест.

const FAVORITES_KEY = "favorites";

function getFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch (error) {
    console.warn("Не удалось сохранить избранное:", error);
  }
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

// Добавляет место в избранное или убирает его оттуда
function toggleFavorite(id) {
  const ids = getFavorites();
  const index = ids.indexOf(id);
  if (index === -1) {
    ids.push(id);
  } else {
    ids.splice(index, 1);
  }
  saveFavorites(ids);
  updateFavoritesCounter();
}

// Обновляет счётчик избранного в шапке
function updateFavoritesCounter() {
  const counter = document.getElementById("fav-count");
  if (counter) {
    counter.textContent = String(getFavorites().length);
  }
}

updateFavoritesCounter();
