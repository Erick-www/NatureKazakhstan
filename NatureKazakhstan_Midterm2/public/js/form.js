// form.js — R4 · Форма работает.
// Форма проверяется при отправке: страница не перезагружается,
// рядом с неверным полем появляется сообщение, при успехе форма очищается.
// Автор: Кенжабай Равиль

const tripForm = document.getElementById("trip-form");
const formSuccess = document.getElementById("form-success");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const dateInput = document.getElementById("trip-date");
const guestsInput = document.getElementById("guests");
const destinationInput = document.getElementById("destination");

// Список направлений берём из массива items (data.js)
function fillDestinations() {
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = String(item.id);
    option.textContent = item.name;
    destinationInput.appendChild(option);
  });
}
itemsLoaded.then(fillDestinations);

// Показывает сообщение об ошибке рядом с полем
function showError(input, message) {
  const errorBox = document.getElementById(input.id + "-error");
  errorBox.textContent = message;
  input.classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
}

// Убирает сообщение об ошибке у поля
function clearError(input) {
  const errorBox = document.getElementById(input.id + "-error");
  errorBox.textContent = "";
  input.classList.remove("invalid");
  input.removeAttribute("aria-invalid");
}

function validateName() {
  if (nameInput.value.trim() === "") {
    showError(nameInput, "Пожалуйста, введите ваше имя.");
    return false;
  }
  return true;
}

function validateEmail() {
  const email = emailInput.value.trim();
  if (email === "") {
    showError(emailInput, "Пожалуйста, введите email.");
    return false;
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email)) {
    showError(emailInput, "Введите email в формате name@mail.kz.");
    return false;
  }
  return true;
}

// Телефон необязательный, но если он заполнен — проверяем формат
function validatePhone() {
  const phone = phoneInput.value.trim();
  if (phone === "") {
    return true;
  }
  const onlyAllowedSymbols = /^\+?[0-9\s\-()]+$/.test(phone);
  const digitsCount = phone.replace(/\D/g, "").length;
  if (!onlyAllowedSymbols || digitsCount < 10 || digitsCount > 12) {
    showError(phoneInput, "Введите телефон в формате +7 777 123 45 67.");
    return false;
  }
  return true;
}

// Проверка по теме сайта: дата поездки не раньше сегодняшнего дня
function validateDate() {
  if (dateInput.value === "") {
    showError(dateInput, "Выберите дату поездки.");
    return false;
  }
  const chosen = new Date(dateInput.value + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (chosen < today) {
    showError(dateInput, "Выберите дату от сегодняшнего дня.");
    return false;
  }
  return true;
}

// Проверка по теме сайта: от 1 до 10 путешественников
function validateDestination() {
  if (destinationInput.value === "") {
    showError(destinationInput, "Выберите направление.");
    return false;
  }
  return true;
}

function validateGuests() {
  const guests = Number(guestsInput.value);
  if (guestsInput.value.trim() === "" || !Number.isInteger(guests) || guests < 1 || guests > 10) {
    showError(guestsInput, "Укажите количество человек от 1 до 10.");
    return false;
  }
  return true;
}

// Проверяет все поля и возвращает true, если ошибок нет
function validateForm() {
  [nameInput, emailInput, phoneInput, destinationInput, dateInput, guestsInput].forEach(clearError);

  // каждый вызов выполняется, чтобы показать все ошибки сразу
  const results = [
    validateName(),
    validateEmail(),
    validatePhone(),
    validateDestination(),
    validateDate(),
    validateGuests()
  ];
  return results.every((result) => result);
}

tripForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formSuccess.hidden = true;

  if (validateForm()) {
    const requestData = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      destination: destinationInput.value,
      date: dateInput.value,
      guests: Number(guestsInput.value),
      comment: document.getElementById("comment").value.trim()
    };
    fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData)
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Не удалось отправить заявку");
        formSuccess.textContent = "Заявка успешно сохранена!";
        formSuccess.hidden = false;
        tripForm.reset();
      })
      .catch((error) => {
        formSuccess.textContent = error.message;
        formSuccess.hidden = false;
      });
  }
});

// когда посетитель исправляет поле, ошибка исчезает
[nameInput, emailInput, phoneInput, destinationInput, dateInput, guestsInput].forEach((input) => {
  input.addEventListener("input", () => {
    clearError(input);
    formSuccess.hidden = true;
  });
});

// нельзя выбрать прошедшую дату в календаре
(function setMinDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  dateInput.min = today.getFullYear() + "-" + month + "-" + day;
})();
