const STORAGE_KEY = "mathnotes_notes_v1";
const THEME_KEY = "mathnotes_theme_v1";

const DEFAULT_NOTE = {
  id: "analyse-complexe",
  title: "Analyse complexe : notions principales",
  updatedAt: new Date().toISOString(),
  content: `### Analyse complexe : notions principales

## 1. Fonctions analytiques

- **Dérivée** : $f'(z_0) = \\lim_{\\Delta z \\to 0} \\frac{f(z_0 + \\Delta z) - f(z_0)}{\\Delta z}$, la même quelle que soit la direction.
- **Cauchy-Riemann** : si $f = u + iv$, alors $u_x = v_y$ et $u_y = -v_x$.
- **Analytique en $z_0$** : dérivable dans tout un voisinage de $z_0$.

> **Pôle simple** : si $p(z_0) \\neq 0$, $q(z_0) = 0$ et $q'(z_0) \\neq 0$, alors $z_0$ est un pôle simple de $\\frac{p(z)}{q(z)}$.

## 2. Théorème des résidus

$$\\oint_C f(z)\\,dz = 2\\pi i \\sum \\operatorname{Res}(f, z_k)$$
`
};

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

function loadNotes() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(raw) && raw.length) return raw;
  } catch (_) {}
  return [DEFAULT_NOTE];
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  els.saveStatus.textContent = "Sauvegardé";
}

function getActiveNote() {
  return notes.find(n => n.id === activeId) || notes[0];
}

function formatDate(iso) {
  return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function renderSidebar() {
  const q = els.searchNotes.value.trim().toLowerCase();
  const filtered = notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  els.noteList.innerHTML = "";
  for (const n of filtered) {
    const li = document.createElement("li");
    li.className = "note-item" + (n.id === activeId ? " active" : "");
    li.innerHTML = `<div class="note-item-title">${escapeHtml(n.title || "Sans titre")}</div><div class="note-item-date">${formatDate(n.updatedAt)}</div>`;
    li.onclick = () => { activeId = n.id; syncEditor(); renderSidebar(); };
    els.noteList.appendChild(li);
  }
  els.noteCount.textContent = `${notes.length} note${notes.length > 1 ? "s" : ""}`;
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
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
  els.saveStatus.textContent = "Enregistrement...";
  renderPreview();
  renderSidebar();
  saveNotes();
}

// Événements
els.noteTitle.addEventListener("input", onEdit);
els.editor.addEventListener("input", onEdit);
els.searchNotes.addEventListener("input", renderSidebar);
els.toggleSidebar.addEventListener("click", () => els.sidebar.classList.toggle("hidden"));

els.newNote.addEventListener("click", () => {
  const note = { id: "note-" + Date.now(), title: "Nouvelle note", updatedAt: new Date().toISOString(), content: "## Titre\n\n" };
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
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (note.title || "note").toLowerCase().replace(/[^a-z0-9]+/gi, "-") + ".md";
  a.click();
});

els.importMd.addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const content = await file.text();
  const note = { id: "note-" + Date.now(), title: file.name.replace(/\.(md|txt)$/i, ""), updatedAt: new Date().toISOString(), content };
  notes.unshift(note);
  activeId = note.id;
  saveNotes();
  syncEditor();
  renderSidebar();
  e.target.value = "";
});

function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem(THEME_KEY, dark ? "1" : "0");
}
applyTheme(localStorage.getItem(THEME_KEY) === "1");
els.themeToggle.addEventListener("click", () => applyTheme(!document.documentElement.classList.contains("dark")));

syncEditor();
renderSidebar();
