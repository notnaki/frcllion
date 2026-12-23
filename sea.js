// Low-res canvas scaled up by CSS: sky, water, light rays, fish, drifting game pieces, the robot.
const sea = $sea(), PX = 4;
function $sea() { return document.getElementById("sea").getContext("2d"); }
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const INK = { k: "#0a1020", w: "#f1f4ff", g: "#8794b5", d: "#4b587a", p: "#ff5c8a", r: "#d92f5f", c: "#4ddcf5", b: "#2a86c9", y: "#ffc54d", o: "#ff9350", n: "#6fd3a8", t: "#2f8f72", v: "#a78bfa" };
const ROBOT = [
  "......p.........",
  "......k...kk....",
  "......k..kcck...",
  ".....kkk.kcck...",
  "....kgggkkkk....",
  "....kgwwgk......",
  "....kgwkgk..kk..",
  "....kggggkkkgk..",
  "...kddddddddk...",
  "..kdggggggggdk..",
  ".krrrrrrrrrrrrk.",
  ".krwwrwrwrwwrrk.",
  ".krrrrrrrrrrrrk.",
  "..kkkk....kkkk..",
  ".kdgdk....kdgdk.",
  "..kkk......kkk.."];
const BADGES = [
  ["................", "......kkkk......", ".....kggggk.....", "....kgwwwggk....", "....kgwkkggk....", "....kggkkgdk....", ".....kggddk.....", "......kkkk......", "......kgdk......", "......kwgk......", "......kgdk......", "......kwgk......", "......kgdk......", ".......kk.......", "................", "................"], // bolt
  ["................", "...kk......kk...", "...rr......kk...", "..kkkkkkkkkkkk..", "..knnnnnnnnnnk..", "..knwwwwwwwwtk..", "..knwkwwwwwwtk..", "..kkkkkwwkkktk..", "..knwkwwwwwwtk..", "..knwwwwwwwwtk..", "..kntttttttttk..", "..kddddddddddk..", "..kddddddddddk..", "..kkkkkkkkkkkk..", "................", "................"], // battery
  ["................", "......kkkk......", "..kk.kcccck.kk..", ".kcckccccccckck.", ".kcccccbbccccck.", "..kccbbkkbbcck..", ".kkcbbk..kbbck..", "kcccbk....kbcck.", "kcccbk....kbcck.", ".kkcbbk..kbbckk.", "..kccbbkkbbcck..", ".kcccccbbccccck.", ".kckccccccckcck.", "..kk.kcccck.kk..", "......kkkk......", "................"], // gear
  ["................", "...kkkkkkkkkk...", ".kkkyyyyyywykkk.", ".kykyyyyyywykyk.", ".kykyyyyyywykyk.", ".kykyyyyyywykyk.", "..kkyyyyyywykk..", "...koyyyyyyok...", "....koyyyyok....", ".....kooook.....", "......kook......", "......kook......", ".....kyyyyk.....", "....koooookk....", "....kkkkkkkk....", "................"], // trophy
  [".....kkkk.......", "...kkyywykk.....", "..kyy.kk.kk.....", "..kk...k........", "......kkkkkk....", "....kkoooooookk.", "...koooooooorok.", "..koowwoooooorok", "..koowkoooooroko", ".koooooooooorook", ".kwkwkwkooooorok", ".kkkkkkkoooorok.", ".kwkwkwkooorok..", "..koooooooork...", "...kkkkkkkkk....", "................"], // anglerfish
  [".......yy.......", "..k...kyyk...k..", ".kyk.kywyyk.kyk.", ".kyykkyyyykkyyk.", ".kywyyyyyyyyyyk.", ".kyoyoyyyoyoyok.", ".kkkkkkkkkkkkkk.", "..kpppppppppk...", "..kpwwpppwwpk...", "..kpwkpppwkpk...", "..kpppppppppk...", "..kprkwkwkrpk...", "..krrrrrrrrrk...", "...kkkkkkkkk....", "...kdk...kdk....", "...kkk...kkk...."], // crowned robot
  ["................", "......kkkk......", "....kkggggkk....", "...kggwwwwggk...", "..kgwwwkwwwwgk..", "..kgwwwkwwwwgk..", ".kgwwwwkwwwwwgk.", ".kgwwwwkwwwwwgk.", ".kgwwwwkkkkwwgk.", ".kgwwwwwwwwwwgk.", "..kgwwwwwwwwgk..", "..kgwwwwwwwwgk..", "...kggwwwwggk...", "....kkggggkk....", "......kkkk......", "................"], // clock
];
const PIECES = [
  ["...yy...", "...yy...", "..yyyy..", "..yyyy..", ".yyyyyy.", ".yyyyyy.", "yyyyyyyy", "oooooooo"], // cone
  ["vvvvvvvv", "vwvvvvvv", "vvvvvvvv", "vvvvvvvv", "vvvvvvvv", "vvvvvvvv", "vvvvvvvv", "vvvvvvvv"], // cube
  [".oooooo.", "ooyyyyoo", "oy....yo", "oo....oo", "oo....oo", "oo....oo", "oooooooo", ".oooooo."], // note
  [".g.gg.g.", "gggggggg", ".gg..gg.", "gg....gg", "gg....gg", ".gg..gg.", "gggggggg", ".g.gg.g."], // gear
  ["..yyyy..", ".ywwyyy.", "yywyyyyy", "yyyyyyyy", "yyyyyyyo", "yyyyyyoo", ".yyyyoo.", "..yooo.."], // fuel
];
function paint(ctx, rows, x, y, flip) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = INK[row[i]]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + (flip ? row.length - 1 - i : i), y + j, 1, 1); } } });
}
function drawSprite(canvas, rows) { const c = canvas.getContext("2d"); c.clearRect(0, 0, 16, 16); paint(c, rows, 0, 0); }

function drawSonar(canvas, left, total) {
  const c = canvas.getContext("2d"), col = left <= 5 ? INK.p : INK.c, a = (1 - left / total) * Math.PI * 2 * 5 - Math.PI / 2;
  c.clearRect(0, 0, 36, 36);
  for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
    const d = Math.hypot(x - 17.5, y - 17.5);
    if (d > 17.5) continue;
    let behind = (a - Math.atan2(y - 17.5, x - 17.5)) % (Math.PI * 2); if (behind < 0) behind += Math.PI * 2;
    c.globalAlpha = 1; c.fillStyle = d > 16 ? "#2d5c86" : "#0a1a33"; c.fillRect(x, y, 1, 1);
    c.fillStyle = col;
    if (d <= 16 && behind < 1) { c.globalAlpha = .45 * (1 - behind); c.fillRect(x, y, 1, 1); }
    if (Math.abs(d - 11) < .5) { c.globalAlpha = .3; c.fillRect(x, y, 1, 1); }
  }
  c.globalAlpha = 1; c.font = "16px VT323, monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col;
  c.fillText(Math.ceil(left), 18, 18);
}

let W, H, under = 0, goalUnder = 0, metresNow = 0, metresGoal = 0, glow = 0, glowColor = INK.p, last = 0;
function sinkTo(m, tier) {
  goalUnder = 1; metresGoal = m;
  if (tier >= 0) { glow = 1; glowColor = TIERS[tier].color; }
  if (still) { under = 1; metresNow = m; requestAnimationFrame(frame); }
}
const rnd = (a, b) => a + Math.random() * (b - a);
const specks = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(.2, 1), b: Math.random() }));
const fish = Array.from({ length: 9 }, () => ({ x: Math.random(), y: rnd(.08, .95), v: rnd(3, 9) * (Math.random() < .5 ? -1 : 1), l: Math.round(rnd(5, 10)) }));
const junk = PIECES.map((p, i) => ({ p, x: (i * .23 + .06) % 1, y: rnd(0, 1), v: rnd(.006, .014) }));

const STOPS = [[0, 28, 92, 136], [900, 24, 74, 116], [2200, 16, 47, 84], [4000, 10, 27, 56], [7000, 5, 10, 26]];
function water(m) {
  let i = 1; while (i < STOPS.length - 1 && STOPS[i][0] < m) i++;
  const a = STOPS[i - 1], b = STOPS[i], t = Math.min(1, Math.max(0, (m - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t);
}
const rgb = (c, f = 1) => `rgb(${c.map(v => Math.round(Math.min(255, v * f))).join()})`;

function resize() {
  W = sea.canvas.width = Math.ceil(innerWidth / PX); H = sea.canvas.height = Math.ceil(innerHeight / PX);
  if (still) requestAnimationFrame(frame);
}
function cloud(x, y, s) {
  sea.fillStyle = "#ffffff";
  for (const [a, b, w, h] of [[4, 0, 12, 4], [0, 4, 24, 4], [-6, 8, 38, 4], [14, 2, 7, 3]]) sea.fillRect(Math.round(x + a * s), Math.round(y + b * s), Math.round(w * s), Math.round(h * s));
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0), t = still ? 0 : now / 1000; last = now;
  under += (goalUnder - under) * Math.min(1, dt * 2.2);
  const drop = (metresGoal - metresNow) * Math.min(1, dt * 1.6); metresNow += drop;
  glow = Math.max(0, glow - dt * .35);
  const rush = still ? 0 : drop * .12 + (goalUnder - under) * 2; // scenery scrolls up while sinking

  // sky + waterline slide off the top as `under` goes 0 -> 1
  const line = Math.round(H * .74 * (1 - under) - 6 * under);
  if (line > 0) {
    ["#8fcfe8", "#a3d9ec", "#b7e2f0", "#cbebf4", "#dcf2f7"].forEach((c, i) => { sea.fillStyle = c; const y = Math.floor(line * i / 5); sea.fillRect(0, y, W, line - y); });
    const lift = H * .74 - line;
    cloud((t * 1.5 + W * .3) % (W + 60) - 40, H * .05 - lift, 1.5); cloud((t * .9 + W * .8) % (W + 60) - 40, H * .3 - lift, 1); cloud((t * 1.2 + W * .02) % (W + 60) - 40, H * .5 - lift, 1.2);
  }
  const top = Math.max(0, line), base = water(metresNow), bands = 14;
  for (let i = 0; i < bands; i++) {
    sea.fillStyle = rgb(base, 1.12 - i / bands * .62);
    const y = top + Math.floor((H - top) * i / bands); sea.fillRect(0, y, W, H - y);
  }
  if (line > -4) for (let x = 0; x < W; x += 2) { const y = line + Math.round(Math.sin(x * .12 + t * 1.6) * 1.4); sea.fillStyle = "#e9fbff"; sea.fillRect(x, y, 2, 1); sea.fillStyle = "#5fc3dc"; sea.fillRect(x, y + 1, 2, 2); }

  // light rays, gone by ~3000m
  const light = Math.max(0, 1 - metresNow / 3000) * .07;
  if (light > 0) {
    sea.fillStyle = "#bfeaff"; sea.globalAlpha = light;
    for (let r = 0; r < 5; r++) for (let y = top; y < H; y += 4) {
      const k = (y - top) / H, x = W * (r * .24 + .08) + (r < 3 ? -1 : 1) * k * W * .14 + Math.sin(t * .25 + r) * 5;
      sea.fillRect(Math.round(x / 2) * 2, y, Math.round(W * .03 + k * W * .05), 4);
    }
    sea.globalAlpha = 1;
  }
  for (const s of specks) {
    s.y = (s.y - (dt * .008 * s.s + rush * .004 * s.s) + 10) % 1;
    const y = Math.round(top + s.y * (H - top));
    const lit = metresNow > 3000 && s.b > .75; // bioluminescence
    sea.globalAlpha = lit ? .5 + .5 * Math.sin(t * 2 + s.b * 90) ** 2 : .25 + s.s * .4;
    sea.fillStyle = lit ? (s.b > .87 ? INK.c : INK.n) : "#cfe6ff";
    sea.fillRect(Math.round(s.x * W), y, 1, 1);
  }
  sea.globalAlpha = 1;
  sea.fillStyle = "#07101f";
  for (const f of fish) {
    f.x += f.v * dt / W; if (f.x > 1.1) f.x = -.1; if (f.x < -.1) f.x = 1.1;
    f.y -= rush * .006; if (f.y < -.05) { f.y = 1.05; f.x = Math.random(); }
    const x = Math.round(f.x * W), y = Math.round(top + f.y * (H - top)), dir = Math.sign(f.v), l = f.l;
    if (y < top + 4) continue;
    const px = (i, h) => sea.fillRect(x + dir * i, y - h, 1, h * 2 + 1); // column i from the tail, half-height h
    px(0, 2); px(1, 1); px(2, 0);
    for (let i = 0; i < l; i++) px(3 + i, i === 0 || i === l - 1 ? 0 : i === 1 || i === l - 2 || l < 8 ? 1 : 2);
  }
  // lost game pieces, only once you are underwater
  if (under > .6) for (const j of junk) {
    j.y -= dt * j.v + rush * .005; if (j.y < -.1) { j.y = 1.1; j.x = Math.random(); }
    sea.globalAlpha = .28; paint(sea, j.p, Math.round(j.x * W + Math.sin(t * .6 + j.x * 9) * 3), Math.round(j.y * H));
  }
  sea.globalAlpha = 1;

  // robot: floats at the waterline, then dives and hovers at the side
  const narrow = W < 190, rx = Math.round(W * (narrow ? .5 : .86) - 8 + Math.sin(t * .5) * 3);
  const ry = Math.round((1 - under) * (H * .74 - 11) + under * H * (narrow ? .87 : .56) + Math.sin(t * 1.4) * 2);
  const g = sea.createRadialGradient(rx + 8, ry + 8, 2, rx + 8, ry + 8, 26);
  sea.globalAlpha = Math.min(1, (.12 + glow * .6 + metresNow / 20000) * under); g.addColorStop(0, glow > 0 ? glowColor : INK.p); g.addColorStop(1, "#0000");
  sea.fillStyle = g; sea.fillRect(rx - 20, ry - 20, 56, 56); sea.globalAlpha = 1;
  paint(sea, ROBOT, rx, ry, true);
  if (under > .5) { sea.fillStyle = "#cfeaff"; for (let i = 0; i < 4; i++) { const k = (t * .5 + i / 4) % 1; sea.globalAlpha = 1 - k; sea.fillRect(rx + 8 + Math.round(Math.sin(k * 9 + i) * 3), Math.round(ry - 3 - k * 26), 1 + (i & 1), 1 + (i & 1)); } sea.globalAlpha = 1; }

  if (!still) requestAnimationFrame(frame);
}
addEventListener("resize", resize);
resize();
if (!still) requestAnimationFrame(frame);
