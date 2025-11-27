// Конф
const API_BASE = '/api/notes';


const notesContainer = document.getElementById("notesContainer");
const newNoteBtn = document.getElementById("newNoteBtn");
const modal = document.getElementById("modal");
const closeModal = document.querySelector(".close");
const noteForm = document.getElementById("noteForm");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const sortSelect = document.getElementById("sortSelect");
const tagList = document.getElementById("tagList");
const modalTitle = document.getElementById("modalTitle");
const deleteBtn = document.getElementById("deleteBtn");


let notes = [];
let currentFilter = "all";
let currentSearch = "";
let currentSort = "date-desc";

// С сервера заметки берем
async function loadNotes() {
  try {
    const res = await fetch(API_BASE);
    notes = await res.json();
    renderNotes();
  } catch (err) {
    console.error('Ошибка загрузки заметок:', err);
    notesContainer.innerHTML = '<p style="text-align:center;color:red;">Не удалось загрузить заметки.</p>';
  }
}

// Сохранение(все на серваке можно удалить)

function resetForm() {
  noteForm.reset();
  document.getElementById("noteId").value = "";
  deleteBtn.style.display = "none";
  modalTitle.textContent = "Создать новую заметку";
}

function openModalForNew() {
  resetForm();
  modal.style.display = "flex";
}

function openModalForEdit(note) {
  document.getElementById("noteId").value = note.id;
  document.getElementById("noteTitle").value = note.title;
  document.getElementById("noteContent").value = note.content || '';
  document.getElementById("noteTag").value = note.tag;
  modalTitle.textContent = "Редактировать заметку";
  deleteBtn.style.display = "block";
  modal.style.display = "flex";
}

// Отправка формы
noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("noteId").value;
  const title = document.getElementById("noteTitle").value.trim();
  const content = document.getElementById("noteContent").value.trim();
  const tag = document.getElementById("noteTag").value;

  if (!title || !tag) {
    alert("Пожалуйста, заполните заголовок и выберите тег.");
    return;
  }

  try {
    if (id) {
      // Редактирование
      await fetch(`${API_BASE}/${id}`, {
        method: 'PUT', //обновление ресурса
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tag })
      });
    } else {
      // Создание
      await fetch(API_BASE, {
        method: 'POST', //создание нового ресурса
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tag })
      });
    }
    await loadNotes();
    modal.style.display = "none";
    resetForm();
  } catch (err) {
    alert('Ошибка при сохранении заметки');
    console.error(err);
  }
});

// Удаление
deleteBtn.addEventListener("click", async () => {
  const id = document.getElementById("noteId").value;
  if (id && confirm("Вы уверены, что хотите удалить эту заметку?")) {
    try {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      await loadNotes();
      modal.style.display = "none";
      resetForm();
    } catch (err) {
      alert('Ошибка при удалении');
      console.error(err);
    }
  }
});

// Поиск
searchInput.addEventListener("input", () => {
  currentSearch = searchInput.value.trim().toLowerCase();
  renderNotes();
});

searchBtn.addEventListener("click", () => {
  currentSearch = searchInput.value.trim().toLowerCase();
  renderNotes();
});

// Сортировка
sortSelect.addEventListener("change", () => {
  currentSort = sortSelect.value;
  renderNotes();
});

// Фильтр по тегам
tagList.addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    document.querySelectorAll("#tagList li").forEach(li => li.classList.remove("active"));
    e.target.classList.add("active");
    currentFilter = e.target.dataset.tag;
    renderNotes();
  }
});

// Рендеринг заметок
function renderNotes() {
  notesContainer.innerHTML = "";

  let filteredNotes = [...notes];

  if (currentFilter !== "all") {
    filteredNotes = filteredNotes.filter(note => note.tag === currentFilter);
  }

  if (currentSearch) {
    filteredNotes = filteredNotes.filter(note =>
      note.title.toLowerCase().includes(currentSearch)
    );
  }

  filteredNotes.sort((a, b) => {
    switch (currentSort) {
      case "date-desc": return new Date(b.date) - new Date(a.date);
      case "date-asc": return new Date(a.date) - new Date(b.date);
      case "title-asc": return a.title.localeCompare(b.title);
      case "title-desc": return b.title.localeCompare(a.title);
      default: return 0;
    }
  });

  if (filteredNotes.length === 0) {
    notesContainer.innerHTML = `<p style="text-align: center; color: #888; padding: 20px;">Нет заметок по вашему запросу.</p>`;
    return;
  }

  filteredNotes.forEach(note => {
    const noteCard = document.createElement("div");
    noteCard.className = "note-card";
    noteCard.innerHTML = `
      <div class="note-actions">
        <button class="edit-btn" data-id="${note.id}">✏️</button>
        <button class="delete-btn" data-id="${note.id}">🗑️</button>
      </div>
      <h3>${note.title}</h3>
      <div class="note-date">${formatDate(note.date)}</div>
      <span class="note-tag">${note.tag}</span>
    `;
    notesContainer.appendChild(noteCard);
  });

  // Обработчики кнопок
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.target.dataset.id);
      const note = notes.find(n => n.id === id);
      if (note) openModalForEdit(note);
    });
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const id = Number(e.target.dataset.id);
      if (confirm("Вы уверены, что хотите удалить эту заметку?")) {
        try {
          await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
          await loadNotes();
        } catch (err) {
          alert('Ошибка при удалении');
        }
      }
    });
  });
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Инициализация
loadNotes();

// Закрытие модалки
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
  resetForm();
});

window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
    resetForm();
  }
});

newNoteBtn.addEventListener("click", () => {
  openModalForNew();
});