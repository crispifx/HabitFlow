import { useState, useEffect, useMemo, useRef, Fragment } from "react";
import {
  Home, CheckSquare, Calendar as CalendarIcon, BarChart3, Repeat, Trophy,
  Sparkles, Settings as SettingsIcon, Plus, Minus, X, Check, Flame, ChevronLeft,
  ChevronRight, Search, Trash2, Pause, Play, Archive, Pencil, MoreHorizontal,
  Menu, ArrowLeft, ArrowRight, Droplet, BookOpen, Dumbbell, Moon, Wallet, Palette,
  Users, Brain, Footprints, Coffee, PenLine, Wind, Download, RotateCcw, ChevronDown
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

/* ---------------------------------- constants ---------------------------------- */

const ACCENTS = [
  { name: "Indigo", hex: "#6C8CFF" },
  { name: "Emerald", hex: "#34D399" },
  { name: "Rose", hex: "#FB7185" },
  { name: "Amber", hex: "#F5B041" },
  { name: "Violet", hex: "#A78BFA" },
  { name: "Cyan", hex: "#22D3EE" },
];

const CATEGORIES = [
  { key: "health", label: "Health", emoji: "💧" },
  { key: "fitness", label: "Fitness", emoji: "🏃" },
  { key: "study", label: "Study", emoji: "📚" },
  { key: "productivity", label: "Productivity", emoji: "⚡" },
  { key: "sleep", label: "Sleep", emoji: "🌙" },
  { key: "mindfulness", label: "Mindfulness", emoji: "🧘" },
  { key: "finance", label: "Finance", emoji: "💰" },
  { key: "creativity", label: "Creativity", emoji: "🎨" },
  { key: "relationships", label: "Relationships", emoji: "🤝" },
  { key: "personal", label: "Personal", emoji: "✨" },
];

const SUGGESTED = [
  { name: "Beber agua", emoji: "💧", category: "health", type: "quantity", goal: 8, unit: "vasos", desc: "Mantenete hidratado durante el día" },
  { name: "Leer", emoji: "📖", category: "study", type: "time", goal: 20, unit: "min", desc: "Construí el hábito de leer todos los días" },
  { name: "Meditar", emoji: "🧘", category: "mindfulness", type: "time", goal: 10, unit: "min", desc: "Un momento de calma para tu mente" },
  { name: "Hacer ejercicio", emoji: "🏋️", category: "fitness", type: "checkbox", goal: 1, unit: "", desc: "Movete un poco, todos los días" },
  { name: "Caminar", emoji: "🚶", category: "fitness", type: "distance", goal: 5, unit: "km", desc: "Sumá pasos a tu rutina diaria" },
  { name: "Dormir temprano", emoji: "🌙", category: "sleep", type: "checkbox", goal: 1, unit: "", desc: "Cuidá tu descanso, cuidá tu energía" },
  { name: "Estudiar", emoji: "🎓", category: "study", type: "time", goal: 60, unit: "min", desc: "Avanzá un poco cada día" },
  { name: "Escribir diario", emoji: "📝", category: "mindfulness", type: "checkbox", goal: 1, unit: "", desc: "Registrá tus pensamientos del día" },
  { name: "Ordenar habitación", emoji: "🧹", category: "personal", type: "checkbox", goal: 1, unit: "", desc: "Un espacio ordenado, una mente ordenada" },
  { name: "Practicar idioma", emoji: "🗣️", category: "study", type: "time", goal: 15, unit: "min", desc: "Un poco de práctica todos los días" },
  { name: "Ahorrar dinero", emoji: "💰", category: "finance", type: "checkbox", goal: 1, unit: "", desc: "Construí un mejor futuro financiero" },
  { name: "Estirar", emoji: "🤸", category: "fitness", type: "time", goal: 10, unit: "min", desc: "Cuidá tu cuerpo y tu flexibilidad" },
  { name: "Foco profundo", emoji: "🎯", category: "productivity", type: "time", goal: 45, unit: "min", desc: "Bloque de trabajo sin distracciones" },
  { name: "Llamar a un familiar", emoji: "📞", category: "relationships", type: "checkbox", goal: 1, unit: "", desc: "Mantené los vínculos que importan" },
  { name: "Dibujar o crear", emoji: "🎨", category: "creativity", type: "time", goal: 20, unit: "min", desc: "Espacio diario para tu creatividad" },
];

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const STORAGE_KEY = "habitflow-data-v1";

const ACHIEVEMENT_DEFS = [
  { id: "first", name: "Primer paso", desc: "Completá tu primer hábito", icon: "🌱", check: (c) => c.totalCompletions >= 1 },
  { id: "week", name: "Racha de 7 días", desc: "Mantené una racha viva durante 7 días", icon: "🔥", check: (c) => c.bestGlobalStreak >= 7 },
  { id: "month", name: "Racha de 30 días", desc: "Mantené una racha viva durante 30 días", icon: "🏆", check: (c) => c.bestGlobalStreak >= 30 },
  { id: "hundred", name: "Centenario", desc: "Completá 100 hábitos en total", icon: "💯", check: (c) => c.totalCompletions >= 100 },
  { id: "perfectweek", name: "Semana perfecta", desc: "Completá todos tus hábitos 7 días seguidos", icon: "⭐", check: (c) => c.perfectWeek },
  { id: "level5", name: "Nivel 5", desc: "Alcanzá el nivel 5", icon: "🚀", check: (c) => c.level >= 5 },
];

/* ---------------------------------- date helpers ---------------------------------- */

function toKey(d) {
  return d.toISOString().slice(0, 10);
}
function todayKey() {
  return toKey(new Date());
}
function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
function dow(date) {
  // 0 = Monday .. 6 = Sunday
  const js = new Date(date).getDay();
  return js === 0 ? 6 : js - 1;
}
function isScheduled(habit, date) {
  if (habit.frequency === "daily") return true;
  if (habit.frequency === "weekly") return dow(date) === 0;
  if (habit.frequency === "custom") return (habit.days || []).includes(dow(date));
  return true;
}
function progressValue(habit, key) {
  const v = habit.completions ? habit.completions[key] : undefined;
  return typeof v === "number" ? v : v ? 1 : 0;
}
function isDone(habit, key) {
  if (!habit.completions) return false;
  if (habit.type && habit.type !== "checkbox") {
    return progressValue(habit, key) >= (habit.goal || 1);
  }
  return !!habit.completions[key];
}
function habitStreak(habit, refDate = new Date()) {
  let streak = 0;
  let d = new Date(refDate);
  if (!isDone(habit, toKey(d)) && isScheduled(habit, d)) d = addDays(d, -1);
  while (true) {
    const key = toKey(d);
    if (!isScheduled(habit, d)) { d = addDays(d, -1); continue; }
    if (isDone(habit, key)) { streak++; d = addDays(d, -1); }
    else break;
    if (streak > 3650) break;
  }
  return streak;
}
function habitBestStreak(habit) {
  const dates = Object.keys(habit.completions || {}).sort();
  if (dates.length === 0) return 0;
  let best = 0, cur = 0, prev = null;
  for (const key of dates) {
    if (!isDone(habit, key)) continue;
    const d = new Date(key + "T00:00:00");
    if (prev) {
      const diff = Math.round((d - prev) / 86400000);
      cur = diff === 1 ? cur + 1 : 1;
    } else cur = 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}
function completionRate(habit, days = 30) {
  let scheduled = 0, done = 0;
  for (let i = 0; i < days; i++) {
    const d = addDays(new Date(), -i);
    if (isScheduled(habit, d)) {
      scheduled++;
      if (isDone(habit, toKey(d))) done++;
    }
  }
  return scheduled === 0 ? 0 : Math.round((done / scheduled) * 100);
}
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return { title: "Buenos días", sub: "Arrancá el día con todo." };
  if (h < 18) return { title: "Buenas tardes", sub: "Vas bien, seguí así." };
  return { title: "Buenas noches", sub: "Cerrá el día a tu manera." };
}

const ICONS_BY_CATEGORY = {
  health: Droplet, fitness: Dumbbell, study: BookOpen, productivity: CheckSquare,
  sleep: Moon, mindfulness: Brain, finance: Wallet, creativity: Palette,
  relationships: Users, personal: Sparkles,
};

/* ---------------------------------- small ui atoms ---------------------------------- */

function CircleProgress({ pct, size = 132, stroke = 10, accent }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(pct, 100) / 100) * c;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={r} stroke={accent} strokeWidth={stroke} fill="none"
        strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(.4,0,.2,1)" }}
      />
    </svg>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  const msg = typeof toast === "string" ? toast : toast.msg;
  const action = typeof toast === "object" ? toast.action : null;
  return (
    <div className="hf-toast">
      <span>{msg}</span>
      {action && <button className="hf-toast-action" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}

function EmptyState({ emoji, title, sub, action }) {
  return (
    <div className="hf-empty">
      <div style={{ fontSize: 34 }}>{emoji}</div>
      <div className="hf-empty-title">{title}</div>
      <div className="hf-empty-sub">{sub}</div>
      {action}
    </div>
  );
}

function ConfirmDialog({ title, body, onCancel, onConfirm, confirmLabel = "Eliminar", cancelLabel = "Cancelar" }) {
  return (
    <div className="hf-modal-overlay" onClick={onCancel}>
      <div className="hf-modal hf-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="hf-modal-title">{title}</div>
        <div className="hf-modal-body-text">{body}</div>
        <div className="hf-modal-actions">
          <button className="hf-btn-ghost" onClick={onCancel}>{cancelLabel}</button>
          <button className="hf-btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

function freqLabel(h) {
  if (h.frequency === "daily") return "Diaria";
  if (h.frequency === "weekly") return "Semanal";
  return "Personalizada";
}
function stepFor(habit) {
  const g = habit.goal || 1;
  return g <= 10 ? 1 : Math.max(1, Math.round(g / 10));
}

/* ---------------------------------- habit card ---------------------------------- */

function HabitCard({ habit, onToggle, onStep, onOpen, onMenu, menuOpenId, setMenuOpenId, onEdit, onDuplicate, onPause, onArchive, onDelete, compact }) {
  const key = todayKey();
  const done = isDone(habit, key);
  const isProgress = habit.type && habit.type !== "checkbox";
  const val = progressValue(habit, key);
  const pct = isProgress ? Math.min(100, Math.round((val / (habit.goal || 1)) * 100)) : (done ? 100 : 0);
  const streak = habitStreak(habit);
  const cat = CATEGORIES.find((c) => c.key === habit.category);
  const menuOpen = menuOpenId === habit.id;
  const step = stepFor(habit);

  if (compact) {
    return (
      <button className="hf-compact-pill" onClick={() => onToggle(habit.id)} title={habit.name}>
        <span className="hf-compact-check"><Check size={11} strokeWidth={3} /></span>
        <span className="hf-compact-emoji">{habit.emoji}</span>
        <span className="hf-compact-name">{habit.name}</span>
      </button>
    );
  }

  return (
    <div className={`hf-card hf-habit-card ${done ? "hf-habit-done" : ""}`}>
      <button
        className={`hf-check ${done ? "hf-check-on" : ""}`}
        style={{ "--hcolor": habit.color }}
        onClick={() => onToggle(habit.id)}
        aria-pressed={done}
        aria-label={`Marcar ${habit.name} como ${done ? "pendiente" : "completado"}`}
      >
        {done && <Check size={16} strokeWidth={3} />}
      </button>

      <div className="hf-habit-info">
        <div className="hf-habit-top" onClick={() => onOpen(habit)}>
          <span className="hf-habit-emoji">{habit.emoji}</span>
          <span className="hf-habit-name">{habit.name}</span>
          {habit.priority === "high" && <span className="hf-priority-dot" title="Prioridad alta" />}
        </div>
        <div className="hf-habit-meta" onClick={() => onOpen(habit)}>
          <span>{cat?.label}</span>
          {habit.time && <><span className="hf-dot">·</span><span>{habit.time}</span></>}
          <span className="hf-dot">·</span>
          <span>{freqLabel(habit)}</span>
        </div>
        {isProgress && !done && (
          <div className="hf-progress-row">
            <div className="hf-progress-track"><div className="hf-progress-fill" style={{ width: `${pct}%`, background: habit.color }} /></div>
            <span className="hf-progress-label">{val}/{habit.goal} {habit.unit}</span>
            <div className="hf-stepper">
              <button aria-label="Restar" disabled={val <= 0} onClick={() => onStep(habit.id, -step)}><Minus size={12} /></button>
              <button aria-label="Sumar" onClick={() => onStep(habit.id, step)}><Plus size={12} /></button>
            </div>
          </div>
        )}
      </div>

      <div className="hf-habit-right">
        {streak > 0 && (
          <div className="hf-streak-chip">
            <Flame size={13} color="#F5B041" fill="#F5B041" />
            <span>{streak}</span>
          </div>
        )}
        <div className="hf-menu-wrap">
          <button className="hf-icon-btn" onClick={() => setMenuOpenId(menuOpen ? null : habit.id)} aria-label="Más opciones">
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <div className="hf-menu" onMouseLeave={() => setMenuOpenId(null)}>
              <button onClick={() => { onEdit(habit); setMenuOpenId(null); }}><Pencil size={13}/> Editar</button>
              <button onClick={() => { onDuplicate(habit); setMenuOpenId(null); }}><Repeat size={13}/> Duplicar</button>
              <button onClick={() => { onPause(habit); setMenuOpenId(null); }}>
                {habit.paused ? <Play size={13}/> : <Pause size={13}/>} {habit.paused ? "Reanudar" : "Pausar"}
              </button>
              <button onClick={() => { onArchive(habit); setMenuOpenId(null); }}><Archive size={13}/> Archivar</button>
              <button className="hf-menu-danger" onClick={() => { onDelete(habit); setMenuOpenId(null); }}><Trash2 size={13}/> Eliminar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- add/edit habit modal (step wizard) ---------------------------------- */

const EMPTY_HABIT = {
  name: "", emoji: "✨", category: "personal", type: "checkbox", goal: 1, unit: "",
  frequency: "daily", days: [0,1,2,3,4,5,6], time: "", reminder: false, priority: "medium",
  notes: "", color: ACCENTS[0].hex, description: "",
};
const EMOJI_CHOICES = ["✨","💧","📖","🧘","🏋️","🚶","🌙","🎓","📝","🧹","🗣️","💰","🤸","🎨","🍎","☕","🛏️","🎯"];
const TYPE_OPTIONS = [
  { key: "checkbox", label: "Simple", desc: "Marcar como hecho o no" },
  { key: "quantity", label: "Cantidad", desc: "Ej: vasos de agua" },
  { key: "time", label: "Tiempo", desc: "Ej: minutos leyendo" },
  { key: "distance", label: "Distancia", desc: "Ej: km caminados" },
  { key: "reps", label: "Repeticiones", desc: "Ej: flexiones" },
];

function HabitModal({ initial, accent, onClose, onSave }) {
  const [h, setH] = useState(initial || { ...EMPTY_HABIT, color: accent });
  const [step, setStep] = useState(initial ? 4 : 0); // editing opens on the full review step
  const set = (k, v) => setH((prev) => ({ ...prev, [k]: v }));
  const steps = ["¿Cuál es el hábito?", "¿Con qué frecuencia?", "¿Cuándo?", "¿Cuál es tu objetivo?", "Revisá y confirmá"];
  const canNext = step === 0 ? h.name.trim().length > 0 : step === 1 ? (h.frequency !== "custom" || h.days.length > 0) : true;

  function next() { if (step < steps.length - 1) setStep(step + 1); }
  function back() { if (step > 0) setStep(step - 1); else onClose(); }

  return (
    <div className="hf-modal-overlay" onClick={onClose}>
      <div className="hf-modal hf-wizard" onClick={(e) => e.stopPropagation()}>
        <div className="hf-modal-header">
          <div className="hf-wizard-dots">
            {steps.map((_, i) => (
              <button key={i} className={`hf-wizard-dot ${i === step ? "hf-wizard-dot-on" : ""} ${i < step ? "hf-wizard-dot-done" : ""}`}
                style={i <= step ? { background: h.color } : undefined}
                onClick={() => initial && setStep(i)} disabled={!initial && i > step} />
            ))}
          </div>
          <button className="hf-icon-btn" onClick={onClose}><X size={17}/></button>
        </div>

        <div className="hf-wizard-title">{steps[step]}</div>

        <div className="hf-wizard-body">
          {step === 0 && (
            <>
              <input autoFocus className="hf-wizard-name-input" value={h.name} onChange={(e) => set("name", e.target.value)}
                placeholder="ej. Leer antes de dormir" onKeyDown={(e) => e.key === "Enter" && canNext && next()} />
              <div className="hf-field" style={{ marginTop: 16 }}>
                <label>Ícono</label>
                <div className="hf-emoji-grid">
                  {EMOJI_CHOICES.map((e) => (
                    <button key={e} className={`hf-emoji-opt ${h.emoji === e ? "hf-emoji-sel" : ""}`} onClick={() => set("emoji", e)}>{e}</button>
                  ))}
                </div>
              </div>
              <div className="hf-field">
                <label>Categoría</label>
                <div className="hf-cat-chip-row">
                  {CATEGORIES.map((c) => (
                    <button key={c.key} className={`hf-cat-chip ${h.category === c.key ? "hf-cat-chip-on" : ""}`} onClick={() => set("category", c.key)}>{c.emoji} {c.label}</button>
                  ))}
                </div>
              </div>
              <div className="hf-field">
                <label>Color</label>
                <div className="hf-color-row">
                  {ACCENTS.map((a) => (
                    <button key={a.hex} className="hf-color-dot" style={{ background: a.hex, outline: h.color === a.hex ? `2px solid ${a.hex}` : "none", outlineOffset: 2 }} onClick={() => set("color", a.hex)} />
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="hf-choice-row">
                {[["daily","Todos los días"],["weekly","Una vez por semana"],["custom","Días específicos"]].map(([val,label]) => (
                  <button key={val} className={`hf-choice-card ${h.frequency === val ? "hf-choice-card-on" : ""}`} style={h.frequency===val?{borderColor:h.color}:undefined} onClick={() => set("frequency", val)}>{label}</button>
                ))}
              </div>
              {h.frequency === "custom" && (
                <div className="hf-field" style={{ marginTop: 14 }}>
                  <div className="hf-days-row">
                    {WEEKDAYS.map((d, i) => (
                      <button key={d} className={`hf-day-opt ${h.days?.includes(i) ? "hf-day-sel" : ""}`} style={h.days?.includes(i)?{background:h.color,borderColor:h.color}:undefined}
                        onClick={() => set("days", h.days?.includes(i) ? h.days.filter((x) => x !== i) : [...(h.days||[]), i])}>{d[0]}</button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="hf-field">
                <label>Hora (opcional)</label>
                <input type="time" value={h.time} onChange={(e) => set("time", e.target.value)} />
              </div>
              <div className="hf-field hf-toggle-field">
                <label>Recordatorio</label>
                <button className={`hf-switch ${h.reminder ? "hf-switch-on" : ""}`} onClick={() => set("reminder", !h.reminder)}>
                  <span className="hf-switch-knob" />
                </button>
              </div>
              <div className="hf-field">
                <label>Prioridad</label>
                <div className="hf-choice-row">
                  {[["low","Baja"],["medium","Media"],["high","Alta"]].map(([val,label]) => (
                    <button key={val} className={`hf-choice-card ${h.priority===val?"hf-choice-card-on":""}`} style={h.priority===val?{borderColor:h.color}:undefined} onClick={() => set("priority", val)}>{label}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="hf-field">
                <label>Tipo</label>
                <div className="hf-type-grid">
                  {TYPE_OPTIONS.map((t) => (
                    <button key={t.key} className={`hf-type-card ${h.type===t.key?"hf-type-card-on":""}`} style={h.type===t.key?{borderColor:h.color}:undefined} onClick={() => set("type", t.key)}>
                      <div className="hf-type-card-label">{t.label}</div>
                      <div className="hf-type-card-desc">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              {h.type !== "checkbox" && (
                <div className="hf-field-row">
                  <div className="hf-field">
                    <label>Objetivo diario</label>
                    <input type="number" min="1" value={h.goal} onChange={(e) => set("goal", Number(e.target.value) || 1)} />
                  </div>
                  <div className="hf-field">
                    <label>Unidad</label>
                    <input value={h.unit} onChange={(e) => set("unit", e.target.value)} placeholder="min, km, vasos…" />
                  </div>
                </div>
              )}
              <div className="hf-field">
                <label>Notas (opcional)</label>
                <textarea rows={2} value={h.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Algo que te ayude a recordar por qué…" />
              </div>
            </>
          )}

          {step === 4 && (
            <div className="hf-wizard-review">
              <div className="hf-wizard-review-emoji" style={{ background: `${h.color}22`, color: h.color }}>{h.emoji}</div>
              <div className="hf-wizard-review-name">{h.name || "Sin nombre"}</div>
              <div className="hf-wizard-review-tags">
                <span>{freqLabel(h)}</span>
                {h.time && <span>{h.time}</span>}
                {h.type !== "checkbox" && <span>{h.goal} {h.unit}</span>}
                <span>{CATEGORIES.find(c=>c.key===h.category)?.label}</span>
              </div>
            </div>
          )}
        </div>

        <div className="hf-modal-actions" style={{ justifyContent: "space-between" }}>
          <button className="hf-btn-ghost" onClick={back}>{step === 0 ? "Cancelar" : "Atrás"}</button>
          {step < steps.length - 1 ? (
            <button className="hf-btn-primary" style={{ background: h.color }} disabled={!canNext} onClick={next}>Continuar <ArrowRight size={14}/></button>
          ) : (
            <button className="hf-btn-primary" style={{ background: h.color }} disabled={!h.name.trim()} onClick={() => h.name.trim() && onSave(h)}>
              {initial ? "Guardar cambios" : "Crear hábito"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- habit detail modal ---------------------------------- */

function HabitDetailModal({ habit, onClose, onEdit, onPause, onArchive, onDelete }) {
  const streak = habitStreak(habit);
  const best = habitBestStreak(habit);
  const rate = completionRate(habit, 30);
  const cells = [];
  for (let i = 34; i >= 0; i--) {
    const d = addDays(new Date(), -i);
    cells.push({ key: toKey(d), done: isDone(habit, toKey(d)), scheduled: isScheduled(habit, d) });
  }
  return (
    <div className="hf-modal-overlay" onClick={onClose}>
      <div className="hf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="hf-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>{habit.emoji}</span>
            <div className="hf-modal-title">{habit.name}</div>
          </div>
          <button className="hf-icon-btn" onClick={onClose}><X size={17}/></button>
        </div>
        {habit.notes && <div className="hf-detail-notes">{habit.notes}</div>}

        <div className="hf-detail-stats">
          <div><div className="hf-stat-num" style={{ color: habit.color }}>{streak}</div><div className="hf-stat-label">Racha actual</div></div>
          <div><div className="hf-stat-num">{best}</div><div className="hf-stat-label">Mejor racha</div></div>
          <div><div className="hf-stat-num">{rate}%</div><div className="hf-stat-label">Cumplimiento 30d</div></div>
        </div>

        <div className="hf-mini-heat">
          {cells.map((c) => (
            <div key={c.key} className="hf-mini-cell" style={{
              background: !c.scheduled ? "transparent" : c.done ? habit.color : "rgba(255,255,255,0.06)",
              border: !c.scheduled ? "1px dashed rgba(255,255,255,0.08)" : "none",
            }} title={c.key} />
          ))}
        </div>

        <div className="hf-modal-actions" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
          <button className="hf-btn-ghost" onClick={() => onEdit(habit)}><Pencil size={13}/> Editar</button>
          <button className="hf-btn-ghost" onClick={() => onPause(habit)}>{habit.paused ? <Play size={13}/> : <Pause size={13}/>} {habit.paused ? "Reanudar" : "Pausar"}</button>
          <button className="hf-btn-ghost" onClick={() => onArchive(habit)}><Archive size={13}/> Archivar</button>
          <button className="hf-btn-danger" onClick={() => onDelete(habit)}><Trash2 size={13}/> Eliminar</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Dashboard (spreadsheet-panel style) ---------------------------------- */

function DonutRing({ pct, size = 118, thickness = 13, label, value, sub, accent = "var(--mint)" }) {
  const safe = Math.max(0, Math.min(100, pct));
  return (
    <div className="hf-donut" style={{ width: size, height: size }}>
      <div className="hf-donut-ring" style={{
        background: `conic-gradient(${accent} 0deg ${safe * 3.6}deg, var(--card-2) ${safe * 3.6}deg 360deg)`,
      }} />
      <div className="hf-donut-hole" style={{ inset: thickness }}>
        <div className="hf-donut-value">{value}</div>
        {sub && <div className="hf-donut-sub">{sub}</div>}
      </div>
    </div>
  );
}

function SheetTable({ rows }) {
  return (
    <table className="hf-sheet-table">
      <thead><tr><th>MÉTRICA</th><th>CANTIDAD</th></tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}><td>{r.label}</td><td>{r.value}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Dashboard({ habits, accent, settings, onToggle, onStep, onOpen, menuProps, xpInfo, globalStreaks, openAdd, dailyGoal, onSetDailyGoal }) {
  const g = greeting();
  const today = new Date();
  const key = todayKey();
  const active = habits.filter((h) => !h.archived && !h.paused);
  const todays = active.filter((h) => isScheduled(h, today));
  const doneCount = todays.filter((h) => isDone(h, key)).length;
  const pctToday = todays.length ? Math.round((doneCount / todays.length) * 100) : 0;

  // trailing 14-day matrix + trend
  const TREND_DAYS = 14;
  const trendDates = [...Array(TREND_DAYS)].map((_, i) => addDays(today, -(TREND_DAYS - 1) + i));
  const trend = trendDates.map((d) => {
    const scheduled = active.filter((h) => isScheduled(h, d));
    const done = scheduled.filter((h) => isDone(h, toKey(d)));
    return { date: d, label: `${d.getDate()}`, pct: scheduled.length ? Math.round((done.length / scheduled.length) * 100) : 0, count: done.length, total: scheduled.length };
  });

  // month-to-date totals for the "HÁBITOS DIARIOS x/y" counter + sheet table
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  let scheduledMTD = 0, doneMTD = 0;
  for (let d = new Date(monthStart); d <= today; d = addDays(d, 1)) {
    const sc = active.filter((h) => isScheduled(h, d));
    scheduledMTD += sc.length;
    doneMTD += sc.filter((h) => isDone(h, toKey(d))).length;
  }
  const mtdPct = scheduledMTD ? Math.round((doneMTD / scheduledMTD) * 1000) / 10 : 0;

  // week selector (last 4 weeks incl. current)
  const weekOptions = [...Array(4)].map((_, i) => {
    const mon = addDays(today, -dow(today) - i * 7);
    return { key: i, label: i === 0 ? "Semana actual" : i === 1 ? "Semana pasada" : `Semana -${i}`, mon };
  });
  const [weekSel, setWeekSel] = useState("all");

  function weekStats(mon) {
    const days = [...Array(7)].map((_, i) => addDays(mon, i));
    let sc = 0, dn = 0;
    const perHabit = active.map((h) => {
      const marks = days.map((d) => isScheduled(h, d) ? isDone(h, toKey(d)) : null);
      const schedDays = marks.filter((m) => m !== null).length;
      const doneDays = marks.filter((m) => m === true).length;
      sc += schedDays; dn += doneDays;
      return { habit: h, marks, rate: schedDays ? doneDays / schedDays : 0 };
    });
    return { pct: sc ? Math.round((dn / sc) * 1000) / 10 : 0, perHabit, days };
  }

  const selectedWeekStats = weekSel === "all"
    ? (() => {
        let sc = 0, dn = 0;
        weekOptions.forEach((w) => { const s = weekStats(w.mon); sc += s.perHabit.reduce((a,p)=>a+p.marks.filter(m=>m!==null).length,0); dn += s.perHabit.reduce((a,p)=>a+p.marks.filter(m=>m===true).length,0); });
        return { pct: sc ? Math.round((dn/sc)*1000)/10 : 0 };
      })()
    : weekStats(weekOptions[Number(weekSel)].mon);

  const pending = todays.filter((h) => !isDone(h, key));
  const completed = todays.filter((h) => isDone(h, key));

  return (
    <div className="hf-page hf-dash-sheet">
      <div className="hf-dash-topline">
        <div className="hf-greeting">{g.title}{settings.name ? `, ${settings.name}` : ""}</div>
        <div className="hf-date">{today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
      </div>

      <div className="hf-hero">
        <div className="hf-hero-ring">
          <DonutRing size={104} thickness={11} pct={pctToday} value={`${doneCount}/${todays.length}`} sub="HOY" accent={accent} />
        </div>
        <div className="hf-hero-copy">
          <div className="hf-hero-title">Progreso de hoy</div>
          <div className="hf-hero-sub">
            {todays.length === 0 ? "Nada programado para hoy." : pctToday === 100 ? "Completaste todo. Gran día." : `${g.sub} Te ${pending.length === 1 ? "queda" : "quedan"} ${pending.length} de ${todays.length}.`}
          </div>
        </div>
        <div className="hf-hero-streak">
          <Flame size={20} color="#060606" fill="#060606" />
          <div><div className="hf-hero-streak-num">{globalStreaks.current}</div><div className="hf-hero-streak-label">racha actual</div></div>
        </div>
      </div>

      <div className="hf-section-head">
        <div className="hf-section-title">Pendientes</div>
        <button className="hf-btn-ghost hf-btn-sm" onClick={openAdd}><Plus size={13}/> Agregar</button>
      </div>

      {todays.length === 0 ? (
        <EmptyState emoji="🌤️" title="Nada programado para hoy" sub="Agregá un hábito para arrancar el día." action={<button className="hf-btn-primary hf-btn-sm" style={{marginTop:10}} onClick={openAdd}><Plus size={13}/> Crear hábito</button>} />
      ) : pending.length === 0 ? (
        <div className="hf-all-done">🎉 Completaste todos tus hábitos de hoy</div>
      ) : (
        <div className="hf-list">
          {pending.map((h) => <HabitCard key={h.id} habit={h} onToggle={onToggle} onStep={onStep} onOpen={onOpen} {...menuProps} />)}
        </div>
      )}

      {completed.length > 0 && (
        <>
          <div className="hf-section-head"><div className="hf-section-title">Completados hoy · {completed.length}</div></div>
          <div className="hf-compact-row">
            {completed.map((h) => <HabitCard key={h.id} habit={h} onToggle={onToggle} compact />)}
          </div>
        </>
      )}

      <div className="hf-stat-row" style={{ marginTop: 22 }}>
        <div className="hf-card hf-mini-stat">
          <Trophy size={16} color={accent} />
          <div><div className="hf-mini-num">{globalStreaks.best}</div><div className="hf-mini-label">Mejor racha</div></div>
        </div>
        <div className="hf-card hf-mini-stat">
          <Sparkles size={16} color={accent} />
          <div><div className="hf-mini-num">Nv {xpInfo.level}</div><div className="hf-mini-label">{xpInfo.xp}/{xpInfo.next} XP</div></div>
        </div>
      </div>
      <div className="hf-xp-bar"><div className="hf-xp-fill" style={{ width: `${xpInfo.pct}%` }} /></div>

      <div className="hf-section-head">
        <div className="hf-section-title">Tu progreso en detalle</div>
      </div>
      <div className="hf-sheet-grid">
        {/* Panel A — daily summary */}
        <div className="hf-panel">
          <div className="hf-panel-eyebrow">RESUMEN DE LOS HÁBITOS DIARIOS</div>
          <div className="hf-panel-daily-top">
            <DonutRing pct={pctToday} value={`${pctToday}%`} sub="PROGRESO" accent={accent} />
            <div className="hf-panel-counter">
              <div className="hf-panel-counter-label">HÁBITOS (MES)</div>
              <div className="hf-panel-counter-value">{doneMTD} / {scheduledMTD}</div>
              <div className="hf-mini-stat-inline"><Flame size={13} color="#F5B041" fill="#F5B041"/> {globalStreaks.current} días seguidos</div>
            </div>
          </div>
          <SheetTable rows={[
            { label: "% Completado", value: `${mtdPct}%` },
            { label: "Completado", value: doneMTD },
            { label: "Incompleto", value: scheduledMTD - doneMTD },
            { label: "Objetivo diario", value: (
              <input className="hf-sheet-input" value={dailyGoal} placeholder="Escribe tu meta aquí"
                onChange={(e) => onSetDailyGoal(e.target.value)} />
            ) },
          ]} />
        </div>

        {/* Panel B — trend + matrix */}
        <div className="hf-panel">
          <div className="hf-panel-eyebrow">TENDENCIA · ÚLTIMOS 14 DÍAS</div>
          <div style={{ height: 108, margin: "6px -6px 4px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="hfTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--mint)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--mint)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="pct" stroke="var(--lime)" strokeWidth={2} fill="url(#hfTrendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="hf-sheet-row hf-sheet-row-pct">
            {trend.map((t, i) => <span key={i}>{t.pct}%</span>)}
          </div>
          <div className="hf-sheet-row hf-sheet-row-count">
            {trend.map((t, i) => <span key={i}>{t.count}</span>)}
          </div>

          <div className="hf-panel-eyebrow" style={{ marginTop: 14 }}>MATRIZ DE HÁBITOS</div>
          <div className="hf-matrix">
            {active.length === 0 ? (
              <div className="hf-empty" style={{ padding: 20 }}>Sin hábitos todavía</div>
            ) : active.slice(0, 8).map((h) => (
              <div key={h.id} className="hf-matrix-row">
                <span className="hf-matrix-name">{h.emoji} {h.name}</span>
                <div className="hf-matrix-cells">
                  {trendDates.map((d) => {
                    const sched = isScheduled(h, d);
                    const done = sched && isDone(h, toKey(d));
                    return <span key={toKey(d)} className={`hf-matrix-cell ${done ? "hf-matrix-on" : ""} ${!sched ? "hf-matrix-off" : ""}`} style={done ? { background: h.color, borderColor: h.color } : undefined} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel C — weekly donut + selector */}
        <div className="hf-panel hf-panel-weekly">
          <div className="hf-panel-eyebrow">RESUMEN DE LOS HÁBITOS SEMANALES</div>
          <div className="hf-week-select-row">
            <span>SELECCIONA UNA SEMANA</span>
            <select value={weekSel} onChange={(e) => setWeekSel(e.target.value)}>
              <option value="all">TODAS</option>
              {weekOptions.map((w) => <option key={w.key} value={w.key}>{w.label.toUpperCase()}</option>)}
            </select>
          </div>
          <div className="hf-week-donut-wrap">
            <DonutRing size={150} pct={selectedWeekStats.pct} value={`${selectedWeekStats.pct}%`.replace(".", ",")} accent={accent} />
          </div>
        </div>

        {/* Panel D — per-week breakdown table */}
        <div className="hf-panel hf-panel-breakdown">
          <div className="hf-panel-eyebrow">DESGLOSE SEMANAL</div>
          <div className="hf-week-cols">
            {weekOptions.slice(0, 3).reverse().map((w) => {
              const ws = weekStats(w.mon);
              return (
                <div key={w.key} className="hf-week-col">
                  <div className="hf-week-col-head">{w.label.toUpperCase()}</div>
                  <div className="hf-week-col-bar"><div className="hf-week-col-fill" style={{ width: `${ws.pct}%` }} /></div>
                  <div className="hf-week-col-pct">{ws.pct}%</div>
                  <div className="hf-week-col-list">
                    {ws.perHabit.slice(0, 6).map(({ habit, marks, rate }) => (
                      <div key={habit.id} className="hf-week-col-item">
                        <div className="hf-week-col-item-top">
                          <span className={`hf-week-check ${rate >= 0.5 ? "hf-week-check-on" : ""}`} style={rate >= 0.5 ? { background: habit.color, borderColor: habit.color } : undefined}>
                            {rate >= 0.5 && <Check size={10} strokeWidth={3} />}
                          </span>
                          <span className="hf-week-col-item-name">{habit.name}</span>
                        </div>
                        <div className="hf-week-col-days">
                          {marks.map((m, i) => (
                            <span key={i} className={`hf-week-day-dot ${m === true ? "hf-week-day-on" : ""} ${m === null ? "hf-week-day-na" : ""}`} style={m === true ? { background: habit.color } : undefined} />
                          ))}
                        </div>
                      </div>
                    ))}
                    {ws.perHabit.length === 0 && <div className="hf-empty" style={{ padding: 14 }}>Sin hábitos</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Habits (all) ---------------------------------- */

function SuggestionCard({ s, onAdd }) {
  const cat = CATEGORIES.find((c) => c.key === s.category);
  return (
    <button className="hf-suggestion-card" onClick={() => onAdd(s)}>
      <span className="hf-suggestion-emoji">{s.emoji}</span>
      <div className="hf-suggestion-info">
        <div className="hf-suggestion-name">{s.name}</div>
        <div className="hf-suggestion-desc">{s.desc}</div>
        <div className="hf-suggestion-meta">{s.type !== "checkbox" ? `${s.goal} ${s.unit} · ` : ""}Diario</div>
      </div>
      <span className="hf-suggestion-add"><Plus size={14}/></span>
    </button>
  );
}

function SuggestionsLibrary({ onAdd, existingNames }) {
  const [cat, setCat] = useState("all");
  const list = SUGGESTED.filter((s) => (cat === "all" || s.category === cat) && !existingNames.includes(s.name));
  const usedCats = [...new Set(SUGGESTED.map((s) => s.category))];
  return (
    <div className="hf-card hf-suggestions-panel">
      <div className="hf-cat-chip-row" style={{ marginBottom: 12 }}>
        <button className={`hf-cat-chip ${cat==="all"?"hf-cat-chip-on":""}`} onClick={() => setCat("all")}>Todas</button>
        {usedCats.map((ck) => {
          const c = CATEGORIES.find((x) => x.key === ck);
          return <button key={ck} className={`hf-cat-chip ${cat===ck?"hf-cat-chip-on":""}`} onClick={() => setCat(ck)}>{c.emoji} {c.label}</button>;
        })}
      </div>
      {list.length === 0 ? (
        <div className="hf-empty" style={{ padding: 20 }}>Ya agregaste todas las sugerencias de esta categoría</div>
      ) : (
        <div className="hf-suggestions-grid">
          {list.map((s) => <SuggestionCard key={s.name} s={s} onAdd={onAdd} />)}
        </div>
      )}
    </div>
  );
}

function HabitsView({ habits, onToggle, onStep, onOpen, menuProps, openAdd, onAddSuggested, initialQuery }) {
  const [query, setQuery] = useState(initialQuery || "");
  const [cat, setCat] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => { if (initialQuery) setQuery(initialQuery); }, [initialQuery]);

  const filtered = habits.filter((h) => {
    if (statusFilter === "active" && (h.archived || h.paused)) return false;
    if (statusFilter === "paused" && !h.paused) return false;
    if (statusFilter === "archived" && !h.archived) return false;
    if (cat !== "all" && h.category !== cat) return false;
    if (query && !h.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="hf-page">
      <div className="hf-page-header">
        <div className="hf-page-title">Hábitos</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={`hf-btn-ghost hf-btn-sm ${showSuggestions ? "hf-chip-on" : ""}`} onClick={() => setShowSuggestions(!showSuggestions)}><Sparkles size={13}/> Sugerencias</button>
          <button className="hf-btn-primary hf-btn-sm" onClick={openAdd}><Plus size={14}/> Nuevo hábito</button>
        </div>
      </div>

      {showSuggestions && (
        <SuggestionsLibrary onAdd={onAddSuggested} existingNames={habits.filter(h=>!h.archived).map(h=>h.name)} />
      )}

      <div className="hf-toolbar">
        <div className="hf-search">
          <Search size={14} />
          <input placeholder="Buscar hábitos…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
        </select>
        <div className="hf-status-tabs">
          {[["active","Activos"],["paused","Pausados"],["archived","Archivados"]].map(([v,l]) => (
            <button key={v} className={statusFilter===v?"hf-status-on":""} onClick={() => setStatusFilter(v)}>{l}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState emoji={statusFilter==="archived" ? "🗄️" : "🌱"}
          title={statusFilter==="archived" ? "No hay hábitos archivados" : query || cat!=="all" ? "No se encontraron hábitos" : "Todavía no tenés hábitos"}
          sub={statusFilter==="archived" ? "" : query || cat!=="all" ? "Probá con otra búsqueda o categoría." : "Empezá con uno pequeño. De ahí podés construir todo lo demás."}
          action={!query && cat==="all" && statusFilter==="active" ? <button className="hf-btn-primary hf-btn-sm" style={{marginTop:10}} onClick={openAdd}><Plus size={13}/> Crear hábito</button> : null} />
      ) : (
        <div className="hf-list">
          {filtered.map((h) => <HabitCard key={h.id} habit={h} onToggle={onToggle} onStep={onStep} onOpen={onOpen} {...menuProps} />)}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- Weekly grid view ---------------------------------- */

function WeeklyGrid({ habits, accent, onToggle }) {
  const today = new Date();
  const monday = addDays(today, -dow(today));
  const days = [...Array(7)].map((_, i) => addDays(monday, i));
  const active = habits.filter((h) => !h.archived && !h.paused);
  const [mobileDay, setMobileDay] = useState(dow(today));

  return (
    <div className="hf-page">
      <div className="hf-page-header"><div className="hf-page-title">Vista semanal</div></div>

      <div className="hf-card hf-weekgrid-card hf-weekgrid-desktop-only">
        <div className="hf-weekgrid" style={{ gridTemplateColumns: `minmax(120px,1.6fr) repeat(7,1fr)` }}>
          <div />
          {days.map((d) => (
            <div key={toKey(d)} className={`hf-weekgrid-head ${toKey(d) === todayKey() ? "hf-week-today" : ""}`}>
              {WEEKDAYS[dow(d)]}<span>{d.getDate()}</span>
            </div>
          ))}
          {active.map((h) => (
            <Fragment key={h.id}>
              <div className="hf-weekgrid-name"><span>{h.emoji}</span>{h.name}</div>
              {days.map((d) => {
                const key = toKey(d);
                const scheduled = isScheduled(h, d);
                const done = isDone(h, key);
                return (
                  <div key={h.id + key} className="hf-weekgrid-cell">
                    {scheduled ? (
                      <button className={`hf-grid-dot ${done ? "hf-grid-dot-on" : ""}`} style={{ "--hcolor": h.color }} onClick={() => onToggle(h.id, key)}>
                        {done && <Check size={12} strokeWidth={3} />}
                      </button>
                    ) : <span className="hf-grid-dash">—</span>}
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
        {active.length === 0 && <EmptyState emoji="📅" title="Todavía no tenés hábitos" sub="Agregá hábitos para verlos acá." />}
      </div>

      <div className="hf-weekgrid-mobile-only">
        <div className="hf-mobile-day-tabs">
          {days.map((d, i) => (
            <button key={i} className={`hf-mobile-day-tab ${i===mobileDay?"hf-mobile-day-tab-on":""} ${toKey(d)===todayKey()?"hf-mobile-day-today":""}`}
              style={i===mobileDay?{background:accent,color:"#08090A"}:undefined} onClick={() => setMobileDay(i)}>
              <span>{WEEKDAYS[i]}</span><strong>{d.getDate()}</strong>
            </button>
          ))}
        </div>
        <div className="hf-list">
          {active.filter((h) => isScheduled(h, days[mobileDay])).map((h) => {
            const key = toKey(days[mobileDay]);
            const done = isDone(h, key);
            return (
              <div key={h.id} className={`hf-card hf-habit-card ${done?"hf-habit-done":""}`}>
                <button className={`hf-check ${done?"hf-check-on":""}`} style={{"--hcolor":h.color}} onClick={() => onToggle(h.id, key)}>
                  {done && <Check size={16} strokeWidth={3}/>}
                </button>
                <div className="hf-habit-info"><div className="hf-habit-top"><span className="hf-habit-emoji">{h.emoji}</span><span className="hf-habit-name">{h.name}</span></div></div>
              </div>
            );
          })}
          {active.filter((h) => isScheduled(h, days[mobileDay])).length === 0 && (
            <EmptyState emoji="🌤️" title="Nada programado" sub="Ningún hábito cae este día." />
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Calendar / heatmap ---------------------------------- */

function CalendarView({ habits, accent }) {
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(todayKey());
  const [filterHabit, setFilterHabit] = useState("all");
  const allActive = habits.filter((h) => !h.archived);
  const active = filterHabit === "all" ? allActive : allActive.filter((h) => h.id === filterHabit);

  const year = cursor.getFullYear(), month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = dow(first);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  function dayStats(date) {
    const key = toKey(date);
    const scheduled = active.filter((h) => isScheduled(h, date));
    const done = scheduled.filter((h) => isDone(h, key));
    return { scheduled, done, pct: scheduled.length ? done.length / scheduled.length : 0, perfect: scheduled.length > 0 && done.length === scheduled.length };
  }

  const selDate = new Date(selected + "T00:00:00");
  const selStats = dayStats(selDate);

  return (
    <div className="hf-page">
      <div className="hf-page-header">
        <div className="hf-page-title">Calendario</div>
        <select value={filterHabit} onChange={(e) => setFilterHabit(e.target.value)} className="hf-cal-filter">
          <option value="all">Todos los hábitos</option>
          {allActive.map((h) => <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>)}
        </select>
      </div>
      <div className="hf-cal-layout">
        <div className="hf-card">
          <div className="hf-cal-nav">
            <button className="hf-icon-btn" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft size={16}/></button>
            <div className="hf-cal-title">{MONTHS[month]} {year}</div>
            <button className="hf-icon-btn" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight size={16}/></button>
          </div>
          <div className="hf-cal-grid">
            {WEEKDAYS.map((d) => <div key={d} className="hf-cal-dow">{d[0]}</div>)}
            {cells.map((date, i) => {
              if (!date) return <div key={i} />;
              const key = toKey(date);
              const { pct, scheduled, perfect } = dayStats(date);
              const isFuture = date > new Date();
              return (
                <button key={i} className={`hf-cal-cell ${key === selected ? "hf-cal-cell-sel" : ""} ${key === todayKey() ? "hf-cal-cell-today" : ""} ${perfect && !isFuture ? "hf-cal-cell-perfect" : ""}`}
                  onClick={() => setSelected(key)}
                  style={{ background: scheduled.length && !isFuture ? `${accent}${Math.round(pct*70+10).toString(16).padStart(2,"0")}` : "transparent" }}>
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hf-card">
          <div className="hf-cal-side-title">{selDate.toLocaleDateString(undefined,{ weekday:"long", month:"long", day:"numeric" })}</div>
          {selStats.scheduled.length === 0 ? (
            <EmptyState emoji="🗓️" title="Nada programado" sub="Ningún hábito estaba previsto este día." />
          ) : (
            <>
              <div className="hf-cal-pct" style={{ color: accent }}>{Math.round(selStats.pct*100)}% completado {selStats.perfect && "· día perfecto ✨"}</div>
              <div className="hf-cal-habit-list">
                {selStats.scheduled.map((h) => (
                  <div key={h.id} className="hf-cal-habit-row">
                    <span>{h.emoji} {h.name}</span>
                    {isDone(h, selected) ? <Check size={14} color={h.color} /> : <span className="hf-cal-missed">no completado</span>}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Statistics ---------------------------------- */

function StatsView({ habits, accent }) {
  const [range, setRange] = useState("week");
  const active = habits.filter((h) => !h.archived);
  const days = range === "week" ? 7 : range === "month" ? 30 : 365;

  const trend = useMemo(() => {
    const out = [];
    const bucket = range === "year" ? 30 : 1;
    for (let i = days - 1; i >= 0; i -= bucket) {
      const d = addDays(new Date(), -i);
      const scheduled = active.filter((h) => isScheduled(h, d));
      const done = scheduled.filter((h) => isDone(h, toKey(d)));
      out.push({ label: range === "week" ? WEEKDAYS[dow(d)] : `${d.getMonth()+1}/${d.getDate()}`, rate: scheduled.length ? Math.round((done.length/scheduled.length)*100) : 0 });
    }
    return out;
  }, [habits, range]);

  const totalCompletions = active.reduce((s,h) => s + Object.values(h.completions||{}).filter(Boolean).length, 0);
  const bestStreak = Math.max(0, ...active.map(habitBestStreak));
  const curStreaks = active.map((h) => habitStreak(h));
  const curBest = Math.max(0, ...curStreaks);

  const overallRate = useMemo(() => {
    let s=0,d=0;
    for (let i=0;i<30;i++){ const dt=addDays(new Date(),-i); const sc=active.filter(h=>isScheduled(h,dt)); s+=sc.length; d+=sc.filter(h=>isDone(h,toKey(dt))).length; }
    return s ? Math.round(d/s*100) : 0;
  }, [habits]);

  const mostConsistent = [...active].sort((a,b) => completionRate(b,30)-completionRate(a,30))[0];
  const leastConsistent = [...active].sort((a,b) => completionRate(a,30)-completionRate(b,30))[0];

  const catData = CATEGORIES.map((c) => {
    const hs = active.filter((h) => h.category === c.key);
    if (!hs.length) return null;
    const rate = Math.round(hs.reduce((s,h)=>s+completionRate(h,30),0)/hs.length);
    return { name: c.label, value: rate };
  }).filter(Boolean);

  const PALETTE = [accent, "#34D399", "#FB7185", "#F5B041", "#A78BFA", "#22D3EE", "#F472B6", "#60A5FA"];

  return (
    <div className="hf-page">
      <div className="hf-page-header">
        <div className="hf-page-title">Estadísticas</div>
        <div className="hf-segmented">
          {[["week","Semana"],["month","Mes"],["year","Año"]].map(([r,l]) => (
            <button key={r} className={range===r ? "hf-seg-on":""} onClick={() => setRange(r)}>{l}</button>
          ))}
        </div>
      </div>

      <div className="hf-stat-row">
        <div className="hf-card hf-mini-stat"><BarChart3 size={16} color={accent}/><div><div className="hf-mini-num">{overallRate}%</div><div className="hf-mini-label">Cumplimiento 30d</div></div></div>
        <div className="hf-card hf-mini-stat"><Flame size={16} color="#F5B041" fill="#F5B041"/><div><div className="hf-mini-num">{curBest}</div><div className="hf-mini-label">Racha actual</div></div></div>
        <div className="hf-card hf-mini-stat"><Trophy size={16} color={accent}/><div><div className="hf-mini-num">{bestStreak}</div><div className="hf-mini-label">Mejor racha</div></div></div>
        <div className="hf-card hf-mini-stat"><CheckSquare size={16} color={accent}/><div><div className="hf-mini-num">{totalCompletions}</div><div className="hf-mini-label">Total completado</div></div></div>
      </div>

      <div className="hf-section-head"><div><div className="hf-section-title">¿Qué tan consistente soy?</div><div className="hf-section-sub">Tendencia de cumplimiento en el tiempo</div></div></div>
      <div className="hf-card" style={{ height: 220, padding: "16px 8px 4px" }}>
        {trend.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" stroke="#5C6068" fontSize={11} tickLine={false} axisLine={false} interval={range==="year"?2:0} />
              <YAxis stroke="#5C6068" fontSize={11} tickLine={false} axisLine={false} width={30} domain={[0,100]} />
              <Tooltip contentStyle={{ background: "#1D2025", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="rate" stroke={accent} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <EmptyState emoji="📈" title="Todavía no hay suficientes datos" sub="Completá algunos hábitos para ver tu tendencia." />}
      </div>

      <div className="hf-two-col">
        <div>
          <div className="hf-section-head"><div><div className="hf-section-title">¿Dónde estoy más fuerte?</div><div className="hf-section-sub">Cumplimiento por categoría</div></div></div>
          <div className="hf-card" style={{ height: 240 }}>
            {catData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {catData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1D2025", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyState emoji="🗂️" title="Todavía no hay datos" sub="" />}
          </div>
        </div>
        <div>
          <div className="hf-section-head"><div><div className="hf-section-title">¿Cuáles son mis hábitos más fuertes?</div><div className="hf-section-sub">Basado en los últimos 30 días</div></div></div>
          <div className="hf-card" style={{ display:"flex", flexDirection:"column", gap: 14, padding: 18 }}>
            {mostConsistent ? (
              <div className="hf-highlight-row"><span>🥇 Más consistente</span><strong>{mostConsistent.emoji} {mostConsistent.name} · {completionRate(mostConsistent,30)}%</strong></div>
            ) : <EmptyState emoji="✨" title="Todavía no tenés hábitos" sub="" />}
            {leastConsistent && leastConsistent.id !== mostConsistent?.id && (
              <div className="hf-highlight-row"><span>🎯 Necesita atención</span><strong>{leastConsistent.emoji} {leastConsistent.name} · {completionRate(leastConsistent,30)}%</strong></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Routines ---------------------------------- */

function RoutinesView({ routines, habits, accent, onAddRoutine, onDeleteRoutine, onToggleHabit }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const active = habits.filter((h) => !h.archived);
  const key = todayKey();

  function submit() {
    if (!name.trim() || picked.length === 0) return;
    onAddRoutine({ id: Date.now().toString(36), name: name.trim(), habitIds: picked });
    setName(""); setPicked([]); setShowForm(false);
  }

  return (
    <div className="hf-page">
      <div className="hf-page-header">
        <div className="hf-page-title">Rutinas</div>
        <button className="hf-btn-primary hf-btn-sm" onClick={() => setShowForm(true)}><Plus size={14}/> Nueva rutina</button>
      </div>

      {routines.length === 0 && !showForm ? (
        <EmptyState emoji="🧩" title="Todavía no tenés rutinas" sub="Agrupá hábitos en una rutina de mañana o de noche." action={<button className="hf-btn-primary hf-btn-sm" style={{marginTop:10}} onClick={() => setShowForm(true)}><Plus size={13}/> Crear rutina</button>} />
      ) : (
        <div className="hf-list">
          {routines.map((r) => {
            const hs = r.habitIds.map((id) => active.find((h) => h.id === id)).filter(Boolean);
            const done = hs.filter((h) => isDone(h, key)).length;
            const nextUp = hs.find((h) => !isDone(h, key));
            return (
              <div key={r.id} className="hf-card hf-routine-card">
                <div className="hf-routine-head">
                  <div className="hf-routine-name">{r.name}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span className="hf-routine-count" style={{ color: accent }}>{done}/{hs.length}</span>
                    <button className="hf-icon-btn" onClick={() => onDeleteRoutine(r.id)}><Trash2 size={14}/></button>
                  </div>
                </div>
                <div className="hf-routine-track"><div className="hf-routine-fill" style={{ width: `${hs.length?done/hs.length*100:0}%`, background: accent }} /></div>
                {nextUp ? (
                  <div className="hf-routine-next">Siguiente: <strong>{nextUp.emoji} {nextUp.name}</strong></div>
                ) : hs.length > 0 && (
                  <div className="hf-routine-next hf-routine-next-done">🎉 Rutina completa</div>
                )}
                <div className="hf-routine-habits">
                  {hs.map((h) => (
                    <button key={h.id} className={`hf-routine-pill ${isDone(h,key)?"hf-routine-pill-on":""}`} onClick={() => onToggleHabit(h.id)}>
                      {isDone(h,key) && <Check size={10} strokeWidth={3}/>} {h.emoji} {h.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="hf-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="hf-modal hf-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="hf-modal-header"><div className="hf-modal-title">Nueva rutina</div><button className="hf-icon-btn" onClick={() => setShowForm(false)}><X size={16}/></button></div>
            <div className="hf-field"><label>Nombre</label><input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Rutina matutina" autoFocus /></div>
            <div className="hf-field"><label>Hábitos</label>
              <div className="hf-routine-picker">
                {active.map((h) => (
                  <button key={h.id} className={`hf-routine-pill ${picked.includes(h.id)?"hf-routine-pill-on":""}`}
                    onClick={() => setPicked(picked.includes(h.id) ? picked.filter(x=>x!==h.id) : [...picked,h.id])}>{h.emoji} {h.name}</button>
                ))}
                {active.length === 0 && <div className="hf-empty" style={{ padding: 14 }}>Creá hábitos primero</div>}
              </div>
            </div>
            <div className="hf-modal-actions">
              <button className="hf-btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
              <button className="hf-btn-primary" style={{ background: accent }} disabled={!name.trim()||!picked.length} onClick={submit}>Crear rutina</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- Achievements ---------------------------------- */

function AchievementsView({ ctx, accent }) {
  const unlockedCount = ACHIEVEMENT_DEFS.filter((a) => a.check(ctx)).length;
  return (
    <div className="hf-page">
      <div className="hf-page-header">
        <div className="hf-page-title">Logros</div>
        <div className="hf-achv-count">{unlockedCount}/{ACHIEVEMENT_DEFS.length} desbloqueados</div>
      </div>
      <div className="hf-achv-grid">
        {ACHIEVEMENT_DEFS.map((a) => {
          const unlocked = a.check(ctx);
          return (
            <div key={a.id} className={`hf-card hf-achv-card ${unlocked ? "hf-achv-on" : ""}`}>
              <div className="hf-achv-icon" style={{ opacity: unlocked ? 1 : 0.35, filter: unlocked?"none":"grayscale(1)" }}>{a.icon}</div>
              <div className="hf-achv-name">{a.name}</div>
              <div className="hf-achv-desc">{a.desc}</div>
              {unlocked && <div className="hf-achv-badge" style={{ background: accent }}>Desbloqueado</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- Insights ---------------------------------- */

function InsightsView({ habits, accent }) {
  const active = habits.filter((h) => !h.archived);
  const totalCompletions = active.reduce((s,h) => s + Object.values(h.completions||{}).filter(Boolean).length, 0);
  const DAY_NAMES = ["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];

  const insights = [];
  if (totalCompletions >= 5) {
    const ranked = [...active].sort((a,b) => completionRate(b,30)-completionRate(a,30));
    if (ranked[0]) insights.push({ icon: "🏅", text: `${ranked[0].name} es tu hábito más fuerte: ${completionRate(ranked[0],30)}% en los últimos 30 días.` });

    const dayTotals = [0,0,0,0,0,0,0];
    active.forEach((h) => Object.keys(h.completions||{}).forEach((k) => { if (isDone(h,k)) dayTotals[dow(new Date(k+"T00:00:00"))]++; }));
    const maxDay = dayTotals.indexOf(Math.max(...dayTotals));
    if (Math.max(...dayTotals) > 0) insights.push({ icon: "📆", text: `Sos más consistente los ${DAY_NAMES[maxDay]}s.` });

    const weekdayTotal = dayTotals.slice(0,5).reduce((a,b)=>a+b,0), weekendTotal = dayTotals[5]+dayTotals[6];
    if (weekdayTotal > 0 && weekendTotal > 0) {
      const weekdayAvg = weekdayTotal/5, weekendAvg = weekendTotal/2;
      if (Math.abs(weekdayAvg-weekendAvg) > 0.5) insights.push({ icon: "🗓️", text: weekdayAvg > weekendAvg ? "Sos más consistente entre semana que los fines de semana." : "Los fines de semana cumplís más que entre semana." });
    }

    const timeHabits = active.filter((h) => h.time);
    if (timeHabits.length) {
      const hours = timeHabits.map((h) => parseInt(h.time.split(":")[0]));
      const avg = Math.round(hours.reduce((a,b)=>a+b,0)/hours.length);
      insights.push({ icon: "⏰", text: `La mayoría de tus hábitos están programados cerca de las ${avg}:00.` });
    }

    let last7=0, prev7=0;
    for (let i=0;i<7;i++){ const d=addDays(new Date(),-i); active.forEach(h=>{ if(isDone(h,toKey(d))) last7++; }); }
    for (let i=7;i<14;i++){ const d=addDays(new Date(),-i); active.forEach(h=>{ if(isDone(h,toKey(d))) prev7++; }); }
    if (prev7 > 0 && last7 !== prev7) {
      const diff = Math.round(((last7-prev7)/prev7)*100);
      insights.push({ icon: diff>=0 ? "📈" : "📉", text: `Completaste ${Math.abs(diff)}% ${diff>=0?"más":"menos"} hábitos esta semana comparado con la anterior.` });
    }
  }

  return (
    <div className="hf-page">
      <div className="hf-page-header"><div className="hf-page-title">Insights</div></div>
      {insights.length === 0 ? (
        <EmptyState emoji="🔮" title="Seguí registrando" sub="Completá algunos hábitos más y vamos a mostrarte insights reales basados en tus datos." />
      ) : (
        <div className="hf-list">
          {insights.map((ins, i) => (
            <div key={i} className="hf-card hf-insight-card">
              <span className="hf-insight-icon">{ins.icon}</span>
              <span>{ins.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- Settings ---------------------------------- */

function SettingsView({ settings, onChange, accent, habits, onExport, onResetProgress, onDeleteAll }) {
  const set = (k,v) => onChange({ ...settings, [k]: v });
  const [tab, setTab] = useState("appearance");
  const [confirmAction, setConfirmAction] = useState(null);
  const TABS = [
    { key: "appearance", label: "Apariencia" },
    { key: "notifications", label: "Notificaciones" },
    { key: "habits", label: "Hábitos" },
    { key: "data", label: "Datos" },
  ];

  return (
    <div className="hf-page">
      <div className="hf-page-header"><div className="hf-page-title">Ajustes</div></div>

      <div className="hf-settings-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab===t.key?"hf-settings-tab-on":""} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {tab === "appearance" && (
        <>
          <div className="hf-card hf-settings-section">
            <div className="hf-settings-title">Perfil</div>
            <div className="hf-field"><label>Nombre</label><input value={settings.name} onChange={(e)=>set("name",e.target.value)} placeholder="Tu nombre" /></div>
          </div>
          <div className="hf-card hf-settings-section">
            <div className="hf-settings-title">Apariencia</div>
            <div className="hf-field"><label>Color de acento</label>
              <div className="hf-color-row">
                {ACCENTS.map((a) => (
                  <button key={a.hex} className="hf-color-dot" style={{ background: a.hex, outline: settings.accent===a.hex?`2px solid ${a.hex}`:"none", outlineOffset: 2 }} onClick={() => set("accent", a.hex)} />
                ))}
              </div>
            </div>
            <div className="hf-field"><label>Tema</label>
              <select value={settings.theme} onChange={(e)=>set("theme", e.target.value)}>
                <option value="dark">Oscuro</option>
                <option value="light">Claro (próximamente)</option>
                <option value="system">Del sistema</option>
              </select>
            </div>
          </div>
        </>
      )}

      {tab === "notifications" && (
        <div className="hf-card hf-settings-section">
          <div className="hf-settings-title">Notificaciones</div>
          <div className="hf-field hf-toggle-field"><label>Notificaciones</label>
            <button className={`hf-switch ${settings.notifications?"hf-switch-on":""}`} onClick={()=>set("notifications",!settings.notifications)}><span className="hf-switch-knob"/></button>
          </div>
          <div className="hf-field hf-toggle-field"><label>Sonidos</label>
            <button className={`hf-switch ${settings.sounds?"hf-switch-on":""}`} onClick={()=>set("sounds",!settings.sounds)}><span className="hf-switch-knob"/></button>
          </div>
          <div className="hf-field hf-toggle-field"><label>Animaciones</label>
            <button className={`hf-switch ${settings.animations?"hf-switch-on":""}`} onClick={()=>set("animations",!settings.animations)}><span className="hf-switch-knob"/></button>
          </div>
        </div>
      )}

      {tab === "habits" && (
        <div className="hf-card hf-settings-section">
          <div className="hf-settings-title">Preferencias de hábitos</div>
          <div className="hf-field"><label>La semana empieza el</label>
            <select value={settings.weekStart} onChange={(e)=>set("weekStart", e.target.value)}>
              <option value="monday">Lunes</option>
              <option value="sunday">Domingo</option>
            </select>
          </div>
          <div className="hf-field"><label>Atajos de teclado</label>
            <div className="hf-shortcut-list">
              <div><kbd>N</kbd> Crear hábito</div>
              <div><kbd>Espacio</kbd> Completar el primer pendiente</div>
            </div>
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="hf-card hf-settings-section">
          <div className="hf-settings-title">Tus datos</div>
          <div className="hf-data-row">
            <div><div className="hf-data-row-title">Exportar datos</div><div className="hf-data-row-sub">Descargá todos tus hábitos y progreso en JSON</div></div>
            <button className="hf-btn-ghost hf-btn-sm" onClick={onExport}><Download size={13}/> Exportar</button>
          </div>
          <div className="hf-data-row">
            <div><div className="hf-data-row-title">Restablecer progreso</div><div className="hf-data-row-sub">Borra todo el historial de completados, conserva tus hábitos</div></div>
            <button className="hf-btn-ghost hf-btn-sm" onClick={() => setConfirmAction("reset")}><RotateCcw size={13}/> Restablecer</button>
          </div>
          <div className="hf-data-row">
            <div><div className="hf-data-row-title">Eliminar todos los hábitos</div><div className="hf-data-row-sub">Acción permanente, no se puede deshacer</div></div>
            <button className="hf-btn-danger" onClick={() => setConfirmAction("delete")}><Trash2 size={13}/> Eliminar todo</button>
          </div>
        </div>
      )}

      {confirmAction === "reset" && (
        <ConfirmDialog title="¿Restablecer progreso?" body="Se va a borrar todo el historial de hábitos completados. Tus hábitos van a seguir existiendo."
          confirmLabel="Restablecer" onCancel={() => setConfirmAction(null)} onConfirm={() => { onResetProgress(); setConfirmAction(null); }} />
      )}
      {confirmAction === "delete" && (
        <ConfirmDialog title="¿Eliminar todos los hábitos?" body="Esta acción es permanente y va a borrar todos tus hábitos, rutinas e historial."
          confirmLabel="Eliminar todo" onCancel={() => setConfirmAction(null)} onConfirm={() => { onDeleteAll(); setConfirmAction(null); }} />
      )}
    </div>
  );
}

/* ---------------------------------- Onboarding ---------------------------------- */

function Onboarding({ onFinish }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [accent, setAccent] = useState(ACCENTS[0].hex);
  const [interests, setInterests] = useState([]);
  const [picked, setPicked] = useState([]);

  const filteredSuggestions = interests.length
    ? SUGGESTED.filter((s) => interests.includes(s.category))
    : SUGGESTED;

  function finish() {
    const habits = picked.map((s) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
      name: s.name, emoji: s.emoji, category: s.category, type: s.type, goal: s.goal, unit: s.unit,
      frequency: "daily", days: [0,1,2,3,4,5,6], time: "", reminder: false, priority: "medium",
      notes: "", color: accent, description: "", completions: {}, archived: false, paused: false,
      createdAt: todayKey(),
    }));
    onFinish({ name, accent, habits });
  }

  return (
    <div className="hf-onboard">
      <div className="hf-onboard-card">
        <div className="hf-onboard-dots">
          {[0,1,2].map((i) => <span key={i} className={i===step?"hf-dot-on":""} style={{ background: i===step?accent:undefined }} />)}
        </div>

        {step === 0 && (
          <>
            <div className="hf-onboard-emoji">✨</div>
            <div className="hf-onboard-title">Bienvenido a HabitFlow</div>
            <div className="hf-onboard-sub">Pequeñas acciones diarias que se acumulan en un cambio real. Empecemos.</div>
            <div className="hf-field" style={{ marginTop: 18 }}>
              <label>¿Cómo te llamamos?</label>
              <input autoFocus value={name} onChange={(e)=>setName(e.target.value)} placeholder="Tu nombre" />
            </div>
            <div className="hf-field">
              <label>Elegí un color de acento</label>
              <div className="hf-color-row">
                {ACCENTS.map((a) => (
                  <button key={a.hex} className="hf-color-dot" style={{ background: a.hex, outline: accent===a.hex?`2px solid ${a.hex}`:"none", outlineOffset:2 }} onClick={()=>setAccent(a.hex)} />
                ))}
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="hf-onboard-emoji">🎯</div>
            <div className="hf-onboard-title">¿Qué querés mejorar?</div>
            <div className="hf-onboard-sub">Elegí algunas áreas — vamos a adaptar las sugerencias a ellas.</div>
            <div className="hf-interest-grid">
              {CATEGORIES.map((c) => (
                <button key={c.key} className={`hf-interest-opt ${interests.includes(c.key)?"hf-interest-on":""}`}
                  style={{ borderColor: interests.includes(c.key)?accent:undefined }}
                  onClick={() => setInterests(interests.includes(c.key)?interests.filter(x=>x!==c.key):[...interests,c.key])}>
                  <span>{c.emoji}</span>{c.label}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="hf-onboard-emoji">📋</div>
            <div className="hf-onboard-title">Elegí tus primeros hábitos</div>
            <div className="hf-onboard-sub">Tocá para agregar — siempre podés editarlos después.</div>
            <div className="hf-interest-grid">
              {filteredSuggestions.map((s) => (
                <button key={s.name} className={`hf-interest-opt ${picked.some(p=>p.name===s.name)?"hf-interest-on":""}`}
                  style={{ borderColor: picked.some(p=>p.name===s.name)?accent:undefined }}
                  onClick={() => setPicked(picked.some(p=>p.name===s.name) ? picked.filter(p=>p.name!==s.name) : [...picked, s])}>
                  <span>{s.emoji}</span>{s.name}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="hf-onboard-actions">
          {step > 0 && <button className="hf-btn-ghost" onClick={() => setStep(step-1)}>Atrás</button>}
          <div style={{ flex: 1 }} />
          {step < 2 && <button className="hf-btn-primary" style={{ background: accent }} onClick={() => setStep(step+1)}>Continuar</button>}
          {step === 2 && <button className="hf-btn-primary" style={{ background: accent }} onClick={finish}>Ir al dashboard</button>}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Navigation ---------------------------------- */

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: Home },
  { key: "habits", label: "Hábitos", icon: CheckSquare },
  { key: "weekly", label: "Semana", icon: Repeat },
  { key: "calendar", label: "Calendario", icon: CalendarIcon },
  { key: "stats", label: "Estadísticas", icon: BarChart3 },
  { key: "routines", label: "Rutinas", icon: Repeat },
  { key: "achievements", label: "Logros", icon: Trophy },
  { key: "insights", label: "Insights", icon: Sparkles },
  { key: "settings", label: "Ajustes", icon: SettingsIcon },
];
const MOBILE_NAV = ["dashboard","habits","calendar","stats","settings"];

function Sidebar({ view, setView, accent, settings, level, search, setSearch }) {
  return (
    <div className="hf-sidebar">
      <div className="hf-brand"><span style={{ color: accent }}>●</span> HabitFlow</div>
      <div className="hf-sidebar-search">
        <Search size={13} />
        <input placeholder="Buscar…" value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && search.trim()) setView("habits"); }} />
      </div>
      <div className="hf-nav">
        {NAV_ITEMS.map((item) => (
          <button key={item.key} className={`hf-nav-item ${view===item.key?"hf-nav-item-on":""}`}
            style={view===item.key ? { background: accent, borderColor: accent } : undefined}
            onClick={() => setView(item.key)}>
            <item.icon size={16} /> {item.label}
          </button>
        ))}
      </div>
      <div className="hf-sidebar-shortcuts">
        <span><kbd>N</kbd> hábito</span>
        <span><kbd>Espacio</kbd> completar</span>
      </div>
      <div className="hf-sidebar-foot">
        <div className="hf-avatar" style={{ background: accent }}>{(settings.name || "H")[0].toUpperCase()}</div>
        <div>
          <div className="hf-sidebar-name">{settings.name || "Tu perfil"}</div>
          <div className="hf-sidebar-level">Nivel {level}</div>
        </div>
      </div>
    </div>
  );
}

function BottomNav({ view, setView, accent }) {
  return (
    <div className="hf-bottomnav">
      {NAV_ITEMS.filter((i) => MOBILE_NAV.includes(i.key)).map((item) => (
        <button key={item.key} className={`hf-bottom-item ${view===item.key?"hf-bottom-on":""}`}
          style={view===item.key?{ color: accent }:undefined} onClick={() => setView(item.key)}>
          <item.icon size={19} /><span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Main App ---------------------------------- */

const DEFAULT_SETTINGS = { name: "", accent: ACCENTS[0].hex, theme: "dark", weekStart: "monday", sounds: true, animations: true, notifications: true, dailyGoal: "" };

export default function HabitFlowApp() {
  const [loaded, setLoaded] = useState(false);
  const [habits, setHabits] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [onboarded, setOnboarded] = useState(false);
  const [view, setView] = useState("dashboard");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY, false);
        if (res) {
          const d = JSON.parse(res.value);
          setHabits(d.habits || []);
          setRoutines(d.routines || []);
          setSettings({ ...DEFAULT_SETTINGS, ...(d.settings || {}) });
          setOnboarded(!!d.onboarded);
        }
      } catch {}
      setLoaded(true);
    })();
  }, []);

  async function persist(next) {
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(next), false); } catch {}
  }
  function save({ habits: h = habits, routines: r = routines, settings: s = settings, onboarded: o = onboarded }) {
    setHabits(h); setRoutines(r); setSettings(s); setOnboarded(o);
    persist({ habits: h, routines: r, settings: s, onboarded: o });
  }

  function showToast(msg, action) {
    setToast({ msg, action });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), action ? 4000 : 2200);
  }

  const accent = settings.accent || ACCENTS[0].hex;

  const prevStreaksRef = useRef({});

  function checkMilestones(nextHabits) {
    const active = nextHabits.filter((h) => !h.archived);
    active.forEach((h) => {
      const s = habitStreak(h);
      const prev = prevStreaksRef.current[h.id] || 0;
      if (s > prev && (s === 7 || s === 30 || s === 100)) {
        showToast(`🔥 ${h.name}: racha de ${s} días — ${s===7 ? "¡una semana completa!" : s===30 ? "estás construyendo algo consistente." : "impresionante constancia."}`);
      }
      prevStreaksRef.current[h.id] = s;
    });
  }

  function toggleCompletion(habitId, dateKey = todayKey()) {
    const target = habits.find((x) => x.id === habitId);
    const wasDone = target ? isDone(target, dateKey) : false;
    const next = habits.map((h) => {
      if (h.id !== habitId) return h;
      const completions = { ...(h.completions || {}) };
      if (h.type && h.type !== "checkbox") {
        if (wasDone) delete completions[dateKey]; else completions[dateKey] = h.goal || 1;
      } else {
        if (completions[dateKey]) delete completions[dateKey]; else completions[dateKey] = true;
      }
      return { ...h, completions };
    });
    save({ habits: next });
    const h = next.find((x) => x.id === habitId);
    if (h && isDone(h, dateKey) && !wasDone) {
      showToast(`${h.emoji} ${h.name} completado`, { label: "Deshacer", onClick: () => toggleCompletion(habitId, dateKey) });
      checkMilestones(next);
    }
  }

  function adjustProgress(habitId, delta, dateKey = todayKey()) {
    const target = habits.find((x) => x.id === habitId);
    if (!target) return;
    const wasDone = isDone(target, dateKey);
    const cur = progressValue(target, dateKey);
    const val = Math.max(0, cur + delta);
    const next = habits.map((h) => {
      if (h.id !== habitId) return h;
      const completions = { ...(h.completions || {}) };
      if (val <= 0) delete completions[dateKey]; else completions[dateKey] = val;
      return { ...h, completions };
    });
    save({ habits: next });
    const h = next.find((x) => x.id === habitId);
    if (h && isDone(h, dateKey) && !wasDone) {
      showToast(`${h.emoji} ${h.name} completado`, { label: "Deshacer", onClick: () => adjustProgress(habitId, -h.goal, dateKey) });
      checkMilestones(next);
    }
  }

  function addHabit(h) {
    const habit = { ...h, id: Date.now().toString(36), completions: {}, archived: false, paused: false, createdAt: todayKey() };
    save({ habits: [habit, ...habits] });
    setShowAdd(false);
    showToast("Hábito creado");
  }
  function addSuggested(s) {
    const habit = {
      name: s.name, emoji: s.emoji, category: s.category, type: s.type, goal: s.goal, unit: s.unit,
      frequency: "daily", days: [0,1,2,3,4,5,6], time: "", reminder: false, priority: "medium",
      notes: "", color: accent, description: "",
      id: Date.now().toString(36) + Math.random().toString(36).slice(2,5), completions: {}, archived: false, paused: false, createdAt: todayKey(),
    };
    save({ habits: [habit, ...habits] });
    showToast(`${s.emoji} ${s.name} agregado`);
  }
  function updateHabit(h) {
    save({ habits: habits.map((x) => (x.id === h.id ? { ...x, ...h } : x)) });
    setEditing(null); setDetail(null);
    showToast("Hábito actualizado");
  }
  function duplicateHabit(h) {
    const copy = { ...h, id: Date.now().toString(36), name: h.name + " (copia)", completions: {} };
    save({ habits: [copy, ...habits] });
    showToast("Hábito duplicado");
  }
  function togglePause(h) {
    save({ habits: habits.map((x) => (x.id === h.id ? { ...x, paused: !x.paused } : x)) });
  }
  function toggleArchive(h) {
    save({ habits: habits.map((x) => (x.id === h.id ? { ...x, archived: !x.archived } : x)) });
    setDetail(null);
    showToast(h.archived ? "Hábito restaurado" : "Hábito archivado");
  }
  function deleteHabit(h) {
    save({ habits: habits.filter((x) => x.id !== h.id) });
    setConfirmDelete(null); setDetail(null);
    showToast("Hábito eliminado");
  }
  function addRoutine(r) { save({ routines: [...routines, r] }); showToast("Rutina creada"); }
  function deleteRoutine(id) { save({ routines: routines.filter((r) => r.id !== id) }); }
  function updateSettings(s) { save({ settings: s }); }

  function exportData() {
    const blob = new Blob([JSON.stringify({ habits, routines, settings }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `habitflow-export-${todayKey()}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Datos exportados");
  }
  function resetProgress() {
    save({ habits: habits.map((h) => ({ ...h, completions: {} })) });
    showToast("Progreso restablecido");
  }
  function deleteAllHabits() {
    save({ habits: [], routines: [] });
    showToast("Todos los hábitos fueron eliminados");
  }

  // xp / level
  const xpInfo = useMemo(() => {
    let xp = 0;
    habits.forEach((h) => { xp += Object.keys(h.completions || {}).filter((k) => isDone(h, k)).length * 10; });
    const today = new Date();
    const scheduledToday = habits.filter((h) => !h.archived && isScheduled(h, today));
    if (scheduledToday.length && scheduledToday.every((h) => isDone(h, todayKey()))) xp += 20;
    let level = 1, floor = 0, span = 100;
    while (xp >= floor + span) { floor += span; level++; span = Math.round(span * 1.25); }
    return { xp, level, next: floor + span, pct: Math.round(((xp - floor) / span) * 100) };
  }, [habits]);

  const globalStreaks = useMemo(() => {
    const active = habits.filter((h) => !h.archived);
    function allDoneOn(date) {
      const scheduled = active.filter((h) => isScheduled(h, date));
      return scheduled.length > 0 && scheduled.every((h) => isDone(h, toKey(date)));
    }
    let current = 0, d = new Date();
    if (!allDoneOn(d)) d = addDays(d, -1);
    while (allDoneOn(d)) { current++; d = addDays(d, -1); if (current > 3650) break; }
    let best = 0, run = 0;
    for (let i = 365; i >= 0; i--) {
      const dt = addDays(new Date(), -i);
      if (allDoneOn(dt)) { run++; best = Math.max(best, run); } else run = 0;
    }
    return { current, best: Math.max(best, current) };
  }, [habits]);

  const perfectWeek = useMemo(() => {
    const active = habits.filter((h) => !h.archived);
    for (let i = 0; i < 7; i++) {
      const d = addDays(new Date(), -i);
      const scheduled = active.filter((h) => isScheduled(h, d));
      if (!scheduled.length || !scheduled.every((h) => isDone(h, toKey(d)))) return false;
    }
    return true;
  }, [habits]);

  const achvCtx = {
    totalCompletions: habits.reduce((s, h) => s + Object.keys(h.completions || {}).filter((k) => isDone(h, k)).length, 0),
    bestGlobalStreak: globalStreaks.best,
    currentGlobalStreak: globalStreaks.current,
    perfectWeek,
    level: xpInfo.level,
  };

  const menuProps = { menuOpenId, setMenuOpenId, onEdit: setEditing, onDuplicate: duplicateHabit, onPause: togglePause, onArchive: toggleArchive, onDelete: setConfirmDelete };

  // keyboard shortcuts: N = new habit, Space = complete first pending
  useEffect(() => {
    function onKeyDown(e) {
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select" || document.activeElement?.isContentEditable;
      if (typing) return;
      if (showAdd || editing || detail || confirmDelete) return;
      if (e.key.toLowerCase() === "n") { e.preventDefault(); setShowAdd(true); }
      if (e.key === " ") {
        e.preventDefault();
        const today = new Date();
        const firstPending = habits.find((h) => !h.archived && !h.paused && isScheduled(h, today) && !isDone(h, todayKey()));
        if (firstPending) toggleCompletion(firstPending.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [habits, showAdd, editing, detail, confirmDelete]);

  if (!loaded) {
    return <div className="hf-root hf-loading"><style>{CSS}</style><div className="hf-spinner" /></div>;
  }

  if (!onboarded) {
    return (
      <div className="hf-root" style={{ "--accent": settings.accent }}>
        <style>{CSS}</style>
        <Onboarding onFinish={({ name, accent, habits: newHabits }) => {
          save({ habits: newHabits, settings: { ...settings, name, accent }, onboarded: true });
        }} />
      </div>
    );
  }

  return (
    <div className="hf-root" style={{ "--accent": accent }}>
      <style>{CSS}</style>
      <div className="hf-shell">
        <Sidebar view={view} setView={setView} accent={accent} settings={settings} level={xpInfo.level} search={search} setSearch={setSearch} />
        <div className="hf-main">
          {view === "dashboard" && (
            <Dashboard habits={habits.filter(h=>!h.archived)} accent={accent} settings={settings}
              onToggle={(id)=>toggleCompletion(id)} onStep={adjustProgress} onOpen={setDetail} menuProps={menuProps}
              xpInfo={xpInfo} globalStreaks={globalStreaks} openAdd={() => setShowAdd(true)}
              dailyGoal={settings.dailyGoal || ""} onSetDailyGoal={(v) => updateSettings({ ...settings, dailyGoal: v })} />
          )}
          {view === "habits" && (
            <HabitsView habits={habits} onToggle={(id)=>toggleCompletion(id)} onStep={adjustProgress} onOpen={setDetail} menuProps={menuProps}
              openAdd={() => setShowAdd(true)} onAddSuggested={addSuggested} initialQuery={search} />
          )}
          {view === "weekly" && <WeeklyGrid habits={habits} accent={accent} onToggle={toggleCompletion} />}
          {view === "calendar" && <CalendarView habits={habits} accent={accent} />}
          {view === "stats" && <StatsView habits={habits} accent={accent} />}
          {view === "routines" && <RoutinesView routines={routines} habits={habits} accent={accent} onAddRoutine={addRoutine} onDeleteRoutine={deleteRoutine} onToggleHabit={(id)=>toggleCompletion(id)} />}
          {view === "achievements" && <AchievementsView ctx={achvCtx} accent={accent} />}
          {view === "insights" && <InsightsView habits={habits} accent={accent} />}
          {view === "settings" && <SettingsView settings={settings} onChange={updateSettings} accent={accent} habits={habits}
            onExport={exportData} onResetProgress={resetProgress} onDeleteAll={deleteAllHabits} />}
        </div>
      </div>

      <BottomNav view={view} setView={setView} accent={accent} />
      <button className="hf-fab" style={{ background: accent }} onClick={() => setShowAdd(true)} aria-label="Crear hábito"><Plus size={22}/></button>

      {showAdd && <HabitModal accent={accent} onClose={() => setShowAdd(false)} onSave={addHabit} />}
      {editing && <HabitModal initial={editing} accent={accent} onClose={() => setEditing(null)} onSave={updateHabit} />}
      {detail && <HabitDetailModal habit={detail} onClose={() => setDetail(null)}
        onEdit={(h) => { setDetail(null); setEditing(h); }}
        onPause={(h) => { togglePause(h); setDetail({ ...h, paused: !h.paused }); }}
        onArchive={toggleArchive} onDelete={(h) => setConfirmDelete(h)} />}
      {confirmDelete && (
        <ConfirmDialog title="¿Eliminar hábito?" body={`"${confirmDelete.name}" y todo su historial se van a eliminar permanentemente.`}
          onCancel={() => setConfirmDelete(null)} onConfirm={() => deleteHabit(confirmDelete)} />
      )}
      <Toast toast={toast} />
    </div>
  );
}

/* ---------------------------------- styles ---------------------------------- */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

.hf-root {
  --bg: #000000;
  --card: #0C0C0C;
  --card-2: #131313;
  --border: rgba(255,255,255,0.16);
  --border-strong: rgba(255,255,255,0.9);
  --text: #FAFAFA;
  --text-2: #8C8C8C;
  --text-3: #4A4A4A;
  --mint: #5EEAD4;
  --lime: #D9F99D;
  --coral: #FF5C3D;
  --ink: #060606;
  background: var(--bg);
  color: var(--text);
  font-family: 'Inter', sans-serif;
  min-height: 100%;
  position: relative;
  -webkit-font-smoothing: antialiased;
}
.hf-root * { box-sizing: border-box; }
.hf-loading { display: flex; align-items: center; justify-content: center; height: 400px; }
.hf-spinner { width: 30px; height: 30px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.14); border-top-color: var(--accent, #6C8CFF); animation: hf-spin 0.7s linear infinite; }
@keyframes hf-spin { to { transform: rotate(360deg); } }

.hf-shell { display: flex; min-height: 100vh; }
.hf-sidebar { width: 232px; flex-shrink: 0; border-right: 2px solid var(--border); padding: 22px 14px; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; }
.hf-brand { font-family: 'Archivo Black', sans-serif; font-weight: 400; font-size: 18px; padding: 4px 10px 22px; display: flex; gap: 9px; align-items: center; letter-spacing: -0.01em; }
.hf-brand span { font-size: 22px; }
.hf-nav { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.hf-nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 11px; border-radius: 3px; background: none; border: 1.5px solid transparent; color: var(--text-2); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; cursor: pointer; text-align: left; transition: background 0.1s, color 0.1s, border-color 0.1s; }
.hf-nav-item:hover { background: rgba(255,255,255,0.05); color: var(--text); }
.hf-nav-item-on { color: var(--ink) !important; border-color: transparent; }
.hf-sidebar-foot { display: flex; align-items: center; gap: 10px; padding: 10px; border-top: 2px solid var(--border); margin-top: 10px; }
.hf-avatar { width: 32px; height: 32px; border-radius: 3px; border: 2px solid var(--border-strong); display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--ink); font-size: 13px; flex-shrink: 0; }
.hf-sidebar-name { font-size: 13px; font-weight: 700; }
.hf-sidebar-level { font-size: 11px; color: var(--text-3); font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; }

.hf-main { flex: 1; min-width: 0; padding-bottom: 90px; }
.hf-page { max-width: 920px; margin: 0 auto; padding: 34px 26px 40px; }

.hf-page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; flex-wrap: wrap; }
.hf-page-title { font-family: 'Archivo Black', sans-serif; font-weight: 400; font-size: 26px; letter-spacing: -0.01em; text-transform: uppercase; }

.hf-card { background: var(--card); border: 2px solid var(--border); border-radius: 4px; }

.hf-dash-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 22px; flex-wrap: wrap; }
.hf-greeting { font-family: 'Archivo Black', sans-serif; font-size: 30px; font-weight: 400; text-transform: uppercase; letter-spacing: -0.01em; }
.hf-date { color: var(--text-2); font-size: 12.5px; margin-top: 5px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: 0.03em; }
.hf-sub { color: var(--text-3); font-size: 12.5px; margin-top: 6px; }
.hf-ring-wrap { position: relative; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hf-ring-center { position: absolute; text-align: center; }
.hf-ring-num { font-family: 'IBM Plex Mono', monospace; font-size: 19px; font-weight: 600; }
.hf-ring-label { font-size: 10.5px; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }

.hf-stat-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px,1fr)); gap: 10px; margin-bottom: 8px; }
.hf-mini-stat { padding: 14px 15px; display: flex; align-items: center; gap: 10px; }
.hf-mini-num { font-family: 'Archivo Black', sans-serif; font-size: 18px; font-weight: 400; line-height: 1; }
.hf-mini-label { font-size: 10.5px; color: var(--text-3); margin-top: 3px; text-transform: uppercase; letter-spacing: 0.03em; }
.hf-xp-bar { height: 8px; border: 2px solid var(--border-strong); border-radius: 2px; background: var(--card-2); margin: 12px 0 22px; overflow: hidden; }
.hf-xp-fill { height: 100%; transition: width 0.5s ease; background: var(--accent, #6C8CFF); }

/* ---- spreadsheet-style dashboard ---- */
.hf-dash-sheet { max-width: 1080px; }
.hf-dash-topline { margin-bottom: 18px; }
.hf-sheet-grid { display: grid; grid-template-columns: 1fr 1.35fr; grid-template-areas: "a b" "c d"; gap: 12px; }
.hf-panel:nth-of-type(1), .hf-sheet-grid > .hf-panel:nth-child(1) { grid-area: a; }
.hf-panel { background: var(--card); border: 2px solid var(--border); border-radius: 4px; padding: 16px 16px 14px; }
.hf-sheet-grid > .hf-panel:nth-child(2) { grid-area: b; }
.hf-panel-weekly { grid-area: c; display: flex; flex-direction: column; }
.hf-panel-breakdown { grid-area: d; }
.hf-panel-eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; color: var(--coral); text-transform: uppercase; padding-bottom: 6px; border-bottom: 2px solid var(--coral); margin-bottom: 12px; opacity: 0.9; }
.hf-panel-daily-top { display: flex; align-items: center; gap: 18px; margin-bottom: 14px; }
.hf-panel-counter-label { font-size: 10px; color: var(--text-3); letter-spacing: 0.05em; text-transform: uppercase; }
.hf-panel-counter-value { font-family: 'IBM Plex Mono', monospace; font-size: 20px; font-weight: 700; margin: 3px 0 8px; }
.hf-mini-stat-inline { font-size: 11.5px; color: var(--text-2); display: flex; align-items: center; gap: 5px; }

.hf-donut { position: relative; border-radius: 50%; flex-shrink: 0; }
.hf-donut-ring { position: absolute; inset: 0; border-radius: 50%; }
.hf-donut-hole { position: absolute; background: var(--card); border-radius: 50%; border: 2px solid var(--border); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.hf-donut-value { font-family: 'Archivo Black', sans-serif; font-size: 17px; font-weight: 400; color: var(--text); }
.hf-donut-sub { font-size: 9px; color: var(--text-3); letter-spacing: 0.08em; margin-top: 2px; text-transform: uppercase; }

.hf-sheet-table { width: 100%; border-collapse: collapse; font-family: 'IBM Plex Mono', monospace; font-size: 12px; }
.hf-sheet-table th { text-align: left; color: var(--text-3); font-weight: 700; font-size: 10px; letter-spacing: 0.05em; padding: 5px 6px; border-bottom: 2px solid var(--border); text-transform: uppercase; }
.hf-sheet-table td { padding: 7px 6px; border-bottom: 1px solid rgba(255,255,255,0.08); color: var(--text-2); }
.hf-sheet-table tr td:first-child { color: var(--text); }
.hf-sheet-table tr td:last-child { text-align: right; color: var(--accent, var(--mint)); font-weight: 700; }
.hf-sheet-input { background: none; border: none; border-bottom: 1px dashed var(--border); color: var(--accent, var(--mint)); font-family: inherit; font-size: 12px; text-align: right; width: 100%; outline: none; }

.hf-sheet-row { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; font-family: 'IBM Plex Mono', monospace; font-size: 9.5px; color: var(--text-3); text-align: center; padding: 2px 0; }
.hf-sheet-row-pct span { color: var(--accent, var(--mint)); font-weight: 700; }
.hf-sheet-row-count span { color: var(--text-2); }

.hf-matrix { display: flex; flex-direction: column; gap: 7px; }
.hf-matrix-row { display: flex; align-items: center; gap: 8px; }
.hf-matrix-name { font-size: 11px; color: var(--text-2); width: 108px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hf-matrix-cells { display: flex; gap: 3px; flex: 1; }
.hf-matrix-cell { flex: 1; aspect-ratio: 1; max-width: 16px; border-radius: 2px; background: rgba(255,255,255,0.06); border: 1.5px solid var(--border); }
.hf-matrix-off { background: transparent; border: 1.5px dashed rgba(255,255,255,0.1); }

.hf-week-select-row { display: flex; align-items: center; justify-content: space-between; font-family: 'IBM Plex Mono', monospace; font-size: 9.5px; color: var(--text-3); letter-spacing: 0.04em; margin-bottom: 6px; }
.hf-week-select-row select { background: var(--card-2); border: 2px solid var(--border); color: var(--text); font-size: 10.5px; border-radius: 2px; padding: 4px 6px; font-family: inherit; }
.hf-week-donut-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 14px 0 4px; }

.hf-week-cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.hf-week-col { background: var(--card-2); border: 2px solid var(--border); border-radius: 4px; padding: 10px; }
.hf-week-col-head { font-family: 'IBM Plex Mono', monospace; font-size: 9.5px; color: var(--text-3); letter-spacing: 0.05em; margin-bottom: 6px; text-transform: uppercase; }
.hf-week-col-bar { height: 6px; border: 1.5px solid var(--border-strong); border-radius: 2px; background: var(--card); overflow: hidden; }
.hf-week-col-fill { height: 100%; background: var(--accent, var(--mint)); }
.hf-week-col-pct { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--accent, var(--mint)); font-weight: 700; margin: 5px 0 10px; }
.hf-week-col-list { display: flex; flex-direction: column; gap: 9px; }
.hf-week-col-item-top { display: flex; align-items: center; gap: 6px; }
.hf-week-check { width: 15px; height: 15px; border-radius: 2px; border: 1.5px solid rgba(255,255,255,0.25); flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: var(--ink); }
.hf-week-check-on { border-color: transparent; }
.hf-week-col-item-name { font-size: 10.8px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hf-week-col-days { display: flex; gap: 3px; margin: 5px 0 0 21px; }
.hf-week-day-dot { width: 9px; height: 9px; border-radius: 1px; background: rgba(255,255,255,0.08); }
.hf-week-day-na { background: transparent; border: 1px dashed rgba(255,255,255,0.08); }

@media (max-width: 860px) {
  .hf-sheet-grid { grid-template-columns: 1fr; grid-template-areas: "a" "b" "c" "d"; }
  .hf-week-cols { grid-template-columns: 1fr; }
}

.hf-section-head { display: flex; align-items: center; justify-content: space-between; margin: 26px 0 10px; }
.hf-section-title { font-size: 12.5px; font-weight: 800; color: var(--text); text-transform: uppercase; letter-spacing: 0.06em; }
.hf-section-title::before { content: "◆ "; color: var(--accent, #6C8CFF); font-size: 10px; }

.hf-week-strip { display: flex; justify-content: space-between; padding: 18px 16px 12px; gap: 6px; }
.hf-week-day { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1; }
.hf-week-bar-track { width: 100%; max-width: 26px; height: 70px; border: 1.5px solid var(--border); border-radius: 2px; background: var(--card-2); display: flex; align-items: flex-end; overflow: hidden; }
.hf-week-bar-fill { width: 100%; transition: height 0.5s ease; }
.hf-week-label { font-size: 11px; color: var(--text-3); font-family: 'IBM Plex Mono', monospace; }
.hf-week-today { color: var(--text); font-weight: 700; }

.hf-list { display: flex; flex-direction: column; gap: 9px; }
.hf-habit-card { display: flex; align-items: center; gap: 12px; padding: 13px 15px; transition: background 0.15s, opacity 0.2s, border-color 0.15s; }
.hf-habit-card:hover { border-color: var(--border-strong); }
.hf-habit-done { background: var(--card-2); opacity: 0.6; }
.hf-check { width: 28px; height: 28px; border-radius: 3px; border: 2px solid rgba(255,255,255,0.3); background: none; flex-shrink: 0; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--ink); transition: transform 0.15s, background 0.15s, border-color 0.15s; }
.hf-check:active { transform: scale(0.85); }
.hf-check-on { background: var(--hcolor); border-color: var(--hcolor); animation: hf-check-pop 0.3s cubic-bezier(.34,1.56,.64,1); }
@keyframes hf-check-pop { 0% { transform: scale(0.7); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
.hf-habit-info { flex: 1; min-width: 0; cursor: pointer; }
.hf-habit-top { display: flex; align-items: center; gap: 8px; }
.hf-habit-emoji { font-size: 16px; }
.hf-habit-name { font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hf-habit-meta { font-size: 11px; color: var(--text-3); margin-top: 3px; display: flex; gap: 5px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: 0.02em; }
.hf-dot { opacity: 0.5; }
.hf-habit-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.hf-streak-chip { display: flex; align-items: center; gap: 3px; background: var(--card-2); border: 1.5px solid #F5B041; padding: 3px 8px; border-radius: 2px; font-size: 12px; font-weight: 700; font-family: 'IBM Plex Mono', monospace; color: #F5B041; }
.hf-icon-btn { background: none; border: 1.5px solid transparent; color: var(--text-3); cursor: pointer; padding: 6px; border-radius: 3px; display: flex; }
.hf-icon-btn:hover { border-color: var(--border-strong); color: var(--text); }
.hf-menu-wrap { position: relative; }
.hf-menu { position: absolute; right: 0; top: 34px; background: var(--card-2); border: 2px solid var(--border-strong); border-radius: 3px; padding: 5px; display: flex; flex-direction: column; min-width: 150px; z-index: 30; box-shadow: 5px 5px 0 0 rgba(0,0,0,0.6); }
.hf-menu button { display: flex; align-items: center; gap: 8px; background: none; border: none; color: var(--text); font-size: 12.5px; padding: 8px 9px; border-radius: 2px; cursor: pointer; text-align: left; }
.hf-menu button:hover { background: rgba(255,255,255,0.08); }
.hf-menu-danger { color: #FB7185 !important; }

.hf-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 46px 20px; color: var(--text-3); gap: 5px; border: 2px dashed var(--border); border-radius: 4px; }
.hf-empty-title { font-size: 14.5px; font-weight: 700; color: var(--text-2); margin-top: 4px; }
.hf-empty-sub { font-size: 12.5px; max-width: 280px; }

.hf-toolbar { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.hf-search { display: flex; align-items: center; gap: 8px; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 8px 12px; flex: 1; min-width: 180px; color: var(--text-3); }
.hf-search input { background: none; border: none; outline: none; color: var(--text); font-size: 13px; width: 100%; }
.hf-toolbar select { background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 8px 10px; color: var(--text); font-size: 13px; }
.hf-chip-toggle { display: flex; align-items: center; gap: 6px; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 8px 12px; color: var(--text-2); font-size: 12.5px; cursor: pointer; }
.hf-chip-on { color: var(--accent); border-color: var(--accent); }

.hf-btn-primary { background: var(--accent); color: var(--ink); border: 2px solid var(--ink); border-radius: 2px; padding: 10px 16px; font-weight: 800; font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.02em; cursor: pointer; display: flex; align-items: center; gap: 6px; justify-content: center; box-shadow: 4px 4px 0 0 var(--border-strong); transition: transform 0.08s, box-shadow 0.08s; }
.hf-btn-primary:hover { transform: translate(-1px,-1px); box-shadow: 5px 5px 0 0 var(--border-strong); }
.hf-btn-primary:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 0 var(--border-strong); }
.hf-btn-primary:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; transform: none; }
.hf-btn-ghost { background: none; border: 2px solid var(--border); color: var(--text-2); border-radius: 2px; padding: 9px 14px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; cursor: pointer; display: flex; align-items: center; gap: 6px; }
.hf-btn-ghost:hover { border-color: var(--border-strong); color: var(--text); }
.hf-btn-sm { padding: 7px 12px; font-size: 11px; }
.hf-btn-danger { background: #FB7185; color: #1a0508; border: 2px solid #1a0508; border-radius: 2px; padding: 9px 14px; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.02em; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 4px 4px 0 0 rgba(255,255,255,0.15); }
.hf-btn-danger:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 0 rgba(255,255,255,0.15); }

.hf-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.82); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
.hf-modal { background: var(--card); border: 2px solid var(--border-strong); border-radius: 6px; padding: 22px; width: 100%; max-width: 520px; max-height: 88vh; overflow-y: auto; box-shadow: 8px 8px 0 0 rgba(255,255,255,0.06); }
.hf-modal-sm { max-width: 400px; }
.hf-modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.hf-modal-title { font-family: 'Archivo Black', sans-serif; font-size: 18px; font-weight: 400; text-transform: uppercase; }
.hf-modal-body-text { color: var(--text-2); font-size: 13.5px; margin-bottom: 20px; line-height: 1.5; }
.hf-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }

.hf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.hf-field { display: flex; flex-direction: column; gap: 6px; }
.hf-field label { font-size: 11px; color: var(--text-3); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
.hf-field input, .hf-field select, .hf-field textarea { background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; padding: 9px 11px; color: var(--text); font-size: 13.5px; font-family: inherit; outline: none; }
.hf-field input:focus, .hf-field select:focus, .hf-field textarea:focus { border-color: var(--accent); }
.hf-toggle-field { flex-direction: row; align-items: center; justify-content: space-between; }

.hf-emoji-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
.hf-emoji-opt { background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; font-size: 15px; padding: 5px 0; cursor: pointer; }
.hf-emoji-sel { border-color: var(--accent); background: rgba(255,255,255,0.1); }
.hf-color-row { display: flex; gap: 8px; }
.hf-color-dot { width: 24px; height: 24px; border-radius: 3px; border: 2px solid rgba(255,255,255,0.2); cursor: pointer; }
.hf-days-row { display: flex; gap: 6px; }
.hf-day-opt { width: 32px; height: 32px; border-radius: 3px; background: var(--card-2); border: 2px solid var(--border); color: var(--text-2); font-size: 12px; font-weight: 700; cursor: pointer; }
.hf-day-sel { background: var(--accent); color: var(--ink); border-color: var(--accent); font-weight: 800; }
.hf-switch { width: 40px; height: 22px; border-radius: 2px; background: var(--card-2); border: 2px solid var(--border); position: relative; cursor: pointer; padding: 0; }
.hf-switch-on { background: var(--accent); border-color: var(--accent); }
.hf-switch-knob { position: absolute; top: 1px; left: 1px; width: 14px; height: 14px; border-radius: 1px; background: #fff; transition: left 0.15s; }
.hf-switch-on .hf-switch-knob { left: 21px; background: var(--ink); }

.hf-detail-notes { color: var(--text-2); font-size: 13px; margin-bottom: 16px; line-height: 1.5; }
.hf-detail-stats { display: flex; gap: 22px; margin-bottom: 18px; }
.hf-stat-num { font-family: 'Archivo Black', sans-serif; font-size: 24px; font-weight: 400; }
.hf-stat-label { font-size: 10.5px; color: var(--text-3); margin-top: 3px; text-transform: uppercase; letter-spacing: 0.02em; }
.hf-mini-heat { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin-bottom: 4px; }
.hf-mini-cell { aspect-ratio: 1; border-radius: 1px; }

.hf-weekgrid-card { padding: 16px; overflow-x: auto; }
.hf-weekgrid { display: grid; row-gap: 10px; column-gap: 6px; align-items: center; min-width: 560px; }
.hf-weekgrid-head { text-align: center; font-size: 10.5px; color: var(--text-3); display: flex; flex-direction: column; text-transform: uppercase; font-family: 'IBM Plex Mono', monospace; }
.hf-weekgrid-head span { font-size: 13px; color: var(--text); font-weight: 700; }
.hf-weekgrid-name { display: flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 700; }
.hf-weekgrid-cell { display: flex; justify-content: center; }
.hf-grid-dot { width: 26px; height: 26px; border-radius: 3px; border: 2px solid rgba(255,255,255,0.2); background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--ink); }
.hf-grid-dot-on { background: var(--hcolor); border-color: var(--hcolor); }
.hf-grid-dash { color: var(--text-3); font-size: 11px; }

.hf-cal-layout { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
.hf-cal-nav { display: flex; align-items: center; justify-content: space-between; padding: 16px 16px 6px; }
.hf-cal-title { font-family: 'Archivo Black', sans-serif; font-weight: 400; font-size: 15px; text-transform: uppercase; }
.hf-cal-grid { display: grid; grid-template-columns: repeat(7,1fr); gap: 5px; padding: 6px 16px 16px; }
.hf-cal-dow { text-align: center; font-size: 10px; color: var(--text-3); padding-bottom: 4px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; }
.hf-cal-cell { aspect-ratio: 1; border-radius: 2px; border: 1.5px solid var(--border); color: var(--text); font-size: 12px; cursor: pointer; }
.hf-cal-cell-sel { outline: 2px solid var(--accent); outline-offset: 1px; }
.hf-cal-cell-today { font-weight: 800; border-color: var(--border-strong); }
.hf-cal-side-title { font-weight: 800; font-size: 14.5px; padding: 16px 16px 0; text-transform: uppercase; }
.hf-cal-pct { font-family: 'IBM Plex Mono', monospace; font-size: 13px; padding: 6px 16px 12px; font-weight: 700; }
.hf-cal-habit-list { display: flex; flex-direction: column; gap: 9px; padding: 0 16px 16px; }
.hf-cal-habit-row { display: flex; justify-content: space-between; font-size: 12.5px; }
.hf-cal-missed { color: var(--text-3); font-size: 11px; text-transform: uppercase; font-family: 'IBM Plex Mono', monospace; }

.hf-segmented { display: flex; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 3px; }
.hf-segmented button { background: none; border: none; color: var(--text-3); font-size: 11.5px; font-weight: 700; text-transform: uppercase; padding: 6px 12px; border-radius: 2px; cursor: pointer; }
.hf-seg-on { background: var(--accent); color: var(--ink) !important; }
.hf-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 6px; }
.hf-highlight-row { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; color: var(--text-2); }
.hf-highlight-row strong { color: var(--text); font-size: 14px; }

.hf-routine-card { padding: 16px; }
.hf-routine-head { display: flex; justify-content: space-between; align-items: center; }
.hf-routine-name { font-weight: 800; font-size: 15px; text-transform: uppercase; }
.hf-routine-count { font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; font-weight: 700; }
.hf-routine-track { height: 6px; border: 1.5px solid var(--border-strong); border-radius: 2px; background: var(--card-2); margin: 10px 0; overflow: hidden; }
.hf-routine-fill { height: 100%; transition: width 0.4s ease; }
.hf-routine-habits, .hf-routine-picker { display: flex; flex-wrap: wrap; gap: 7px; }
.hf-routine-pill { background: var(--card-2); border: 2px solid var(--border); border-radius: 20px; padding: 5px 11px; font-size: 12px; cursor: pointer; color: var(--text-2); }
.hf-routine-pill-on { color: var(--text); border-color: var(--accent); background: rgba(255,255,255,0.08); }

.hf-achv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px,1fr)); gap: 12px; }
.hf-achv-card { padding: 18px; text-align: center; opacity: 0.5; position: relative; }
.hf-achv-on { opacity: 1; border-color: var(--border-strong); box-shadow: 4px 4px 0 0 rgba(255,255,255,0.08); }
.hf-achv-icon { font-size: 28px; margin-bottom: 8px; }
.hf-achv-name { font-weight: 800; font-size: 13px; text-transform: uppercase; }
.hf-achv-desc { font-size: 11.5px; color: var(--text-3); margin-top: 4px; }
.hf-achv-badge { display: inline-block; margin-top: 10px; font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--ink); padding: 3px 9px; border-radius: 2px; }

.hf-insight-card { display: flex; align-items: center; gap: 12px; padding: 15px 16px; font-size: 13.5px; }
.hf-insight-icon { font-size: 18px; }

.hf-settings-section { padding: 18px; display: flex; flex-direction: column; gap: 14px; margin-bottom: 14px; }
.hf-settings-title { font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 0.02em; }

.hf-onboard { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
.hf-onboard-card { max-width: 460px; width: 100%; }
.hf-onboard-dots { display: flex; gap: 8px; justify-content: center; margin-bottom: 26px; }
.hf-onboard-dots span { width: 24px; height: 4px; border-radius: 1px; background: var(--border); }
.hf-onboard-emoji { font-size: 34px; text-align: center; }
.hf-onboard-title { font-family: 'Archivo Black', sans-serif; font-size: 26px; font-weight: 400; text-align: center; margin-top: 12px; text-transform: uppercase; letter-spacing: -0.01em; }
.hf-onboard-sub { color: var(--text-2); font-size: 13.5px; text-align: center; margin-top: 8px; line-height: 1.5; }
.hf-onboard-actions { display: flex; align-items: center; margin-top: 26px; gap: 10px; }
.hf-interest-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
.hf-interest-opt { display: flex; align-items: center; gap: 8px; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 10px 12px; color: var(--text-2); font-size: 13px; cursor: pointer; text-align: left; }
.hf-interest-on { color: var(--text); background: var(--card-2); border-color: var(--accent); }

.hf-bottomnav { display: none; }
.hf-fab { display: none; }

.hf-toast { position: fixed; bottom: 26px; left: 50%; transform: translateX(-50%); background: var(--card-2); border: 2px solid var(--border-strong); padding: 11px 12px 11px 18px; border-radius: 3px; font-size: 13px; font-weight: 600; z-index: 200; box-shadow: 5px 5px 0 0 rgba(0,0,0,0.6); animation: hf-toast-in 0.2s ease; display: flex; align-items: center; gap: 10px; max-width: 90vw; }
.hf-toast-action { background: var(--accent, #6C8CFF); border: 1.5px solid var(--ink); color: var(--ink); font-size: 11px; font-weight: 800; text-transform: uppercase; padding: 6px 12px; border-radius: 2px; cursor: pointer; flex-shrink: 0; }
@keyframes hf-toast-in { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }

/* ---- v3: bold hero block ---- */
.hf-hero { display: grid; grid-template-columns: auto 1fr auto; align-items: stretch; gap: 0; border: 2px solid var(--border-strong); border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
.hf-hero-ring { display: flex; align-items: center; justify-content: center; padding: 16px 20px; background: var(--card); border-right: 2px solid var(--border-strong); }
.hf-hero-copy { flex: 1; min-width: 0; background: var(--card); padding: 16px 20px; display: flex; flex-direction: column; justify-content: center; }
.hf-hero-title { font-family: 'Archivo Black', sans-serif; font-size: 15px; font-weight: 400; text-transform: uppercase; letter-spacing: 0.02em; color: var(--text-3); }
.hf-hero-sub { font-size: 14px; color: var(--text); margin-top: 6px; line-height: 1.5; font-weight: 600; }
.hf-hero-streak { display: flex; align-items: center; gap: 10px; padding: 16px 22px; background: #F5B041; color: var(--ink); flex-shrink: 0; }
.hf-hero-streak-num { font-family: 'Archivo Black', sans-serif; font-size: 26px; font-weight: 400; line-height: 1; }
.hf-hero-streak-label { font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.04em; font-weight: 700; }
.hf-all-done { text-align: center; padding: 24px; color: var(--text-2); font-size: 13.5px; border: 2px dashed var(--border-strong); border-radius: 4px; margin-bottom: 4px; font-weight: 700; }
.hf-section-sub { font-size: 11.5px; color: var(--text-3); font-weight: 500; text-transform: none; letter-spacing: 0; margin-top: 2px; }

.hf-compact-row { display: flex; flex-wrap: wrap; gap: 7px; }
.hf-compact-pill { display: flex; align-items: center; gap: 6px; background: var(--card); border: 2px solid var(--border); border-radius: 20px; padding: 6px 12px 6px 8px; font-size: 12px; color: var(--text-2); cursor: pointer; }
.hf-compact-pill:hover { border-color: var(--border-strong); }
.hf-compact-check { width: 15px; height: 15px; border-radius: 50%; background: #34D399; color: var(--ink); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hf-compact-name { text-decoration: line-through; text-decoration-color: rgba(255,255,255,0.35); }

.hf-priority-dot { width: 7px; height: 7px; border-radius: 1px; background: #FB7185; flex-shrink: 0; }
.hf-progress-row { display: flex; align-items: center; gap: 8px; margin-top: 9px; }
.hf-progress-track { flex: 1; height: 7px; border: 1.5px solid var(--border-strong); border-radius: 1px; background: var(--card-2); overflow: hidden; max-width: 140px; }
.hf-progress-fill { height: 100%; transition: width 0.3s ease; }
.hf-progress-label { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; color: var(--text-3); white-space: nowrap; }
.hf-stepper { display: flex; gap: 4px; margin-left: auto; }
.hf-stepper button { width: 24px; height: 24px; border-radius: 2px; background: var(--card-2); border: 2px solid var(--border); color: var(--text-2); display: flex; align-items: center; justify-content: center; cursor: pointer; }
.hf-stepper button:hover:not(:disabled) { border-color: var(--border-strong); color: var(--text); }
.hf-stepper button:disabled { opacity: 0.35; cursor: not-allowed; }

/* ---- v3: wizard modal ---- */
.hf-wizard { max-width: 460px; }
.hf-wizard-dots { display: flex; gap: 6px; }
.hf-wizard-dot { width: 24px; height: 5px; border-radius: 1px; background: var(--card-2); border: 1.5px solid var(--border); padding: 0; cursor: default; }
.hf-wizard-dot-done { opacity: 0.8; cursor: pointer; }
.hf-wizard-title { font-family: 'Archivo Black', sans-serif; font-size: 20px; font-weight: 400; margin: 6px 0 16px; text-transform: uppercase; }
.hf-wizard-body { display: flex; flex-direction: column; gap: 14px; min-height: 180px; }
.hf-wizard-name-input { width: 100%; background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; padding: 12px 14px; color: var(--text); font-size: 16px; font-family: inherit; outline: none; }
.hf-wizard-name-input:focus { border-color: var(--accent); }
.hf-field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.hf-choice-row { display: flex; flex-direction: column; gap: 8px; }
.hf-choice-card { text-align: left; background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; padding: 12px 14px; color: var(--text-2); font-size: 13.5px; font-weight: 700; cursor: pointer; }
.hf-choice-card-on { color: var(--text); background: rgba(255,255,255,0.06); }
.hf-cat-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
.hf-cat-chip { background: var(--card-2); border: 2px solid var(--border); border-radius: 20px; padding: 6px 12px; font-size: 12px; color: var(--text-2); cursor: pointer; }
.hf-cat-chip-on { color: var(--text); border-color: var(--accent); background: rgba(255,255,255,0.08); }
.hf-type-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.hf-type-card { text-align: left; background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; padding: 10px 12px; cursor: pointer; }
.hf-type-card-on { background: rgba(255,255,255,0.06); }
.hf-type-card-label { font-size: 13px; font-weight: 800; color: var(--text); text-transform: uppercase; }
.hf-type-card-desc { font-size: 10.5px; color: var(--text-3); margin-top: 2px; }
.hf-wizard-review { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 10px 0 4px; }
.hf-wizard-review-emoji { width: 62px; height: 62px; border: 2px solid var(--border-strong); border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 28px; margin-bottom: 12px; }
.hf-wizard-review-name { font-family: 'Archivo Black', sans-serif; font-size: 19px; font-weight: 400; text-transform: uppercase; }
.hf-wizard-review-tags { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; margin-top: 10px; }
.hf-wizard-review-tags span { background: var(--card-2); border: 2px solid var(--border); border-radius: 20px; padding: 4px 10px; font-size: 11px; color: var(--text-2); font-weight: 700; }

/* ---- v3: suggestions library ---- */
.hf-suggestions-panel { padding: 16px; margin-bottom: 16px; }
.hf-suggestions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px,1fr)); gap: 8px; }
.hf-suggestion-card { display: flex; align-items: center; gap: 10px; background: var(--card-2); border: 2px solid var(--border); border-radius: 4px; padding: 10px 12px; cursor: pointer; text-align: left; }
.hf-suggestion-card:hover { border-color: var(--border-strong); }
.hf-suggestion-emoji { font-size: 20px; flex-shrink: 0; }
.hf-suggestion-info { flex: 1; min-width: 0; }
.hf-suggestion-name { font-size: 13px; font-weight: 800; }
.hf-suggestion-desc { font-size: 11px; color: var(--text-3); margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hf-suggestion-meta { font-size: 10px; color: var(--text-3); margin-top: 3px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; }
.hf-suggestion-add { width: 24px; height: 24px; border-radius: 2px; border: 1.5px solid var(--border-strong); display: flex; align-items: center; justify-content: center; color: var(--text-2); flex-shrink: 0; }

.hf-status-tabs { display: flex; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 3px; }
.hf-status-tabs button { background: none; border: none; color: var(--text-3); font-size: 11.5px; font-weight: 700; text-transform: uppercase; padding: 6px 12px; border-radius: 2px; cursor: pointer; white-space: nowrap; }
.hf-status-on { background: var(--accent, #6C8CFF); color: var(--ink) !important; }

/* ---- v3: weekly mobile ---- */
.hf-weekgrid-mobile-only { display: none; }
.hf-mobile-day-tabs { display: flex; gap: 6px; margin-bottom: 14px; overflow-x: auto; }
.hf-mobile-day-tab { flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 8px 12px; color: var(--text-2); font-size: 10px; cursor: pointer; min-width: 44px; font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; }
.hf-mobile-day-tab strong { font-size: 14px; }
.hf-mobile-day-today { border-color: var(--border-strong); }

/* ---- v3: calendar ---- */
.hf-cal-filter { background: var(--card); border: 2px solid var(--border); border-radius: 3px; padding: 8px 10px; color: var(--text); font-size: 12.5px; }
.hf-cal-cell-perfect { box-shadow: inset 0 0 0 2px var(--lime, #D9F99D); }

/* ---- v3: routines ---- */
.hf-routine-next { font-size: 11.5px; color: var(--text-3); margin: 8px 0; text-transform: uppercase; font-family: 'IBM Plex Mono', monospace; }
.hf-routine-next strong { color: var(--text); text-transform: none; }
.hf-routine-next-done { color: #34D399; }

/* ---- v3: achievements ---- */
.hf-achv-count { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--text-3); font-weight: 700; }

/* ---- v3: settings tabs ---- */
.hf-settings-tabs { display: flex; gap: 4px; border-bottom: 2px solid var(--border); margin-bottom: 18px; overflow-x: auto; }
.hf-settings-tabs button { background: none; border: none; color: var(--text-3); font-size: 12px; font-weight: 700; text-transform: uppercase; padding: 9px 4px; margin-right: 18px; cursor: pointer; border-bottom: 3px solid transparent; white-space: nowrap; }
.hf-settings-tab-on { color: var(--text) !important; border-bottom-color: var(--accent) !important; }
.hf-data-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 12px 0; border-bottom: 1.5px solid rgba(255,255,255,0.08); }
.hf-data-row:last-child { border-bottom: none; }
.hf-data-row-title { font-size: 13px; font-weight: 700; }
.hf-data-row-sub { font-size: 11.5px; color: var(--text-3); margin-top: 2px; max-width: 320px; }
.hf-shortcut-list { display: flex; flex-direction: column; gap: 8px; font-size: 12.5px; color: var(--text-2); }
kbd { background: var(--card-2); border: 1.5px solid var(--border-strong); border-radius: 2px; padding: 2px 6px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; margin-right: 6px; }

/* ---- v3: sidebar search + shortcuts ---- */
.hf-sidebar-search { display: flex; align-items: center; gap: 7px; background: var(--card-2); border: 2px solid var(--border); border-radius: 3px; padding: 7px 10px; margin: 0 2px 14px; color: var(--text-3); }
.hf-sidebar-search input { background: none; border: none; outline: none; color: var(--text); font-size: 12.5px; width: 100%; }
.hf-sidebar-shortcuts { display: flex; flex-direction: column; gap: 5px; padding: 10px 10px 4px; font-size: 10.5px; color: var(--text-3); }
.hf-sidebar-shortcuts kbd { padding: 1px 5px; font-size: 9.5px; margin-right: 4px; }

/* ---- focus states (accessibility) ---- */
button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, a:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 2px;
}

@media (max-width: 860px) {
  .hf-sidebar { display: none; }
  .hf-main { padding-bottom: 100px; }
  .hf-page { padding: 20px 16px 30px; }
  .hf-cal-layout, .hf-two-col { grid-template-columns: 1fr; }
  .hf-bottomnav { display: flex; position: fixed; bottom: 0; left: 0; right: 0; background: rgba(0,0,0,0.94); border-top: 2px solid var(--border-strong); padding: 8px 4px 12px; z-index: 60; justify-content: space-around; }
  .hf-bottom-item { background: none; border: none; color: var(--text-3); display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 9px; text-transform: uppercase; font-weight: 700; cursor: pointer; padding: 6px 6px; min-width: 44px; min-height: 44px; justify-content: center; }
  .hf-bottom-on { color: var(--accent); }
  .hf-fab { display: flex; position: fixed; bottom: 76px; right: 18px; width: 56px; height: 56px; border-radius: 3px; border: 2px solid var(--ink); color: var(--ink); align-items: center; justify-content: center; box-shadow: 4px 4px 0 0 rgba(255,255,255,0.25); cursor: pointer; z-index: 61; }
  .hf-fab:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 0 rgba(255,255,255,0.25); }
  .hf-dash-header { flex-direction: column; align-items: flex-start; }
  .hf-form-grid { grid-template-columns: 1fr; }
  .hf-hero { grid-template-columns: 1fr; }
  .hf-hero-ring { border-right: none; border-bottom: 2px solid var(--border-strong); justify-content: flex-start; }
  .hf-hero-streak { flex-direction: row; }
  .hf-weekgrid-desktop-only { display: none; }
  .hf-weekgrid-mobile-only { display: block; }
  .hf-type-grid { grid-template-columns: 1fr; }
  .hf-field-row { grid-template-columns: 1fr; }
  .hf-check, .hf-day-opt, .hf-grid-dot { min-width: 30px; min-height: 30px; }
  .hf-icon-btn { min-width: 32px; min-height: 32px; }
}
`;
