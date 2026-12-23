const $ = id => document.getElementById(id);
const SECONDS = 25, KEY = "frcllion";
const day = dayNumber(), prompts = dailyPrompts(day);
// results: one {tier, text} per finished prompt; tier -1 = ran out of time
let results = [], deadline = 0, ticker = 0, shownAt = 0;

// Private windows can throw on storage; the game still works, it just won't remember.
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.day === day && Array.isArray(s.results)) results = s.results.slice(0, 7); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ day, results })); } catch {} };

const points = r => r.tier < 0 ? 0 : TIERS[r.tier].pts;
const score = () => results.reduce((s, r) => s + points(r), 0);
const metres = n => (n * 10).toLocaleString("en-US") + "m";

function show(id) {
  for (const s of document.querySelectorAll("section")) s.hidden = s.id !== id;
  document.querySelector("main").scrollTop = 0;
}

// ponytail: reloading mid-prompt restarts that prompt's 25s; store the deadline if people abuse it.
function ask() {
  if (results.length >= 7) return finish();
  const i = results.length;
  show("play");
  $("q").textContent = prompts[i].q;
  $("count").textContent = `PROMPT ${i + 1} OF 7`;
  $("pips").replaceChildren(...prompts.map((_, n) => {
    const el = document.createElement("i");
    if (n < i) el.style.background = results[n].tier < 0 ? "#53617f" : TIERS[results[n].tier].color;
    if (n === i) el.className = "now";
    return el;
  }));
  $("depth").textContent = metres(score());
  $("score").textContent = score();
  $("msg").textContent = "";
  $("answer").value = "";
  $("answer").focus();
  deadline = Date.now() + SECONDS * 1000;
  clearInterval(ticker);
  ticker = setInterval(tick, 100);
  tick();
}

function tick() {
  const left = Math.max(0, deadline - Date.now()) / 1000;
  $("bar").style.transform = `scaleX(${left / SECONDS})`;
  $("form").classList.toggle("late", left <= 5);
  drawSonar($("sonar"), left, SECONDS);
  if (!left) settle({ tier: -1, text: "" });
}

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (Date.now() >= deadline) return tick();
  const typed = $("answer").value.trim();
  if (!typed) return;
  const hit = check(prompts[results.length], typed);
  if (hit) return settle(hit);
  $("msg").textContent = `"${typed}" isn't on the list. Try another!`;
  $("answer").select();
  $("form").classList.remove("shake"); void $("form").offsetWidth; $("form").classList.add("shake");
});

function settle(r) {
  clearInterval(ticker);
  results.push(r);
  save();
  const t = TIERS[r.tier];
  $("reveal").style.setProperty("--c", t ? t.color : "#9db1dc");
  $("tier").textContent = t ? t.name : "Time's up";
  $("said").textContent = t ? `“${r.text}”` : "No answer on the board";
  $("pts").textContent = `+${points(r)} PTS`;
  $("sink").textContent = t ? `sink ${metres(t.pts)}` : "holding depth";
  $("line").textContent = t ? t.line : "Robot disabled. It happens to everyone.";
  $("next").textContent = results.length < 7 ? "KEEP DIVING" : "SEE RESULTS";
  drawSprite($("badge"), t ? BADGES[r.tier] : BADGES[6]);
  show("reveal");
  sinkTo(score() * 10, r.tier);
  shownAt = Date.now();
  $("next").focus();
}
// Ignore the held Enter key that submitted the answer.
$("next").addEventListener("click", () => { if (Date.now() - shownAt > 400) ask(); });

function finish() {
  show("done");
  $("doneday").textContent = `FRCLLION #${day} · YOU REACHED`;
  $("total").textContent = metres(score());
  $("tot").textContent = `${score()} of 700 points`;
  $("list").replaceChildren(...results.map((r, i) => {
    const li = document.createElement("li"), t = TIERS[r.tier];
    const q = document.createElement("small"), a = document.createElement("b"), p = document.createElement("b"), d = document.createElement("small");
    q.textContent = prompts[i].q;
    a.textContent = t ? r.text : "No answer";
    const tn = document.createElement("span");
    tn.textContent = t ? t.name + " " : "";
    p.append(tn, `+${points(r)}`);
    p.style.color = t ? t.color : "#9db1dc";
    const deep = prompts[i].a[5];
    if (r.tier < 5) d.textContent = `Deepest: ${deep.slice(0, 3).map(label).join(", ")}`;
    li.append(q, a, p, d);
    return li;
  }));
  countdown();
  setInterval(countdown, 1000);
  $("share").focus({ preventScroll: true });
}

function countdown() {
  if (dayNumber() !== day) { $("timer").textContent = "A new dive is ready. Reload to play."; return; }
  const n = new Date(), s = Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 1000);
  $("timer").textContent = "Next dive in " + [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
}

$("share").addEventListener("click", async () => {
  const squares = results.map(r => ["⬛", "🟫", "🟩", "🟦", "🟨", "🟧", "🟥"][r.tier + 1]).join("");
  const text = `FRCllion #${day}\n${squares}\n${metres(score())} deep, ${score()}/700` + (location.protocol.startsWith("http") ? `\n${location.origin}${location.pathname}` : "");
  try { await navigator.clipboard.writeText(text); $("share").textContent = "COPIED"; }
  catch { prompt("Copy your result:", text); }
  setTimeout(() => $("share").textContent = "SHARE", 1800);
});

$("start").addEventListener("click", () => { sinkTo(score() * 10); ask(); });
if (results.length) $("start").textContent = results.length < 7 ? "RESUME DIVE" : "SEE RESULTS";
if (results.length >= 7) { sinkTo(score() * 10); finish(); }
