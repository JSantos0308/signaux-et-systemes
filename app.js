const STORAGE_KEY = "mathnotes_notes_v2";
const THEME_KEY = "mathnotes_theme_v1";

const DEFAULT_NOTE = {
  id: "analyse-complexe",
  title: "Analyse complexe : notions principales",
  updatedAt: new Date().toISOString(),
  content: `### Analyse complexe : notions principales

## 1. Fonctions analytiques

- **Dérivée** : $f'(z_0) = \\lim_{\\Delta z \\to 0} \\left[\\frac{f(z_0 + \\Delta z) - f(z_0)}{\\Delta z}\\right]$, la même quelle que soit la direction.

- **Cauchy-Riemann** ($f = u + iv$) : $f' = u_x + iv_x = v_y - iu_y \\implies u_x = v_y,\\quad u_y = -v_x$.

- Ces équations sont nécessaires. Elles suffisent pour que $f'(z_0)$ existe, avec $z_0 = x_0 + iy_0$, si $u_x, u_y, v_x, v_y$ existent au voisinage de $z_0$, sont continues au point $(x_0, y_0)$ et y vérifient les équations de Cauchy-Riemann.

- **Analytique en $z_0$** : dérivable dans tout un voisinage de $z_0$.

- **Fonction entière** : analytique sur $\\mathbb{C}$.

- **Principe de réflexion** ($f$ analytique dans un domaine symétrique coupant l'axe réel) : $f(z^*) = [f(z)]^*$ (où $*$ désigne le conjugué) si et seulement si $f(x)$ est réelle pour tout $x$ de l'axe $\\operatorname{Re}(z)$ contenu dans le domaine.

## 2. Fonctions élémentaires

- **Argument** $\\arg z$ ($z \\neq 0$) : tout angle entre l'axe réel positif et le vecteur $z$ (multiforme).

- **Argument principal** $\\operatorname{Arg} z$ : l'unique valeur de $\\arg z$ telle que $-\\pi < \\operatorname{Arg} z \\le \\pi$.

- **Relation** : $\\arg z = \\operatorname{Arg} z + 2n\\pi$, avec $n$ entier.

- **Produit** : $\\arg(z_1 z_2) = \\arg z_1 + \\arg z_2 = \\operatorname{Arg} z_1 + \\operatorname{Arg} z_2 + 2(n_1 + n_2)\\pi$, où $n_1$ et $n_2$ sont indépendants.

- **Exponentielle** (fonction entière) : $e^z = e^x(\\cos y + i\\sin y)$, $\\exp(z + 2i\\pi) = \\exp(z)$.

- **Sinus et cosinus** (fonctions entières, non bornées dans $\\mathbb{C}$) : $\\sin z = \\frac{e^{iz} - e^{-iz}}{2i}$, $\\cos z = \\frac{e^{iz} + e^{-iz}}{2}$.

- **Hyperboliques** : $\\sinh z = \\frac{e^z - e^{-z}}{2}$, $\\cosh z = \\frac{e^z + e^{-z}}{2}$.

- **Liens** ($\\alpha$ réel) : $\\sin(i\\alpha) = i\\sinh\\alpha$, $\\cos(i\\alpha) = \\cosh\\alpha$.

- **Logarithme** (multiforme, domaine $\\mathbb{C} \\setminus \\{0\\}$) : $\\log z = \\ln|z| + i\\arg z$.

- **Branche principale** : $\\operatorname{Log} z = \\ln|z| + i\\operatorname{Arg} z$ ; analytique hors de $0$ et de l'axe réel négatif, de dérivée $1/z$.

- **Puissance** : $P(c, z) = \\exp(c\\operatorname{Log} z)$, avec $z \\neq 0$ et $c \\in \\mathbb{C}$. Sur l'axe réel négatif, $P(c, z)$ est définie, mais en général pas analytique, car $\\operatorname{Arg} z$ saute de $\\pi$ à $-\\pi$ quand on traverse cet axe.
  - **Fonction entière ?** Non en général. Oui si $c = n$ est un entier positif ou nul, car $P(n, z) = z^n$. Si $c$ est un entier négatif, elle est analytique partout sauf en $0$.

## 3. Intégrales et Cauchy-Goursat

- **Intégrale le long d'un chemin élémentaire** : $\\int_C f(z)\\,dz = \\int_a^b f(\\Phi(t))\\,\\Phi'(t)\\,dt$.

- **Inégalité ML** : si $|f(z)| \\le M$ pour tout $z$ du chemin $C$ de longueur $L$, alors $\\left|\\int_C f(z)\\,dz\\right| \\le ML$.

- **Intégrale indépendante du chemin** ($f$ continue sur un domaine $D$) :
  - Existence d'une primitive de $f(z)$ dans $D$
  - $\\iff$ Indépendance du chemin : l'intégrale de $f(z)$ a la même valeur pour tout chemin allant de $z_1$ à $z_2$
  - $\\iff$ Nullité des intégrales sur les chemins fermés contenus dans le domaine $D$.

- **Cauchy-Goursat** : ($f$ analytique sur un chemin fermé $C$ et son intérieur $D$) $\\implies \\oint_C f(z)\\,dz = 0$.
  - $\\implies$ (**CG1**) Valeur de l'intégrale allant de $z_0$ vers $z_1$ indépendante du chemin si $f$ est analytique dans $C$ excepté aux points intérieurs à $C_0$.
  - $\\implies$ (**CG2**) Intégrale de $f$ sur $C$ égale à l'intégrale de $f$ sur $C_0$.

- **Déformation des contours** : $\\oint_C f\\,dz = \\sum_k \\oint_{C_k} f\\,dz$, les $C_k$ entourant les singularités.

## 4. Formules de Cauchy et conséquences

- **Formule générale** (sens positif, $z_0$ intérieur à $C$) :
  $$f^{(n)}(z_0) = \\frac{n!}{2\\pi i}\\oint_C \\frac{f(z)}{(z - z_0)^{n+1}}\\,dz$$

- Une fonction analytique est indéfiniment dérivable.

- **Harmonicité** : $\\Delta u = \\Delta v = 0$.

- **Morera** : $f$ continue et toutes les intégrales fermées nulles impliquent que $f$ est analytique.

- **Théorème fondamental de l'algèbre** : tout polynôme de degré $n \\ge 1$ a au moins une racine.

- **Module maximum** : pour $f$ analytique non constante dans un domaine borné, continue jusqu'au bord, le maximum de $|f|$ est atteint sur le bord.

## 5. Séries

- **Taylor** (disque d'analyticité $|z - z_0| < R$) :
  $$f(z) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(z_0)}{n!}(z - z_0)^n$$

- **Série géométrique** :
  $$\\frac{1}{1 - (z - z_0)} = \\sum_{n=0}^{\\infty} (z - z_0)^n, \\quad \\text{pour } |z - z_0| < 1$$

- **Série de Laurent** (anneau $R_1 < |z - z_0| < R_2$) :
  $$f(z) = \\underbrace{\\sum_{n=0}^{\\infty} a_n (z - z_0)^n}_{\\text{partie régulière (ou analytique)}} + \\underbrace{\\sum_{j=1}^{\\infty} \\frac{b_j}{(z - z_0)^j}}_{\\text{partie principale (ou singulière)}}$$

- Une série de puissances est analytique dans son disque de convergence ; on peut l'intégrer et la dériver terme à terme.

## 6. Singularités et résidus

- **Point singulier** $z_0$ : $f$ n'est pas analytique en $z_0$, mais l'est en certains points de tout voisinage de $z_0$. Il est **isolé** si $f$ est analytique dans $0 < |z - z_0| < \\epsilon$ pour un certain $\\epsilon > 0$.

- **Résidu** : coefficient $b_1$ de la partie principale de la série de Laurent autour d'une singularité isolée :
  $$b_1 = \\operatorname{Res}_{z=z_0} f(z)$$

- **Théorème des résidus** : soit $C$ un chemin admissible fermé simple orienté dans le sens positif, et $f$ analytique en tout point de $C$ et à l'intérieur de $C$, sauf en un nombre fini de points singuliers $z_k$ ($k = 1, 2, \\dots, n$) à l'intérieur de $C$ :
  $$\\oint_C f(z)\\,dz = 2\\pi i \\sum_k \\operatorname{Res}_{z=z_k} f(z)$$

- **Pôle d'ordre $m$** : s'il existe $m$ tel que, dans la partie principale, $b_m \\neq 0$ et $b_k = 0$ pour $k > m$, alors $z_0$ est un pôle d'ordre $m$ de $f(z)$.

- **Point singulier artificiel** : si $b_n = 0$ pour tout $n$, $z_0$ est un point singulier artificiel (effaçable) de $f(z)$.

- **Point singulier essentiel** : s'il y a un nombre infini de termes dans la partie principale de la série de Laurent, $z_0$ est un point singulier essentiel de $f(z)$.

- **Théorème R1** : un point singulier isolé $z_0$ de $f$ est un pôle d'ordre $m$ si et seulement si
  $$f(z) = \\frac{\\phi(z)}{(z - z_0)^m}$$
  avec $\\phi$ analytique en $z_0$ et $\\phi(z_0) \\neq 0$. Alors le résidu de $f$ en $z_0$ est donné par :
  $$\\operatorname{Res}_{z=z_0} f(z) = \\frac{\\phi^{(m-1)}(z_0)}{(m-1)!}$$

  **Démonstration**  
  Comme $\\phi$ est analytique en $z_0$, elle admet un développement en série de Taylor autour de $z_0$. En divisant par $(z - z_0)^m$ (pour $z \\neq z_0$), on obtient le développement de Laurent de $f$ autour de $z_0$ :
  $$f(z) = \\frac{\\phi(z)}{(z - z_0)^m} = \\sum_{k=0}^{\\infty} \\frac{\\phi^{(k)}(z_0)}{k!}(z - z_0)^{k-m} = \\frac{b_m}{(z - z_0)^m} + \\dots + \\frac{b_1}{z - z_0} + \\sum_{k=m}^{\\infty} a_{k-m}(z - z_0)^{k-m}$$
  Par unicité du développement de Laurent, en identifiant terme à terme :
  - La partie principale ne contient aucun terme d'ordre supérieur à $m$, soit $b_j = 0$ pour tout $j > m$.
  - Le coefficient de $\\frac{1}{(z - z_0)^m}$ provient du terme de Taylor d'indice $k = 0$ et vaut $b_m = \\phi(z_0) \\neq 0$ (par hypothèse), ce qui confirme que $z_0$ est un pôle d'ordre $m$.
  - Le résidu $\\operatorname{Res}_{z=z_0} f(z)$ est le coefficient $b_1$ de $\\frac{1}{z - z_0}$, ce qui correspond à l'indice $k = m - 1$, d'où $\\operatorname{Res}_{z=z_0} f(z) = b_1 = \\frac{\\phi^{(m-1)}(z_0)}{(m-1)!}$.

- **Théorème R2** : soient deux fonctions $p$ et $q$ analytiques en $z_0$. Si $p(z_0) \\neq 0$, $q(z_0) = 0$ et $q'(z_0) \\neq 0$, alors $z_0$ est un pôle simple ($m = 1$) du quotient $\\frac{p(z)}{q(z)}$ et :
  $$\\operatorname{Res}_{z=z_0}\\frac{p(z)}{q(z)} = \\frac{p(z_0)}{q'(z_0)}$$

- **Zéro d'ordre $m$** : soit $f(z)$ analytique en $z_0$. Si $f(z_0) = 0$ et s'il existe un entier $m$ tel que $f^{(m)}(z_0) \\neq 0$ et $f'(z_0) = \\dots = f^{(m-1)}(z_0) = 0$, alors $f$ possède un zéro d'ordre $m$ en $z_0$.

## Méthode pour calculer une intégrale fermée

1. Repérer les singularités à l'intérieur de $C$.
2. S'il n'y en a aucune, ni à l'intérieur ni sur $C$, l'intégrale est nulle.
3. Sinon, identifier leur type et calculer les résidus.
4. Appliquer le théorème des résidus en vérifiant l'orientation.`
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
let saveTimer = null;

function loadNotes() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(raw) && raw.length) return raw;
  } catch (_) {}
  return [{ ...DEFAULT_NOTE, updatedAt: new Date().toISOString() }];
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
  saveTimer = setTimeout(saveNotes, 200);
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

els.noteTitle.addEventListener("input", onEdit);
els.editor.addEventListener("input", onEdit);
els.searchNotes.addEventListener("input", renderSidebar);
els.toggleSidebar.addEventListener("click", () => els.sidebar.classList.toggle("hidden"));

els.newNote.addEventListener("click", () => {
  const note = {
    id: "note-" + Date.now(),
    title: "Nouvelle note",
    updatedAt: new Date().toISOString(),
    content: "## Titre\n\n"
  };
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
