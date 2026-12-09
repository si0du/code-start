"use strict";

const checklist = [...document.querySelectorAll("[data-check]")];

if (checklist.length) {
  const storageKey = "kod-start-checklist-v1";
  const progress = document.querySelector("#check-progress");
  const status = document.querySelector("#check-status");
  const reset = document.querySelector("#check-reset");
  const note = document.querySelector("#storage-note");

  function reportTemporaryMarks() {
    note.textContent = "Отметки доступны до закрытия или обновления этой страницы.";
  }

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      checklist.forEach((input) => { input.checked = saved.includes(input.id); });
    }
  } catch {
    reportTemporaryMarks();
  }

  function updateProgress() {
    const selected = checklist.filter((input) => input.checked).map((input) => input.id);
    progress.value = selected.length;
    status.textContent = `Готово: ${selected.length} из ${checklist.length}`;
    reset.disabled = selected.length === 0;
    checklist.forEach((input) => {
      const row = input.closest(".check-row");
      if (row) row.classList.toggle("is-checked", input.checked);
    });
    status.classList.remove("status-pop");
    // Перезапуск короткой анимации счётчика при каждом изменении отметок
    void status.offsetWidth;
    status.classList.add("status-pop");
    return selected;
  }

  function saveProgress() {
    const selected = updateProgress();
    try {
      localStorage.setItem(storageKey, JSON.stringify(selected));
    } catch {
      reportTemporaryMarks();
    }
  }

  checklist.forEach((input) => input.addEventListener("change", saveProgress));
  reset.addEventListener("click", () => {
    checklist.forEach((input) => { input.checked = false; });
    saveProgress();
    checklist[0].focus();
  });
  updateProgress();
}

const search = document.querySelector("#faq-search");

if (search) {
  const entries = [...document.querySelectorAll("[data-faq]")];
  const empty = document.querySelector("#faq-empty");
  const count = document.querySelector("#faq-count");
  document.querySelector("#faq-tools").hidden = false;

  function normalize(text) {
    return text.toLocaleLowerCase("ru").replace(/ё/g, "е");
  }

  function filterQuestions() {
    const query = normalize(search.value.trim());
    let visible = 0;
    entries.forEach((entry) => {
      entry.hidden = !normalize(entry.textContent).includes(query);
      if (!entry.hidden) visible += 1;
    });
    empty.hidden = visible !== 0;
    count.textContent = `Показано: ${visible} из ${entries.length}`;
  }

  search.addEventListener("input", filterQuestions);
  filterQuestions();
}


// Появление контента по мере прокрутки страницы
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const selectors = [
    ".subhero .container > *",
    ".section-head",
    ".tile",
    ".info-panel",
    ".steps li",
    ".callout",
    ".checklist",
    ".check-head",
    "#check-progress",
    ".check-row",
    ".check-note",
    ".faq-item",
    ".facts",
    ".source-note"
  ];
  const elements = [...new Set(selectors.flatMap((selector) =>
    [...document.querySelectorAll(selector)]
  ))];

  elements.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    // Небольшая последовательность появления карточек в одном ряду
    const siblings = [...(element.parentElement?.children || [])]
      .filter((node) => node.classList.contains("reveal-on-scroll"));
    element.style.transitionDelay = `${Math.min(siblings.indexOf(element), 3) * 90}ms`;
  });

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  elements.forEach((element) => observer.observe(element));
})();
