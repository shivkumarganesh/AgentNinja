/* Agentic Systems Ninja: shared gamification core. Everything lives in localStorage; no backend. */
(function () {
  const KEY = "ninja-state-v1";
  const BELTS = [
    { name: "White", xp: 0 }, { name: "Yellow", xp: 300 }, { name: "Orange", xp: 800 },
    { name: "Green", xp: 1500 }, { name: "Blue", xp: 2500 }, { name: "Purple", xp: 4000 },
    { name: "Brown", xp: 6000 }, { name: "Black", xp: 9000 }
  ];
  const BADGES = {
    "first-blood": { name: "First Blood", desc: "Answered your first quiz question correctly." },
    "harness-smith": { name: "Harness Smith", desc: "Passed the Harness & Agent Core boss battle." },
    "eval-engineer": { name: "Eval Engineer", desc: "Passed the Evals boss battle." },
    "trifecta-breaker": { name: "Trifecta Breaker", desc: "Scored 100% on a security design review." },
    "marathoner": { name: "Marathoner", desc: "Trained seven days in a row." },
    "boss-slayer": { name: "Boss Slayer", desc: "Passed all seven boss battles." },
    "recall-master": { name: "Recall Master", desc: "Reviewed 100 recall cards." },
    "lab-rat": { name: "Lab Rat", desc: "Completed all six labs." },
    "ninja": { name: "Ninja", desc: "Scored 80% or more on the final exam." }
  };
  const XP = { mcq: 10, tf: 8, recallGood: 5, recallEasy: 8, recallHard: 2, scenario: 30, checkpoint: 50, lab: 100, boss: 200, exam: 300 };

  function today() { return new Date().toISOString().slice(0, 10); }
  function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

  function defaults() {
    return {
      xp: 0, badges: [], streak: 0, lastActive: null, history: {},
      quiz: { answered: {}, correct: 0, total: 0 },
      boss: {}, scenarios: {}, labs: {}, checkpoints: {},
      srs: {}, recallReviews: 0, routine: null, exam: null
    };
  }
  let state = null;
  function load() {
    if (state) return state;
    try { state = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { state = defaults(); }
    return state;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); emit(); }
  function emit() { document.dispatchEvent(new CustomEvent("ninja:change", { detail: state })); }

  function touch() {
    const s = load(), t = today();
    if (s.lastActive !== t) {
      if (s.lastActive && daysBetween(s.lastActive, t) === 1) s.streak += 1;
      else if (!s.lastActive || daysBetween(s.lastActive, t) > 1) s.streak = 1;
      s.lastActive = t;
      if (s.streak >= 7) award("marathoner");
    }
    s.history[t] = s.history[t] || { xp: 0, cards: 0, questions: 0, minutes: 0 };
    return s.history[t];
  }

  function belt(xp) {
    let b = BELTS[0], next = null;
    for (let i = 0; i < BELTS.length; i++) {
      if (xp >= BELTS[i].xp) { b = BELTS[i]; next = BELTS[i + 1] || null; }
    }
    return { current: b, next: next, progress: next ? (xp - b.xp) / (next.xp - b.xp) : 1 };
  }

  function addXP(amount, reason) {
    const s = load(); const h = touch();
    const before = belt(s.xp).current.name;
    s.xp += amount; h.xp += amount;
    save();
    const after = belt(s.xp).current.name;
    toast("+" + amount + " XP" + (reason ? " · " + reason : ""));
    if (after !== before) toast("New belt: " + after + " belt!", "belt");
  }

  function award(id) {
    const s = load();
    if (!BADGES[id] || s.badges.includes(id)) return false;
    s.badges.push(id); save();
    toast("Badge unlocked: " + BADGES[id].name, "badge");
    return true;
  }

  let toastBox = null;
  function toast(msg, kind) {
    if (!toastBox || !document.body.contains(toastBox)) {
      toastBox = document.createElement("div"); toastBox.className = "ninja-toasts"; document.body.appendChild(toastBox);
    }
    const el = document.createElement("div"); el.className = "ninja-toast " + (kind || ""); el.textContent = msg;
    toastBox.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, 2600);
  }

  /* Spaced repetition (SM-2 lite). grade: 0 again, 1 hard, 2 good, 3 easy */
  function srsReview(cardId, grade) {
    const s = load(); const h = touch();
    const c = s.srs[cardId] || { interval: 0, ease: 2.5, reps: 0, due: today(), lapses: 0 };
    if (grade === 0) { c.reps = 0; c.interval = 0; c.lapses += 1; c.ease = Math.max(1.3, c.ease - 0.2); }
    else {
      if (c.reps === 0) c.interval = grade === 1 ? 1 : grade === 2 ? 1 : 3;
      else if (c.reps === 1) c.interval = grade === 1 ? 2 : grade === 2 ? 4 : 7;
      else c.interval = Math.round(c.interval * (grade === 1 ? 1.2 : grade === 2 ? c.ease : c.ease * 1.3));
      c.ease = Math.max(1.3, c.ease + (grade === 3 ? 0.15 : grade === 1 ? -0.15 : 0));
      c.reps += 1;
    }
    const d = new Date(); d.setDate(d.getDate() + c.interval);
    c.due = d.toISOString().slice(0, 10); c.last = today();
    s.srs[cardId] = c; s.recallReviews += 1; h.cards += 1;
    save();
    if (grade === 2) addXP(XP.recallGood, "recall"); else if (grade === 3) addXP(XP.recallEasy, "recall"); else if (grade === 1) addXP(XP.recallHard, "recall");
    if (s.recallReviews >= 100) award("recall-master");
    return c;
  }
  function srsDue(cardIds) {
    const s = load(); const t = today();
    return cardIds.filter(id => { const c = s.srs[id]; return !c || c.due <= t; });
  }

  function markCheckpoint(path, done) {
    const s = load();
    if (done && !s.checkpoints[path]) { s.checkpoints[path] = today(); save(); addXP(XP.checkpoint, "checkpoint complete"); }
    else if (!done && s.checkpoints[path]) { delete s.checkpoints[path]; save(); }
  }
  function markLab(key, done) {
    const s = load();
    if (done && !s.labs[key]) { s.labs[key] = today(); save(); addXP(XP.lab, "lab complete"); if (Object.keys(s.labs).length >= 6) award("lab-rat"); }
    else if (!done && s.labs[key]) { delete s.labs[key]; save(); }
  }

  function reset() { state = defaults(); save(); localStorage.removeItem(KEY); Object.keys(localStorage).filter(k => k.startsWith("ninja-progress:")).forEach(k => localStorage.removeItem(k)); }

  function exportJSON() { return JSON.stringify(load(), null, 2); }
  function importJSON(text) { state = Object.assign(defaults(), JSON.parse(text)); save(); }

  window.Ninja = { KEY, BELTS, BADGES, XP, load, save, touch, belt, addXP, award, toast, srsReview, srsDue, markCheckpoint, markLab, reset, exportJSON, importJSON, today };
  /* Keep the 'ninja' flag for convenience: lets index pages show a small badge in nav. */
  document.addEventListener("ninja:change", () => {
    const b = document.querySelector(".ninja-nav-xp");
    if (b) b.textContent = load().xp + " XP";
  });
})();
