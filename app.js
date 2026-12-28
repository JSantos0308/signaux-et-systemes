const STORAGE_KEY = "mathnotes_notes_v3";
const THEME_KEY = "mathnotes_theme_v1";

function createEmptyNote() {
  return {
    id: "note-" + Date.now(),
    title: "Nouvelle note",
    updatedAt: new Date().toISOString(),
    content: ""
  };
}

const els = {
  sidebar: document.getElementById("sidebar"),
  toggleSidebar: document.getElementById("toggleSidebar"),
  noteTitle: document.getElementById("noteTitle"),
  saveStatus: document.getElementById("saveStatus"),
  importMd: document.getElementById("importMd"),
  exportMd: document.getElementById("exportMd"),
  themeToggle: document.getElementById("themeToggle"),
  newNote: document.getElementById("newNote"),
  searchNotes: document.getElementById("searchNotes"),
  noteList: document.getElementById("noteList"),
  noteCount: document.getElementById("noteCount"),
  panes: document.getElementById("panes"),
  editor: document.getElementById("editor"),
  preview: document.getElementById("preview"),
  wordCount: document.getElementById("wordCount")
};

let notes = loadNotes();
let activeId = notes[0].id;
let saveTimer = null;

function loadNotes() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(raw) && raw.length) return raw;
  } catch (_) {}
  const initial = [createEmptyNote()];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch (_) {}
  return initial;
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    els.saveStatus.textContent = "Sauvegardé";
  } catch (err) {
    console.error("Erreur localStorage :", err);
    els.saveStatus.textContent = "Erreur sauvegarde";
  }
}

function scheduleSave() {
  els.saveStatus.textContent = "Enregistrement...";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNotes, 150);
}

function getActiveNote() {
  return notes.find(n => n.id === activeId) || notes[0];
}

function formatDate(iso) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function renderSidebar() {
  const q = els.searchNotes.value.trim().toLowerCase();
  const filtered = notes.filter(
    n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
  );
  els.noteList.innerHTML = "";
  for (const n of filtered) {
    const li = document.createElement("li");
    li.className = "note-item" + (n.id === activeId ? " active" : "");
    li.innerHTML = `
      <div class="note-item-title">${escapeHtml(n.title || "Sans titre")}</div>
      <div class="note-item-date">${formatDate(n.updatedAt)}</div>
    `;
    li.onclick = () => {
      activeId = n.id;
      syncEditor();
      renderSidebar();
    };
    els.noteList.appendChild(li);
  }
  els.noteCount.textContent = `${notes.length} note${notes.length > 1 ? "s" : ""}`;
}

function renderPreview() {
  const text = els.editor.value;
  els.preview.innerHTML = window.marked ? marked.parse(text) : escapeHtml(text);
  if (window.renderMathInElement) {
    renderMathInElement(els.preview, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  els.wordCount.textContent = `${words} mot${words > 1 ? "s" : ""}`;
}

function syncEditor() {
  const note = getActiveNote();
  els.noteTitle.value = note.title;
  els.editor.value = note.content;
  renderPreview();
}

function onEdit() {
  const note = getActiveNote();
  note.title = els.noteTitle.value;
  note.content = els.editor.value;
  note.updatedAt = new Date().toISOString();
  renderPreview();
  renderSidebar();
  scheduleSave();
}

window.addEventListener("beforeunload", () => {
  clearTimeout(saveTimer);
  saveNotes();
});

els.noteTitle.addEventListener("input", onEdit);
els.editor.addEventListener("input", onEdit);
els.searchNotes.addEventListener("input", renderSidebar);
els.toggleSidebar.addEventListener("click", () => els.sidebar.classList.toggle("hidden"));

els.newNote.addEventListener("click", () => {
  const note = createEmptyNote();
  notes.unshift(note);
  activeId = note.id;
  saveNotes();
  syncEditor();
  renderSidebar();
});

document.querySelectorAll(".seg-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    els.panes.className = "panes mode-" + btn.dataset.mode;
  });
});

document.querySelectorAll(".toolbar button").forEach(btn => {
  btn.addEventListener("click", () => {
    const tpl = btn.dataset.insert;
    const start = els.editor.selectionStart;
    const end = els.editor.selectionEnd;
    els.editor.setRangeText(tpl, start, end, "end");
    onEdit();
    els.editor.focus();
  });
});

els.exportMd.addEventListener("click", () => {
  const note = getActiveNote();
  const blob = new Blob([note.content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = (note.title || "note").toLowerCase().replace(/[^a-z0-9]+/gi, "-") + ".md";
  a.click();
  URL.revokeObjectURL(url);
});

els.importMd.addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const content = await file.text();
  const note = {
    id: "note-" + Date.now(),
    title: file.name.replace(/\.(md|txt)$/i, ""),
    updatedAt: new Date().toISOString(),
    content
  };
  notes.unshift(note);
  activeId = note.id;
  saveNotes();
  syncEditor();
  renderSidebar();
  e.target.value = "";
});

function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(THEME_KEY, dark ? "1" : "0");
  } catch (_) {}
}

let savedTheme = false;
try {
  savedTheme = localStorage.getItem(THEME_KEY) === "1";
} catch (_) {}
applyTheme(savedTheme);

els.themeToggle.addEventListener("click", () => {
  applyTheme(!document.documentElement.classList.contains("dark"));
});

syncEditor();
renderSidebar();
