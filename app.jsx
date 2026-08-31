/* ============================================================
   ORBIT — app.jsx
   Un rediseño radical de HabitFlow: tus hábitos como cuerpos
   celestes que orbitan tu día. En vez de listas y checkboxes,
   un sistema orbital vivo donde completar un hábito lo enciende.
   ============================================================ */

const { useState, useEffect, useMemo, useRef } = React;
const U = window.HF_UTILS;
const C = window.HF_CONST;

/* ---------------------------------- iconografía propia ---------------------------------- */

function Icon({ name, size = 18, strokeWidth = 1.7 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "orbit": return <svg {...p}><circle cx="12" cy="12" r="2.6" /><ellipse cx="12" cy="12" rx="10" ry="4.2" /><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" /></svg>;
    case "list": return <svg {...p}><circle cx="4.5" cy="6" r="1.1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="18" r="1.1" fill="currentColor" stroke="none" /><line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" /></svg>;
    case "calendar": return <svg {...p}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><line x1="3.5" y1="10" x2="20.5" y2="10" /><line x1="8" y1="3" x2="8" y2="7" /><line x1="16" y1="3" x2="16" y2="7" /></svg>;
    case "chart": return <svg {...p}><line x1="5" y1="20" x2="5" y2="12" /><line x1="12" y1="20" x2="12" y2="6" /><line x1="19" y1="20" x2="19" y2="15" /><line x1="3" y1="20" x2="21" y2="20" /></svg>;
    case "stars": return <svg {...p}><path d="M12 4l1.4 4.2L18 9l-3.6 2.6L15.6 16 12 13.5 8.4 16l1.2-4.4L6 9l4.6-.8L12 4z" /></svg>;
    case "settings": return <svg {...p}><circle cx="12" cy="12" r="3.1" /><circle cx="12" cy="12" r="8" strokeDasharray="1.2 2.3" /></svg>;
    case "plus": return <svg {...p}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
    case "x": return <svg {...p}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
    case "check": return <svg {...p}><polyline points="4 12.5 9.5 18 20 6" /></svg>;
    case "flame": return <svg {...p} strokeLinejoin="round"><path d="M12 3c1 3-3 4-3 7.5a3 3 0 0 0 6 0c0-1 -.5-1.8-1-2.3.7 2 -1.6 3.3-1.6 5a2 2 0 0 0 4 0C16.4 8.5 12 8 12 3z" /></svg>;
    case "trash": return <svg {...p}><line x1="5" y1="7" x2="19" y2="7" /><path d="M7 7l1-3h8l1 3" /><path d="M7 7l1 13h8l1-13" /></svg>;
    case "pencil": return <svg {...p}><path d="M4 20l1-4.2L15.5 5.3a1.6 1.6 0 0 1 2.3 0l1 1a1.6 1.6 0 0 1 0 2.3L8.2 19 4 20z" /></svg>;
    case "pause": return <svg {...p}><line x1="8.5" y1="6" x2="8.5" y2="18" /><line x1="15.5" y1="6" x2="15.5" y2="18" /></svg>;
    case "play": return <svg {...p}><path d="M7 5.5v13l12-6.5-12-6.5z" /></svg>;
    case "archive": return <svg {...p}><rect x="4" y="4.5" width="16" height="4" rx="1" /><path d="M5.5 8.5v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9" /><line x1="10" y1="12.5" x2="14" y2="12.5" /></svg>;
    case "more": return <svg {...p}><circle cx="5" cy="12" r="1.15" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.15" fill="currentColor" stroke="none" /></svg>;
    case "chevronLeft": return <svg {...p}><polyline points="14.5 5 8 12 14.5 19" /></svg>;
    case "chevronRight": return <svg {...p}><polyline points="9.5 5 16 12 9.5 19" /></svg>;
    case "repeat": return <svg {...p}><path d="M5 9a6 6 0 0 1 10.5-3.9L18 7.5" /><polyline points="18 3.5 18 7.5 14 7.5" /><path d="M19 15a6 6 0 0 1-10.5 3.9L6 16.5" /><polyline points="6 20.5 6 16.5 10 16.5" /></svg>;
    case "download": return <svg {...p}><path d="M12 4v11" /><polyline points="7.5 11 12 15.5 16.5 11" /><line x1="5" y1="20" x2="19" y2="20" /></svg>;
    case "upload": return <svg {...p}><path d="M12 20V9" /><polyline points="7.5 13 12 8.5 16.5 13" /><line x1="5" y1="4" x2="19" y2="4" /></svg>;
    case "moon": return <svg {...p}><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" /></svg>;
    case "back": return <svg {...p}><polyline points="15 5 8 12 15 19" /></svg>;
    default: return null;
  }
}

/* ---------------------------------- almacenamiento ---------------------------------- */

function loadState() {
  try {
    const raw = localStorage.getItem(C.STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}
function saveState(state) {
  try { localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

const DEFAULT_SETTINGS = { accent: "#FF8F5E", name: "", onboarded: false, xp: 0 };

/* ---------------------------------- piezas pequeñas ---------------------------------- */

function Toast({ msg }) {
  if (!msg) return null;
  return <div className="orb-toast">{msg}</div>;
}

function EmptyState({ emoji, title, sub, children }) {
  return (
    <div className="orb-empty">
      <div className="orb-empty-emoji">{emoji}</div>
      <div className="orb-empty-title">{title}</div>
      <div className="orb-empty-sub">{sub}</div>
      {children}
    </div>
  );
}

function StreakBar({ streak, color, max = 30 }) {
  const pct = U.clamp((streak / max) * 100, streak > 0 ? 6 : 0, 100);
  return (
    <div className="orb-streakbar">
      <div className="orb-streakbar-fill" style={{ width: pct + "%", background: `linear-gradient(90deg, ${color}55, ${color})` }} />
    </div>
  );
}

function ConfirmDialog({ title, body, onCancel, onConfirm, label }) {
  return (
    <div className="orb-overlay" onClick={onCancel}>
      <div className="orb-sheet orb-sheet-sm" onClick={(e) => e.stopPropagation()}>
        <div className="orb-sheet-title">{title}</div>
        <div className="orb-sheet-body">{body}</div>
        <div className="orb-sheet-actions">
          <button className="orb-btn-ghost" onClick={onCancel}>Cancelar</button>
          <button className="orb-btn-danger" onClick={onConfirm}>{label || "Eliminar"}</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- modal: crear / editar ---------------------------------- */

const EMPTY_HABIT = {
  name: "", emoji: "✨", category: "personal", goal: "", unit: "",
  frequency: "daily", days: [0,1,2,3,4,5,6], time: "", priority: "medium",
  notes: "", color: C.ACCENTS[0].hex,
};
const EMOJI_CHOICES = ["✨","💧","📖","🧘","🏋️","🚶","🌙","🎓","📝","🧹","🗣️","💰","🤸","🎨","🍎","☕","🛏️","🎯","🌱","🔥"];

function HabitModal({ initial, onClose, onSave, onDelete }) {
  const [h, setH] = useState(initial ? { ...initial } : { ...EMPTY_HABIT });
  const set = (k, v) => setH((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="orb-overlay" onClick={onClose}>
      <div className="orb-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="orb-sheet-head">
          <div className="orb-sheet-title">{initial ? "Editar hábito" : "Nuevo hábito"}</div>
          <button className="orb-icon-btn" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>

        <div className="orb-field">
          <label>Nombre</label>
          <input autoFocus value={h.name} onChange={(e) => set("name", e.target.value)} placeholder="p. ej. Leer antes de dormir" />
        </div>

        <div className="orb-form-row">
          <div className="orb-field">
            <label>Símbolo</label>
            <div className="orb-emoji-grid">
              {EMOJI_CHOICES.map((e) => (
                <button key={e} className={`orb-emoji-opt ${h.emoji === e ? "orb-sel" : ""}`} onClick={() => set("emoji", e)} type="button">{e}</button>
              ))}
            </div>
          </div>
          <div className="orb-field">
            <label>Color</label>
            <div className="orb-color-row">
              {C.ACCENTS.map((a) => (
                <button key={a.hex} className="orb-color-dot" style={{ background: a.hex, boxShadow: h.color === a.hex ? `0 0 0 2px #0A0D12, 0 0 0 4px ${a.hex}` : "none" }} onClick={() => set("color", a.hex)} type="button" title={a.name} />
              ))}
            </div>
            <label style={{ marginTop: 10 }}>Prioridad</label>
            <div className="orb-segrow">
              {["low","medium","high"].map(p => (
                <button key={p} type="button" className={`orb-seg ${h.priority===p?"orb-seg-on":""}`} onClick={() => set("priority", p)}>{p==="low"?"Baja":p==="medium"?"Media":"Alta"}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="orb-form-row">
          <div className="orb-field">
            <label>Categoría</label>
            <select value={h.category} onChange={(e) => set("category", e.target.value)}>
              {C.CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
          <div className="orb-field">
            <label>Hora objetivo (opcional)</label>
            <input type="time" value={h.time} onChange={(e) => set("time", e.target.value)} />
          </div>
        </div>

        <div className="orb-form-row">
          <div className="orb-field">
            <label>Meta (opcional)</label>
            <input value={h.goal} onChange={(e) => set("goal", e.target.value)} placeholder="p. ej. 8" />
          </div>
          <div className="orb-field">
            <label>Unidad</label>
            <input value={h.unit} onChange={(e) => set("unit", e.target.value)} placeholder="vasos, min, km…" />
          </div>
        </div>

        <div className="orb-field">
          <label>Frecuencia</label>
          <div className="orb-segrow">
            <button type="button" className={`orb-seg ${h.frequency==="daily"?"orb-seg-on":""}`} onClick={() => set("frequency","daily")}>Diaria</button>
            <button type="button" className={`orb-seg ${h.frequency==="weekly"?"orb-seg-on":""}`} onClick={() => set("frequency","weekly")}>Semanal</button>
            <button type="button" className={`orb-seg ${h.frequency==="custom"?"orb-seg-on":""}`} onClick={() => set("frequency","custom")}>Días fijos</button>
          </div>
        </div>

        {h.frequency === "custom" && (
          <div className="orb-days-row">
            {C.WEEKDAYS.map((d, i) => (
              <button key={i} type="button" className={`orb-day-opt ${h.days?.includes(i) ? "orb-sel" : ""}`}
                onClick={() => set("days", h.days?.includes(i) ? h.days.filter(x => x !== i) : [...(h.days||[]), i])}>{d}</button>
            ))}
          </div>
        )}

        <div className="orb-field">
          <label>Notas</label>
          <textarea rows={2} value={h.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Opcional…" />
        </div>

        <div className="orb-sheet-actions">
          {initial && <button className="orb-btn-danger" style={{ marginRight: "auto" }} onClick={() => onDelete(h)}><Icon name="trash" size={14}/> Eliminar</button>}
          <button className="orb-btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="orb-btn-primary" style={{ background: h.color, color: "#0A0D12" }} disabled={!h.name.trim()} onClick={() => h.name.trim() && onSave({ ...h, id: h.id || U.uid(), completions: h.completions || {} })}>
            {initial ? "Guardar cambios" : "Crear hábito"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- detalle de hábito ---------------------------------- */

function HabitDetail({ habit, onClose, onEdit, onPause, onArchive, onToggleDate }) {
  const streak = U.habitStreak(habit);
  const best = U.habitBestStreak(habit);
  const rate = U.completionRate(habit, 30);
  const cat = C.CATEGORIES.find(c => c.key === habit.category);
  const cells = [];
  for (let i = 41; i >= 0; i--) {
    const d = U.addDays(new Date(), -i);
    cells.push({ key: U.toKey(d), done: U.isDone(habit, U.toKey(d)), scheduled: U.isScheduled(habit, d) });
  }
  return (
    <div className="orb-overlay" onClick={onClose}>
      <div className="orb-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="orb-sheet-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="orb-detail-orb" style={{ "--c": habit.color }}>{habit.emoji}</div>
            <div>
              <div className="orb-sheet-title">{habit.name}</div>
              <div className="orb-detail-meta">{cat?.emoji} {cat?.label}{habit.time ? ` · ${habit.time}` : ""}{habit.goal ? ` · ${habit.goal} ${habit.unit}` : ""}</div>
            </div>
          </div>
          <button className="orb-icon-btn" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>

        {habit.notes && <div className="orb-detail-notes">{habit.notes}</div>}

        <div className="orb-detail-stats">
          <div><div className="orb-stat-num" style={{ color: habit.color }}>{streak}</div><div className="orb-stat-label">Racha actual</div></div>
          <div><div className="orb-stat-num">{best}</div><div className="orb-stat-label">Mejor racha</div></div>
          <div><div className="orb-stat-num">{rate}%</div><div className="orb-stat-label">30 días</div></div>
        </div>

        <div className="orb-heat">
          {cells.map((c) => (
            <button key={c.key} className="orb-heat-cell" disabled={!c.scheduled}
              style={{ background: !c.scheduled ? "transparent" : c.done ? habit.color : "rgba(255,255,255,0.07)", border: !c.scheduled ? "1px dashed rgba(255,255,255,0.12)" : "none" }}
              title={c.key} onClick={() => c.scheduled && onToggleDate(habit.id, c.key)} />
          ))}
        </div>

        <div className="orb-sheet-actions" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
          <button className="orb-btn-ghost" onClick={() => onEdit(habit)}><Icon name="pencil" size={13}/> Editar</button>
          <button className="orb-btn-ghost" onClick={() => onPause(habit)}><Icon name={habit.paused ? "play" : "pause"} size={13}/> {habit.paused ? "Reanudar" : "Pausar"}</button>
          <button className="orb-btn-ghost" onClick={() => onArchive(habit)}><Icon name="archive" size={13}/> Archivar</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- ORBIT — vista principal ---------------------------------- */

function OrbitField({ habits, onToggle, onOpen, size }) {
  const today = new Date();
  const key = U.todayKey();
  const R = size / 2;
  const trackR = R - 46;

  // distribuye por hora si tiene 'time', si no reparte uniforme entre huecos libres
  const withAngle = habits.map((h, i) => {
    let angle = U.angleForTime(h.time);
    return { h, angle, idx: i };
  });
  const free = withAngle.filter(x => x.angle === null);
  free.forEach((x, i) => { x.angle = (360 / Math.max(free.length, 1)) * i + 10; });

  const now = today.getHours() + today.getMinutes() / 60;
  const nowAngle = (now / 24) * 360;

  return (
    <div className="orbit-field" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="orbit-svg">
        <circle cx={R} cy={R} r={trackR} className="orbit-track" />
        <circle cx={R} cy={R} r={trackR * 0.62} className="orbit-track orbit-track-2" />
        {/* marcador de "ahora" */}
        <line
          x1={R} y1={R}
          x2={R + (trackR + 14) * Math.sin(nowAngle * Math.PI / 180)}
          y2={R - (trackR + 14) * Math.cos(nowAngle * Math.PI / 180)}
          className="orbit-now-line"
        />
        {withAngle.map(({ h, angle }) => {
          const streak = U.habitStreak(h);
          const done = U.isDone(h, key);
          const trailDeg = Math.min(streak, 24) * 3.5;
          const rad = angle * Math.PI / 180;
          const large = trailDeg > 180 ? 1 : 0;
          const a0 = angle - trailDeg;
          const p0 = [R + trackR * Math.sin(a0 * Math.PI / 180), R - trackR * Math.cos(a0 * Math.PI / 180)];
          const p1 = [R + trackR * Math.sin(angle * Math.PI / 180), R - trackR * Math.cos(angle * Math.PI / 180)];
          return trailDeg > 0 ? (
            <path key={h.id + "-trail"} d={`M ${p0[0]} ${p0[1]} A ${trackR} ${trackR} 0 ${large} 1 ${p1[0]} ${p1[1]}`}
              stroke={h.color} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.55" />
          ) : null;
        })}
      </svg>

      {withAngle.map(({ h, angle }) => {
        const done = U.isDone(h, key);
        const rad = (angle - 90) * Math.PI / 180;
        const nodeSize = h.priority === "high" ? 52 : h.priority === "low" ? 40 : 46;
        const x = R + trackR * Math.cos(rad) - nodeSize / 2;
        const y = R + trackR * Math.sin(rad) - nodeSize / 2;
        return (
          <button
            key={h.id}
            className={`orbit-node ${done ? "orbit-node-on" : ""}`}
            style={{ left: x, top: y, width: nodeSize, height: nodeSize, "--c": h.color }}
            onClick={() => onToggle(h.id)}
            onDoubleClick={() => onOpen(h)}
            title={h.name}
          >
            <span className="orbit-node-emoji">{h.emoji}</span>
          </button>
        );
      })}

      <div className="orbit-sun">
        <div className="orbit-sun-pct">{habits.length ? Math.round((habits.filter(h => U.isDone(h, key)).length / habits.length) * 100) : 0}%</div>
        <div className="orbit-sun-label">hoy</div>
      </div>
    </div>
  );
}

function HomeView({ habits, xpInfo, onToggle, onOpen, onAdd, settings }) {
  const g = U.greeting();
  const today = new Date();
  const key = U.todayKey();
  const active = habits.filter(h => !h.archived && !h.paused);
  const todays = active.filter(h => U.isScheduled(h, today));
  const done = todays.filter(h => U.isDone(h, key));
  const bestStreak = U.bestGlobalStreak(active);
  const [size, setSize] = useState(360);
  const wrapRef = useRef(null);

  useEffect(() => {
    function resize() {
      if (!wrapRef.current) return;
      const w = wrapRef.current.offsetWidth;
      setSize(U.clamp(w, 260, 430));
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <div className="orb-page">
      <div className="orb-home-head">
        <div>
          <div className="orb-eyebrow-serif">{g.title}{settings.name ? `, ${settings.name}` : ""}</div>
          <div className="orb-home-sub">{g.sub}</div>
        </div>
        <button className="orb-fab-inline" onClick={onAdd}><Icon name="plus" size={18} /></button>
      </div>

      {todays.length === 0 ? (
        <EmptyState emoji="✦" title="Tu sistema está vacío" sub="Crea tu primer hábito y enciende tu primera órbita.">
          <button className="orb-btn-primary" style={{ marginTop: 14 }} onClick={onAdd}>Crear hábito</button>
        </EmptyState>
      ) : (
        <>
          <div className="orb-field-wrap" ref={wrapRef}>
            <OrbitField habits={todays} onToggle={onToggle} onOpen={onOpen} size={size} />
          </div>

          <div className="orb-home-stats">
            <div className="orb-mini-stat"><div className="orb-mini-num">{done.length}/{todays.length}</div><div className="orb-mini-label">completados</div></div>
            <div className="orb-mini-stat"><Icon name="flame" size={15}/><div className="orb-mini-num">{bestStreak}</div><div className="orb-mini-label">mejor racha</div></div>
            <div className="orb-mini-stat"><div className="orb-mini-num">Nv.{xpInfo.level}</div><div className="orb-mini-label">{xpInfo.into}/{xpInfo.need} xp</div></div>
          </div>
          <div className="orb-xpbar"><div className="orb-xpbar-fill" style={{ width: `${(xpInfo.into/xpInfo.need)*100}%` }} /></div>

          <div className="orb-today-list">
            {todays.sort((a,b) => (a.time||"99:99").localeCompare(b.time||"99:99")).map(h => {
              const d = U.isDone(h, key);
              const streak = U.habitStreak(h);
              return (
                <div key={h.id} className={`orb-pill ${d ? "orb-pill-on" : ""}`} style={{ "--c": h.color }} onClick={() => onOpen(h)}>
                  <button className="orb-pill-check" onClick={(e) => { e.stopPropagation(); onToggle(h.id); }}>
                    {d ? <Icon name="check" size={13}/> : <span className="orb-pill-emoji">{h.emoji}</span>}
                  </button>
                  <div className="orb-pill-info">
                    <div className="orb-pill-name">{h.name}</div>
                    <div className="orb-pill-meta">{h.time || "cualquier momento"}{h.goal ? ` · ${h.goal} ${h.unit}` : ""}</div>
                  </div>
                  {streak > 0 && <div className="orb-pill-streak"><Icon name="flame" size={12}/>{streak}</div>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------- vista: hábitos (lista) ---------------------------------- */

function HabitsView({ habits, onToggle, onOpen, onEdit, onDuplicate, onPause, onArchive, onDelete, onAdd }) {
  const [filter, setFilter] = useState("active");
  const key = U.todayKey();
  const visible = habits.filter(h => filter === "active" ? !h.archived : filter === "paused" ? h.paused && !h.archived : h.archived);
  const grouped = {};
  visible.forEach(h => { (grouped[h.category] = grouped[h.category] || []).push(h); });

  return (
    <div className="orb-page">
      <div className="orb-page-head">
        <div className="orb-eyebrow-serif">Tus hábitos</div>
        <button className="orb-fab-inline" onClick={onAdd}><Icon name="plus" size={18}/></button>
      </div>
      <div className="orb-segrow" style={{ marginBottom: 18 }}>
        <button className={`orb-seg ${filter==="active"?"orb-seg-on":""}`} onClick={() => setFilter("active")}>Activos</button>
        <button className={`orb-seg ${filter==="paused"?"orb-seg-on":""}`} onClick={() => setFilter("paused")}>Pausados</button>
        <button className={`orb-seg ${filter==="archived"?"orb-seg-on":""}`} onClick={() => setFilter("archived")}>Archivados</button>
      </div>

      {visible.length === 0 ? (
        <EmptyState emoji="○" title="Nada por aquí" sub="Los hábitos que crees aparecerán agrupados por categoría." />
      ) : Object.entries(grouped).map(([catKey, list]) => {
        const cat = C.CATEGORIES.find(c => c.key === catKey);
        return (
          <div key={catKey} className="orb-group">
            <div className="orb-group-title">{cat?.emoji} {cat?.label}</div>
            <div className="orb-cardlist">
              {list.map(h => {
                const done = U.isDone(h, key);
                const streak = U.habitStreak(h);
                return (
                  <div key={h.id} className="orb-hcard" style={{ "--c": h.color }}>
                    <button className={`orb-hcheck ${done ? "orb-hcheck-on" : ""}`} onClick={() => onToggle(h.id)}>
                      {done ? <Icon name="check" size={15}/> : h.emoji}
                    </button>
                    <div className="orb-hcard-info" onClick={() => onOpen(h)}>
                      <div className="orb-hcard-name">{h.name}</div>
                      <div className="orb-hcard-meta">
                        {h.frequency === "daily" ? "Diaria" : h.frequency === "weekly" ? "Semanal" : "Días fijos"}
                        {h.time ? ` · ${h.time}` : ""}
                      </div>
                      <StreakBar streak={streak} color={h.color} />
                    </div>
                    <div className="orb-hcard-right">
                      {streak > 0 && <div className="orb-streak-chip"><Icon name="flame" size={12}/>{streak}</div>}
                      <HMenu h={h} onEdit={onEdit} onDuplicate={onDuplicate} onPause={onPause} onArchive={onArchive} onDelete={onDelete} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HMenu({ h, onEdit, onDuplicate, onPause, onArchive, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="orb-menu-wrap">
      <button className="orb-icon-btn" onClick={() => setOpen(o => !o)}><Icon name="more" size={15}/></button>
      {open && (
        <div className="orb-menu" onMouseLeave={() => setOpen(false)}>
          <button onClick={() => { onEdit(h); setOpen(false); }}><Icon name="pencil" size={13}/> Editar</button>
          <button onClick={() => { onDuplicate(h); setOpen(false); }}><Icon name="repeat" size={13}/> Duplicar</button>
          <button onClick={() => { onPause(h); setOpen(false); }}><Icon name={h.paused ? "play" : "pause"} size={13}/> {h.paused ? "Reanudar" : "Pausar"}</button>
          <button onClick={() => { onArchive(h); setOpen(false); }}><Icon name="archive" size={13}/> Archivar</button>
          <button className="orb-menu-danger" onClick={() => { onDelete(h); setOpen(false); }}><Icon name="trash" size={13}/> Eliminar</button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- vista: calendario ---------------------------------- */

function CalendarView({ habits }) {
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(U.todayKey());
  const active = habits.filter(h => !h.archived);

  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = U.dow(firstDay);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  function pctFor(date) {
    const sc = active.filter(h => U.isScheduled(h, date));
    if (!sc.length) return null;
    const done = sc.filter(h => U.isDone(h, U.toKey(date)));
    return Math.round((done.length / sc.length) * 100);
  }

  const selDate = new Date(selected + "T00:00:00");
  const selHabits = active.filter(h => U.isScheduled(h, selDate));

  return (
    <div className="orb-page">
      <div className="orb-eyebrow-serif" style={{ marginBottom: 18 }}>Calendario</div>
      <div className="orb-cal-card">
        <div className="orb-cal-nav">
          <button className="orb-icon-btn" onClick={() => setCursor(new Date(year, month - 1, 1))}><Icon name="chevronLeft" size={16}/></button>
          <div className="orb-cal-title">{C.MONTHS[month]} {year}</div>
          <button className="orb-icon-btn" onClick={() => setCursor(new Date(year, month + 1, 1))}><Icon name="chevronRight" size={16}/></button>
        </div>
        <div className="orb-cal-dow-row">{C.WEEKDAYS.map(d => <div key={d} className="orb-cal-dow">{d}</div>)}</div>
        <div className="orb-cal-grid">
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const k = U.toKey(d);
            const pct = pctFor(d);
            const isToday = k === U.todayKey();
            const isSel = k === selected;
            return (
              <button key={i} className={`orb-cal-cell ${isSel ? "orb-cal-cell-sel" : ""} ${isToday ? "orb-cal-cell-today" : ""}`} onClick={() => setSelected(k)}>
                <span
                  className="orb-cal-dot"
                  style={{
                    background: pct === null ? "transparent" : `radial-gradient(circle, var(--accent) ${pct}%, rgba(255,255,255,0.08) ${pct}%)`,
                    border: pct === null ? "1px dashed rgba(255,255,255,0.14)" : "none",
                  }}
                />
                <span className="orb-cal-num">{d.getDate()}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="orb-group-title" style={{ marginTop: 22 }}>{selDate.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}</div>
      {selHabits.length === 0 ? (
        <EmptyState emoji="—" title="Sin hábitos programados" sub="Este día no tiene hábitos asignados." />
      ) : (
        <div className="orb-cardlist" style={{ marginTop: 10 }}>
          {selHabits.map(h => (
            <div key={h.id} className="orb-day-row">
              <span className="orb-day-emoji" style={{ background: h.color + "22", color: h.color }}>{h.emoji}</span>
              <span className="orb-day-name">{h.name}</span>
              <span className={`orb-day-state ${U.isDone(h, selected) ? "orb-day-done" : ""}`}>{U.isDone(h, selected) ? "Hecho" : "Pendiente"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- vista: estadísticas ---------------------------------- */

function TrendWave({ trend, width = 640, height = 140 }) {
  const max = 100;
  const stepX = width / (trend.length - 1);
  const pts = trend.map((t, i) => [i * stepX, height - (t.pct / max) * (height - 20) - 8]);
  const line = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(" ");
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="orb-wave" preserveAspectRatio="none">
      <defs>
        <linearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#waveGrad)" />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 4 : 2.2} fill="var(--accent)" />)}
    </svg>
  );
}

function StatsView({ habits }) {
  const active = habits.filter(h => !h.archived);
  const today = new Date();
  const TREND_DAYS = 14;
  const trend = [...Array(TREND_DAYS)].map((_, i) => {
    const d = U.addDays(today, -(TREND_DAYS - 1) + i);
    const sc = active.filter(h => U.isScheduled(h, d));
    const done = sc.filter(h => U.isDone(h, U.toKey(d)));
    return { date: d, pct: sc.length ? Math.round((done.length / sc.length) * 100) : 0 };
  });
  const totalCompletions = U.totalCompletions(active);
  const best = U.bestGlobalStreak(active);
  const avgRate = active.length ? Math.round(active.reduce((s, h) => s + U.completionRate(h, 30), 0) / active.length) : 0;
  const ranked = [...active].sort((a, b) => U.habitStreak(b) - U.habitStreak(a));

  return (
    <div className="orb-page">
      <div className="orb-eyebrow-serif" style={{ marginBottom: 18 }}>Estadísticas</div>

      <div className="orb-stats-grid">
        <div className="orb-stat-tile"><div className="orb-stat-big">{totalCompletions}</div><div className="orb-stat-label">completados en total</div></div>
        <div className="orb-stat-tile"><div className="orb-stat-big">{best}</div><div className="orb-stat-label">mejor racha global</div></div>
        <div className="orb-stat-tile"><div className="orb-stat-big">{avgRate}%</div><div className="orb-stat-label">tasa promedio (30d)</div></div>
      </div>

      <div className="orb-panel">
        <div className="orb-panel-title">Últimos 14 días</div>
        <TrendWave trend={trend} />
        <div className="orb-wave-labels">
          {trend.filter((_, i) => i % 2 === 0).map((t, i) => <span key={i}>{t.date.getDate()}</span>)}
        </div>
      </div>

      <div className="orb-panel">
        <div className="orb-panel-title">Rachas por hábito</div>
        {ranked.length === 0 ? <EmptyState emoji="—" title="Sin datos aún" sub="Completa hábitos para ver tu progreso." /> : (
          <div className="orb-rank-list">
            {ranked.map(h => {
              const streak = U.habitStreak(h);
              return (
                <div key={h.id} className="orb-rank-row">
                  <span className="orb-rank-emoji">{h.emoji}</span>
                  <span className="orb-rank-name">{h.name}</span>
                  <div className="orb-rank-bar"><StreakBar streak={streak} color={h.color} /></div>
                  <span className="orb-rank-num">{streak}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- vista: logros ---------------------------------- */

function AchievementsView({ habits, xpInfo, settings }) {
  const active = habits.filter(h => !h.archived);
  const totalCompletions = U.totalCompletions(active);
  const best = U.bestGlobalStreak(active);
  const activeCount = active.filter(h => !h.paused).length;

  // "semana perfecta": últimos 7 días todos los hábitos programados completados
  let perfectWeek = active.length > 0;
  for (let i = 0; i < 7 && perfectWeek; i++) {
    const d = U.addDays(new Date(), -i);
    const sc = active.filter(h => U.isScheduled(h, d));
    if (sc.length === 0) continue;
    if (sc.some(h => !U.isDone(h, U.toKey(d)))) perfectWeek = false;
  }
  let lateNight = active.some(h => {
    const hh = h.time ? parseInt(h.time.split(":")[0], 10) : null;
    return hh !== null && hh < 5 && U.isDone(h, U.todayKey());
  });

  const ctx = { totalCompletions, bestGlobalStreak: best, perfectWeek, level: xpInfo.level, activeCount, lateNight };

  return (
    <div className="orb-page">
      <div className="orb-eyebrow-serif" style={{ marginBottom: 18 }}>Constelación de logros</div>
      <div className="orb-achv-grid">
        {C.ACHIEVEMENTS.map(a => {
          const unlocked = a.check(ctx);
          return (
            <div key={a.id} className={`orb-achv ${unlocked ? "orb-achv-on" : ""}`}>
              <div className="orb-achv-icon">{a.icon}</div>
              <div className="orb-achv-name">{a.name}</div>
              <div className="orb-achv-desc">{a.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- vista: ajustes ---------------------------------- */

function SettingsView({ settings, onUpdate, onExport, onImport, onReset }) {
  const fileRef = useRef(null);
  return (
    <div className="orb-page">
      <div className="orb-eyebrow-serif" style={{ marginBottom: 18 }}>Ajustes</div>

      <div className="orb-panel">
        <div className="orb-panel-title">Perfil</div>
        <div className="orb-field">
          <label>Tu nombre</label>
          <input value={settings.name} onChange={(e) => onUpdate({ name: e.target.value })} placeholder="Opcional" />
        </div>
        <div className="orb-field">
          <label>Color de acento</label>
          <div className="orb-color-row">
            {C.ACCENTS.map(a => (
              <button key={a.hex} className="orb-color-dot" style={{ background: a.hex, boxShadow: settings.accent === a.hex ? `0 0 0 2px #0A0D12, 0 0 0 4px ${a.hex}` : "none" }} onClick={() => onUpdate({ accent: a.hex })} />
            ))}
          </div>
        </div>
      </div>

      <div className="orb-panel">
        <div className="orb-panel-title">Datos</div>
        <div className="orb-settings-row">
          <span>Exportar tus datos (.json)</span>
          <button className="orb-btn-ghost" onClick={onExport}><Icon name="download" size={14}/> Exportar</button>
        </div>
        <div className="orb-settings-row">
          <span>Importar datos</span>
          <button className="orb-btn-ghost" onClick={() => fileRef.current?.click()}><Icon name="upload" size={14}/> Importar</button>
          <input ref={fileRef} type="file" accept="application/json" style={{ display: "none" }} onChange={(e) => e.target.files[0] && onImport(e.target.files[0])} />
        </div>
        <div className="orb-settings-row">
          <span>Reiniciar todo</span>
          <button className="orb-btn-danger" onClick={onReset}><Icon name="trash" size={14}/> Reiniciar</button>
        </div>
      </div>

      <div className="orb-panel">
        <div className="orb-panel-title">Acerca de ORBIT</div>
        <p className="orb-about-text">Tus hábitos, vistos como cuerpos celestes que giran alrededor de tu día. Cada órbita que enciendes es un paso hacia el sistema que quieres construir.</p>
      </div>
    </div>
  );
}

/* ---------------------------------- onboarding ---------------------------------- */

function Onboarding({ onFinish }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);

  function toggle(k) { setPicked(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k]); }

  function finish() {
    const pool = picked.length ? C.SUGGESTED.filter(s => picked.includes(s.category)) : C.SUGGESTED.slice(0, 4);
    const chosen = pool.slice(0, 6).map((s, i) => ({
      id: U.uid(), name: s.name, emoji: s.emoji, category: s.category, time: s.time,
      goal: "", unit: "", frequency: "daily", days: [0,1,2,3,4,5,6], priority: "medium",
      notes: "", color: C.ACCENTS[i % C.ACCENTS.length].hex, completions: {}, paused: false, archived: false,
    }));
    onFinish({ name }, chosen);
  }

  return (
    <div className="orb-onboard">
      <div className="orb-onboard-bg" />
      <div className="orb-onboard-card">
        <div className="orb-onboard-dots">{[0,1,2].map(i => <span key={i} className={i === step ? "on" : ""} />)}</div>

        {step === 0 && (
          <>
            <div className="orb-onboard-orbit"><div className="s" /><div className="o1" /><div className="o2" /></div>
            <div className="orb-onboard-title">ORBIT</div>
            <div className="orb-onboard-sub">Tus hábitos, como un sistema en movimiento. Cada uno gira, brilla y deja una estela cuando lo sostienes en el tiempo.</div>
            <div className="orb-onboard-actions"><button className="orb-btn-primary" onClick={() => setStep(1)}>Comenzar</button></div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="orb-onboard-title" style={{ fontSize: 22 }}>¿Cómo te llamamos?</div>
            <div className="orb-onboard-sub">Para saludarte cuando abras tu sistema.</div>
            <div className="orb-field" style={{ marginTop: 18 }}>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre (opcional)" />
            </div>
            <div className="orb-onboard-actions">
              <button className="orb-btn-ghost" onClick={() => setStep(0)}><Icon name="back" size={15}/></button>
              <button className="orb-btn-primary" onClick={() => setStep(2)}>Continuar</button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="orb-onboard-title" style={{ fontSize: 22 }}>¿Qué quieres cultivar?</div>
            <div className="orb-onboard-sub">Elegiremos hábitos sugeridos para tu primera órbita.</div>
            <div className="orb-interest-grid">
              {C.CATEGORIES.map(c => (
                <button key={c.key} className={`orb-interest-opt ${picked.includes(c.key) ? "orb-sel" : ""}`} onClick={() => toggle(c.key)}>
                  <span>{c.emoji}</span>{c.label}
                </button>
              ))}
            </div>
            <div className="orb-onboard-actions">
              <button className="orb-btn-ghost" onClick={() => setStep(1)}><Icon name="back" size={15}/></button>
              <button className="orb-btn-primary" onClick={finish}>Crear mi sistema</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- navegación ---------------------------------- */

const NAV = [
  { key: "home", icon: "orbit", label: "Órbita" },
  { key: "habits", icon: "list", label: "Hábitos" },
  { key: "calendar", icon: "calendar", label: "Calendario" },
  { key: "stats", icon: "chart", label: "Estadísticas" },
  { key: "achievements", icon: "stars", label: "Logros" },
  { key: "settings", icon: "settings", label: "Ajustes" },
];

function NavRail({ view, setView }) {
  return (
    <>
      <nav className="orb-rail">
        <div className="orb-rail-brand">◎</div>
        {NAV.map(n => (
          <button key={n.key} className={`orb-rail-btn ${view === n.key ? "on" : ""}`} onClick={() => setView(n.key)} title={n.label}>
            <Icon name={n.icon} size={19} />
          </button>
        ))}
      </nav>
      <nav className="orb-bottomnav">
        {NAV.filter(n => n.key !== "settings").map(n => (
          <button key={n.key} className={`orb-bottom-btn ${view === n.key ? "on" : ""}`} onClick={() => setView(n.key)}>
            <Icon name={n.icon} size={19} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

/* ---------------------------------- app raíz ---------------------------------- */

function App() {
  const [habits, setHabits] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [view, setView] = useState("home");
  const [modal, setModal] = useState(null); // {type: 'add'|'edit'|'detail'|'confirm', habit}
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      setHabits(saved.habits || []);
      setSettings({ ...DEFAULT_SETTINGS, ...(saved.settings || {}) });
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveState({ habits, settings });
  }, [habits, settings, loaded]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", settings.accent);
  }, [settings.accent]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  function toggleComplete(id) {
    const key = U.todayKey();
    let becameDone = false;
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const comps = { ...(h.completions || {}) };
      if (comps[key]) delete comps[key]; else { comps[key] = true; becameDone = true; }
      return { ...h, completions: comps };
    }));
    if (becameDone) {
      setSettings(s => ({ ...s, xp: (s.xp || 0) + 12 }));
      showToast("Órbita encendida ✦");
    }
  }

  function toggleDate(id, key) {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const comps = { ...(h.completions || {}) };
      if (comps[key]) delete comps[key]; else comps[key] = true;
      return { ...h, completions: comps };
    }));
  }

  function saveHabit(h) {
    setHabits(prev => {
      const exists = prev.some(x => x.id === h.id);
      return exists ? prev.map(x => x.id === h.id ? h : x) : [...prev, h];
    });
    setModal(null);
    showToast(modal?.habit ? "Hábito actualizado" : "Hábito creado");
  }
  function deleteHabit(h) {
    setHabits(prev => prev.filter(x => x.id !== h.id));
    setModal(null);
    showToast("Hábito eliminado");
  }
  function duplicateHabit(h) {
    setHabits(prev => [...prev, { ...h, id: U.uid(), name: h.name + " (copia)", completions: {} }]);
    showToast("Hábito duplicado");
  }
  function pauseHabit(h) {
    setHabits(prev => prev.map(x => x.id === h.id ? { ...x, paused: !x.paused } : x));
    setModal(m => m && m.habit?.id === h.id ? { ...m, habit: { ...h, paused: !h.paused } } : m);
  }
  function archiveHabit(h) {
    setHabits(prev => prev.map(x => x.id === h.id ? { ...x, archived: true, paused: false } : x));
    setModal(null);
    showToast("Hábito archivado");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ habits, settings }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "orbit-data.json"; a.click();
    URL.revokeObjectURL(url);
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.settings) setSettings(s => ({ ...s, ...parsed.settings }));
        showToast("Datos importados");
      } catch (e) { showToast("Archivo inválido"); }
    };
    reader.readAsText(file);
  }
  function resetAll() {
    if (!confirm("Esto borrará todos tus hábitos y progreso. ¿Continuar?")) return;
    setHabits([]);
    setSettings(DEFAULT_SETTINGS);
    showToast("Todo reiniciado");
  }

  const xpInfo = useMemo(() => U.levelFromXp(settings.xp || 0), [settings.xp]);

  if (!loaded) return null;

  if (!settings.onboarded) {
    return (
      <Onboarding onFinish={(profile, seedHabits) => {
        setHabits(seedHabits);
        setSettings(s => ({ ...s, ...profile, onboarded: true }));
      }} />
    );
  }

  return (
    <div className="orb-app">
      <NavRail view={view} setView={setView} />
      <main className="orb-main">
        {view === "home" && <HomeView habits={habits.filter(h => !h.archived)} xpInfo={xpInfo} onToggle={toggleComplete} onOpen={(h) => setModal({ type: "detail", habit: h })} onAdd={() => setModal({ type: "add" })} settings={settings} />}
        {view === "habits" && <HabitsView habits={habits} onToggle={toggleComplete} onOpen={(h) => setModal({ type: "detail", habit: h })} onEdit={(h) => setModal({ type: "edit", habit: h })} onDuplicate={duplicateHabit} onPause={pauseHabit} onArchive={archiveHabit} onDelete={(h) => setModal({ type: "confirm", habit: h })} onAdd={() => setModal({ type: "add" })} />}
        {view === "calendar" && <CalendarView habits={habits} />}
        {view === "stats" && <StatsView habits={habits} />}
        {view === "achievements" && <AchievementsView habits={habits} xpInfo={xpInfo} settings={settings} />}
        {view === "settings" && <SettingsView settings={settings} onUpdate={(patch) => setSettings(s => ({ ...s, ...patch }))} onExport={exportData} onImport={importData} onReset={resetAll} />}
      </main>

      <button className="orb-fab" onClick={() => setModal({ type: "add" })}><Icon name="plus" size={22} /></button>

      {(modal?.type === "add" || modal?.type === "edit") && (
        <HabitModal initial={modal.type === "edit" ? modal.habit : null} onClose={() => setModal(null)} onSave={saveHabit} onDelete={(h) => setModal({ type: "confirm", habit: h })} />
      )}
      {modal?.type === "detail" && (
        <HabitDetail habit={habits.find(h => h.id === modal.habit.id) || modal.habit} onClose={() => setModal(null)}
          onEdit={(h) => setModal({ type: "edit", habit: h })} onPause={(h) => pauseHabit(h)} onArchive={(h) => archiveHabit(h)}
          onToggleDate={toggleDate} />
      )}
      {modal?.type === "confirm" && (
        <ConfirmDialog title="¿Eliminar hábito?" body={`"${modal.habit.name}" se eliminará junto con todo su historial. Esta acción no se puede deshacer.`}
          onCancel={() => setModal({ type: "edit", habit: modal.habit })} onConfirm={() => deleteHabit(modal.habit)} />
      )}

      <Toast msg={toast} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
