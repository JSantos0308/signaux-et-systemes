const STORAGE_KEY = "mathnotes_notes_v3";
const THEME_KEY = "mathnotes_theme_v1";
const SPLIT_KEY = "mathnotes_split_v1";
const DB_NAME = "mathnotes_images_db";
const DB_STORE = "images";

function createEmptyNote() {
  return {
    id: "note-" + Date.now(),
    title: "Nouvelle note",
    updatedAt: new Date().toISOString(),
    content: "",
    imageIds: []
  };
}

const els = {
  sidebar: document.getElementById("sidebar"),
  toggleSidebar: document.getElementById("toggleSidebar"),
  noteTitle: document.getElementById("noteTitle"),
  saveStatus: document.getElementById("saveStatus"),
  importMd: document.getElementById("importMd"),
  copyMd: document.getElementById("copyMd"),
  exportMd: document.getElementById("exportMd"),
  themeToggle: document.getElementById("themeToggle"),
  newNote: document.getElementById("newNote"),
  searchNotes: document.getElementById("searchNotes"),
  noteList: document.getElementById("noteList"),
  noteCount: document.getElementById("noteCount"),
  panes: document.getElementById("panes"),
  editorPane: document.getElementById("editorPane"),
  splitter: document.getElementById("splitter"),
  editor: document.getElementById("editor"),
  imageStrip: document.getElementById("imageStrip"),
  addImgBtn: document.getElementById("addImgBtn"),
  imgInput: document.getElementById("imgInput"),
  preview: document.getElementById("preview"),
  wordCount: document.getElementById("wordCount")
};

let notes = loadNotes();
let activeId = notes[0].id;
let saveTimer = null;
let previewSelection = null;
let dbPromise = null;
let renderSeq = 0;
const imageCache = new Map();

/* ---------------- IndexedDB pour les images ---------------- */
function openImageDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function putImageInDB(id, dataUrl) {
  imageCache.set(id, dataUrl);
  const db = await openImageDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put({ id, dataUrl });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getImageFromDB(id) {
  if (imageCache.has(id)) return imageCache.get(id);
  const db = await openImageDB();
  return new Promise(resolve => {
    const tx = db.transaction(DB_STORE, "readonly");
    const req = tx.objectStore(DB_STORE).get(id);
    req.onsuccess = () => {
      const val = req.result?.dataUrl || null;
      if (val) imageCache.set(id, val);
      resolve(val);
    };
    req.onerror = () => resolve(null);
  });
}

async function deleteImageFromDB(id) {
  imageCache.delete(id);
  const db = await openImageDB();
  return new Promise(resolve => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

function compressImageFile(file, maxWidth = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function insertImageFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  els.saveStatus.textContent = "Ajout image...";
  const id = "img_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  const dataUrl = await compressImageFile(file);
  await putImageInDB(id, dataUrl);

  const note = getActiveNote();
  note.imageIds = Array.isArray(note.imageIds) ? note.imageIds : [];
  note.imageIds.push(id);

  const token = `\n{{img:${id}}}\n`;
  const start = els.editor.selectionStart;
  const end = els.editor.selectionEnd;
  els.editor.setRangeText(token, start, end, "end");
  onEdit();
  await renderImageStrip();
}

/* ---------------- Stockage localStorage des notes ---------------- */
function loadNotes() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(raw) && raw.length) {
      return raw.map(n => ({ ...n, imageIds: Array.isArray(n.imageIds) ? n.imageIds : [] }));
    }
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

/* ---------------- Rendu Markdown + KaTeX + SVG sécurisés ---------------- */
function protectMathForMarkdown(source) {
  const blocks = [];

  // Protège d'abord les blocs $$...$$ (y compris multilignes)
  let out = source.replace(/\$\$[\s\S]*?\$\$/g, match => {
    const idx = blocks.length;
    blocks.push(match);
    return `MATHBLOCK${idx}ENDTOKEN`;
  });

  // Protège ensuite les formules inline $...$ en évitant les monnaies isolées
  out = out.replace(/(^|[^\\$])\$(?!\$)([^\n$]+?)\$(?!\$)/g, (match, prefix, expr) => {
    const idx = blocks.length;
    blocks.push(`$${expr}$`);
    return `${prefix}MATHBLOCK${idx}ENDTOKEN`;
  });

  return { text: out, blocks };
}

function restoreMathBlocks(html, blocks) {
  let result = html;
  blocks.forEach((block, idx) => {
    result = result.replaceAll(`MATHBLOCK${idx}ENDTOKEN`, block);
  });
  return result;
}

function protectSvgForMarkdown(source) {
  const svgs = [];
  const text = source.replace(/<svg\b[\s\S]*?<\/svg>/gi, match => {
    const idx = svgs.length;
    svgs.push(match);
    return `\n\nSVGBLOCK${idx}ENDTOKEN\n\n`;
  });
  return { text, svgs };
}

function restoreSvgBlocks(html, svgs) {
  let out = html;
  svgs.forEach((svg, idx) => {
    const wrapper = `<div class="svg-block">${svg}</div>`;
    out = out.replaceAll(`<p>SVGBLOCK${idx}ENDTOKEN</p>`, wrapper);
    out = out.replaceAll(`SVGBLOCK${idx}ENDTOKEN`, wrapper);
  });
  return out;
}

async function renderPreview() {
  const seq = ++renderSeq;
  const text = els.editor.value;

  const ids = [...text.matchAll(/\{\{img:(img_[a-z0-9_]+)\}\}/gi)].map(m => m[1]);
  if (ids.length) {
    await Promise.all(ids.map(id => getImageFromDB(id)));
  }
  if (seq !== renderSeq) return;

  const { text: mathProtected, blocks } = protectMathForMarkdown(text);
  const { text: svgProtected, svgs } = protectSvgForMarkdown(mathProtected);

  const preparedText = svgProtected.replace(/\{\{img:(img_[a-z0-9_]+)\}\}/gi, (_, id) => {
    const src = imageCache.get(id);
    return src
      ? `\n<img src="${src}" alt="${escapeHtml(id)}" />\n`
      : ` *[image manquante: ${escapeHtml(id)}]* `;
  });

  const rawHtml = window.marked ? marked.parse(preparedText) : escapeHtml(preparedText);
  const restoredHtml = restoreSvgBlocks(restoreMathBlocks(rawHtml, blocks), svgs);
  els.preview.innerHTML = restoredHtml;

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

async function renderImageStrip() {
  const note = getActiveNote();
  const ids = Array.isArray(note.imageIds) ? note.imageIds : [];
  if (!ids.length) {
    els.imageStrip.style.display = "none";
    els.imageStrip.innerHTML = "";
    return;
  }

  const items = await Promise.all(
    ids.map(async id => ({ id, src: await getImageFromDB(id) }))
  );
  const valid = items.filter(x => x.src);
  if (!valid.length) {
    els.imageStrip.style.display = "none";
    els.imageStrip.innerHTML = "";
    return;
  }

  els.imageStrip.style.display = "flex";
  els.imageStrip.innerHTML = valid
    .map(
      ({ id, src }) => `
        <div class="img-chip" data-img-id="${escapeHtml(id)}" title="Cliquer pour insérer {{img:${escapeHtml(id)}}}">
          <img src="${src}" alt="${escapeHtml(id)}" />
          <span>${escapeHtml(id.slice(0, 10))}</span>
          <button type="button" class="img-del" data-del-id="${escapeHtml(id)}" title="Supprimer l'image">×</button>
        </div>
      `
    )
    .join("");

  els.imageStrip.querySelectorAll(".img-chip").forEach(chip => {
    chip.addEventListener("click", e => {
      if (e.target.closest(".img-del")) return;
      const token = `{{img:${chip.dataset.imgId}}}`;
      const s = els.editor.selectionStart;
      const end = els.editor.selectionEnd;
      els.editor.setRangeText(token, s, end, "end");
      onEdit();
      els.editor.focus();
    });
  });

  els.imageStrip.querySelectorAll(".img-del").forEach(btn => {
    btn.addEventListener("click", async e => {
      e.stopPropagation();
      const id = btn.dataset.delId;
      note.imageIds = (note.imageIds || []).filter(x => x !== id);
      note.content = note.content.replace(new RegExp(`\\n?\\{\\{img:${id}\\}\\}\\n?`, "g"), "\n");
      els.editor.value = note.content;
      await deleteImageFromDB(id);
      onEdit();
      await renderImageStrip();
    });
  });
}

function syncEditor() {
  const note = getActiveNote();
  els.noteTitle.value = note.title;
  els.editor.value = note.content;
  renderPreview();
  renderImageStrip();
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

/* ---------------- Sélection aperçu -> remplacement & navigation éditeur ---------------- */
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

function getClickedWordOrPhrase(event) {
  const sel = window.getSelection();
  let text = sel ? sel.toString().trim() : "";

  if (!text && document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(event.clientX, event.clientY);
    if (range && range.startContainer.nodeType === Node.TEXT_NODE) {
      const nodeText = range.startContainer.textContent || "";
      let start = range.startOffset;
      let end = range.startOffset;
      while (start > 0 && /\S/.test(nodeText[start - 1])) start--;
      while (end < nodeText.length && /\S/.test(nodeText[end])) end++;
      text = nodeText.slice(start, end).trim();
    }
  }

  let approxOffset = 0;
  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0);
    if (els.preview.contains(r.commonAncestorContainer)) {
      const before = document.createRange();
      before.selectNodeContents(els.preview);
      before.setEnd(r.startContainer, r.startOffset);
      approxOffset = before.toString().length;
    }
  }

  return text ? { text, approxOffset } : null;
}

function scrollEditorToRange(match) {
  if (!match) return;
  const value = els.editor.value;
  const lineIndex = value.slice(0, match.start).split("\n").length - 1;
  const totalLines = Math.max(1, value.split("\n").length);
  const lineHeight = parseFloat(getComputedStyle(els.editor).lineHeight) || 20;

  els.editor.focus();
  els.editor.setSelectionRange(match.start, match.end);

  const targetScrollTop = lineIndex * lineHeight - els.editor.clientHeight * 0.35;
  const maxScroll = Math.max(0, totalLines * lineHeight - els.editor.clientHeight);
  els.editor.scrollTop = Math.max(0, Math.min(maxScroll, targetScrollTop));
}

els.preview.addEventListener("dblclick", event => {
  const info = getClickedWordOrPhrase(event);
  if (!info) return;

  previewSelection = info;
  const match = findEditorRangeForSelection(els.editor.value, info);
  if (match) scrollEditorToRange(match);
});

function wrapWithTemplate(template, selectedWord) {
  if (template.includes("code")) return template.replace("code", selectedWord);
  if (template.includes("texte")) return template.replace("texte", selectedWord);
  if (template === "$x$") return `$${selectedWord}$`;
  if (template === "$$\n\n$$") return `$$\n${selectedWord}\n$$`;
  return template + selectedWord;
}

/* ---------------- Séparateur horizontal redimensionnable ---------------- */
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
  setSplitRatio((e.clientX - rect.left) / rect.width);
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

/* ---------------- Événements principaux ---------------- */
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

document.querySelectorAll(".toolbar button[data-insert]").forEach(btn => {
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

els.addImgBtn.addEventListener("click", () => els.imgInput.click());
els.imgInput.addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (file) await insertImageFile(file);
  e.target.value = "";
});

els.editor.addEventListener("paste", async e => {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) await insertImageFile(file);
      break;
    }
  }
});

els.editorPane.addEventListener("dragover", e => {
  if (e.dataTransfer?.types?.includes("Files")) {
    e.preventDefault();
    els.editorPane.classList.add("drag-over");
  }
});

els.editorPane.addEventListener("dragleave", () => {
  els.editorPane.classList.remove("drag-over");
});

els.editorPane.addEventListener("drop", async e => {
  els.editorPane.classList.remove("drag-over");
  const file = [...(e.dataTransfer?.files || [])].find(f => f.type.startsWith("image/"));
  if (!file) return;
  e.preventDefault();
  await insertImageFile(file);
});

els.copyMd.addEventListener("click", async () => {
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
    content,
    imageIds: []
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

els.themeToggle.addEventListener("click", () => {
  applyTheme(!document.documentElement.classList.contains("dark"));
});

initSplitRatio();
syncEditor();
renderSidebar();
