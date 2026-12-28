const STORAGE_KEY = "mathnotes_notes_v3";
const THEME_KEY = "mathnotes_theme_v1";
const SPLIT_KEY = "mathnotes_split_v1";

function createEmptyNote() {
  return {
    id: "note-" + Date.now(),
    title: "Nouvelle note",
    updatedAt: new Date().toISOString(),
    content: ""
  };
}
const copyMdBtn = document.getElementById("copyMd");
if (copyMdBtn) {
  copyMdBtn.addEventListener("click", async () => {
    const note = getActiveNote();
    try {
      await navigator.clipboard.writeText(note.content);
      const prev = els.saveStatus.textContent;
      els.saveStatus.textContent = "Copié !";
      setTimeout(() => {
        els.saveStatus.textContent = prev;
      }, 1200);
    } catch (_) {}
  });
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
  splitter: document.getElementById("splitter"),
  editor: document.getElementById("editor"),
  preview: document.getElementById("preview"),
  wordCount: document.getElementById("wordCount")
};

let notes = loadNotes();
let activeId = notes[0].id;
let saveTimer = null;
let previewSelection = null;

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
      previewSelection = null;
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

// Sélection dans l'aperçu -> remplacement dans l'éditeur
function capturePreviewSelection() {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if (!els.preview.contains(range.commonAncestorContainer)) return;

  const text = sel.toString().trim();
  if (!text) return;

  const beforeRange = document.createRange();
  beforeRange.selectNodeContents(els.preview);
  beforeRange.setEnd(range.startContainer, range.startOffset);
  const approxOffset = beforeRange.toString().length;

  previewSelection = { text, approxOffset };
}

els.preview.addEventListener("mouseup", capturePreviewSelection);
els.preview.addEventListener("keyup", capturePreviewSelection);

function findEditorRangeForSelection(editorText, selInfo) {
  if (!selInfo || !selInfo.text) return null;

  const target = selInfo.text;
  const indices = [];
  let pos = editorText.indexOf(target);

  while (pos !== -1) {
    indices.push(pos);
    pos = editorText.indexOf(target, pos + 1);
  }

  if (indices.length === 0) return null;
  if (indices.length === 1) {
    return { start: indices[0], end: indices[0] + target.length };
  }

  let bestStart = indices[0];
  let bestDiff = Math.abs(indices[0] - selInfo.approxOffset);

  for (const idx of indices) {
    const diff = Math.abs(idx - selInfo.approxOffset);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestStart = idx;
    }
  }

  return { start: bestStart, end: bestStart + target.length };
}

function wrapWithTemplate(template, selectedWord) {
  if (template.includes("code")) return template.replace("code", selectedWord);
  if (template.includes("texte")) return template.replace("texte", selectedWord);
  if (template === "$x$") return `$${selectedWord}$`;
  if (template === "$$\n\n$$") return `$$\n${selectedWord}\n$$`;
  return template + selectedWord;
}

// Séparateur redimensionnable horizontalement
function setSplitRatio(ratio) {
  const clamped = Math.max(0.18, Math.min(0.82, ratio));
  document.documentElement.style.setProperty("--split-ratio", String(clamped));
  try {
    localStorage.setItem(SPLIT_KEY, String(clamped));
  } catch (_) {}
}

function initSplitRatio() {
  try {
    const saved = parseFloat(localStorage.getItem(SPLIT_KEY));
    if (!Number.isNaN(saved)) setSplitRatio(saved);
  } catch (_) {}
}

let isDraggingSplit = false;

els.splitter.addEventListener("pointerdown", e => {
  if (!els.panes.classList.contains("mode-split")) return;
  isDraggingSplit = true;
  els.splitter.setPointerCapture(e.pointerId);
  els.splitter.classList.add("dragging");
  document.body.classList.add("resizing-panes");
});

els.splitter.addEventListener("pointermove", e => {
  if (!isDraggingSplit) return;
  const rect = els.panes.getBoundingClientRect();
  if (rect.width <= 0) return;
  const ratio = (e.clientX - rect.left) / rect.width;
  setSplitRatio(ratio);
});

function stopSplitDrag(e) {
  if (!isDraggingSplit) return;
  isDraggingSplit = false;
  els.splitter.classList.remove("dragging");
  document.body.classList.remove("resizing-panes");
  if (e && els.splitter.hasPointerCapture(e.pointerId)) {
    els.splitter.releasePointerCapture(e.pointerId);
  }
}

els.splitter.addEventListener("pointerup", stopSplitDrag);
els.splitter.addEventListener("pointercancel", stopSplitDrag);
els.splitter.addEventListener("dblclick", () => setSplitRatio(0.5));

// Événements principaux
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
  previewSelection = null;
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

    if (previewSelection) {
      const match = findEditorRangeForSelection(els.editor.value, previewSelection);
      if (match) {
        const replacement = wrapWithTemplate(tpl, previewSelection.text);
        els.editor.setRangeText(replacement, match.start, match.end, "end");
        previewSelection = null;
        window.getSelection()?.removeAllRanges();
        onEdit();
        els.editor.focus();
        return;
      }
    }

    const start = els.editor.selectionStart;
    const end = els.editor.selectionEnd;
    const selected = els.editor.value.slice(start, end);
    const replacement = selected ? wrapWithTemplate(tpl, selected) : tpl;
    els.editor.setRangeText(replacement, start, end, "end");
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
  previewSelection = null;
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

initSplitRatio();
syncEditor();
renderSidebar();
