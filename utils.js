/* ============================================================
   ORBIT — utils.js
   Fechas, rachas, cálculo de progreso, id, xp/nivel.
   ============================================================ */

window.HF_UTILS = (function () {

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function toKey(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function todayKey() { return toKey(new Date()); }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  // 0 = Lunes .. 6 = Domingo
  function dow(date) {
    const js = new Date(date).getDay();
    return js === 0 ? 6 : js - 1;
  }

  function isScheduled(habit, date) {
    if (habit.frequency === "weekly") return dow(date) === 0;
    if (habit.frequency === "custom") return (habit.days || []).includes(dow(date));
    return true; // daily
  }

  function isDone(habit, key) {
    return !!(habit.completions && habit.completions[key]);
  }

  function habitStreak(habit, refDate) {
    refDate = refDate || new Date();
    let streak = 0;
    let d = new Date(refDate);
    if (!isDone(habit, toKey(d)) && isScheduled(habit, d)) d = addDays(d, -1);
    let guard = 0;
    while (guard++ < 3650) {
      const key = toKey(d);
      if (!isScheduled(habit, d)) { d = addDays(d, -1); continue; }
      if (isDone(habit, key)) { streak++; d = addDays(d, -1); }
      else break;
    }
    return streak;
  }

  function habitBestStreak(habit) {
    const dates = Object.keys(habit.completions || {}).filter(k => habit.completions[k]).sort();
    if (!dates.length) return 0;
    let best = 0, cur = 0, prev = null;
    for (const key of dates) {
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

  function completionRate(habit, days) {
    days = days || 30;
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

  function totalCompletions(habits) {
    return habits.reduce((sum, h) => sum + Object.values(h.completions || {}).filter(Boolean).length, 0);
  }

  function bestGlobalStreak(habits) {
    return habits.reduce((max, h) => Math.max(max, habitBestStreak(h)), 0);
  }

  function levelFromXp(xp) {
    // curva suave: nivel n requiere 50*n(n+1)/2 xp aprox
    let level = 1;
    while (xp >= level * 60) {
      xp -= level * 60;
      level++;
    }
    return { level, into: xp, need: level * 60 };
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return { title: "Vigilia nocturna", sub: "El sistema sigue girando." };
    if (h < 12) return { title: "Buenos días", sub: "Un nuevo ciclo comienza." };
    if (h < 19) return { title: "Buenas tardes", sub: "Mantén el impulso." };
    return { title: "Buenas noches", sub: "Cierra el ciclo con calma." };
  }

  function angleForTime(time) {
    // Convierte "HH:MM" en ángulo (0-360, 0 = arriba)
    if (!time) return null;
    const [hh, mm] = time.split(":").map(Number);
    const frac = (hh + mm / 60) / 24;
    return frac * 360;
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  return {
    uid, toKey, todayKey, addDays, dow, isScheduled, isDone,
    habitStreak, habitBestStreak, completionRate, totalCompletions,
    bestGlobalStreak, levelFromXp, greeting, angleForTime, clamp,
  };
})();
