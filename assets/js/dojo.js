/* Dojo widgets: quiz, boss battles, recall deck, scenario challenges, routine builder, dashboard.
   Mounts on <div data-dojo="..."> elements. Works with Material's instant navigation. */
(function () {
  const B = () => window.NINJA_BANK;
  const N = () => window.Ninja;
  const timers = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chapter = key => B().chapters.find(c => c.key === key);
  const partOf = key => { const c = chapter(key); return c ? c.part : null; };
  function base() {
    const el = document.querySelector('link[rel="canonical"]');
    if (el) { const u = el.getAttribute("href"); const i = u.indexOf("/dojo/"); if (i > 0) return u.slice(0, i + 1); }
    const p = location.pathname; const i = p.indexOf("/dojo/"); return i >= 0 ? p.slice(0, i + 1) : "/";
  }
  const link = (url, text) => `<a href="${base() + url}">${esc(text)}</a>`;

  /* ---------- Quiz ---------- */
  function mountQuiz(root) {
    const bank = B(), n = N();
    const chapters = bank.chapters.filter(c => bank.questions.some(q => q.ch === c.key && q.type !== "recall"));
    root.innerHTML = `
      <div class="dojo-controls">
        <label>Scope <select class="dq-scope">
          <option value="all">All chapters</option>
          ${bank.parts.map(p => `<option value="part:${p.key}">${esc(p.title)}</option>`).join("")}
          ${chapters.map(c => `<option value="ch:${c.key}">Ch ${c.key}: ${esc(c.title)}</option>`).join("")}
        </select></label>
        <label>Questions <select class="dq-count"><option>5</option><option selected>10</option><option>20</option></select></label>
        <label><input type="checkbox" class="dq-unseen" checked> Prefer questions I have not answered</label>
        <button class="md-button md-button--primary dq-start">Start quiz</button>
      </div>
      <div class="dq-area"></div>`;
    root.querySelector(".dq-start").onclick = () => {
      const scope = root.querySelector(".dq-scope").value, count = +root.querySelector(".dq-count").value;
      const unseen = root.querySelector(".dq-unseen").checked;
      let pool = bank.questions.filter(q => q.type === "mcq" || q.type === "tf");
      if (scope.startsWith("part:")) pool = pool.filter(q => partOf(q.ch) === scope.slice(5));
      if (scope.startsWith("ch:")) pool = pool.filter(q => q.ch === scope.slice(3));
      const answered = n.load().quiz.answered;
      let picked = shuffle(pool);
      if (unseen) picked = picked.filter(q => !answered[q.id]).concat(picked.filter(q => answered[q.id]));
      picked = picked.slice(0, count);
      runQuiz(root.querySelector(".dq-area"), picked, { title: "Quiz" });
    };
  }

  function runQuiz(area, qs, opts) {
    const n = N(); let i = 0, correct = 0, start = Date.now(), timerEl = null, done = false;
    const results = [];
    const finish = () => {
      if (done) return; done = true;
      const pct = qs.length ? Math.round(100 * correct / qs.length) : 0;
      const secs = Math.round((Date.now() - start) / 1000);
      let html = `<div class="dojo-result"><h3>${esc(opts.title)} complete: ${correct}/${qs.length} (${pct}%) in ${Math.floor(secs / 60)}m ${secs % 60}s</h3>`;
      if (opts.boss) {
        const pass = pct >= 80 && secs <= opts.boss.seconds;
        html += pass ? `<p class="dojo-pass">Boss defeated. +${n.XP.boss} XP</p>` : `<p class="dojo-fail">Not this time. You need 80% within ${opts.boss.seconds / 60} minutes. Review the weak chapters below and try again.</p>`;
        if (pass) {
          const s = n.load();
          if (!s.boss[opts.boss.part]) { s.boss[opts.boss.part] = n.today(); n.save(); n.addXP(n.XP.boss, "boss battle: " + opts.boss.title); }
          if (opts.boss.part === "harness") n.award("harness-smith");
          if (opts.boss.part === "evals") n.award("eval-engineer");
          if (Object.keys(n.load().boss).length >= B().parts.length) n.award("boss-slayer");
        }
      }
      const weak = {};
      results.filter(r => !r.ok).forEach(r => { weak[r.q.ch] = (weak[r.q.ch] || 0) + 1; });
      if (Object.keys(weak).length) {
        html += `<p>Revisit: ${Object.keys(weak).map(k => { const c = chapter(k); return c ? link(c.url, "Ch " + k + " " + c.title) : k; }).join(" · ")}</p>`;
        html += `<p>Missed questions were added to your <a href="${base()}dojo/recall/">recall deck</a>.</p>`;
      }
      html += `<button class="md-button dq-again">Another round</button></div>`;
      area.innerHTML = html;
      area.querySelector(".dq-again").onclick = () => { const r = area.closest("[data-dojo]"); if (r.dataset.dojo === "quiz") r.querySelector(".dq-start").click(); else mountBoss(r); };
    };
    const render = () => {
      if (i >= qs.length) return finish();
      const q = qs[i];
      const options = q.type === "tf" ? ["True", "False"] : q.options;
      area.innerHTML = `
        <div class="dojo-card">
          <div class="dojo-meta"><span>Question ${i + 1} of ${qs.length}</span><span>Ch ${esc(q.ch)} · difficulty ${"★".repeat(q.d)}</span>${opts.boss ? '<span class="dq-timer"></span>' : ""}</div>
          <p class="dojo-q">${esc(q.q)}</p>
          <div class="dojo-options">${options.map((o, k) => `<button class="dojo-opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>
          <div class="dojo-explain"></div>
        </div>`;
      timerEl = area.querySelector(".dq-timer");
      area.querySelectorAll(".dojo-opt").forEach(btn => btn.onclick = () => {
        const k = +btn.dataset.k;
        const ok = q.type === "tf" ? ((k === 0) === q.answer) : (k === q.answer);
        const correctIdx = q.type === "tf" ? (q.answer ? 0 : 1) : q.answer;
        area.querySelectorAll(".dojo-opt").forEach((b, idx) => { b.disabled = true; if (idx === correctIdx) b.classList.add("right"); else if (idx === k) b.classList.add("wrong"); });
        results.push({ q, ok });
        const s = n.load(); s.quiz.total += 1; s.quiz.answered[q.id] = ok; n.touch().questions += 1;
        if (ok) { correct++; s.quiz.correct += 1; n.save(); n.addXP((q.type === "tf" ? n.XP.tf : n.XP.mcq) * q.d, "correct answer"); n.award("first-blood"); }
        else { n.save(); if (!s.srs[q.id]) { s.srs[q.id] = { interval: 0, ease: 2.5, reps: 0, due: n.today(), lapses: 1, fromQuiz: true }; n.save(); } }
        area.querySelector(".dojo-explain").innerHTML = `<p class="${ok ? "dojo-pass" : "dojo-fail"}">${ok ? "Correct." : "Not quite."} ${esc(q.explain || "")}</p><button class="md-button md-button--primary dq-next">${i + 1 < qs.length ? "Next" : "Finish"}</button>`;
        area.querySelector(".dq-next").onclick = () => { i++; render(); };
      });
    };
    if (opts.boss) {
      const t = setInterval(() => {
        if (done) return clearInterval(t);
        const left = opts.boss.seconds - Math.floor((Date.now() - start) / 1000);
        if (timerEl) timerEl.textContent = "⏱ " + Math.max(0, Math.floor(left / 60)) + ":" + String(Math.max(0, left % 60)).padStart(2, "0");
        if (left <= 0) { clearInterval(t); finish(); }
      }, 500);
      timers.push(t);
    }
    render();
  }

  /* ---------- Boss battles ---------- */
  function mountBoss(root) {
    const bank = B(), s = N().load();
    root.innerHTML = `<div class="ninja-grid">${bank.parts.map(p => {
      const count = bank.questions.filter(q => partOf(q.ch) === p.key && q.type !== "recall").length;
      const beaten = s.boss[p.key];
      return `<div class="ninja-card dojo-boss ${beaten ? "beaten" : ""}">
        <h3>${beaten ? "🏆 " : "👹 "}${esc(p.title)}</h3>
        <p>${count} questions in the pool. 10 questions, 5 minutes, 80% to pass.</p>
        <p>${beaten ? "Defeated on " + beaten : "Undefeated"}</p>
        <button class="md-button md-button--primary" data-part="${p.key}">${beaten ? "Fight again" : "Fight"}</button>
      </div>`;
    }).join("")}</div><div class="dq-area"></div>`;
    root.querySelectorAll("button[data-part]").forEach(b => b.onclick = () => {
      const part = b.dataset.part;
      const pool = shuffle(bank.questions.filter(q => partOf(q.ch) === part && q.type !== "recall")).slice(0, 10);
      const title = bank.parts.find(p => p.key === part).title;
      root.querySelector(".dq-area").scrollIntoView({ behavior: "smooth", block: "start" });
      runQuiz(root.querySelector(".dq-area"), pool, { title: "Boss battle: " + title, boss: { part, title, seconds: 300 } });
    });
  }

  /* ---------- Recall deck ---------- */
  function recallCards() {
    const bank = B();
    return bank.questions.map(q => {
      if (q.type === "recall") return { id: q.id, ch: q.ch, front: q.q, back: q.a };
      const ans = q.type === "tf" ? (q.answer ? "True" : "False") : q.options[q.answer];
      return { id: q.id, ch: q.ch, front: q.q, back: ans + (q.explain ? " — " + q.explain : ""), quizOnly: true };
    });
  }
  function unlockedCardIds() {
    /* Recall-type cards are always available. Quiz-derived cards enter the deck only once missed in a quiz. */
    const s = N().load();
    return recallCards().filter(c => !c.quizOnly || s.srs[c.id]).map(c => c.id);
  }
  function mountRecall(root) {
    const n = N(), bank = B();
    const cards = recallCards(), byId = Object.fromEntries(cards.map(c => [c.id, c]));
    const render = () => {
      const s = n.load();
      const ids = unlockedCardIds();
      const due = n.srsDue(ids);
      const scope = root.dataset.scope || "all";
      const dueFiltered = scope === "all" ? due : due.filter(id => partOf(byId[id].ch) === scope);
      const learned = ids.filter(id => s.srs[id] && s.srs[id].reps >= 2).length;
      root.innerHTML = `
        <div class="dojo-stats">
          <div><b>${dueFiltered.length}</b><span>due now</span></div>
          <div><b>${ids.length}</b><span>cards in deck</span></div>
          <div><b>${learned}</b><span>learned (2+ reps)</span></div>
          <div><b>${s.recallReviews}</b><span>reviews total</span></div>
        </div>
        <div class="dojo-controls">
          <label>Scope <select class="dr-scope"><option value="all">All</option>${bank.parts.map(p => `<option value="${p.key}" ${scope === p.key ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select></label>
          <button class="md-button md-button--primary dr-start" ${dueFiltered.length ? "" : "disabled"}>Review ${Math.min(dueFiltered.length, 20)} due cards</button>
          <button class="md-button dr-cram">Cram 10 random cards (no scheduling)</button>
        </div>
        <div class="dr-area">${dueFiltered.length ? "" : "<p>Nothing due. Come back tomorrow, take a quiz (misses join the deck), or cram.</p>"}</div>`;
      root.querySelector(".dr-scope").onchange = e => { root.dataset.scope = e.target.value; render(); };
      root.querySelector(".dr-start").onclick = () => review(shuffle(dueFiltered).slice(0, 20).map(id => byId[id]), true);
      root.querySelector(".dr-cram").onclick = () => review(shuffle(ids.filter(id => scope === "all" || partOf(byId[id].ch) === scope)).slice(0, 10).map(id => byId[id]), false);
    };
    const review = (deck, schedule) => {
      const area = root.querySelector(".dr-area"); let i = 0; const n = N();
      const show = () => {
        if (i >= deck.length) { area.innerHTML = `<div class="dojo-result"><h3>Session complete: ${deck.length} cards</h3><button class="md-button dr-back">Back to deck</button></div>`; area.querySelector(".dr-back").onclick = render; return; }
        const c = deck[i]; const ch = chapter(c.ch);
        area.innerHTML = `<div class="dojo-card dojo-flash">
          <div class="dojo-meta"><span>Card ${i + 1} of ${deck.length}</span><span>${ch ? link(ch.url, "Ch " + ch.key + " " + ch.title) : ""}</span></div>
          <p class="dojo-q">${esc(c.front)}</p>
          <p class="dojo-hint">Say the answer out loud or write it down before revealing. That is the active recall.</p>
          <button class="md-button md-button--primary dr-reveal">Reveal</button>
          <div class="dr-answer" hidden><p class="dojo-answer">${esc(c.back)}</p>
            <div class="dojo-grades">
              <button data-g="0" title="Forgot: see again today">Again</button>
              <button data-g="1" title="Recalled with effort">Hard</button>
              <button data-g="2" title="Recalled">Good</button>
              <button data-g="3" title="Trivial">Easy</button>
            </div></div></div>`;
        area.querySelector(".dr-reveal").onclick = e => { e.target.hidden = true; area.querySelector(".dr-answer").hidden = false; };
        area.querySelectorAll(".dojo-grades button").forEach(b => b.onclick = () => {
          const g = +b.dataset.g;
          if (schedule) { n.srsReview(c.id, g); if (g === 0) deck.push(c); }
          else { n.touch().cards += 1; n.save(); if (g >= 2) n.addXP(2, "cram"); }
          i++; show();
        });
      };
      show();
    };
    render();
  }

  /* ---------- Scenario challenges ---------- */
  function mountChallenges(root) {
    const bank = B(), n = N();
    const render = () => {
      const s = n.load();
      root.innerHTML = `<div class="dojo-list">${bank.scenarios.map(sc => {
        const r = s.scenarios[sc.id]; const ch = chapter(sc.ch);
        return `<div class="ninja-card dojo-scn"><h3>${esc(sc.title)} ${r ? `<span class="dojo-score">${r.score}%</span>` : ""}</h3>
          <p>${ch ? link(ch.url, "Ch " + ch.key + ": " + ch.title) : ""}</p>
          <button class="md-button md-button--primary" data-id="${sc.id}">${r ? "Retry" : "Open design review"}</button></div>`;
      }).join("")}</div><div class="ds-area"></div>`;
      root.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => play(bank.scenarios.find(x => x.id === b.dataset.id)));
    };
    const play = sc => {
      const area = root.querySelector(".ds-area"); const opts = shuffle(sc.options.map((o, i) => ({ ...o, i })));
      area.innerHTML = `<div class="dojo-card"><h3>${esc(sc.title)}</h3><p class="dojo-q">${esc(sc.scenario)}</p>
        <p class="dojo-hint">Select every option that materially helps. Wrong picks cost points.</p>
        <div class="dojo-checks">${opts.map(o => `<label><input type="checkbox" data-i="${o.i}"> ${esc(o.t)}</label>`).join("")}</div>
        <button class="md-button md-button--primary ds-submit">Submit review</button><div class="ds-result"></div></div>`;
      area.scrollIntoView({ behavior: "smooth", block: "start" });
      area.querySelector(".ds-submit").onclick = () => {
        const picked = new Set([...area.querySelectorAll("input:checked")].map(c => +c.dataset.i));
        const correct = sc.options.filter(o => o.c).length;
        let hits = 0, misses = 0;
        sc.options.forEach((o, i) => { if (o.c && picked.has(i)) hits++; if (!o.c && picked.has(i)) misses++; });
        const score = Math.max(0, Math.round(100 * (hits - misses) / correct));
        const s = n.load(); const prev = s.scenarios[sc.id];
        s.scenarios[sc.id] = { score, date: n.today() }; n.save();
        if (!prev) n.addXP(Math.round(n.XP.scenario * score / 100), "design review");
        if (score === 100 && sc.ch === "16") n.award("trifecta-breaker");
        area.querySelector(".ds-submit").disabled = true;
        area.querySelectorAll("input").forEach(c => c.disabled = true);
        area.querySelector(".ds-result").innerHTML = `<h4 class="${score >= 80 ? "dojo-pass" : "dojo-fail"}">Score: ${score}%</h4><ul class="dojo-review">${sc.options.map((o, i) => {
          const p = picked.has(i); const cls = o.c ? (p ? "right" : "missed") : (p ? "wrong" : "");
          return `<li class="${cls}"><b>${o.c ? "✔" : "✘"} ${esc(o.t)}</b><br><small>${esc(o.why)}</small></li>`;
        }).join("")}</ul><button class="md-button ds-back">Back to challenges</button>`;
        area.querySelector(".ds-back").onclick = render;
      };
    };
    render();
  }

  /* ---------- Routine builder ---------- */
  function buildRoutine(cfg) {
    const bank = B();
    const units = [];
    const chapters = bank.chapters.filter(c => cfg.goal === "full" || cfg.goal === "interview" ? true : goalChapters(cfg.goal).includes(c.key));
    const skipBasic = cfg.level === "advanced" ? ["1", "2", "9"] : cfg.level === "intermediate" ? ["1"] : [];
    chapters.forEach(c => {
      if (skipBasic.includes(c.key) && cfg.goal === "full") return;
      let min = c.min; if (cfg.level === "advanced") min = Math.round(min * 0.7); if (cfg.level === "beginner") min = Math.round(min * 1.15);
      units.push({ kind: "read", key: c.key, title: "Read Ch " + c.key + ": " + c.title, min, url: c.url });
      if (cfg.includeLabs) {
        const lab = bank.labs.find(l => l.after === c.key);
        if (lab && (cfg.goal === "full" || cfg.goal === "builder" || (cfg.goal === "evals" && lab.key === "L6"))) {
          const parts = Math.ceil(lab.min / Math.max(60, Math.min(cfg.minutes - 15, 120)));
          const each = Math.round(lab.min / parts);
          for (let p = 1; p <= parts; p++) units.push({ kind: "lab", key: lab.key, title: lab.title + (parts > 1 ? ` (part ${p}/${parts})` : ""), min: each, url: lab.url, last: p === parts });
        }
      }
    });
    if (cfg.goal === "full" || cfg.goal === "interview" || cfg.goal === "design-review") units.push({ kind: "exam", key: "exam", title: "Final exam (self-graded)", min: 60, url: "appendix/final-exam/" });

    const days = []; let d = 0; let qi = 0;
    const reserve = Math.max(10, Math.round(cfg.minutes * 0.15));
    const newDay = () => { d++; const day = { n: d, items: [], used: 0, review: (d % 7 === 0) }; days.push(day); return day; };
    let day = newDay();
    while (qi < units.length && d <= 400) {
      const u = units[qi];
      if (day.review) { day.items.push({ kind: "review", title: "Review day: recall deck + retry weakest boss battle", min: Math.max(15, cfg.minutes - reserve), url: "dojo/recall/" }); day.used += cfg.minutes - reserve; day = newDay(); continue; }
      const cap = cfg.minutes - reserve;
      if (day.used + u.min <= cap || day.used === 0) {
        const m = Math.min(u.min, cap);
        day.items.push({ ...u, min: m }); day.used += m;
        if (m < u.min) { units.splice(qi + 1, 0, { ...u, title: u.title + " (cont.)", min: u.min - m }); }
        qi++;
      } else { day = newDay(); }
    }
    days.forEach(day => {
      const readCh = day.items.filter(i => i.kind === "read").map(i => i.key);
      day.items.push({ kind: "recall", title: readCh.length ? "Active recall: quiz on Ch " + readCh.join(", ") + " + due cards" : "Active recall: due cards", min: reserve, url: "dojo/recall/", chapters: readCh });
    });
    return { cfg, days, totalMin: days.reduce((a, x) => a + x.items.reduce((b, i) => b + i.min, 0), 0), created: N().today() };
  }
  function goalChapters(goal) {
    return {
      "design-review": ["1", "3", "4", "5", "6", "7", "8", "15", "16", "17", "R", "18", "23"],
      "evals": ["1", "4", "18", "19", "20", "21", "17", "R"],
      "builder": ["1", "3", "4", "5", "7", "8", "9", "11", "14", "15", "16", "R"],
      "interview": B().chapters.map(c => c.key)
    }[goal] || B().chapters.map(c => c.key);
  }
  function mountRoutine(root) {
    const n = N();
    const render = () => {
      const s = n.load(); const r = s.routine;
      root.innerHTML = `
        <form class="dojo-form">
          <label>Minutes per day <input type="number" name="minutes" min="30" max="600" step="5" value="${r ? r.cfg.minutes : 90}"></label>
          <label>Your level <select name="level">
            <option value="beginner" ${r && r.cfg.level === "beginner" ? "selected" : ""}>Beginner (new to agents)</option>
            <option value="intermediate" ${!r || r.cfg.level === "intermediate" ? "selected" : ""}>Intermediate (shipped an LLM feature)</option>
            <option value="advanced" ${r && r.cfg.level === "advanced" ? "selected" : ""}>Advanced (built agents in production)</option></select></label>
          <label>Goal <select name="goal">
            <option value="full" ${!r || r.cfg.goal === "full" ? "selected" : ""}>Full ninja path (all chapters + labs)</option>
            <option value="interview" ${r && r.cfg.goal === "interview" ? "selected" : ""}>Interview prep (all chapters, no labs)</option>
            <option value="design-review" ${r && r.cfg.goal === "design-review" ? "selected" : ""}>Architect / design review</option>
            <option value="builder" ${r && r.cfg.goal === "builder" ? "selected" : ""}>Builder (harness, tools, RAG + labs)</option>
            <option value="evals" ${r && r.cfg.goal === "evals" ? "selected" : ""}>Eval engineer</option></select></label>
          <label><input type="checkbox" name="includeLabs" ${!r || r.cfg.includeLabs ? "checked" : ""}> Include hands-on labs</label>
          <label>Start date <input type="date" name="start" value="${r ? r.cfg.start : n.today()}"></label>
          <button class="md-button md-button--primary" type="submit">${r ? "Rebuild routine" : "Build my routine"}</button>
          ${r ? '<button class="md-button dj-clear" type="button">Delete routine</button>' : ""}
        </form>
        <div class="dj-plan"></div>`;
      root.querySelector("form").onsubmit = e => {
        e.preventDefault(); const f = new FormData(e.target);
        const cfg = { minutes: +f.get("minutes"), level: f.get("level"), goal: f.get("goal"), includeLabs: !!f.get("includeLabs"), start: f.get("start") || n.today() };
        if (cfg.goal === "interview") cfg.includeLabs = false;
        const routine = buildRoutine(cfg); routine.done = {};
        n.load().routine = routine; n.save(); render();
      };
      const clr = root.querySelector(".dj-clear"); if (clr) clr.onclick = () => { if (confirm("Delete your saved routine?")) { n.load().routine = null; n.save(); render(); } };
      if (r) renderPlan(root.querySelector(".dj-plan"), r);
    };
    const dateOf = (start, i) => { const d = new Date(start + "T00:00:00"); d.setDate(d.getDate() + i); return d; };
    const renderPlan = (el, r) => {
      const todayIdx = Math.max(0, Math.round((new Date(n.today() + "T00:00:00") - new Date(r.cfg.start + "T00:00:00")) / 86400000));
      const doneCount = Object.keys(r.done || {}).length, total = r.days.reduce((a, d) => a + d.items.length, 0);
      const hours = (r.totalMin / 60).toFixed(1);
      el.innerHTML = `<div class="dojo-stats">
          <div><b>${r.days.length}</b><span>days</span></div>
          <div><b>${hours}h</b><span>total</span></div>
          <div><b>${r.cfg.minutes}</b><span>min/day</span></div>
          <div><b>${Math.round(100 * doneCount / total)}%</b><span>complete</span></div></div>
        ${r.days.length > 120 ? '<p class="dojo-fail">This plan is very long. More minutes per day or a narrower goal will keep momentum.</p>' : ""}
        <p>Each day ends with an active-recall block: quiz the chapters you just read, then clear your due cards. Every seventh day is a review day. Finish by <b>${dateOf(r.cfg.start, r.days.length - 1).toDateString()}</b>.</p>
        <div class="dojo-controls"><button class="md-button dj-md">Export Markdown</button><button class="md-button dj-ics">Export calendar (.ics)</button></div>
        <div class="dj-days">${r.days.map((day, di) => {
          const isToday = di === todayIdx; const date = dateOf(r.cfg.start, di);
          const allDone = day.items.every((_, ii) => r.done[di + ":" + ii]);
          return `<details class="dj-day ${isToday ? "today" : ""} ${allDone ? "done" : ""}" ${isToday ? "open" : ""}>
            <summary>Day ${day.n} · ${date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} ${isToday ? "· today" : ""} ${allDone ? "✔" : ""} <span class="dj-min">${day.items.reduce((a, i) => a + i.min, 0)} min</span></summary>
            <ul>${day.items.map((it, ii) => `<li class="kind-${it.kind}"><label><input type="checkbox" data-k="${di}:${ii}" data-kind="${it.kind}" data-key="${it.key || ""}" ${r.done[di + ":" + ii] ? "checked" : ""}> <a href="${base() + (it.kind === "recall" && it.chapters && it.chapters.length ? "dojo/quiz/" : it.url)}">${esc(it.title)}</a> <span class="dj-min">${it.min} min</span></label></li>`).join("")}</ul>
          </details>`;
        }).join("")}</div>`;
      el.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => {
        const s = n.load(); const rr = s.routine; rr.done = rr.done || {};
        if (cb.checked) { rr.done[cb.dataset.k] = n.today(); n.save(); n.addXP(5, "routine item"); if (cb.dataset.kind === "lab") { const item = rr.days[+cb.dataset.k.split(":")[0]].items[+cb.dataset.k.split(":")[1]]; if (item.last !== false) n.markLab(cb.dataset.key, true); } }
        else { delete rr.done[cb.dataset.k]; n.save(); }
        renderPlan(el, n.load().routine);
      });
      el.querySelector(".dj-md").onclick = () => download("agentic-ninja-routine.md", toMarkdown(r), "text/markdown");
      el.querySelector(".dj-ics").onclick = () => download("agentic-ninja-routine.ics", toICS(r), "text/calendar");
    };
    const toMarkdown = r => {
      let out = `# Agentic Systems Ninja routine\n\n${r.cfg.minutes} min/day · ${r.cfg.level} · goal: ${r.cfg.goal} · start ${r.cfg.start}\n\n`;
      r.days.forEach((day, di) => { out += `## Day ${day.n} (${dateOf(r.cfg.start, di).toDateString()})\n\n`; day.items.forEach(it => out += `- [ ] ${it.title} (${it.min} min) — ${base().startsWith("http") ? base() : "https://shivkumarganesh.github.io/agentninja/"}${it.url}\n`); out += "\n"; });
      return out;
    };
    const toICS = r => {
      const pad = x => String(x).padStart(2, "0");
      const fmt = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + "00Z";
      let out = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Agentic Systems Ninja//EN\r\n";
      r.days.forEach((day, di) => {
        const start = dateOf(r.cfg.start, di); start.setHours(9, 0, 0, 0);
        const end = new Date(start.getTime() + day.items.reduce((a, i) => a + i.min, 0) * 60000);
        const desc = day.items.map(it => "- " + it.title + " (" + it.min + " min)").join("\\n");
        out += `BEGIN:VEVENT\r\nUID:ninja-${r.created}-${di}@agentninja\r\nDTSTAMP:${fmt(new Date())}\r\nDTSTART:${fmt(start)}\r\nDTEND:${fmt(end)}\r\nSUMMARY:Agentic Ninja Day ${day.n}\r\nDESCRIPTION:${desc}\r\nEND:VEVENT\r\n`;
      });
      return out + "END:VCALENDAR\r\n";
    };
    const download = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
    render();
  }

  /* ---------- Dashboard ---------- */
  function mountDashboard(root) {
    const n = N(), bank = B();
    const render = () => {
      const s = n.load(); const b = n.belt(s.xp);
      const due = n.srsDue(unlockedCardIds()).length;
      const acc = s.quiz.total ? Math.round(100 * s.quiz.correct / s.quiz.total) : 0;
      const chaptersDone = Object.keys(s.checkpoints).length;
      const r = s.routine; let todayItems = [];
      if (r) { const idx = Math.round((new Date(n.today() + "T00:00:00") - new Date(r.cfg.start + "T00:00:00")) / 86400000); if (r.days[idx]) todayItems = r.days[idx].items.map((it, ii) => ({ ...it, done: !!(r.done || {})[idx + ":" + ii] })); }
      const quests = [
        { t: "Clear your due recall cards (" + due + ")", ok: due === 0, url: "dojo/recall/" },
        { t: "Answer 10 quiz questions", ok: (s.history[n.today()] || {}).questions >= 10, url: "dojo/quiz/" },
        { t: "Complete one chapter checkpoint", ok: Object.values(s.checkpoints).includes(n.today()), url: "plan-48h/" }
      ];
      root.innerHTML = `
        <div class="dojo-belt belt-${b.current.name.toLowerCase()}">
          <div class="dojo-belt-name">${esc(b.current.name)} belt</div>
          <div class="dojo-belt-xp">${s.xp} XP${b.next ? " · " + (b.next.xp - s.xp) + " to " + b.next.name : " · max rank"}</div>
          <div class="ninja-progress"><div class="bar"><div class="fill" style="width:${Math.round(b.progress * 100)}%"></div></div></div>
        </div>
        <div class="dojo-stats">
          <div><b>${s.streak}🔥</b><span>day streak</span></div>
          <div><b>${chaptersDone}/${bank.chapters.length - 1}</b><span>chapter checkpoints</span></div>
          <div><b>${acc}%</b><span>quiz accuracy (${s.quiz.total})</span></div>
          <div><b>${Object.keys(s.boss).length}/${bank.parts.length}</b><span>bosses beaten</span></div>
          <div><b>${Object.keys(s.labs).length}/6</b><span>labs done</span></div>
          <div><b>${due}</b><span>cards due</span></div>
        </div>
        <h3>Today's quests</h3>
        <ul class="dojo-quests">${quests.map(q => `<li class="${q.ok ? "done" : ""}">${q.ok ? "✔" : "○"} <a href="${base() + q.url}">${esc(q.t)}</a></li>`).join("")}</ul>
        ${r ? `<h3>Today's routine</h3>${todayItems.length ? `<ul class="dojo-quests">${todayItems.map(it => `<li class="${it.done ? "done" : ""}">${it.done ? "✔" : "○"} ${esc(it.title)} <span class="dj-min">${it.min} min</span></li>`).join("")}</ul><p>${link("dojo/routine/", "Open the routine to tick items off")}</p>` : `<p>No items scheduled today. ${link("dojo/routine/", "View routine")}</p>`}` : `<p>No routine yet. ${link("dojo/routine/", "Build one from the time you have")}.</p>`}
        <h3>Badges</h3>
        <div class="dojo-badges">${Object.entries(n.BADGES).map(([id, bd]) => `<div class="dojo-badge ${s.badges.includes(id) ? "earned" : ""}" title="${esc(bd.desc)}"><div class="dojo-badge-icon">${s.badges.includes(id) ? "🏅" : "🔒"}</div><div>${esc(bd.name)}</div></div>`).join("")}</div>
        <h3>Belt ladder</h3>
        <div class="dojo-belts">${n.BELTS.map(x => `<span class="belt-chip belt-${x.name.toLowerCase()} ${s.xp >= x.xp ? "earned" : ""}">${x.name} ${x.xp}</span>`).join("")}</div>
        <details class="dojo-data"><summary>Your data (stays in this browser)</summary>
          <div class="dojo-controls"><button class="md-button dd-export">Export progress JSON</button><label class="md-button">Import JSON <input type="file" class="dd-import" accept="application/json" hidden></label><button class="md-button dd-reset">Reset everything</button></div></details>`;
      root.querySelector(".dd-export").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([n.exportJSON()], { type: "application/json" })); a.download = "agentic-ninja-progress.json"; a.click(); };
      root.querySelector(".dd-import").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { n.importJSON(t); n.toast("Progress imported"); render(); } catch (err) { n.toast("Import failed: invalid file"); } }); };
      root.querySelector(".dd-reset").onclick = () => { if (confirm("Reset all XP, badges, recall history and your routine?")) { n.reset(); render(); } };
    };
    render();
    const handler = () => { if (document.body.contains(root)) render(); };
    document.addEventListener("ninja:change", handler);
  }

  /* ---------- Nav badge + mount ---------- */
  function navBadge() {
    const n = N(); if (!n) return;
    const nav = document.querySelector(".md-header__option") || document.querySelector(".md-header__source");
    if (!nav || document.querySelector(".ninja-nav-xp")) return;
    const a = document.createElement("a"); a.className = "ninja-nav-xp"; a.href = base() + "dojo/"; a.title = "Open the Dojo"; a.textContent = n.load().xp + " XP";
    nav.parentNode.insertBefore(a, nav);
  }
  function mountAll() {
    timers.splice(0).forEach(clearInterval);
    if (!window.NINJA_BANK || !window.Ninja) return;
    navBadge();
    document.querySelectorAll("[data-dojo]").forEach(el => {
      const kind = el.dataset.dojo;
      try {
        if (kind === "quiz") mountQuiz(el); else if (kind === "boss") mountBoss(el); else if (kind === "recall") mountRecall(el);
        else if (kind === "challenges") mountChallenges(el); else if (kind === "routine") mountRoutine(el); else if (kind === "dashboard") mountDashboard(el);
      } catch (e) { el.innerHTML = "<p>Could not load this widget: " + esc(e.message) + "</p>"; console.error(e); }
    });
  }
  if (typeof document$ !== "undefined") document$.subscribe(mountAll); else document.addEventListener("DOMContentLoaded", mountAll);
})();
