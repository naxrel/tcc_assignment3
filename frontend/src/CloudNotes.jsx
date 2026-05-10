import { useState, useEffect, useRef, useCallback } from "react";

// Gunakan URL publik backend dari environment variable. Jika kosong (saat lokal), fallback ke '/api/notes' atau localhost.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api/notes";

const fmt = (ts) => {
  const d = new Date(ts);
  return (
    d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) +
    " · " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  );
};

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

:root{
  --ink:#0d0d0d;
  --paper:#f7f4ef;
  --cream:#eee9e0;
  --rust:#c45c2e;
  --rust-light:#f0d4c6;
  --muted:#9a9080;
  --line:#d8d0c4;
  --surface:#ffffff;
}

body{
  font-family:'DM Sans',sans-serif;
  background:var(--paper);
  color:var(--ink);
  min-height:100vh;
  overflow:hidden;
}

.cn-app{
  display:grid;
  grid-template-columns:300px 1fr;
  min-height:100vh;
}

.cn-sidebar{
  background:var(--surface);
  border-right:1px solid var(--line);
  display:flex;flex-direction:column;
  height:100vh;position:sticky;top:0;
  overflow:hidden;
}

.cn-brand{
  padding:28px 24px 0;
  display:flex;align-items:center;gap:10px;
}
.cn-brand-mark{
  width:28px;height:28px;
  background:var(--ink);
  display:grid;place-items:center;flex-shrink:0;
  transition:transform 0.35s cubic-bezier(.34,1.56,.64,1);
  cursor:default;
}
.cn-brand-mark:hover{transform:rotate(90deg);}
.cn-brand-name{
  font-family:'Syne',sans-serif;
  font-size:17px;font-weight:700;letter-spacing:-0.3px;
}

.cn-search-wrap{
  padding:16px 16px 0;
  position:relative;
}
.cn-search-border{
  position:relative;
  border-radius:8px;
  background:var(--cream);
  border:1.5px solid var(--line);
  display:flex;align-items:center;
  gap:8px;
  padding:0 10px;
  transition:border-color 0.2s,background 0.2s,box-shadow 0.2s;
  overflow:hidden;
}
.cn-search-border::after{
  content:'';
  position:absolute;inset:-1px;
  border-radius:8px;
  background:linear-gradient(135deg,var(--rust),#e8956a,var(--ink));
  opacity:0;
  z-index:0;
  transition:opacity 0.25s;
  pointer-events:none;
}
.cn-search-border::before{
  content:'';
  position:absolute;inset:1.5px;
  border-radius:6px;
  background:white;
  z-index:1;
  opacity:0;
  transition:opacity 0.2s;
  pointer-events:none;
}
.cn-search-wrap:focus-within .cn-search-border::after{opacity:1;}
.cn-search-wrap:focus-within .cn-search-border::before{opacity:1;}
.cn-search-wrap:focus-within .cn-search-border{
  background:white;
  border-color:transparent;
  box-shadow:0 0 0 3px rgba(196,92,46,0.12),0 2px 12px rgba(0,0,0,0.06);
}
.cn-search-icon{
  position:relative;z-index:2;
  color:var(--muted);flex-shrink:0;
  transition:color 0.2s,transform 0.2s;
  display:flex;align-items:center;
}
.cn-search-wrap:focus-within .cn-search-icon{
  color:var(--rust);
  transform:scale(1.1);
}
.cn-search{
  flex:1;
  padding:10px 0;
  background:transparent;
  border:none;
  outline:none;
  font-family:'DM Sans',sans-serif;
  font-size:13px;color:var(--ink);
  position:relative;z-index:2;
  min-width:0;
}
.cn-search::placeholder{color:var(--muted);transition:color 0.15s;}
.cn-search-wrap:focus-within .cn-search::placeholder{color:#c4b8ac;}
.cn-search-clear{
  position:relative;z-index:2;
  width:18px;height:18px;
  border-radius:50%;
  background:var(--muted);
  border:none;cursor:pointer;
  display:grid;place-items:center;
  flex-shrink:0;
  opacity:0;transform:scale(0.6);
  transition:opacity 0.18s,transform 0.18s,background 0.15s;
  pointer-events:none;
}
.cn-search-clear.visible{
  opacity:1;transform:scale(1);
  pointer-events:auto;
}
.cn-search-clear:hover{background:var(--rust);}
.cn-search-shortcut{
  position:relative;z-index:2;
  font-family:'DM Mono',monospace;
  font-size:9.5px;color:var(--muted);
  background:var(--cream);
  border:1px solid var(--line);
  border-radius:3px;
  padding:2px 5px;
  flex-shrink:0;
  letter-spacing:0.3px;
  transition:opacity 0.15s;
  white-space:nowrap;
  pointer-events:none;
}
.cn-search-wrap:focus-within .cn-search-shortcut{opacity:0;}
@keyframes searchFocus{
  0%{transform:scaleX(0);}
  100%{transform:scaleX(1);}
}

.cn-meta-bar{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 24px 10px;
  border-bottom:1px solid var(--line);
}
.cn-count{
  font-family:'DM Mono',monospace;
  font-size:10px;color:var(--muted);
  text-transform:uppercase;letter-spacing:0.8px;
}

.cn-list{
  flex:1;overflow-y:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--line) transparent;
}
.cn-list::-webkit-scrollbar{width:4px;}
.cn-list::-webkit-scrollbar-thumb{background:var(--line);}

@keyframes itemSlideIn{
  from{opacity:0;transform:translateX(-14px);}
  to{opacity:1;transform:translateX(0);}
}

.cn-item{
  padding:14px 24px;
  border-bottom:1px solid var(--line);
  cursor:pointer;
  position:relative;
  transition:background 0.12s;
  animation:itemSlideIn 0.3s cubic-bezier(.22,1,.36,1) both;
}
.cn-item::before{
  content:'';
  position:absolute;left:0;top:0;bottom:0;width:3px;
  background:var(--rust);
  transform:scaleY(0);
  transform-origin:bottom;
  transition:transform 0.22s cubic-bezier(.34,1.56,.64,1);
}
.cn-item:hover{background:var(--cream);}
.cn-item:hover::before{transform:scaleY(1);}
.cn-item.is-active{background:var(--ink);color:white;}
.cn-item.is-active::before{
  transform:scaleY(1);
  background:var(--rust);
}
.cn-item-title{
  font-family:'Syne',sans-serif;
  font-size:13px;font-weight:600;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  margin-bottom:3px;
}
.cn-item-preview{
  font-size:11.5px;color:var(--muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  margin-bottom:6px;line-height:1.4;
}
.cn-item.is-active .cn-item-preview{color:#aaa;}
.cn-item-date{
  font-family:'DM Mono',monospace;
  font-size:9.5px;color:var(--muted);letter-spacing:0.3px;
}
.cn-item.is-active .cn-item-date{color:#888;}
.cn-empty-list{
  padding:32px 24px;text-align:center;
  font-size:12px;color:var(--muted);
  font-family:'DM Mono',monospace;
}

.cn-new-btn{
  margin:16px 24px 20px;
  padding:11px 16px;
  background:var(--ink);color:white;
  border:none;
  font-family:'DM Mono',monospace;
  font-size:11px;letter-spacing:1px;text-transform:uppercase;
  cursor:pointer;
  display:flex;align-items:center;gap:6px;justify-content:center;
  transition:background 0.18s,transform 0.12s;
  border-radius:2px;
  position:relative;overflow:hidden;
}
.cn-new-btn:hover{background:var(--rust);}
.cn-new-btn:active{transform:scale(0.97);}
.cn-new-btn .ripple{
  position:absolute;border-radius:50%;
  background:rgba(255,255,255,0.22);
  transform:scale(0);
  animation:rippleAnim 0.5s linear;
  pointer-events:none;
}
@keyframes rippleAnim{
  to{transform:scale(4);opacity:0;}
}
.cn-plus{
  transition:transform 0.3s cubic-bezier(.34,1.56,.64,1);
  display:inline-block;
}
.cn-new-btn:hover .cn-plus{transform:rotate(90deg);}

.cn-main{display:flex;flex-direction:column;min-height:100vh;}
.cn-content{
  flex:1;max-width:740px;width:100%;
  margin:0 auto;padding:56px 48px 48px;
  display:flex;flex-direction:column;
}

@keyframes panelIn{
  from{opacity:0;transform:translateY(20px);}
  to{opacity:1;transform:translateY(0);}
}
.panel-enter{animation:panelIn 0.32s cubic-bezier(.22,1,.36,1) both;}

.cn-empty{
  flex:1;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:10px;
}
.cn-empty-glyph{
  width:64px;height:64px;
  border:1.5px solid var(--line);
  display:grid;place-items:center;
  margin-bottom:12px;border-radius:2px;
  animation:floatGlyph 3.2s ease-in-out infinite;
}
@keyframes floatGlyph{
  0%,100%{transform:translateY(0) rotate(0deg);}
  50%{transform:translateY(-7px) rotate(1.5deg);}
}
.cn-empty-label{
  font-family:'Syne',sans-serif;
  font-size:19px;font-weight:700;color:var(--ink);
}
.cn-empty-sub{
  font-size:13px;color:var(--muted);
  text-align:center;max-width:280px;line-height:1.6;
}

.cn-toolbar{
  display:flex;align-items:center;justify-content:space-between;
  margin-bottom:32px;padding-bottom:20px;
  border-bottom:1px solid var(--line);
}
.cn-meta{
  font-family:'DM Mono',monospace;
  font-size:10.5px;color:var(--muted);
  letter-spacing:0.5px;text-transform:uppercase;
}
.cn-actions{display:flex;gap:8px;}

.cn-btn{
  padding:7px 16px;
  border:1px solid var(--line);
  background:transparent;cursor:pointer;
  font-family:'DM Mono',monospace;
  font-size:10.5px;letter-spacing:0.5px;text-transform:uppercase;
  color:var(--ink);
  transition:border-color 0.12s,background 0.12s,transform 0.1s;
  border-radius:2px;
}
.cn-btn:hover{border-color:var(--ink);background:var(--cream);}
.cn-btn:active{transform:scale(0.96);}

.cn-btn-save{background:var(--ink);color:white;border-color:var(--ink);}
.cn-btn-save:hover{background:var(--rust);border-color:var(--rust);}
.cn-btn-save.has-content{
  animation:savePulse 2.4s ease-in-out infinite;
}
@keyframes savePulse{
  0%,100%{box-shadow:0 0 0 0 rgba(196,92,46,0);}
  50%{box-shadow:0 0 0 5px rgba(196,92,46,0.15);}
}
.cn-btn-delete{color:var(--rust);border-color:var(--rust-light);}
.cn-btn-delete:hover{background:var(--rust);color:white;border-color:var(--rust);}

.cn-progress-wrap{
  height:2px;background:var(--line);
  margin-bottom:20px;border-radius:1px;overflow:hidden;
}
.cn-progress-fill{
  height:100%;background:var(--rust);
  transition:width 0.2s ease;border-radius:1px;
}
.cn-title-input{
  font-family:'Syne',sans-serif;
  font-size:30px;font-weight:700;
  border:none;border-bottom:2px solid transparent;
  outline:none;width:100%;
  margin-bottom:20px;
  background:transparent;color:var(--ink);
  letter-spacing:-0.5px;line-height:1.2;
  transition:border-color 0.2s,padding-bottom 0.2s;
  padding-bottom:0;
}
.cn-title-input:focus{
  border-color:var(--rust);
  padding-bottom:4px;
  margin-bottom:18px;
}
.cn-title-input::placeholder{color:var(--line);}
.cn-body-input{
  font-family:'DM Sans',sans-serif;
  font-size:15px;border:none;outline:none;
  width:100%;flex:1;min-height:400px;
  resize:none;line-height:1.75;
  background:transparent;color:var(--ink);
}
.cn-body-input::placeholder{color:var(--line);}
.cn-word-count{
  font-family:'DM Mono',monospace;
  font-size:10px;color:var(--muted);
  text-align:right;padding-top:8px;
  letter-spacing:0.3px;
  opacity:0;
  transition:opacity 0.2s,color 0.2s;
}
.cn-word-count.visible{opacity:1;}
.cn-word-count.active{color:var(--rust);}

@keyframes textReveal{
  from{opacity:0;transform:translateY(10px);}
  to{opacity:1;transform:translateY(0);}
}
.cn-view-title{
  font-family:'Syne',sans-serif;
  font-size:30px;font-weight:700;
  margin-bottom:20px;
  letter-spacing:-0.5px;line-height:1.2;
  color:var(--ink);
  animation:textReveal 0.35s cubic-bezier(.22,1,.36,1) both;
}
.cn-view-body{
  font-size:15px;line-height:1.75;white-space:pre-wrap;color:var(--ink);
  animation:textReveal 0.45s 0.06s cubic-bezier(.22,1,.36,1) both;
}

.cn-back{
  display:none;
  align-items:center;gap:5px;
  margin-bottom:20px;cursor:pointer;
  border:none;background:none;
  font-family:'DM Mono',monospace;
  font-size:10.5px;letter-spacing:0.5px;text-transform:uppercase;
  color:var(--muted);padding:0;
  transition:color 0.15s,transform 0.2s;
}
.cn-back:hover{color:var(--ink);transform:translateX(-4px);}

@keyframes toastIn{
  from{opacity:0;transform:translateY(10px) scale(0.96);}
  to{opacity:1;transform:translateY(0) scale(1);}
}
@keyframes toastOut{
  from{opacity:1;transform:translateY(0) scale(1);}
  to{opacity:0;transform:translateY(6px) scale(0.96);}
}
.cn-toast{
  position:fixed;bottom:28px;right:28px;
  background:var(--ink);color:white;
  padding:10px 18px;
  font-family:'DM Mono',monospace;font-size:11px;letter-spacing:0.5px;
  border-radius:2px;z-index:999;
  display:flex;align-items:center;gap:8px;
}
.cn-toast.entering{animation:toastIn 0.28s cubic-bezier(.34,1.56,.64,1) both;}
.cn-toast.exiting{animation:toastOut 0.2s ease forwards;}
.cn-toast-bar{
  display:block;width:3px;height:16px;
  background:var(--rust);flex-shrink:0;
  border-radius:1px;
}

@keyframes inkDrop{
  0%{transform:scale(0);opacity:0.5;}
  70%{opacity:0.07;}
  100%{transform:scale(50);opacity:0;}
}
.cn-ink-overlay{
  position:fixed;
  pointer-events:none;
  border-radius:50%;
  background:var(--rust);
  width:20px;height:20px;
  margin-left:-10px;margin-top:-10px;
  animation:inkDrop 0.65s cubic-bezier(.22,1,.36,1) forwards;
  z-index:9999;
}

@media(max-width:640px){
  .cn-app{grid-template-columns:1fr;}
  .cn-sidebar{height:auto;position:relative;}
  .cn-sidebar.hide{display:none;}
  .cn-main.show{display:flex;}
  .cn-back{display:flex !important;}
  .cn-content{padding:24px 20px;}
}
@media(min-width:641px){
  .cn-back{display:none !important;}
}
`;

function Toast({ message, exiting }) {
  return (
    <div className={`cn-toast ${exiting ? "exiting" : "entering"}`}>
      <span className="cn-toast-bar" />
      {message}
    </div>
  );
}

function InkSplash({ pos, onDone }) {
  return (
    <div
      className="cn-ink-overlay"
      style={{ left: pos.x, top: pos.y }}
      onAnimationEnd={onDone}
    />
  );
}

export default function CloudNotes() {
  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [panel, setPanel] = useState("empty");
  const [search, setSearch] = useState("");
  const [titleVal, setTitleVal] = useState("");
  const [bodyVal, setBodyVal] = useState("");
  const [mobileShow, setMobileShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [toastExiting, setToastExiting] = useState(false);
  const [inkPos, setInkPos] = useState(null);
  const [panelKey, setPanelKey] = useState(0);
  const [listKey, setListKey] = useState(0);
  const toastTimer = useRef(null);

  const showToast = (msg) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    setToastExiting(false);
    toastTimer.current = setTimeout(() => {
      setToastExiting(true);
      setTimeout(() => setToast(null), 220);
    }, 2000);
  };

  const changePanel = (p) => {
    setPanel(p);
    setPanelKey((k) => k + 1);
  };

  const fetchNotes = useCallback(async (q = search) => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      const lower = q.trim().toLowerCase();
      const filtered = lower
        ? data.filter(
            (n) =>
              n.judul.toLowerCase().includes(lower) ||
              n.isi.toLowerCase().includes(lower)
          )
        : data;
      setNotes(filtered);
      setListKey((k) => k + 1);
    } catch (err) {
      console.error("Load failed", err);
    }
  }, [search]);

  useEffect(() => { fetchNotes(); }, []);

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearch(q);
    fetchNotes(q);
  };

  const openNote = (n) => {
    setActiveId(n.id);
    changePanel("view");
    setMobileShow(true);
  };

  const startNew = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());

    setEditingId(null);
    setTitleVal("");
    setBodyVal("");
    changePanel("editor");
    setMobileShow(true);
  };

  const handleSave = async (e) => {
    if (!titleVal.trim() && !bodyVal.trim()) {
      showToast("Nothing to save.");
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setInkPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

    const payload = { judul: titleVal, isi: bodyVal };
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setEditingId(null);
    fetchNotes();
    changePanel("empty");
    setMobileShow(false);
    showToast(editingId ? "Note updated." : "Note saved.");
  };

  const handleEdit = () => {
    const n = notes.find((x) => x.id === activeId);
    if (!n) return;
    setEditingId(n.id);
    setTitleVal(n.judul);
    setBodyVal(n.isi);
    changePanel("editor");
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this note?")) return;
    await fetch(`${API_URL}/${activeId}`, { method: "DELETE" });
    setActiveId(null);
    fetchNotes();
    changePanel("empty");
    setMobileShow(false);
    showToast("Note deleted.");
  };

  const handleBack = () => {
    changePanel("empty");
    setMobileShow(false);
  };

  const activeNote = notes.find((x) => x.id === activeId);
  const wordCount = bodyVal.trim() ? bodyVal.trim().split(/\s+/).length : 0;
  const titleProgress = Math.min((titleVal.length / 100) * 100, 100);
  const hasContent = titleVal.trim().length > 0 || bodyVal.trim().length > 0;

  return (
    <>
      <style>{styles}</style>

      <div className="cn-app">
        {/* SIDEBAR */}
        <aside className={`cn-sidebar${mobileShow ? " hide" : ""}`}>
          <div className="cn-brand">
            <div className="cn-brand-mark">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" fill="white" />
                <rect x="8" y="1" width="5" height="5" fill="white" />
                <rect x="1" y="8" width="5" height="5" fill="white" />
                <rect x="8" y="8" width="5" height="5" fill="white" opacity="0.4" />
              </svg>
            </div>
            <span className="cn-brand-name">Cloud Notes</span>
          </div>

          <div className="cn-search-wrap">
            <div className="cn-search-border">
              <span className="cn-search-icon">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="7" cy="7" r="5" /><line x1="11" y1="11" x2="15" y2="15" />
                </svg>
              </span>
              <input
                className="cn-search"
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={handleSearch}
              />
              <button
                className={`cn-search-clear${search ? " visible" : ""}`}
                onClick={() => { setSearch(""); fetchNotes(""); }}
                title="Clear search"
                tabIndex={-1}
              >
              </button>
            </div>
          </div>

          <div className="cn-meta-bar">
            <span className="cn-count">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </span>
          </div>

          <div className="cn-list">
            {notes.length === 0 ? (
              <div className="cn-empty-list">No notes found</div>
            ) : (
              notes.map((n, i) => (
                <div
                  key={`${listKey}-${n.id}`}
                  className={`cn-item${n.id === activeId ? " is-active" : ""}`}
                  style={{ animationDelay: `${i * 45}ms` }}
                  onClick={() => openNote(n)}
                >
                  <div className="cn-item-title">{n.judul || "Untitled"}</div>
                  <div className="cn-item-preview">
                    {n.isi.substring(0, 48)}{n.isi.length > 48 ? "…" : ""}
                  </div>
                  <div className="cn-item-date">{fmt(n.tanggal_dibuat)}</div>
                </div>
              ))
            )}
          </div>

          <button className="cn-new-btn" onClick={startNew}>
            <span className="cn-plus">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="6" y1="1" x2="6" y2="11" /><line x1="1" y1="6" x2="11" y2="6" />
              </svg>
            </span>
            New Note
          </button>
        </aside>

        {/* MAIN */}
        <main className={`cn-main${mobileShow ? " show" : ""}`}>
          <div className="cn-content">

            {panel === "empty" && (
              <div key={panelKey} className="cn-empty panel-enter">
                <div className="cn-empty-glyph">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5">
                    <rect x="4" y="3" width="13" height="18" rx="1" />
                    <line x1="8" y1="8" x2="13" y2="8" />
                    <line x1="8" y1="12" x2="15" y2="12" />
                    <line x1="8" y1="16" x2="12" y2="16" />
                  </svg>
                </div>
                <div className="cn-empty-label">No note selected</div>
                <div className="cn-empty-sub">Create a new note or pick one from the list.</div>
                <div className="cn-empty-sub">Muhammad Azmi Nasril - 123230190  </div>
              </div>
            )}

            {panel === "editor" && (
              <div key={panelKey} className="panel-enter" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <button className="cn-back" onClick={handleBack}>← Back</button>
                <div className="cn-toolbar">
                  <span className="cn-meta">{editingId ? "Editing note" : "New note"}</span>
                  <div className="cn-actions">
                    <button className="cn-btn" onClick={handleBack}>Cancel</button>
                    <button
                      className={`cn-btn cn-btn-save${hasContent ? " has-content" : ""}`}
                      onClick={handleSave}
                    >
                      Save
                    </button>
                  </div>
                </div>
                <div className="cn-progress-wrap">
                  <div className="cn-progress-fill" style={{ width: `${titleProgress}%` }} />
                </div>
                <input
                  className="cn-title-input"
                  placeholder="Title"
                  maxLength={100}
                  value={titleVal}
                  onChange={(e) => setTitleVal(e.target.value)}
                  autoFocus
                />
                <textarea
                  className="cn-body-input"
                  placeholder="Start writing…"
                  value={bodyVal}
                  onChange={(e) => setBodyVal(e.target.value)}
                />
                <div className={`cn-word-count${wordCount > 0 ? " visible active" : ""}`}>
                  {wordCount > 0 ? `${wordCount} word${wordCount !== 1 ? "s" : ""}` : "0 words"}
                </div>
              </div>
            )}

            {panel === "view" && activeNote && (
              <div key={panelKey} className="panel-enter" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <button className="cn-back" onClick={handleBack}>← Back</button>
                <div className="cn-toolbar">
                  <span className="cn-meta">Created {fmt(activeNote.tanggal_dibuat)}</span>
                  <div className="cn-actions">
                    <button className="cn-btn cn-btn-delete" onClick={handleDelete}>Delete</button>
                    <button className="cn-btn" onClick={handleEdit}>Edit</button>
                  </div>
                </div>
                <div className="cn-view-title">{activeNote.judul}</div>
                <div className="cn-view-body">{activeNote.isi}</div>
              </div>
            )}

          </div>
        </main>
      </div>

      {toast && <Toast message={toast} exiting={toastExiting} />}
      {inkPos && <InkSplash pos={inkPos} onDone={() => setInkPos(null)} />}
    </>
  );
}
