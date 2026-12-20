// Данные карточек теперь загружаются с Express API из PostgreSQL.
const CATEGORY_LABELS = { mountain: "Горы", lake: "Озёра", canyon: "Каньоны", park: "Национальные парки", waterfall: "Водопады" };
const HOME = "home";
const MOUNTAINS = "mountains";
const LAKES = "lakes";
let items = [];
const itemsLoaded = fetch("/api/items")
  .then((response) => { if (!response.ok) throw new Error("Не удалось загрузить места"); return response.json(); })
  .then((data) => { items = data; document.dispatchEvent(new Event("items-loaded")); })
  .catch((error) => { console.error(error); document.dispatchEvent(new Event("items-load-error")); });
