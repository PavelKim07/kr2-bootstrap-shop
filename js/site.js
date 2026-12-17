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
