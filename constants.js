/* ============================================================
   ORBIT — constants.js
   Datos estáticos: paleta, categorías, logros, sugerencias.
   ============================================================ */

window.HF_CONST = (function () {

  const STORAGE_KEY = "orbit-habitflow-v2";

  // Colores de hábito (cuerpos celestes)
  const ACCENTS = [
    { name: "Coral",  hex: "#FF8F5E" },
    { name: "Menta",  hex: "#49D3B4" },
    { name: "Violeta",hex: "#A78BFA" },
    { name: "Oro",    hex: "#F4C55B" },
    { name: "Rosa",   hex: "#FF6F91" },
    { name: "Cielo",  hex: "#5EC8FF" },
  ];

  const CATEGORIES = [
    { key: "health",        label: "Salud",        emoji: "💧" },
    { key: "fitness",       label: "Movimiento",   emoji: "🏃" },
    { key: "study",         label: "Estudio",      emoji: "📚" },
    { key: "productivity",  label: "Foco",         emoji: "⚡" },
    { key: "sleep",         label: "Descanso",     emoji: "🌙" },
    { key: "mindfulness",   label: "Mente",        emoji: "🧘" },
    { key: "finance",       label: "Finanzas",     emoji: "💰" },
    { key: "creativity",    label: "Creatividad",  emoji: "🎨" },
    { key: "relationships", label: "Vínculos",     emoji: "🤝" },
    { key: "personal",      label: "Personal",     emoji: "✨" },
  ];

  const SUGGESTED = [
    { name: "Beber agua",       emoji: "💧", category: "health",       time: "" },
    { name: "Leer",             emoji: "📖", category: "study",        time: "21:00" },
    { name: "Meditar",          emoji: "🧘", category: "mindfulness",  time: "07:30" },
    { name: "Entrenar",         emoji: "🏋️", category: "fitness",      time: "18:00" },
    { name: "Caminar",          emoji: "🚶", category: "fitness",      time: "" },
    { name: "Dormir temprano",  emoji: "🌙", category: "sleep",        time: "23:00" },
    { name: "Estudiar",         emoji: "🎓", category: "study",        time: "" },
    { name: "Escribir diario",  emoji: "📝", category: "mindfulness",  time: "22:00" },
    { name: "Ordenar espacio",  emoji: "🧹", category: "personal",     time: "" },
    { name: "Practicar idioma", emoji: "🗣️", category: "study",        time: "" },
    { name: "Ahorrar",          emoji: "💰", category: "finance",      time: "" },
    { name: "Estirar",          emoji: "🤸", category: "fitness",      time: "" },
  ];

  const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
  const WEEKDAYS_FULL = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

  const ACHIEVEMENTS = [
    { id: "first",       name: "Primera luz",     desc: "Completa tu primer hábito",             icon: "✦", check: (c) => c.totalCompletions >= 1 },
    { id: "week",        name: "Semana en órbita", desc: "Una racha de 7 días",                    icon: "☾", check: (c) => c.bestGlobalStreak >= 7 },
    { id: "month",       name: "Ciclo lunar",      desc: "Una racha de 30 días",                   icon: "☀", check: (c) => c.bestGlobalStreak >= 30 },
    { id: "hundred",     name: "Cien impulsos",    desc: "100 hábitos completados en total",       icon: "✺", check: (c) => c.totalCompletions >= 100 },
    { id: "perfectweek", name: "Semana perfecta",  desc: "Todos tus hábitos, 7 días seguidos",      icon: "✷", check: (c) => c.perfectWeek },
    { id: "level5",      name: "Sistema estable",  desc: "Alcanza el nivel 5",                      icon: "◈", check: (c) => c.level >= 5 },
    { id: "constellation", name: "Constelación",   desc: "Ten 5 hábitos activos a la vez",         icon: "✶", check: (c) => c.activeCount >= 5 },
    { id: "night",       name: "Guardián nocturno", desc: "Completa un hábito después de medianoche y antes de las 5am", icon: "✹", check: (c) => c.lateNight },
  ];

  return { STORAGE_KEY, ACCENTS, CATEGORIES, SUGGESTED, WEEKDAYS, WEEKDAYS_FULL, MONTHS, ACHIEVEMENTS };
})();
