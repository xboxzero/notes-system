/* CapturePad — vanilla JS note app, localStorage-backed */

(() => {
  const STORAGE_KEY = "capturepad.notes.v1";
  const CURRENT_KEY = "capturepad.current.v1";
  const SAVE_DEBOUNCE_MS = 400;

  const TAG_DEFS = [
    { tag: "[C]", label: "claim" },
    { tag: "[A]", label: "assumption" },
    { tag: "[Q]", label: "question" },
    { tag: "[!]", label: "metaphor" },
    { tag: "[?]", label: "unclear" },
    { tag: "[><]", label: "contradiction" },
  ];

  // ---------- Storage ----------

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to load notes", e);
      return [];
    }
  }

  function saveAll(notes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  function getCurrentId() {
    return localStorage.getItem(CURRENT_KEY);
  }

  function setCurrentId(id) {
    if (id) localStorage.setItem(CURRENT_KEY, id);
    else localStorage.removeItem(CURRENT_KEY);
  }

  function newNote() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      id: "n_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title: "",
      date: today,
      attendees: "",
      outcome: "",
      decision: "",
      action: "",
      question: "",
      body: "",
      created: Date.now(),
      updated: Date.now(),
    };
  }

  // ---------- State ----------

  let notes = loadAll();
  let currentId = getCurrentId();
  if (!notes.find((n) => n.id === currentId)) currentId = null;
  let saveTimer = null;
  let searchQuery = "";

  // ---------- DOM refs ----------

  const $ = (sel) => document.querySelector(sel);
  const refs = {};

  // ---------- Render ----------

  function previewText(note) {
    const lines = [note.outcome, note.decision, note.body]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ");
    return lines.slice(0, 80);
  }

  function noteMatches(note, q) {
    if (!q) return true;
    const haystack = [
      note.title, note.outcome, note.decision, note.action,
      note.question, note.body, note.attendees,
    ].join(" ").toLowerCase();
    return haystack.includes(q.toLowerCase());
  }

  function renderList() {
    const sorted = [...notes].sort((a, b) => b.updated - a.updated);
    const filtered = sorted.filter((n) => noteMatches(n, searchQuery));
    refs.list.innerHTML = "";

    if (filtered.length === 0) {
      const msg = document.createElement("div");
      msg.style.padding = "20px";
      msg.style.color = "var(--ink-soft)";
      msg.style.fontSize = "0.9rem";
      msg.style.textAlign = "center";
      msg.textContent = searchQuery
        ? "No notes match that search."
        : "No notes yet. Click + New to start.";
      refs.list.appendChild(msg);
      return;
    }

    for (const note of filtered) {
      const card = document.createElement("div");
      card.className = "note-card" + (note.id === currentId ? " active" : "");
      card.dataset.id = note.id;

      const title = document.createElement("div");
      title.className = "title";
      title.textContent = note.title || "Untitled meeting";
      card.appendChild(title);

      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = note.date || "—";
      card.appendChild(meta);

      const prev = previewText(note);
      if (prev) {
        const p = document.createElement("div");
        p.className = "preview";
        p.textContent = prev;
        card.appendChild(p);
      }

      card.addEventListener("click", () => selectNote(note.id));
      refs.list.appendChild(card);
    }
  }

  function renderEditor() {
    const note = notes.find((n) => n.id === currentId);
    if (!note) {
      refs.editor.innerHTML = `
        <div class="empty-state">
          <h2>No note selected</h2>
          <p>Pick one from the sidebar, or click <strong>+ New</strong> to start a fresh meeting.</p>
        </div>`;
      return;
    }

    refs.editor.innerHTML = `
      <div class="editor-inner">
        <input class="title-input" id="f-title" placeholder="Meeting title…" value="${escapeAttr(note.title)}">
        <div class="meta-row">
          <label>Date <input type="date" id="f-date" value="${escapeAttr(note.date)}"></label>
          <label style="flex:1">Attendees
            <input type="text" id="f-attendees" placeholder="optional"
              style="width:100%;border:1px solid var(--rule);background:var(--paper);
                     border-radius:4px;padding:4px 8px;font:inherit;color:var(--ink);"
              value="${escapeAttr(note.attendees)}">
          </label>
        </div>

        <div class="odaq">
          <h3>Outcome · Decision · Action · Question</h3>
          <div class="odaq-field">
            <label>Outcome</label>
            <textarea id="f-outcome" rows="1" placeholder="What was the goal?">${escapeText(note.outcome)}</textarea>
          </div>
          <div class="odaq-field">
            <label>Decision</label>
            <textarea id="f-decision" rows="1" placeholder="What did we decide?">${escapeText(note.decision)}</textarea>
          </div>
          <div class="odaq-field">
            <label>Action</label>
            <textarea id="f-action" rows="1" placeholder="Who does what, by when?">${escapeText(note.action)}</textarea>
          </div>
          <div class="odaq-field">
            <label>Question</label>
            <textarea id="f-question" rows="1" placeholder="What's still open?">${escapeText(note.question)}</textarea>
          </div>
        </div>

        <div class="toolbar" id="toolbar"></div>
        <textarea class="notes-area" id="f-body"
          placeholder="Live notes here. Use the buttons above to drop tags. Capture quotes verbatim — paraphrasing kills concepts.">${escapeText(note.body)}</textarea>

        <div class="action-bar">
          <button id="btn-export">Export .md</button>
          <button id="btn-copy">Copy as Markdown</button>
          <span class="spacer"></span>
          <span class="save-status" id="save-status">saved</span>
          <button id="btn-delete" class="danger">Delete</button>
        </div>

        <div class="legend">
          <h4>Tag legend</h4>
          <dl>
            <div><dt>[C]</dt><dd>claim — a positive assertion someone is making</dd></div>
            <div><dt>[A]</dt><dd>assumption — often unspoken, worth surfacing</dd></div>
            <div><dt>[Q]</dt><dd>question — open, unresolved</dd></div>
            <div><dt>[!]</dt><dd>analogy or metaphor — capture verbatim</dd></div>
            <div><dt>[?]</dt><dd>I don't understand this yet</dd></div>
            <div><dt>[&gt;&lt;]</dt><dd>contradiction with something else said</dd></div>
          </dl>
        </div>
      </div>`;

    // toolbar
    const tb = $("#toolbar");
    for (const t of TAG_DEFS) {
      const btn = document.createElement("button");
      btn.className = "tag-btn";
      btn.type = "button";
      btn.innerHTML = `${t.tag}<span class="label">${t.label}</span>`;
      btn.addEventListener("click", () => insertTag(t.tag));
      tb.appendChild(btn);
    }
    const qbtn = document.createElement("button");
    qbtn.className = "tag-btn quote";
    qbtn.type = "button";
    qbtn.title = "Wrap selection in quotes (Ctrl/Cmd+Shift+Q)";
    qbtn.innerHTML = `&ldquo; verbatim &rdquo;`;
    qbtn.addEventListener("click", quoteSelection);
    tb.appendChild(qbtn);

    // wire fields
    bindField("f-title", "title");
    bindField("f-date", "date");
    bindField("f-attendees", "attendees");
    bindField("f-outcome", "outcome");
    bindField("f-decision", "decision");
    bindField("f-action", "action");
    bindField("f-question", "question");
    bindField("f-body", "body");

    $("#btn-export").addEventListener("click", exportMarkdown);
    $("#btn-copy").addEventListener("click", copyMarkdown);
    $("#btn-delete").addEventListener("click", deleteCurrent);

    $("#f-body").addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "q") {
        e.preventDefault();
        quoteSelection();
      }
    });
  }

  function bindField(elId, prop) {
    const el = $("#" + elId);
    if (!el) return;
    el.addEventListener("input", () => {
      const note = notes.find((n) => n.id === currentId);
      if (!note) return;
      note[prop] = el.value;
      note.updated = Date.now();
      scheduleSave();
      if (prop === "title" || prop === "outcome" || prop === "decision" || prop === "body") {
        renderList();
      }
    });
  }

  function scheduleSave() {
    setStatus("saving…");
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveAll(notes);
      setStatus("saved");
    }, SAVE_DEBOUNCE_MS);
  }

  function setStatus(text) {
    const el = $("#save-status");
    if (el) el.textContent = text;
  }

  // ---------- Actions ----------

  function selectNote(id) {
    currentId = id;
    setCurrentId(id);
    renderList();
    renderEditor();
  }

  function createNote() {
    const n = newNote();
    notes.push(n);
    saveAll(notes);
    selectNote(n.id);
    setTimeout(() => $("#f-title")?.focus(), 0);
  }

  function deleteCurrent() {
    const note = notes.find((n) => n.id === currentId);
    if (!note) return;
    const label = note.title || "this note";
    if (!confirm(`Delete "${label}"? This cannot be undone.`)) return;
    notes = notes.filter((n) => n.id !== currentId);
    saveAll(notes);
    currentId = notes.length ? notes.sort((a, b) => b.updated - a.updated)[0].id : null;
    setCurrentId(currentId);
    renderList();
    renderEditor();
  }

  function insertTag(tag) {
    const ta = $("#f-body");
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    const atLineStart = before.length === 0 || before.endsWith("\n");
    const prefix = atLineStart ? "" : "\n";
    const insertion = `${prefix}${tag} `;
    ta.value = before + insertion + after;
    ta.focus();
    const pos = before.length + insertion.length;
    ta.setSelectionRange(pos, pos);
    ta.dispatchEvent(new Event("input"));
  }

  function quoteSelection() {
    const ta = $("#f-body");
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const sel = ta.value.slice(start, end);
    if (!sel) {
      // nothing selected: drop a quote scaffold
      insertTag('[!] "');
      return;
    }
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    const wrapped = `"${sel}"`;
    ta.value = before + wrapped + after;
    ta.setSelectionRange(start, start + wrapped.length);
    ta.focus();
    ta.dispatchEvent(new Event("input"));
  }

  // ---------- Export ----------

  function buildMarkdown(note) {
    const lines = [];
    lines.push(`# ${note.title || "Untitled meeting"}`);
    lines.push("");
    if (note.date) lines.push(`**Date:** ${note.date}`);
    if (note.attendees) lines.push(`**Attendees:** ${note.attendees}`);
    lines.push("");
    lines.push("## Outcome / Decision / Action / Question");
    lines.push("");
    if (note.outcome)  lines.push(`- **Outcome:** ${note.outcome}`);
    if (note.decision) lines.push(`- **Decision:** ${note.decision}`);
    if (note.action)   lines.push(`- **Action:** ${note.action}`);
    if (note.question) lines.push(`- **Open Question:** ${note.question}`);
    lines.push("");
    lines.push("## Notes");
    lines.push("");
    lines.push(note.body || "_(empty)_");
    lines.push("");
    lines.push("---");
    lines.push("_Captured with [CapturePad](https://github.com/xboxzero/notes-system)._");
    return lines.join("\n");
  }

  function exportMarkdown() {
    const note = notes.find((n) => n.id === currentId);
    if (!note) return;
    const md = buildMarkdown(note);
    const safe = (note.title || "note")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "note";
    const fname = `${note.date || "note"}-${safe}.md`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function copyMarkdown() {
    const note = notes.find((n) => n.id === currentId);
    if (!note) return;
    const md = buildMarkdown(note);
    try {
      await navigator.clipboard.writeText(md);
      flashStatus("copied!");
    } catch {
      flashStatus("copy failed");
    }
  }

  function flashStatus(text) {
    setStatus(text);
    setTimeout(() => setStatus("saved"), 1200);
  }

  // ---------- Helpers ----------

  function escapeText(s) {
    return (s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function escapeAttr(s) {
    return (s || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  // ---------- Init ----------

  function init() {
    refs.list = $("#notes-list");
    refs.editor = $("#editor");
    refs.search = $("#search");
    refs.btnNew = $("#btn-new");

    refs.btnNew.addEventListener("click", createNote);
    refs.search.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderList();
    });

    if (!currentId && notes.length > 0) {
      currentId = [...notes].sort((a, b) => b.updated - a.updated)[0].id;
      setCurrentId(currentId);
    }

    renderList();
    renderEditor();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
