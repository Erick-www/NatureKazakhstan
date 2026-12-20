const requestsBox = document.getElementById("requests");
const itemsBox = document.getElementById("items");
const itemForm = document.getElementById("item-form");
const itemMessage = document.getElementById("item-message");

async function loadRequests() {
  try {
    const response = await fetch("/api/requests");
    if (!response.ok) throw new Error("Не удалось загрузить заявки");
    const requests = await response.json();
    requestsBox.replaceChildren();
    if (requests.length === 0) { requestsBox.textContent = "Пока заявок нет."; return; }
    requests.forEach((request) => {
      const row = document.createElement("article"); row.className = "admin-row";
      const info = document.createElement("div");
      const title = document.createElement("h3"); title.textContent = request.name + " — " + request.destination;
      const details = document.createElement("p"); details.textContent = request.email + " | " + (request.phone || "без телефона") + " | " + request.trip_date + " | человек: " + request.guests;
      const comment = document.createElement("p"); comment.textContent = request.comment || "Без комментария";
      info.append(title, details, comment); row.append(info); requestsBox.append(row);
    });
  } catch (error) { requestsBox.textContent = error.message; }
}

async function loadItems() {
  try {
    const response = await fetch("/api/items");
    if (!response.ok) throw new Error("Не удалось загрузить карточки");
    const items = await response.json(); itemsBox.replaceChildren();
    items.forEach((item) => {
      const row = document.createElement("article"); row.className = "admin-row";
      const info = document.createElement("div"); const title = document.createElement("h3"); title.textContent = item.name;
      const description = document.createElement("p"); description.textContent = item.category + " — " + item.location; info.append(title, description);
      const button = document.createElement("button"); button.type = "button"; button.className = "danger"; button.textContent = "Удалить";
      button.addEventListener("click", async () => {
        if (!window.confirm("Удалить место «" + item.name + "»?")) return;
        const deleteResponse = await fetch("/api/items/" + item.id, { method: "DELETE" });
        if (deleteResponse.ok) loadItems(); else { const result = await deleteResponse.json(); window.alert(result.error || "Ошибка удаления"); }
      });
      row.append(info, button); itemsBox.append(row);
    });
  } catch (error) { itemsBox.textContent = error.message; }
}

itemForm.addEventListener("submit", async (event) => {
  event.preventDefault(); itemMessage.textContent = "";
  const formData = new FormData(itemForm); const data = Object.fromEntries(formData.entries());
  try {
    const response = await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Не удалось добавить место");
    itemMessage.textContent = "Карточка добавлена: " + result.name; itemForm.reset(); loadItems();
  } catch (error) { itemMessage.textContent = error.message; }
});

loadRequests(); loadItems();
