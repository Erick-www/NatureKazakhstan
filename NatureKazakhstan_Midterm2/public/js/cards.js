// cards.js — карточки на всех страницах (главная, горы, озёра).
// Здесь: R3 карточки из данных (поиск, фильтр, сортировка, «Показать ещё»),
// избранное и модальное окно с подробностями. Данные: массив items (data.js).

const page = document.body.dataset.page || "home";
const PAGE_SIZE = 6;

const routesList = document.getElementById("routes-list");
const routesEmpty = document.getElementById("routes-empty");
const routesCount = document.getElementById("routes-count");
const searchInput = document.getElementById("route-search");
const sortSelect = document.getElementById("route-sort");
const moreButton = document.getElementById("routes-more");
const resetButton = document.getElementById("routes-reset");
const filterButtons = document.querySelectorAll(".filter-btn");
const favoritesList = document.getElementById("favorites-list");
const favoritesEmpty = document.getElementById("favorites-empty");

let activeCategory = "all";
let searchQuery = "";
let sortMode = "default";
let visibleCount = PAGE_SIZE;

/* ================================================
   R3 · Карточки из данных, поиск и фильтр
   Автор: Рабхат Алманияз
   ================================================ */

// Приводит текст к виду для поиска: нижний регистр, «ё» = «е»
function normalizeText(text) {
  return text.toLowerCase().replace(/ё/g, "е").trim();
}

// Резервные фотографии по категории: используются, если исходная ссылка недоступна.
function getFallbackImage(category) {
  const fallbackImages = {
    lake: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1000&q=80",
    canyon: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1000&q=80",
    mountain: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80",
    park: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80",
    waterfall: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1000&q=80"
  };
  return fallbackImages[category] || fallbackImages.mountain;
}

// Обновляет вид кнопки «сердечко»
function setFavoriteButtonState(button, isActive) {
  button.classList.toggle("active", isActive);
  button.setAttribute("aria-pressed", String(isActive));
  button.setAttribute("aria-label", isActive ? "Убрать из избранного" : "Добавить в избранное");
  button.textContent = isActive ? "♥" : "♡";
}

// Создаёт одну карточку места из объекта данных
function createCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "card-img";

  const image = document.createElement("img");
  image.src = item.image;
  image.alt = item.name;
  image.loading = "lazy";
  // если картинка не загрузилась, показываем цветной фон вместо битого значка
  image.addEventListener("error", () => {
    if (image.dataset.fallbackApplied !== "true") {
      image.dataset.fallbackApplied = "true";
      image.src = getFallbackImage(item.category);
    } else {
      imageWrap.classList.add("no-image");
    }
  });

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = CATEGORY_LABELS[item.category];

  const favButton = document.createElement("button");
  favButton.type = "button";
  favButton.className = "fav-btn";
  favButton.dataset.id = item.id;
  setFavoriteButtonState(favButton, isFavorite(item.id));
  favButton.addEventListener("click", () => {
    toggleFavorite(item.id);
    refreshFavoritesUI();
  });

  imageWrap.append(image, tag, favButton);

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.textContent = item.name;

  const text = document.createElement("p");
  text.textContent = item.summary;

  const facts = document.createElement("ul");
  facts.className = "facts";
  ["📍 " + item.location, "💡 " + item.facts[0]].forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    facts.appendChild(li);
  });

  const moreInfoButton = document.createElement("button");
  moreInfoButton.type = "button";
  moreInfoButton.className = "btn";
  moreInfoButton.textContent = "Подробнее";
  moreInfoButton.addEventListener("click", () => openModal(item, moreInfoButton));

  body.append(title, text, facts, moreInfoButton);
  card.append(imageWrap, body);
  observeReveal(card);
  return card;
}

// Места текущей страницы. На главной при поиске ищем по всем местам сайта.
function getPool() {
  if (page === "home" && normalizeText(searchQuery) !== "") {
    return items.filter((item) => item.pages.includes(HOME));
  }
  return items.filter((item) => item.pages.includes(page));
}

// Применяет категорию, поиск и сортировку
function getFilteredItems() {
  const query = normalizeText(searchQuery);

  const result = getPool().filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch =
      query === "" ||
      normalizeText(item.name).includes(query) ||
      normalizeText(item.summary).includes(query) ||
      normalizeText(item.location).includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sortMode === "name-asc") {
    result.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  } else if (sortMode === "name-desc") {
    result.sort((a, b) => b.name.localeCompare(a.name, "ru"));
  }
  return result;
}

// Перерисовывает карточки: показывает первые visibleCount штук
function renderCards() {
  const filtered = getFilteredItems();
  const visible = filtered.slice(0, visibleCount);

  routesList.replaceChildren();
  visible.forEach((item) => routesList.appendChild(createCard(item)));

  routesEmpty.hidden = filtered.length !== 0;
  routesCount.textContent = "Показано " + visible.length + " из " + filtered.length;

  const hiddenCount = filtered.length - visible.length;
  moreButton.hidden = hiddenCount <= 0;
  moreButton.textContent = "Показать ещё (" + hiddenCount + ")";
}

// Любое изменение фильтра, поиска или сортировки начинает показ сначала
function resetAndRender() {
  visibleCount = PAGE_SIZE;
  renderCards();
}

// Выбирает категорию и подсвечивает нужную кнопку фильтра
function setActiveCategory(category) {
  activeCategory = category;
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.category === category;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
  resetAndRender();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveCategory(button.dataset.category));
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  resetAndRender();
});

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  resetAndRender();
});

moreButton.addEventListener("click", () => {
  visibleCount += PAGE_SIZE;
  renderCards();
});

// Кнопка «Сбросить» в сообщении «Ничего не найдено»
resetButton.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  sortSelect.value = "default";
  sortMode = "default";
  setActiveCategory("all");
  searchInput.focus();
});

/* ================================================
   Extra · Избранное
   Сердечко на карточке, счётчик в шапке, раздел «Избранное» на главной.
   Автор: Рабхат Алманияз
   ================================================ */

// Рисует раздел «Избранное» (есть только на главной)
function renderFavorites() {
  if (!favoritesList) {
    return;
  }
  const saved = items.filter((item) => isFavorite(item.id));
  favoritesList.replaceChildren();
  saved.forEach((item) => favoritesList.appendChild(createCard(item)));
  favoritesEmpty.hidden = saved.length !== 0;
}

// Синхронизирует все сердечки, счётчик и раздел «Избранное»
function refreshFavoritesUI() {
  document.querySelectorAll(".fav-btn").forEach((button) => {
    setFavoriteButtonState(button, isFavorite(Number(button.dataset.id)));
  });
  updateFavoritesCounter();
  renderFavorites();
}

/* ================================================
   Extra · Модальное окно с подробностями
   Закрывается кнопкой ×, кликом вне окна и клавишей Esc.
   Автор: Рабхат Алманияз
   ================================================ */
const MODAL_BLOCKS = [
  ["📍 Расположение", "location"],
  ["📖 История и описание", "details"],
  ["👀 Что посмотреть", "see"],
  ["📅 Лучшее время", "best"],
  ["🎒 Советы туристам", "tips"],
  ["🌿 Охрана природы", "eco"]
];

const modalOverlay = document.createElement("div");
modalOverlay.className = "modal-overlay";
modalOverlay.hidden = true;

const modalWindow = document.createElement("div");
modalWindow.className = "modal";
modalWindow.setAttribute("role", "dialog");
modalWindow.setAttribute("aria-modal", "true");
modalWindow.setAttribute("aria-labelledby", "modal-title");

const modalClose = document.createElement("button");
modalClose.type = "button";
modalClose.className = "modal-close";
modalClose.textContent = "×";
modalClose.setAttribute("aria-label", "Закрыть окно");

const modalImage = document.createElement("img");
modalImage.className = "modal-img";
// если фото не загрузилось, показываем цветной фон
modalImage.addEventListener("error", () => {
  if (modalImage.dataset.fallbackApplied !== "true" && modalImage.dataset.category) {
    modalImage.dataset.fallbackApplied = "true";
    modalImage.src = getFallbackImage(modalImage.dataset.category);
  } else {
    modalImage.classList.add("no-image");
  }
});

const modalContent = document.createElement("div");
modalContent.className = "modal-content";

const modalTitle = document.createElement("h3");
modalTitle.id = "modal-title";

const modalBody = document.createElement("div");

modalContent.append(modalTitle, modalBody);
modalWindow.append(modalClose, modalImage, modalContent);
modalOverlay.appendChild(modalWindow);
document.body.appendChild(modalOverlay);

let lastFocusedButton = null;

// Создаёт блок «заголовок + текст» внутри окна
function createModalBlock(label, text) {
  const block = document.createElement("div");
  block.className = "modal-block";
  const heading = document.createElement("h4");
  heading.textContent = label;
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  block.append(heading, paragraph);
  return block;
}

function openModal(item, triggerButton) {
  lastFocusedButton = triggerButton;
  modalImage.classList.remove("no-image");
  modalImage.dataset.fallbackApplied = "false";
  modalImage.dataset.category = item.category;
  modalImage.src = item.image;
  modalImage.alt = item.name;
  modalTitle.textContent = item.name;

  modalBody.replaceChildren();
  MODAL_BLOCKS.forEach(([label, field]) => modalBody.appendChild(createModalBlock(label, item[field])));

  const factsBlock = document.createElement("div");
  factsBlock.className = "modal-block";
  const factsHeading = document.createElement("h4");
  factsHeading.textContent = "💡 Интересные факты";
  const factsList = document.createElement("ul");
  factsList.className = "modal-facts";
  item.facts.forEach((fact) => {
    const li = document.createElement("li");
    li.textContent = fact;
    factsList.appendChild(li);
  });
  factsBlock.append(factsHeading, factsList);
  modalBody.appendChild(factsBlock);

  modalWindow.scrollTop = 0;
  modalOverlay.hidden = false;
  document.body.classList.add("modal-open");
  modalClose.focus();
}

function closeModal() {
  modalOverlay.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocusedButton) {
    lastFocusedButton.focus();
  }
}

modalClose.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (modalOverlay.hidden) {
    return;
  }
  if (event.key === "Escape") {
    closeModal();
  }
  // в окне только одна кнопка, поэтому Tab не выпускает фокус на страницу под ним
  if (event.key === "Tab") {
    event.preventDefault();
    modalClose.focus();
  }
});

// Данные приходят с сервера; показываем состояние загрузки и ошибку.
if (routesList) {
  const loadingMessage = document.createElement("p");
  loadingMessage.textContent = "Загрузка мест…";
  loadingMessage.id = "routes-loading";
  routesList.appendChild(loadingMessage);
}
itemsLoaded.then(() => {
  const loadingMessage = document.getElementById("routes-loading");
  if (loadingMessage) loadingMessage.remove();
  if (items.length > 0) {
    renderCards();
    renderFavorites();
  } else if (routesList) {
    routesList.textContent = "Не удалось загрузить места. Проверьте подключение к серверу.";
  }
});
