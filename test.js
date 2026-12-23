// node test.js
const assert = require("assert");
const { PROMPTS, check, norm, dayNumber, dailyPrompts } = require("./prompts.js");
for (const p of PROMPTS) {
  assert.equal(p.a.length, 6, p.q);
  const seen = new Map();
  p.a.forEach((t, i) => t.forEach(names => names.forEach(n => {
    const k = norm(n);
    assert(k, `empty alias in: ${p.q}`);
    assert(!seen.has(k) || seen.get(k) === names[0], `"${n}" listed twice in: ${p.q}`);
    seen.set(k, names[0]);
    assert.equal(check(p, n)?.tier, i, `"${n}" in: ${p.q}`);
  })));
}
const find = s => PROMPTS.find(p => p.q.includes(s));
const champs = find("won an FRC Championship");
for (const s of ["254", "Team 254", "the cheesy poofs", "254 Cheesy Poofs", "chezy poofs"]) assert.equal(check(champs, s)?.tier, 0, s);
assert.equal(check(champs, "255"), null);
assert.equal(check(find("any season"), "reefscpae")?.text ?? check(find("any season"), "reefscap")?.text, "Reefscape");
assert.equal(check(find("programming language"), "C++").text, "C++");
assert.equal(check(find("programming language"), "c").text, "C");
assert.equal(check(find("programming language"), "C#").text, "C#");
for (const s of ["", "   ", "the", "!!!", "pizza"]) assert.equal(check(champs, s), null, s);
assert.equal(dayNumber(new Date(2026, 11, 23, 23, 59)), 1);
assert.equal(dayNumber(new Date(2027, 0, 1)), 10);
assert.equal(PROMPTS.length % 7, 0, `${PROMPTS.length} prompts: leftovers never get shown`);
const n = PROMPTS.length / 7, cycle = [];
for (let d = 1; d <= n; d++) cycle.push(...dailyPrompts(d));
assert.equal(new Set(cycle).size, PROMPTS.length);
for (let d = 1; d <= 400; d++) {
  const day = dailyPrompts(d);
  assert.equal(day.length, 7);
  assert(day.filter(p => /\(20\d\d\)/.test(p.q)).length <= 2, `day ${d} is too season-heavy`);
}
assert.deepEqual(dailyPrompts(5), dailyPrompts(5));
console.log(`ok: ${PROMPTS.length} prompts, ${PROMPTS.reduce((s, p) => s + p.a.flat().length, 0)} answers`);
