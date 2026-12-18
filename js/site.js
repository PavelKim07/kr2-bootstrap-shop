// Параметры адреса связывают каталог, выбранный курс и форму записи.
const params = new URLSearchParams(location.search);
const course = params.get("course");
const details = [...document.querySelectorAll("[data-detail]")];
if (details.length) {
  const selected = details.find(item => item.dataset.detail === course) || details[0];
  for (const item of details) item.hidden = item !== selected;
  document.title = selected.querySelector("h1").textContent + " · Open Talk";
}

const filter = document.querySelector("#filter");
filter?.addEventListener("change", () => {
  for (const card of document.querySelectorAll("[data-format]")) {
    card.hidden = filter.selectedIndex > 0 && card.dataset.format !== filter.value;
  }
});

document.querySelector("#trial")?.addEventListener("show.bs.modal", event => {
  const button = event.relatedTarget;
  const title = button.closest("article").querySelector("h3").textContent;
  document.querySelector("#modal-course").textContent = title;
  document.querySelector("#modal-order").href = "order.html?course=" + button.dataset.course;
});

const form = document.querySelector("#request");
if (form) {
  for (const field of ["course", "teacher"]) {
    const select = form.elements[field];
    const value = params.get(field);
    if ([...select.options].some(option => option.value === value)) select.value = value;
  }
  const result = document.querySelector("#result");
  const nameInput = form.elements.namedItem("name");
  nameInput.addEventListener("input", () => {
    nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Введите имя.");
  });
  form.addEventListener("input", () => { result.hidden = true; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const courseTitle = form.elements.course.selectedOptions[0].textContent;
    result.textContent = nameInput.value.trim() + ", учебная заявка на курс «" + courseTitle
      + "» оформлена. В демонстрационной версии данные остаются на этой странице.";
    result.hidden = false;
    result.focus();
  });
}

document.querySelector("#map-button")?.addEventListener("click", event => {
  const map = document.createElement("iframe");
  map.title = "Район учебного класса на Покровке в Москве";
  map.src = "https://www.openstreetmap.org/export/embed.html?bbox=37.636,55.756,37.651,55.762&layer=mapnik";
  document.querySelector("#map").append(map);
  event.currentTarget.hidden = true;
});

// Общие элементы интерфейса для всех страниц.
const menu = document.querySelector("#menu");
menu.insertAdjacentHTML("beforeend", `
  <div class="school-tools ms-xl-3 mt-2 mt-xl-0">
    <button class="btn btn-sm btn-outline-dark" id="open-search">Поиск</button>
    <button class="btn btn-sm btn-outline-dark" id="theme-switch">Тёмная тема</button>
  </div>`);
document.body.insertAdjacentHTML("beforeend", `
  <div class="read-progress" aria-hidden="true"></div>
  <dialog class="school-dialog" id="school-search" aria-labelledby="search-title">
    <div class="d-flex justify-content-between align-items-start">
      <h2 class="h4" id="search-title">Поиск по сайту</h2>
      <button class="btn-close" aria-label="Закрыть"></button>
    </div>
    <label for="school-query" class="form-label">Курс, преподаватель или раздел</label>
    <input id="school-query" class="form-control" type="search" placeholder="Например, ЕГЭ" autocomplete="off">
    <div id="search-results" class="mt-3" aria-live="polite"></div>
  </dialog>
  <button class="btn btn-dark help-launch" id="open-help">Консультант</button>
  <dialog class="school-dialog" id="school-help" aria-labelledby="help-title">
    <div class="d-flex justify-content-between align-items-start">
      <h2 class="h4" id="help-title">Консультант Open Talk</h2>
      <button class="btn-close" aria-label="Закрыть"></button>
    </div>
    <p>Выберите вопрос о занятиях.</p>
    <div class="d-flex flex-wrap gap-2" id="help-topics"></div>
    <div class="mt-3" id="help-answer" aria-live="polite"></div>
  </dialog>`);

const themeButton = document.querySelector("#theme-switch");
function setTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;
  themeButton.textContent = theme === "dark" ? "Светлая тема" : "Тёмная тема";
}
let initialTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
try { initialTheme = localStorage.getItem("open-talk-theme") || initialTheme; } catch {}
setTheme(initialTheme);
themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.bsTheme === "light" ? "dark" : "light";
  setTheme(next);
  try { localStorage.setItem("open-talk-theme", next); } catch {}
});

const progress = document.querySelector(".read-progress");
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
  progress.style.transform = "scaleX(" + fraction + ")";
  document.querySelector("#scroll-percent").textContent = Math.round(fraction * 100) + "%";
}
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
new ResizeObserver(updateProgress).observe(document.body);
updateProgress();

for (const [trigger, target] of [["#open-search", "#school-search"], ["#open-help", "#school-help"]]) {
  const dialog = document.querySelector(target);
  document.querySelector(trigger).addEventListener("click", () => {
    dialog.showModal();
    dialog.querySelector("input")?.focus();
  });
  dialog.querySelector(".btn-close").addEventListener("click", () => dialog.close());
}

const searchPages = [
  ["Главная", "index.html", "школа преимущества отзывы учеников"],
  ["Отзывы учеников", "index.html#reviews", "мастер отзывов оценка оставить отзыв"],
  ["Курсы и цены", "catalog.html", "каталог стоимость тариф формат обучение"],
  ["Преподаватели", "teachers.html", "учитель команда сертификаты Анна Левина Елена Миронова Марк Волков"],
  ["Контакты и запись", "order.html", "бесплатный пробный урок телефон адрес карта заявка"],
  ["Частые вопросы", "product.html#questions", "FAQ перенос занятия уровень"],
  ["Разговорный английский", "product.html?course=talk", "Разговорный английский A2–B2 От знакомства до спора о любимом фильме. Учимся поддерживать разговор и задавать вопросы. Программа курса Общаемся без сценария Аргументируем своё мнение Рассказываем истории Записаться на пробный урок Speak up! Характеристики курса Уровень A2–B2 Формат Мини-группа Расписание за месяц 8 занятий по 60 минут Преподаватель Анна Левина Стоимость за месяц 6 400 ₽"],
  ["Английский для ЕГЭ", "product.html?course=exam", "Английский для ЕГЭ B1–B2 Разбираем формат экзамена, пишем развёрнутые ответы и тренируем устную часть по таймеру. Программа курса Аудирование и чтение Письменное высказывание Устная часть по таймеру Записаться на пробный урок You got this. Характеристики курса Уровень B1–B2 Формат Индивидуально Расписание за месяц 8 занятий по 60 минут Преподаватель Елена Миронова Стоимость за месяц 12 800 ₽"],
  ["Английский для детей", "product.html?course=kids", "Английский для детей A1–A2 Через игры, песни и короткие истории осваиваем первые фразы и учимся читать. Программа курса Знакомство и семья Мир вокруг нас Моя первая история Записаться на пробный урок Let’s play! Характеристики курса Уровень A1–A2 Формат Мини-группа Расписание за месяц 8 занятий по 45 минут Преподаватель Марк Волков Стоимость за месяц 5 600 ₽"],
  ["Английский для работы", "product.html?course=work", "Английский для работы B1–C1 Проводим рабочие встречи, пишем письма и готовим короткие презентации на английском. Программа курса Деловая переписка Онлайн-встречи Презентация проекта Записаться на пробный урок On the job. Характеристики курса Уровень B1–C1 Формат Индивидуально Расписание за месяц 8 занятий по 60 минут Преподаватель Анна Левина Стоимость за месяц 14 400 ₽"],
  ["Английский для поездок", "product.html?course=travel", "Английский для поездок A1–B1 Репетируем реальные диалоги для аэропорта, отеля, кафе и прогулок по городу. Программа курса В аэропорту В отеле Спрашиваем дорогу Записаться на пробный урок Bon voyage! Характеристики курса Уровень A1–B1 Формат Онлайн Расписание за месяц 4 занятия по 60 минут Преподаватель Марк Волков Стоимость за месяц 4 800 ₽"],
  ["Английский с нуля", "product.html?course=start", "Английский с нуля A0–A1 Ставим произношение, собираем первые предложения и знакомимся с базовой грамматикой. Программа курса Звуки и чтение Простые вопросы Первый диалог Записаться на пробный урок Hello there. Характеристики курса Уровень A0–A1 Формат Онлайн Расписание за месяц 8 занятий по 45 минут Преподаватель Елена Миронова Стоимость за месяц 6 000 ₽"],
];
const query = document.querySelector("#school-query");
const results = document.querySelector("#search-results");
function normalizeText(text) {
  return text.toLocaleLowerCase("ru").replaceAll("ё", "е").trim();
}
function renderResults() {
  const words = normalizeText(query.value).split(/\s+/);
  results.replaceChildren();
  for (const [title, url, description] of searchPages) {
    const content = normalizeText(title + " " + description);
    if (!words.every(word => content.includes(word))) continue;
    const link = document.createElement("a");
    link.href = url;
    link.textContent = title;
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = "Ничего не найдено. Попробуйте другое слово.";
}
query.addEventListener("input", renderResults);
renderResults();

const answers = [
  ["Как выбрать курс?", "Выберите цель и формат занятий. Например, для путешествий есть курс с диалогами для отеля и аэропорта.", "Сравнить курсы", "catalog.html"],
  ["Сколько стоит обучение?", "Разговорный курс в мини-группе стоит 6 400 ₽ в месяц за восемь занятий. Цены остальных программ указаны в каталоге.", "Посмотреть цены", "catalog.html"],
  ["Как попасть на пробный урок?", "Пробный урок длится 30 минут. Выберите курс и заполните учебную форму записи.", "Открыть форму", "order.html"],
  ["Кто ведёт занятия?", "В школе три преподавателя. В карточке каждого указаны специализация и опыт.", "Выбрать преподавателя", "teachers.html"]
];
for (const [question, answer, label, url] of answers) {
  const button = document.createElement("button");
  button.className = "btn btn-sm btn-outline-dark";
  button.textContent = question;
  button.addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    document.querySelector("#help-answer").replaceChildren(answer, link);
  });
  document.querySelector("#help-topics").append(button);
}


// Кнопка в подвале возвращает к началу страницы.
document.querySelector("#back-to-top").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
});

// Мастер отзывов: оценка, текст, проверка и сохранение.
const reviewDialog = document.querySelector("#review-wizard");
if (reviewDialog) {
  const reviewForm = document.querySelector("#review-form");
  const steps = [...reviewForm.querySelectorAll("[data-review-step]")];
  const courseSelect = document.querySelector("#review-course");
  const reviewName = document.querySelector("#review-name");
  const reviewText = document.querySelector("#review-text");
  const stars = [...reviewForm.querySelectorAll('input[name="rating"]')];
  const reviewBack = document.querySelector("#review-back");
  const reviewNext = document.querySelector("#review-next");
  const preview = document.querySelector("#review-preview");
  const savedList = document.querySelector("#saved-reviews");
  const status = document.querySelector("#review-status");
  const storageKey = "open-talk-reviews";
  let step = 0;
  let reviews = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      reviews = saved.filter(item => item && typeof item.name === "string" &&
        typeof item.text === "string" && typeof item.course === "string" &&
        Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5);
    }
  } catch {}

  function selectedRating() {
    return Number(stars.find(star => star.checked)?.value || 0);
  }

  function paintStars() {
    const rating = selectedRating();
    for (const star of stars) {
      star.nextElementSibling.classList.toggle("is-rated", Number(star.value) <= rating);
    }
    document.querySelector("#review-rating-label").textContent =
      rating ? "Оценка: " + rating + " из 5" : "Выберите от 1 до 5 звёзд";
  }

  function showStep(index) {
    step = index;
    for (const [i, fieldset] of steps.entries()) {
      fieldset.hidden = i !== index;
      fieldset.disabled = i !== index;
    }
    document.querySelector("#review-step-label").textContent = "Шаг " + (index + 1) + " из 3";
    document.querySelector("#review-progress").style.width = ((index + 1) / 3 * 100) + "%";
    reviewBack.hidden = index === 0;
    reviewNext.textContent = index === 2 ? "Сохранить отзыв" : "Далее";
    if (reviewDialog.open) {
      (steps[index].querySelector("select, input, textarea") || reviewNext).focus();
    }
  }

  function currentReview() {
    return {
      course: courseSelect.selectedOptions[0].textContent,
      rating: selectedRating(),
      name: reviewName.value.trim(),
      text: reviewText.value.trim()
    };
  }

  function reviewContent(container, item) {
    const rating = document.createElement("span");
    rating.className = "review-rating";
    rating.setAttribute("aria-label", "Оценка " + item.rating + " из 5");
    rating.textContent = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);
    const text = document.createElement("div");
    text.textContent = item.text;
    const author = document.createElement("cite");
    author.textContent = item.name + " · " + item.course;
    container.replaceChildren(rating, text, author);
  }

  function renderReviews() {
    savedList.replaceChildren();
    for (const item of reviews) {
      const col = document.createElement("div");
      col.className = "col-md-6";
      const quote = document.createElement("blockquote");
      reviewContent(quote, item);
      col.append(quote);
      savedList.append(col);
    }
  }

  reviewForm.addEventListener("change", paintStars);
  for (const field of [reviewName, reviewText]) {
    field.addEventListener("input", () => field.setCustomValidity(""));
  }
  document.querySelector("#write-review").addEventListener("click", () => {
    reviewForm.reset();
    reviewName.setCustomValidity("");
    reviewText.setCustomValidity("");
    paintStars();
    showStep(0);
    reviewDialog.showModal();
    courseSelect.focus();
    status.hidden = true;
  });
  document.querySelector("#review-close").addEventListener("click", () => reviewDialog.close());
  reviewBack.addEventListener("click", () => showStep(step - 1));
  reviewForm.addEventListener("submit", event => {
    event.preventDefault();
    if (step === 0) {
      showStep(1);
      return;
    }
    if (step === 1) {
      reviewName.setCustomValidity(reviewName.value.trim() ? "" : "Введите имя.");
      reviewText.setCustomValidity(reviewText.value.trim().length >= 10 ? "" : "Напишите хотя бы 10 символов.");
      if (!reviewForm.reportValidity()) return;
      reviewContent(preview, currentReview());
      showStep(2);
      return;
    }
    reviews.unshift(currentReview());
    let saved = true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(reviews));
    } catch { saved = false; }
    renderReviews();
    reviewDialog.close();
    status.textContent = saved ? "Спасибо! Ваш отзыв сохранён." : "Спасибо! Отзыв добавлен на время текущего сеанса.";
    status.hidden = false;
  });
  renderReviews();
}
