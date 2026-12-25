/* ===== FQCharWin · หน้าต่างตัวละคร (v119 รอบ 1 + v120 รอบ 2: สมุดจากตู้ เศษตั๋ว เลเวล ID ฟาร์มแยกประเภท) =====
   Own art + icons only. State: localStorage "fq_cw".
   Hooks: FQCharWin.open(), .build() -> {id:{hp,atk,def,spd,cr,cd}} for battle opt.build,
          .reward(opt,B,stars) -> html chip after a won fight (drops EXP books, mats, money, farm gear). */
(function () {
  if (window.FQCharWin) return;
  var KEY = "fq_cw";
  var MJ = { acc: "บัญชี", dig: "ธุรกิจดิจิทัล", tour: "ท่องเที่ยว", mkt: "ค้าปลีก", mk: "การตลาด", elec: "อิเล็กทรอนิกส์", it: "ไอที", auto: "ช่างยนต์", arch: "สถาปัตย์" };
  // สมุดภาพ: k = ค่าหลัก (%), sk = โบนัสเมื่อสาขาตรง
  var BOOKS = [
    { id: "b_acc", n: "สมุดบัญชีเล่มแรก", maj: "acc", r: "g", k: "atk", sk: ["cr", .08, "ตรงสาขา: อัตราคริ +8%"], col: "#e9b949" },
    { id: "b_auto", n: "คู่มือช่างฉบับเปื้อนน้ำมัน", maj: "auto", r: "g", k: "hp", sk: ["def", .12, "ตรงสาขา: DEF +12%"], col: "#d0623a" },
    { id: "b_arch", n: "แบบร่างบ้านหลังแรก", maj: "arch", r: "g", k: "def", sk: ["hp", .10, "ตรงสาขา: HP +10%"], col: "#6fa7d8" },
    { id: "b_it", n: "โน้ตโค้ดตอนตีสาม", maj: "it", r: "g", k: "atk", sk: ["cd", .16, "ตรงสาขา: ดาเมจคริ +16%"], col: "#4fd1a5" },
    { id: "b_dig", n: "สเก็ตช์บุ๊กเลเยอร์ที่ 99", maj: "dig", r: "g", k: "atk", sk: ["cd", .16, "ตรงสาขา: ดาเมจคริ +16%"], col: "#c77dff" },
    { id: "b_tour", n: "พาสปอร์ตเล่มแห่งความฝัน", maj: "tour", r: "g", k: "hp", sk: ["spd", 6, "ตรงสาขา: SPD +6"], col: "#3fb6c9" },
    { id: "b_mkt", n: "บันทึกหน้าร้านวันแรก", maj: "mkt", r: "g", k: "hp", sk: ["def", .12, "ตรงสาขา: DEF +12%"], col: "#f0a040" },
    { id: "b_elec", n: "วงจรแรกที่ไม่ช็อต", maj: "elec", r: "g", k: "atk", sk: ["atk", .08, "ตรงสาขา: ATK +8%"], col: "#7fd1ff" },
    { id: "b_mk", n: "แคมเปญแรกที่ปัง", maj: "mk", r: "g", k: "def", sk: ["atk", .08, "ตรงสาขา: ATK +8%"], col: "#ffd166" },
    { id: "r_lead", n: "สมุดพกหัวหน้าห้อง", maj: "*", r: "r", k: "atk", sk: ["atk", .12, "ทุกคน: ATK +12%"], col: "#ff5a66" },
    { id: "r_plan", n: "แฟ้มวางแผนสามปี", maj: "*", r: "r", k: "hp", sk: ["cr", .10, "ทุกคน: อัตราคริ +10%"], col: "#ff7a50" },
    { id: "r_dream", n: "ไดอารี่ความฝันวันจบ", maj: "*", r: "r", k: "def", sk: ["spd", 8, "ทุกคน: SPD +8"], col: "#e8456e" },
    { id: "g_note", n: "สมุดจดเลกเชอร์", maj: "", r: "p", k: "atk", sk: null, col: "#8a8fb0" },
    { id: "g_thin", n: "สมุดเล่มบางไม่มีชื่อ", maj: "", r: "p", k: "hp", sk: null, col: "#8a8fb0" }];
  var KN = { hp: "HP", atk: "ATK", def: "DEF", spd: "SPD", cr: "อัตราคริ", cd: "ดาเมจคริ" };
  var SLOTS = [["หมวก", ["hp"], ["หมวกแก๊ปสีกรม", "หมวกกันน็อกฝึกงาน", "หมวกวันรับเกียรติบัตร"]],
    ["เสื้อ", ["atk"], ["เสื้อช็อปมือสอง", "เสื้อกีฬาสีตัวเก่ง", "เสื้อสูทวันสัมภาษณ์งาน"]],
    ["กางเกง", ["atk", "hp", "def"], ["กางเกงวอร์ม", "กางเกงสแล็กรีดเนี้ยบ", "กางเกงช่างลายพิเศษ"]],
    ["รองเท้า", ["spd", "atk", "hp"], ["รองเท้าผ้าใบขาว", "รองเท้าหนังขัดเงา", "รองเท้าวิ่งรุ่นลิมิเต็ด"]],
    ["ปากกา", ["cr", "cd", "atk"], ["ปากกาลูกลื่นธรรมดา", "ปากกาไฮไลต์สี่สี", "ปากกาหมึกซึมด้ามทอง"]],
    ["หนังสือ", ["def", "hp", "atk"], ["สมุดโน้ตปกอ่อน", "แฟ้มสรุปเลกเชอร์", "ไดอารี่ปกหนังแท้"]]];
  var MAINV = { hp: .04, atk: .04, def: .05, spd: 2, cr: .03, cd: .06 }; // purple at +0
  var SUBV = { hp: .02, atk: .02, def: .025, spd: 1, cr: .015, cd: .03 };
  var RAR = { p: ["ม่วง", "#b48cff", 1, 2, 0], g: ["ทอง", "#f3c45a", 1.3, 3, 1], r: ["แดง", "#ff5a66", 1.6, 4, 2] };
  var FARMN = ["ด่านฟาร์ม 1–2", "ด่านฟาร์ม 1–2", "ด่านฟาร์ม 3–4", "ด่านฟาร์ม 3–4", "ด่านฟาร์ม 5–6", "ด่านฟาร์ม 5–6"];
  var EXPV = { s: 300, m: 1500, l: 6000 }, BEXPV = { s: 300, m: 1500, l: 6000 };
  var ASCM = [[10, 0, 0, 1, 5000], [15, 10, 0, 3, 15000], [0, 20, 8, 6, 40000]]; // a b c boss money
  var BASC = [[8, 10000], [16, 20000], [30, 40000]];
  var EIDO = ["ดาว 1: HP และ ATK +4%", "ดาว 2: HP และ ATK +8%", "ดาว 3: HP และ ATK +12%", "ดาว 4: HP และ ATK +16%", "ดาว 5: HP และ ATK +20%", "ดาว 6: HP และ ATK +24%"];
  var MATN = { a: "เศษพลังใจ", b: "ผลึกพลังใจ", c: "แก่นพลังใจ", boss: "ถ้วยรางวัลบอส", ink: "หมึกพลังใจ", gp: "ชิ้นส่วนเสริม" };
  var fmt = function (k, v) { return k == "spd" ? "+" + Math.round(v * 10) / 10 : "+" + (Math.round(v * 1000) / 10) + "%" };
  var need = function (lv) { return 100 + 25 * lv }; // same curve as battle SYS.need
  var needB = function (lv) { return 200 + 30 * lv };
  var capA = function (a) { return [20, 40, 60, 80][a] };

  function rnd(a) { return a[Math.floor(Math.random() * a.length)] }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null") } catch (e) { } return s }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } }
  function G() { try { return window.__fqG && window.__fqG() } catch (e) { return null } }
  function major() { var g = G(); return (g && g.d && g.d.id) || "acc" }
  function lvKey() { return "fq_lvs_" + major() }
  function LV() { try { return JSON.parse(localStorage.getItem(lvKey()) || "{}") || {} } catch (e) { return {} } }
  function setLV(o) { try { localStorage.setItem(lvKey(), JSON.stringify(o)) } catch (e) { } }
  function progU() { try { var m = JSON.parse(localStorage.getItem("fq-rpg") || "{}"), id = major(), r = m[id != "acc" ? "vnRun_" + id : "accRun"] || {}; return r.u || 0 } catch (e) { return 0 } }
  function storyCap() { return Math.min(60, 3 * (progU() + 1)) }

  var S = null;
  function mkPiece(si, r, lv) {
    var sl = SLOTS[si], main = rnd(sl[1]), g = { u: ++S.uid, si: si, main: main, r: r, lv: 0, sub: [] };
    addSubs(g, RAR[r][3] - 1); while (g.lv < (lv || 0)) grow(g); g.fresh = -1; return g;
  }
  function addSubs(g, n) { var ks = Object.keys(SUBV).filter(function (k) { return k != g.main && !g.sub.some(function (s) { return s[0] == k }) }); while (n-- > 0 && ks.length) { var k = ks.splice(Math.floor(Math.random() * ks.length), 1)[0]; g.sub.push([k, SUBV[k] * (.8 + Math.random() * .4)]) } }
  function grow(g) { g.lv += 4; if (g.sub.length < 4) { addSubs(g, 1); g.fresh = g.sub.length - 1 } else { var k = Math.floor(Math.random() * 4); g.sub[k][1] += SUBV[g.sub[k][0]] * (.8 + Math.random() * .4); g.fresh = k } }
  function mainV(g) { return MAINV[g.main] * RAR[g.r][2] * (1 + g.lv * .12) }
  function upCost(g) { return [1000 * (g.lv / 4 + 1), 2 * (g.lv / 4 + 1)] }
  function init() {
    S = load();
    if (S && S.v == 1) return mig();
    S = { v: 1, uid: 0, money: 20000, exp: { s: 12, m: 4, l: 0 }, bexp: { s: 10, m: 2, l: 0 }, mat: { a: 12, b: 0, c: 0, boss: 1, ink: 8, gp: 10 }, books: {}, gear: [], ch: {}, log: [] };
    S.books.g_note = { lv: 1, asc: 0, xp: 0 }; S.books["b_" + major()] = { lv: 1, asc: 0, xp: 0 };
    for (var i = 0; i < 6; i++) S.gear.push(mkPiece(i, "p", 0));
    mig(); save();
  }
  // ----- v120 round 2 -----
  function gs() { try { return JSON.parse(localStorage.getItem("fq_gacha") || "null") } catch (e) { return null } }
  function gput(s) { try { localStorage.setItem("fq_gacha", JSON.stringify(s)) } catch (e) { } }
  function mig() {
    if (S.id) return; var s = gs(), h = (s && s.hist) || [];
    S.id = { lv: 1, xp: 0 }; S.shard = { big: 0, small: 0 }; S.bp = 0; S.fd = { d: "", n: 0 };
    S.gt = h.reduce(function (m, x) { return Math.max(m, x.t || 0) }, 0); S.lp = (s && s.pts) || 0; save();
  }
  var needID = function (L) { return 50 + 15 * L }, FTIER = [1, 10, 20, 30, 40, 50], FLV = [8, 13, 21, 29, 39, 47];
  function note(t) { if (root) return toast(t); var n = document.querySelectorAll(".fq-cwnote").length; var d = document.createElement("div"); d.className = "fq-cwnote"; d.textContent = t; d.style.cssText = "position:fixed;left:50%;top:" + (14 + n * 46) + "px;transform:translateX(-50%);z-index:2147483646;background:#1d1a3cf0;border:1px solid #f3c45a;color:#ffe7a6;border-radius:10px;padding:8px 16px;font:500 15px Mitr,Sarabun,sans-serif;max-width:92vw;text-align:center;pointer-events:none;transition:opacity .4s"; document.body.appendChild(d); setTimeout(function () { d.style.opacity = 0 }, 2600); setTimeout(function () { d.remove() }, 3100) }
  function giveBook(b) { if (!S.books[b.id]) { S.books[b.id] = { lv: 1, asc: 0, xp: 0 }; return b.n } S.bexp.l += 1; return b.n + " (ซ้ำ → บทสรุปย่อใหญ่)" }
  function idxp(n) {
    var got = []; S.id.xp += n;
    while (S.id.lv < 60 && S.id.xp >= needID(S.id.lv)) {
      S.id.xp -= needID(S.id.lv); S.id.lv++; var L = S.id.lv; S.money += 5000; S.exp.m += 2;
      var s = gs(); if (s) { s.pts = (s.pts || 0) + 60; if (L % 5 == 0) { var k = (L / 5) % 2 ? "stix" : "tix"; s[k] = (s[k] || 0) + 1; got.push(k == "tix" ? "บัตรนัดพิเศษ" : "บัตรนัดเพื่อน") } gput(s); S.lp = s.pts }
      if (L % 5 == 0) S.bexp.s += 3;
      if (L % 10 == 0) { var si = Math.floor(Math.random() * 6); S.gear.push(mkPiece(si, "g", 0)); got.push(SLOTS[si][2][1] + " (ทอง)"); if (FTIER.indexOf(L) > 0) got.push("ปลดฟาร์มขั้น " + (FTIER.indexOf(L) + 1)) }
      note("เลเวล ID " + L + "! ได้เงิน 5,000 · คะแนน 60 · สมุด EXP กลาง 2" + (got.length ? " · " + got.join(" · ") : ""));
    }
  }
  function tick() {
    if (!S) { try { init() } catch (e) { return } }
    var s = gs(); if (!s) return; var ch_ = 0;
    if (typeof s.pts == "number") { if (s.pts > S.lp) { idxp(s.pts - S.lp); ch_ = 1 } if (S.lp != s.pts) { S.lp = (gs() || s).pts; ch_ = 1 } }
    var nw = (s.hist || []).filter(function (h) { return (h.t || 0) > S.gt && h.b != "shop" });
    if (nw.length) {
      var got = []; nw.forEach(function (h) { S.gt = Math.max(S.gt, h.t); if (h.r >= 4) S.shard.big += 15; else S.shard.small += 5; if (h.b == "book" && BK(h.x)) got.push(giveBook(BK(h.x))) /* v124: books come from the book banner */ });
      S.shard.big += Math.floor(S.shard.small / 10); S.shard.small %= 10; ch_ = 1;
      if (got.length) note("ได้สมุดภาพจากตู้: " + got.join(", "));
    }
    if (ch_) { save(); if (root) draw() }
  }
  function farmGo(type, t) {
    var g = G(), gl = window.FQBattleGlue || {}, base = {}, LVL = FLV[t], ep = Math.max(3, Math.round(LVL / 2.6)), MB = (window.FQBattle && FQBattle.MOBG) || [1];
    try { var st = (window.FQSTORIES || {})[major()]; if (gl.baseOpt && g && st) base = gl.baseOpt(g, st, Math.max(g.lv || 0, progU())) } catch (e) { }
    close(); try { if (window.FQMUS) FQMUS.force("battle") } catch (e) { }
    var o = Object.assign({}, base, { mob: { lv: 3 + t, g: Math.floor(Math.random() * MB.length), ep: ep - 1 }, deep: true, ui2: true, epn: ep, cap: Math.min(60, LVL + 3), elv: LVL, lvKey: lvKey(), major: major(), lockLabel: "สุ่มจากตู้", farm: 1, farmType: type, farmTier: t, farmPts: 0, ep: "ฟาร์ม · " + FT.filter(function (f) { return f[0] == type })[0][1] + " ขั้น " + (t + 1) });
    try { if (window.FQGacha) { o.unlocked = FQGacha.owned(); o.bond = FQGacha.bond() } } catch (e) { }
    Promise.resolve(window.FQBattle.start(o)).catch(function () { }).then(function () { try { if (window.FQMUS) FQMUS.force(null) } catch (e) { } V.view = "farm"; open() });
  }
  var FT = [["dia", "ฟาร์มเพชร", "คะแนน (ใช้สุ่มตู้) · ได้วันละ 3 รอบ"], ["exp", "ฟาร์ม EXP", "สมุด EXP ตัวละคร + บทสรุปย่อ"], ["gear", "ฟาร์มอุปกรณ์", "ไอเท็มสวมใส่ ม่วง/ทอง/แดง"], ["asc", "ฟาร์มเลื่อนขั้นตัวละคร", "เศษ/ผลึก/แก่นพลังใจ + ถ้วยรางวัลบอส"], ["book", "ฟาร์มเลื่อนขั้นสมุด", "หมึกพลังใจ + บทสรุปย่อ"]];
  function ch(id) { return S.ch[id] || (S.ch[id] = { asc: 0, book: null, eq: [null, null, null, null, null, null] }) }
  function gOf(u) { for (var i = 0; i < S.gear.length; i++) if (S.gear[i].u == u) return S.gear[i]; return null }
  function ownerOf(u) { for (var id in S.ch) if (S.ch[id].eq.indexOf(u) >= 0) return id; return null }
  function bookOwner(b) { for (var id in S.ch) if (S.ch[id].book == b) return id; return null }
  function bookV(b, o) { var base = b.r == "r" ? (b.k == "def" ? .085 : .07) : b.r == "g" ? (b.k == "def" ? .06 : .05) : (b.k == "def" ? .04 : .035); return base * (1 + (o.lv - 1) * .04 + o.asc * .2) }
  function BK(id) { for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id == id) return BOOKS[i]; return null }

  // ----- roster / art -----
  var HOME = null;
  function homeMajor(id) {
    if (!HOME) { HOME = {}; var F = window.FQSTORIES || {}; Object.keys(F).forEach(function (m) { ((F[m] && F[m].levels) || []).forEach(function (L) { (L.u || []).forEach(function (h) { if (HOME[h] == null) HOME[h] = m }) }) }); ["kor", "pim", "mesa", "khin", "nat", "ton", "win", "fern"].forEach(function (h) { if (!HOME[h]) HOME[h] = "acc" }) }
    return id == "me" ? major() : HOME[id] || "";
  }
  function heroes() { var B = window.FQBattle || {}; return (B.HEROES || []) }
  function hero(id) { var H = heroes(); for (var i = 0; i < H.length; i++) if (H[i].id == id) return H[i]; return null }
  function roster() {
    var own = []; try { own = window.FQGacha ? FQGacha.owned() : [] } catch (e) { }
    var ids = ["me", "kor", "pim", "mesa"].concat(own), out = [];
    ids.forEach(function (id) { if (out.indexOf(id) < 0 && hero(id)) out.push(id) });
    return out;
  }
  function nameOf(id) { if (id == "me") { var g = G(); return (g && g.name) || "คุณ" } var h = hero(id); return h ? h.n : id }
  function kit(id) { var K = (window.FQBattle && FQBattle.K2) || {}; return K[id] || K["me_" + major()] || null }
  var ART = {};
  function body(id) {
    if (id == "me") { var g = G(), I = window.FQIN || {}, tech = ["auto", "elec", "it", "arch"].indexOf(major()) >= 0, f = g && g.g == "f"; return tech ? (f ? I.af : I.am) : (f ? I.cf : I.cm) }
    var C = window.FQCAST || {}; return (C[id] && C[id].src) || (window.FQBIMG || {})[id] || null;
  }
  function face(id) { var k = id == "me" ? ((G() && G().g == "f") ? "me_f" : "me_m") : id; return ART["f_" + k] || (window.FQBIMG || {})["f_" + k] || null }
  function warm(ids) {
    var gl = window.FQBattleGlue, g = G(); if (!gl || !gl.prepArt || !g) return;
    var need = ids.filter(function (id) { return !face(id) }); if (!need.length) return;
    gl.prepArt(g, need).then(function (a) { Object.assign(ART, a); if (root) draw() }).catch(function () { });
  }

  // ----- stats (same formula as battle.js party build) -----
  function bonus(id) {
    var c = ch(id), o = { hp: 0, atk: 0, def: 0, spd: 0, cr: 0, cd: 0 };
    o.hp += c.asc * .05; o.atk += c.asc * .05; o.def += c.asc * .05;
    var b = c.book && BK(c.book), bo = b && S.books[b.id];
    if (b && bo) { o[b.k] += bookV(b, bo); if (b.sk && (b.maj == "*" || b.maj == homeMajor(id))) o[b.sk[0]] += b.sk[1] }
    c.eq.forEach(function (u) { var g = u && gOf(u); if (!g) return; o[g.main] += mainV(g); g.sub.forEach(function (s) { o[s[0]] += s[1] }) });
    return o;
  }
  function stats(id) {
    var h = hero(id) || {}, K = kit(id) || {}, L = LV(), lv = (L[id] && L[id].lv) || 1, g = 1 + .045 * (lv - 1), bn = 0;
    try { bn = Math.min(6, (window.FQGacha ? FQGacha.bond()[id] : 0) || 0) } catch (e) { }
    var kb = 1 + .04 * bn, b = bonus(id);
    var hp0 = K.hp || h.hp || 1000, atk0 = K.atk || h.atk || 500, def0 = K.def || h.def || 400, spd0 = K.spd || h.spd || 100;
    return { lv: lv, star: bn, b: b, HP: Math.round(hp0 * g * kb * (1 + b.hp)), ATK: Math.round(atk0 * g * kb * (1 + b.atk)), DEF: Math.round(def0 * g * (1 + b.def)), SPD: Math.round(spd0 + b.spd), "อัตราคริ": (15 + b.cr * 100).toFixed(1) + "%", "ดาเมจคริ": (50 + b.cd * 100).toFixed(1) + "%" };
  }

  // ----- public hooks -----
  function build() { init(); var o = {}; Object.keys(S.ch).forEach(function (id) { var b = bonus(id); if (b.hp || b.atk || b.def || b.spd || b.cr || b.cd) o[id] = b }); return o }
  function reward(opt, B, stars) {
    init(); var got = [], mob = !!(B && B.mob), farm = opt && opt.farm;
    var add = function (k, n, nm) { if (k == "money") S.money += n; else if (k in S.exp && nm == "e") S.exp[k] += n; else if (nm == "b") S.bexp[k] += n; else S.mat[k] = (S.mat[k] || 0) + n; };
    if (farm && opt.farmType) {
      var t = opt.farmTier || 0, ty = opt.farmType; S.money += 1000 + 500 * t; got.push("เงิน " + (1000 + 500 * t).toLocaleString()); S.mat.gp += 1;
      if (ty == "dia") { var dd = new Date().toDateString(); if (S.fd.d != dd) S.fd = { d: dd, n: 0 }; if (S.fd.n < 3) { S.fd.n++; var p = 40 + 20 * t, s = gs(); if (s) { s.pts = (s.pts || 0) + p; gput(s); S.lp = s.pts } got.push("★ คะแนน " + p + " (วันนี้ " + S.fd.n + "/3)") } else got.push("วันนี้ได้คะแนนครบ 3 รอบแล้ว") }
      if (ty == "exp") { S.exp.s += 3; S.exp.m += t >= 2 ? 2 : 1; S.exp.l += t >= 4 ? 1 : 0; S.bexp.s += 2; S.bexp.m += t >= 2 ? 1 : 0; got.push("สมุด EXP · บทสรุปย่อ") }
      if (ty == "gear") { for (var k = 0; k < (t >= 3 ? 2 : 1); k++) { var rr = t >= 4 ? (Math.random() < .12 ? "r" : "g") : t >= 2 ? (Math.random() < .35 ? "g" : "p") : "p", sj = Math.floor(Math.random() * 6); S.gear.push(mkPiece(sj, rr, 0)); got.push(SLOTS[sj][2][RAR[rr][4]] + " (" + RAR[rr][0] + ")") } }
      if (ty == "asc") { S.mat.a += 3 + t; S.mat.b += t >= 2 ? 2 : 0; S.mat.c += t >= 4 ? 1 : 0; S.mat.boss += t >= 3 ? 1 : 0; got.push("วัสดุเลื่อนขั้นตัวละคร") }
      if (ty == "book") { S.mat.ink += 3 + t; S.bexp.s += 2; got.push("หมึกพลังใจ · บทสรุปย่อ") }
      idxp(20 + 10 * t);
    } else if (farm) {
      var fl = Math.max(1, Math.min(6, (opt.mob && opt.mob.lv ? opt.mob.lv - 2 : 1)));
      var money = 1500 + fl * 700; S.money += money; got.push("เงิน " + money.toLocaleString());
      var r = fl >= 5 ? (Math.random() < .1 ? "r" : "g") : fl >= 3 ? (Math.random() < .35 ? "g" : "p") : "p";
      var si = Math.floor(Math.random() * 6), gp = mkPiece(si, r, 0); S.gear.push(gp); got.push(SLOTS[si][2][RAR[r][4]] + " (" + RAR[r][0] + ")");
      add("s", 2, "e"); add("m", fl >= 3 ? 1 : 0, "e"); add("s", 2, "b"); S.mat.a += 2; S.mat.gp += 2; if (fl >= 3) { S.mat.b += 1; S.mat.ink += 2 } if (fl >= 5) S.mat.c += 1;
      got.push("สมุด EXP · วัสดุ");
    } else if (mob) { S.money += 800; add("s", 2, "e"); S.mat.a += 1; got.push("เงิน 800", "สมุด EXP เล็ก ×2"); }
    else { S.money += 3000; add("m", 2, "e"); add("m", 1, "b"); S.mat.boss += 1; S.mat.b += 2; S.mat.ink += 2; got.push("เงิน 3,000", "สมุด EXP กลาง ×2", "ถ้วยรางวัลบอส"); }
    save();
    return '<span class="pts" style="background:#9fd8ff22;border-color:#9fd8ff;color:#d8f0ff">🎒 ' + got.join(" · ") + '</span>';
  }

  // ----- UI -----
  var CSS = ':host{all:initial;position:fixed;inset:0;z-index:2147483000;color-scheme:dark;--ink:#f1f2ff;--mute:#aab0d6;--line:rgba(255,255,255,.14);--gold:#f3c45a;--red:#ff5a66;--pur:#b48cff;--grey:#9097b5;--sel:#e9ecff;font:15px/1.45 Sarabun,"Noto Sans Thai",system-ui,sans-serif;color:var(--ink)}'
    + '*{box-sizing:border-box;min-width:0}button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'
    + 'h1,.m{font-family:Mitr,Sarabun,sans-serif;font-weight:500;margin:0}'
    + '.scene{position:absolute;inset:0;overflow:hidden;background:radial-gradient(60% 40% at 50% 8%,rgba(160,130,255,.35),transparent 70%),linear-gradient(180deg,#0f0b26 0,#231a52 45%,#3a3474 72%,#5b58a0 100%)}'
    + '.scene i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:.7}'
    + '.floor{position:absolute;left:50%;bottom:-38%;width:170%;height:80%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,#7a74c4 0,#4f4a93 55%,#2b2660 100%);box-shadow:0 -6px 40px rgba(190,170,255,.55),inset 0 10px 30px rgba(255,255,255,.25)}'
    + '.ui{position:absolute;inset:0;display:grid;grid-template-columns:190px minmax(0,1fr) 400px;grid-template-rows:auto minmax(0,1fr);padding:12px 18px 14px}'
    + '.top{grid-column:1/-1;display:flex;align-items:center;gap:12px}'
    + '.crumb b{font:500 17px Mitr,sans-serif}.crumb small{display:block;color:var(--mute);font-size:13px}'
    + '.bar{flex:1;display:flex;gap:10px;overflow-x:auto;padding:6px 4px;scrollbar-width:none}'
    + '.pt{position:relative;flex:none;width:56px;height:56px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.35);background:#2b2560;display:grid;place-items:center;font:500 13px Mitr,sans-serif}'
    + '.pt img{width:100%;height:100%;object-fit:cover;object-position:50% 15%}'
    + '.pt.on{border:3px solid var(--sel);box-shadow:0 0 14px rgba(210,200,255,.8)}'
    + '.pt.lock{background:repeating-linear-gradient(45deg,#4a1828 0 7px,#30101c 7px 14px);border-color:var(--red);font-size:11px;color:#ffc2c8;text-align:center;line-height:1.1}'
    + '.x{width:44px;height:44px;display:grid;place-items:center;font-size:28px;line-height:1;flex:none}'
    + '.cur{display:flex;gap:6px}.cur span{background:rgba(0,0,0,.25);border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:13px;white-space:nowrap}.cur b{color:var(--gold)}'
    + '.menu{display:flex;flex-direction:column;gap:4px;padding-top:20px}'
    + '.menu button{display:flex;align-items:center;gap:10px;padding:8px 8px;border-radius:999px;font:400 16px Mitr,sans-serif;color:#d9dcf5;text-align:left;min-height:46px}'
    + '.menu button svg{width:26px;height:26px;flex:none}.menu button.on{color:var(--gold)}.menu button.on .dot{background:rgba(243,196,90,.18);box-shadow:0 0 0 1px rgba(243,196,90,.6)}'
    + '.dot{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:none}'
    + '.stage{position:relative;display:flex;align-items:flex-end;justify-content:center;min-height:0}'
    + '.stage img{max-height:100%;max-width:100%;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}'
    + '.right{display:flex;flex-direction:column;gap:8px;padding:16px 2px 16px 0;overflow-y:auto;scrollbar-width:thin}'
    + '.nm h1{font-size:28px}.path{display:inline-flex;gap:8px;padding:3px 8px;margin-top:2px;background:linear-gradient(90deg,rgba(255,255,255,.1),transparent);border-radius:4px;font-size:14px}'
    + '.dia{color:var(--gold);font-size:16px;letter-spacing:2px}.dia s{color:#4d4a7a;text-decoration:none}'
    + '.lv{display:flex;align-items:baseline;justify-content:space-between}.lv b{font:500 21px Mitr,sans-serif}.lv b span{color:var(--mute);font-size:15px}'
    + '.lvb{height:3px;background:rgba(255,255,255,.15);border-radius:2px}.lvb i{display:block;height:100%;background:var(--sel);border-radius:2px}'
    + '.seg{display:grid;grid-template-columns:1fr 1fr;background:rgba(0,0,0,.25);border-radius:999px;padding:3px}.seg button{padding:6px;border-radius:999px;color:#d9dcf5;min-height:36px}.seg button.on{background:var(--sel);color:#1d1a3c;font-weight:700}'
    + '.sl{display:flex;align-items:center;gap:10px;padding:6px;border-bottom:1px solid rgba(255,255,255,.07)}.sl:nth-child(odd){background:rgba(255,255,255,.04)}.sl span{flex:1}.sl b{font-weight:600}.sl b.up{color:#7dffa6}.sl em{font-style:normal;color:#7dffa6;font-size:13px}'
    + '.pill{border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:6px 16px;min-height:38px}.pill.gold{background:var(--gold);color:#2a1d00;border-color:var(--gold);font:600 15px Mitr,sans-serif}.pill:disabled{opacity:.4;cursor:not-allowed}'
    + '.lcard{flex:none;min-height:96px;border-radius:6px;position:relative;overflow:hidden;border:2px solid var(--grey);text-align:left;width:100%;background:linear-gradient(120deg,#2b2a50,#16142f)}.lcard.gold{border-color:var(--gold);background:linear-gradient(120deg,#5a4420,#1d1838 70%)}'
    + '.lcard .bk{position:absolute;left:14px;top:12px;width:50px;height:70px;border-radius:3px 7px 7px 3px;background:linear-gradient(90deg,rgba(0,0,0,.35) 0 10%,var(--bc,#8a8fb0) 10%);box-shadow:4px 4px 0 rgba(0,0,0,.35)}'
    + '.lcard .ttl{position:absolute;left:78px;right:10px;bottom:10px;font:500 15px Mitr,sans-serif}.lcard .ttl small{display:block;font:400 13px Sarabun,sans-serif;color:var(--mute)}.lcard .tag{position:absolute;left:78px;top:10px;font-size:12px;padding:1px 8px;border-radius:4px;background:rgba(0,0,0,.4)}'
    + '.box{background:rgba(10,8,34,.5);border:1px solid var(--line);border-radius:10px;padding:10px}'
    + '.books{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.books button{border-radius:8px;padding:6px 4px;background:rgba(255,255,255,.07);border:1px solid var(--line);text-align:center;min-height:52px}.books button:disabled{opacity:.4}.books small{display:block;color:var(--mute);font-size:12px}'
    + '.gear{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.gs{border-radius:8px;padding:6px 4px;background:rgba(255,255,255,.06);border:2px solid var(--c);text-align:center;min-height:58px}.gs small{display:block;color:var(--mute);font-size:12px}.gs .l{color:var(--c);font-weight:700}.gs.on{background:rgba(255,255,255,.16)}.gs.empty{border-style:dashed;color:var(--mute)}'
    + '.sub4{display:grid;gap:4px;margin-top:6px}.sub4 div{display:flex;justify-content:space-between;background:rgba(0,0,0,.3);border-radius:6px;padding:4px 10px}.sub4 div.new{outline:1px solid #7dffa6}.sub4 div.e{color:#6a6f99}'
    + '.ev{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.en{border-radius:10px;padding:8px 6px;text-align:center;background:rgba(255,255,255,.05);border:1px solid var(--line);font-size:13px}.en i{display:block;margin:0 auto 4px;width:40px;height:40px;border-radius:50%;font:500 17px/40px Mitr,sans-serif;font-style:normal;background:#2b2560;color:#6d70a3}.en.on i{background:radial-gradient(circle,#fff6d6,var(--gold));color:#3a2600;box-shadow:0 0 14px rgba(243,196,90,.7)}'
    + '.note{font-size:13px;color:var(--mute)}.src{font-size:13px;color:#9fd8ff}'
    + '.bdet{display:grid;grid-template-columns:58px minmax(0,1fr);gap:12px;align-items:center}.cover{width:58px;height:80px;border-radius:3px 8px 8px 3px;background:linear-gradient(90deg,rgba(0,0,0,.35) 0 9%,var(--bc) 9%);box-shadow:4px 4px 0 rgba(0,0,0,.35)}'
    + '.bgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.bt{position:relative;aspect-ratio:3/4;border-radius:6px;border:2px solid var(--rc);background:rgba(255,255,255,.05);display:grid;place-items:center;padding:0}.bt.on{box-shadow:0 0 0 2px var(--sel)}.bt .cv{width:52%;height:58%;margin-bottom:12px;border-radius:2px 5px 5px 2px;background:linear-gradient(90deg,rgba(0,0,0,.35) 0 12%,var(--bc) 12%)}.bt.no{opacity:.4}.bt.no .cv{filter:grayscale(1)}.bt em{position:absolute;left:0;right:0;bottom:0;font:500 11px Mitr,sans-serif;font-style:normal;background:rgba(10,8,30,.75)}.bt .eqd{position:absolute;top:2px;right:2px;font-size:10px;background:var(--gold);color:#2a1d00;border-radius:4px;padding:0 3px}'
    + '.acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.acts .pill{flex:1 1 auto}'
    + '.bag{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.it{position:relative;border-radius:8px;border:2px solid var(--c);background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(0,0,0,.2));padding:5px 2px;min-height:52px;text-align:center}.it.on{box-shadow:0 0 0 2px var(--sel)}.it b{display:block;color:var(--c)}.it small{display:block;font-size:11px;color:var(--mute)}.it .who{position:absolute;top:-6px;right:-4px;font-size:10px;background:#2b2560;border:1px solid var(--line);border-radius:6px;padding:0 4px}'
    + '.toast{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:#1d1a3cee;border:1px solid var(--gold);color:#ffe7a6;border-radius:10px;padding:8px 16px;font:500 15px Mitr,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s}.toast.on{opacity:1}'
    + '@media(max-width:1000px){.ui{grid-template-columns:62px minmax(0,1fr) 330px;padding:6px 10px}.menu{padding-top:4px}.menu button span:last-child{display:none}.menu button{padding:3px;min-height:42px}.cur{display:none}.crumb small{display:none}.pt{width:44px;height:44px}.nm h1{font-size:22px}}'
    + '@media(max-height:480px){.ui{padding:4px 10px}.right{padding-top:6px}.top{gap:6px}.pt{width:40px;height:40px}}'
    + '@media(max-width:620px){.ui{grid-template-columns:1fr;grid-template-rows:auto auto 34% minmax(0,1fr)}.menu{flex-direction:row;overflow-x:auto;padding:0}.right{padding-top:4px}}';
  var MI = [["dt", "รายละเอียด", '<circle cx="12" cy="7" r="3"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>'],
    ["lv", "เลเวล", '<path d="M12 3l8 8h-5v9H9v-9H4z"/>'],
    ["bk", "สมุดภาพ", '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>'],
    ["gr", "ไอเท็ม", '<path d="M7 4h10l3 5-8 11L4 9z"/>'],
    ["ev", "ปลดดาว", '<path d="M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 17l-5.6 3.2L8 13.8 3 9.5 9.5 9z"/>'],
    ["farm", "ฟาร์ม", '<path d="M4 20l6-14 4 8 2-4 4 10z"/>'],
    ["bag", "คลัง", '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5h6v2"/>']];
  var root = null, host = null, V = { c: 0, view: "dt", seg: "st", bseg: "lv", slot: 0, gsel: null, bsel: null, prev: null };
  function $(s) { return root.querySelector(s) }
  function toast(t) { var e = $(".toast"); if (!e) return; e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("on") }, 1600) }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }

  function draw() {
    var R = roster(); if (V.c >= R.length) V.c = 0;
    var id = R[V.c], c = ch(id), st = stats(id), K = kit(id) || {}, h = hero(id) || {}, hm = homeMajor(id);
    var bk = c.book && BK(c.book), bko = bk && S.books[bk.id], gold = !!bk && bk.r == "g" && bk.maj == hm;
    var cap = Math.min(capA(c.asc), storyCap()), L = LV(), xp = (L[id] && L[id].xp) || 0;
    $("#crumb").textContent = nameOf(id) + (hm ? " · " + (MJ[hm] || hm) : ""); $("#idl").textContent = "ID Lv." + S.id.lv;
    var gq = gs() || {}; $("#cur").innerHTML = '<span>คะแนน <b>' + (gq.pts || 0).toLocaleString() + '</b></span><span>เงิน <b>' + S.money.toLocaleString() + '</b></span>';
    $("#bar").innerHTML = R.map(function (x, i) { var f = face(x); return '<button class="pt' + (i == V.c ? " on" : "") + '" data-c="' + i + '" aria-label="' + esc(nameOf(x)) + '">' + (f ? '<img src="' + f + '" alt="">' : esc(nameOf(x)).slice(0, 2)) + '</button>' }).join("") + '<div class="pt lock" title="ตู้ลิมิเต็ด (เร็วๆ นี้)">หัวหน้า<br>ห้อง</div>';
    $("#menu").innerHTML = MI.map(function (m) { return '<button class="' + (V.view == m[0] ? "on" : "") + '" data-v="' + m[0] + '" aria-label="' + m[1] + '"><span class="dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">' + m[2] + '</svg></span><span>' + m[1] + '</span></button>' }).join("");
    var bsrc = body(id); $("#stage").innerHTML = bsrc ? '<img src="' + bsrc + '" alt="' + esc(nameOf(id)) + '">' : "";
    var head = '<div class="nm"><h1>' + esc(nameOf(id)) + '</h1><div class="path">ธาตุ' + esc(K.el || h.t || "") + (K.role ? " · สาย" + esc(K.role) : "") + '</div></div>'
      + '<div class="dia">' + "★".repeat(st.star) + '<s>' + "★".repeat(6 - st.star) + '</s></div>'
      + '<div class="lv"><b>Lv. ' + st.lv + '<span>/' + cap + '</span></b><span class="note">เลื่อนขั้น ' + c.asc + '/3</span></div><div class="lvb"><i style="width:' + (st.lv / 80 * 100) + '%"></i></div>';
    var body_ = "";
    if (V.view == "dt") {
      var rows = [["HP", "hp"], ["ATK", "atk"], ["DEF", "def"], ["SPD", "spd"], ["อัตราคริ", "cr"], ["ดาเมจคริ", "cd"]];
      body_ = '<div>' + rows.map(function (r) { var b = st.b[r[1]]; return '<div class="sl"><span>' + r[0] + '</span><b class="' + (V.prev && V.prev[r[0]] != st[r[0]] ? "up" : "") + '">' + st[r[0]] + '</b>' + (b ? '<em>' + fmt(r[1], b) + '</em>' : "") + '</div>' }).join("") + '</div>'
        + '<div class="note">ค่าสีเขียว = โบนัสจากสมุดภาพ ไอเท็ม และการเลื่อนขั้น ใช้ในศึกทุกศึก</div>';
      body_ += bk ? '<button class="lcard ' + (gold ? "gold" : "") + '" data-v="bk" style="--bc:' + bk.col + '"><div class="bk"></div><span class="tag">' + (bk.sk ? (gold ? "สกิลทำงาน" : "สาขาไม่ตรง สกิลไม่ทำงาน") : "สมุดทั่วไป") + ' · Lv. ' + bko.lv + '</span><div class="ttl">' + esc(bk.n) + '<small>สมุดภาพ' + (bk.maj ? " · " + MJ[bk.maj] : "") + '</small></div></button>'
        : '<button class="lcard" data-v="bk"><div class="ttl" style="left:16px">ยังไม่ได้ใส่สมุดภาพ<small>กดเพื่อเลือกสมุดจากคลัง</small></div></button>';
    }
    if (V.view == "lv") {
      var full = st.lv >= cap, canAsc = c.asc < 3 && st.lv >= capA(c.asc), m = ASCM[c.asc] || [0, 0, 0, 0, 0];
      var ok = canAsc && S.mat.a >= m[0] && S.mat.b >= m[1] && S.mat.c >= m[2] && S.mat.boss >= m[3] && S.money >= m[4];
      body_ = '<div class="box"><div class="note">' + (full ? (st.lv >= capA(c.asc) && c.asc < 3 ? "ถึงเพดานแล้ว ต้องเลื่อนขั้นก่อน" : st.lv >= 80 ? "เลเวลสูงสุดแล้ว" : "ถึงเพดานตามเนื้อเรื่อง (Lv " + storyCap() + ") เล่นเนื้อเรื่องต่อเพื่อปลด") : "EXP " + xp + " / " + need(st.lv)) + '</div><div class="lvb" style="margin:6px 0 8px"><i style="width:' + (full ? 100 : Math.min(100, xp / need(st.lv) * 100)) + '%;background:var(--gold)"></i></div>'
        + '<div class="books">' + [["s", "เล็ก"], ["m", "กลาง"], ["l", "ใหญ่"]].map(function (k) { return '<button data-x="' + k[0] + '"' + (full || !S.exp[k[0]] ? " disabled" : "") + '>สมุด EXP ' + k[1] + '<small>+' + EXPV[k[0]].toLocaleString() + ' · มี ' + S.exp[k[0]] + '</small></button>' }).join("") + '</div>'
        + '<div class="note" style="margin-top:6px">เลเวลนี้คือเลเวลเดียวกับในศึกของสาขา' + (MJ[major()] || "") + ' ชนะศึกก็ได้ EXP ด้วย</div></div>';
      if (c.asc < 3) body_ += '<div class="box"><b class="m">เลื่อนขั้นที่ ' + (c.asc + 1) + ' (ใช้ได้ตอน Lv ' + capA(c.asc) + ')</b>'
        + [["a", 0], ["b", 1], ["c", 2], ["boss", 3]].filter(function (k) { return m[k[1]] }).map(function (k) { return '<div class="sl"><span>' + MATN[k[0]] + '</span><b>' + S.mat[k[0]] + '/' + m[k[1]] + '</b></div>' }).join("")
        + '<div class="sl"><span>เงิน</span><b>' + m[4].toLocaleString() + '</b></div><div class="note">ผล: HP ATK DEF +5% · เพดานเลเวล ' + capA(c.asc + 1) + ' · รางวัล ' + (c.asc % 2 ? "บัตรนัดพิเศษ (ตู้ลิมิเต็ด)" : "บัตรนัดเพื่อน (ตู้ถาวร)") + ' 1 ใบ</div><div class="acts"><button class="pill gold" id="asc"' + (ok ? "" : " disabled") + '>เลื่อนขั้น</button></div></div>';
    }
    if (V.view == "bk") {
      var sid = V.bsel || c.book || Object.keys(S.books)[0], sb = BK(sid), o = S.books[sid], mine = c.book == sid, ow = bookOwner(sid), works = sb.r == "r" || (sb.r == "g" && sb.maj == hm), bfull = o && o.lv >= capA(o.asc);
      body_ = '<div class="bdet"><div class="cover" style="--bc:' + sb.col + '"></div><div><b class="m" style="color:' + RAR[sb.r][1] + '">' + esc(sb.n) + '</b><div class="note">' + (sb.r == "r" ? "สมุดภาพสีแดง · สกิลทำงานกับทุกคน" : sb.r == "g" ? "สมุดภาพสีทอง · สาขา" + MJ[sb.maj] : "สมุดภาพสีม่วง · ใช้ได้ทุกสาขา") + '</div>'
        + (o ? '<div class="lv"><b style="font-size:17px">Lv. ' + o.lv + '<span>/' + capA(o.asc) + '</span></b><span class="note">' + KN[sb.k] + ' ' + fmt(sb.k, bookV(sb, o)) + '</span></div>' : '<div class="note">ยังไม่มีเล่มนี้</div>')
        + '<div class="src">ได้จาก: ' + "ตู้สมุดภาพลิมิเต็ด" + '</div></div></div>'
        + '<div class="box">' + (sb.sk ? '<div style="' + (works ? "color:#ffe7a6" : "color:var(--grey);text-decoration:line-through") + '">' + sb.sk[2] + '</div><div class="note">' + (works ? (sb.r == "r" ? "สมุดแดง สกิลทำงานเสมอ" : "ตรงสาขากับ" + esc(nameOf(id)) + " สกิลนี้ทำงาน") : "สาขาไม่ตรงกับ" + esc(nameOf(id)) + " ใส่ได้ แต่ได้แค่ค่าพลัง") + '</div>' : '<div class="note">สมุดทั่วไป มีแค่ค่าพลัง ไม่มีสกิล</div>') + '</div>';
      if (o) {
        body_ += '<div class="seg"><button class="' + (V.bseg == "lv" ? "on" : "") + '" data-bs="lv">อัปเลเวล</button><button class="' + (V.bseg == "eq" ? "on" : "") + '" data-bs="eq">' + (mine ? "ใส่อยู่" : "สวมใส่") + '</button></div>';
        if (V.bseg == "lv") body_ += !bfull ? '<div class="note">EXP สมุด ' + o.xp + ' / ' + needB(o.lv) + '</div><div class="books">' + [["s", "เล็ก"], ["m", "กลาง"], ["l", "ใหญ่"]].map(function (k) { return '<button data-bx="' + k[0] + '"' + (!S.bexp[k[0]] ? " disabled" : "") + '>บทสรุปย่อ' + k[1] + '<small>+' + BEXPV[k[0]].toLocaleString() + ' · มี ' + S.bexp[k[0]] + '</small></button>' }).join("") + '</div>'
          : o.asc < 3 ? '<div class="note">ถึงเพดาน Lv ' + capA(o.asc) + ' แล้ว เลื่อนขั้นเพื่อปลดเพดาน (ได้ค่าพลังเพิ่ม)</div><div class="sl"><span>' + MATN.ink + '</span><b>' + S.mat.ink + '/' + BASC[o.asc][0] + '</b></div><div class="sl"><span>เงิน</span><b>' + BASC[o.asc][1].toLocaleString() + '</b></div><div class="acts"><button class="pill gold" id="basc"' + (S.mat.ink >= BASC[o.asc][0] && S.money >= BASC[o.asc][1] ? "" : " disabled") + '>เลื่อนขั้นสมุด</button></div>' : '<div class="note">เลเวลสูงสุดแล้ว</div>';
        else body_ += '<div class="note">' + (mine ? esc(nameOf(id)) + " ใส่เล่มนี้อยู่" : ow ? esc(nameOf(ow)) + " ใส่อยู่ ถ้าใส่ให้" + esc(nameOf(id)) + " จะสลับเล่มกัน" : "ยังไม่มีใครใส่") + '</div><div class="acts">' + (mine ? '<button class="pill" id="bun">ถอดสมุด</button>' : '<button class="pill gold" id="beq">ใส่ให้' + esc(nameOf(id)) + '</button>') + '</div>';
      }
      body_ += '<div class="bgrid">' + BOOKS.map(function (b) { var ob = S.books[b.id], m = b.r == "g" && b.maj == hm; return '<button class="bt' + (b.id == sid ? " on" : "") + (ob ? "" : " no") + '" data-b="' + b.id + '" style="--bc:' + b.col + ';--rc:' + (b.r == "r" ? "#ff5a66" : b.r == "p" ? "var(--pur)" : m ? "var(--gold)" : "var(--grey)") + '" aria-label="' + esc(b.n) + '"><span class="cv"></span>' + (b.id == c.book ? '<span class="eqd">ใส่</span>' : "") + '<em>' + (ob ? "Lv. " + ob.lv : "ยังไม่มี") + '</em></button>' }).join("") + '</div>';
    }
    if (V.view == "gr") {
      var eq = c.eq.map(gOf), cur = eq[V.slot], sel = gOf(V.gsel), g = sel && sel.si == V.slot ? sel : cur || null, Rr = g ? RAR[g.r] : null, gow = g && ownerOf(g.u), uc = g ? upCost(g) : [0, 0];
      var bag = S.gear.filter(function (x) { return x.si == V.slot }).sort(function (a, b) { return RAR[b.r][4] - RAR[a.r][4] || b.lv - a.lv });
      body_ = '<div class="gear">' + SLOTS.map(function (sl, i) { var x = eq[i]; return x ? '<button class="gs' + (i == V.slot ? " on" : "") + '" style="--c:' + RAR[x.r][1] + '" data-g="' + i + '">' + sl[0] + '<small>' + KN[x.main] + '</small><span class="l">+' + x.lv + '</span></button>' : '<button class="gs empty' + (i == V.slot ? " on" : "") + '" style="--c:rgba(255,255,255,.25)" data-g="' + i + '">' + sl[0] + '<small>ว่าง</small><span class="l">+</span></button>' }).join("") + '</div>';
      body_ += g ? '<div class="box"><div class="lv"><b class="m" style="color:' + Rr[1] + ';font-size:15px">' + SLOTS[g.si][2][Rr[4]] + ' +' + g.lv + '</b><span class="note">สี' + Rr[0] + (gow ? " · " + esc(nameOf(gow)) + "ใส่อยู่" : "") + '</span></div>'
        + '<div class="sl"><span>' + KN[g.main] + '</span><b>' + fmt(g.main, mainV(g)) + '</b>' + (g !== cur ? '<span class="note">' + (cur ? "ตอนนี้ " + KN[cur.main] + " " + fmt(cur.main, mainV(cur)) : "ช่องนี้ว่างอยู่") + '</span>' : "") + '</div>'
        + '<div class="sub4">' + [0, 1, 2, 3].map(function (k) { var s = g.sub[k]; return s ? '<div class="' + (k == g.fresh ? "new" : "") + '"><span>' + KN[s[0]] + '</span><span>' + fmt(s[0], s[1]) + '</span></div>' : '<div class="e">ค่ารองว่าง · ปลดตอนอัปถึง +' + (g.lv + 4 * (k - g.sub.length + 1)) + '</div>' }).join("") + '</div>'
        + '<div class="src">ได้จาก: ' + FARMN[g.si] + (g.r == "r" ? " (สีแดงจากด่านยากสุด)" : "") + '</div><div class="acts">' + (g !== cur ? '<button class="pill gold" id="geq">ใส่ให้' + esc(nameOf(id)) + '</button>' : '<button class="pill" id="gun">ถอด</button>')
        + '<button class="pill" id="up"' + (g.lv >= 16 || S.money < uc[0] || S.mat.gp < uc[1] ? " disabled" : "") + '>' + (g.lv >= 16 ? "อัปเต็ม +16" : "อัปไป +" + (g.lv + 4) + " · เงิน " + uc[0].toLocaleString() + " · ชิ้นส่วน " + uc[1]) + '</button>' + (!gow ? '<button class="pill" id="salv">แยกชิ้นส่วน</button>' : "") + '</div></div>'
        : '<div class="box"><b class="m">ช่อง' + SLOTS[V.slot][0] + 'ว่าง</b><div class="note">เลือกของจากกระเป๋าด้านล่าง หาเพิ่มได้จาก' + FARMN[V.slot] + '</div></div>';
      body_ += '<div class="note">' + MATN.gp + ' ' + S.mat.gp + ' · กระเป๋า' + SLOTS[V.slot][0] + ' ' + bag.length + ' ชิ้น</div><div class="bag">' + bag.map(function (x) { var xo = ownerOf(x.u); return '<button class="it' + (x === g ? " on" : "") + '" style="--c:' + RAR[x.r][1] + '" data-u="' + x.u + '"><b>+' + x.lv + '</b><small>' + KN[x.main] + '</small>' + (xo ? '<span class="who">' + esc(nameOf(xo)) + '</span>' : "") + '</button>' }).join("") + '</div>';
    }
    if (V.view == "ev") body_ = '<div class="ev">' + EIDO.map(function (e, i) { return '<div class="en' + (i < st.star ? " on" : "") + '"><i>' + (i + 1) + '</i>' + e.split(": ")[1] + '</div>' }).join("") + '</div><div class="note">ได้ตัวซ้ำจากตู้สุ่ม 1 ตัว = ปลด 1 ดาว (สูงสุด 6) ' + (id == "me" || ["kor", "pim", "mesa"].indexOf(id) >= 0 ? "· ตัวละครนี้ได้จากเนื้อเรื่อง" : "") + '</div>';
    if (V.view == "farm") {
      var dd = new Date().toDateString(), dn = S.fd.d == dd ? S.fd.n : 0;
      body_ = '<div class="box"><div class="lv"><b class="m" style="font-size:17px">เลเวล ID ' + S.id.lv + '</b><span class="note">EXP ' + S.id.xp + ' / ' + needID(S.id.lv) + '</span></div><div class="lvb" style="margin-top:6px"><i style="width:' + Math.min(100, S.id.xp / needID(S.id.lv) * 100) + '%;background:var(--gold)"></i></div><div class="note" style="margin-top:4px">ได้ EXP ID จากคะแนนทุกแต้มที่ได้ และจากฟาร์ม · ปลดฟาร์มขั้นใหม่ทุก 10 เลเวล</div></div>'
        + FT.map(function (f) { return '<div class="box"><b class="m">' + f[1] + '</b><div class="note">' + f[2] + (f[0] == "dia" ? " · วันนี้ " + dn + "/3" : "") + '</div><div class="books" style="grid-template-columns:repeat(6,minmax(0,1fr));margin-top:6px">' + FLV.map(function (lv, t) { var ok = S.id.lv >= FTIER[t]; return '<button data-f="' + f[0] + ':' + t + '"' + (ok ? "" : " disabled") + '>ขั้น ' + (t + 1) + '<small>' + (ok ? "Lv " + lv : "ID " + FTIER[t]) + '</small></button>' }).join("") + '</div></div>' }).join("");
    }
    if (V.view == "bag") body_ = '<div class="box"><b class="m">เศษตั๋ว</b><div class="sl"><span>เศษใหญ่</span><b>' + S.shard.big + ' / 160</b></div><div class="sl"><span>เศษเล็ก (10 = 1 เศษใหญ่)</span><b>' + S.shard.small + '</b></div><div class="note">สุ่มได้ตัวละคร +15 เศษใหญ่ · ได้ของทั่วไป +5 เศษเล็ก · ทุก 10 ครั้งได้สมุดภาพ 1 เล่ม (ทอง 30%)</div><div class="acts"><button class="pill gold" id="xt"' + (S.shard.big >= 160 ? "" : " disabled") + '>แลกบัตรนัดเพื่อน 1 ใบ</button><button class="pill gold" id="xt2"' + (S.shard.big >= 160 ? "" : " disabled") + '>แลกบัตรนัดพิเศษ 1 ใบ</button></div></div><div class="box"><b class="m">คลังของ</b>' + [["เงิน", S.money.toLocaleString()], ["สมุด EXP เล็ก/กลาง/ใหญ่", S.exp.s + " / " + S.exp.m + " / " + S.exp.l], ["บทสรุปย่อ (EXP สมุด) เล็ก/กลาง/ใหญ่", S.bexp.s + " / " + S.bexp.m + " / " + S.bexp.l]].concat(Object.keys(MATN).map(function (k) { return [MATN[k], S.mat[k]] })).map(function (r) { return '<div class="sl"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>' }).join("")
      + '</div><div class="note">ชนะศึกในเนื้อเรื่องได้เงิน สมุด EXP และวัสดุ · ชนะบอสได้ถ้วยรางวัลบอส · ด่านฟาร์มได้ไอเท็มสวมใส่ด้วย</div>';
    $("#right").innerHTML = (V.view == "bk" || V.view == "gr" || V.view == "bag" || V.view == "farm" ? '<div class="nm"><h1 style="font-size:21px">' + esc(nameOf(id)) + ' <span class="note">· ' + { bk: "สมุดภาพ", gr: "ไอเท็ม", bag: "คลัง", farm: "ฟาร์มด่าน" }[V.view] + '</span></h1></div>' : head) + body_;
    V.prev = st;
  }
  function click(e) {
    var t = e.target.closest && e.target.closest("button"); if (!t || t.disabled) return;
    var R = roster(), id = R[V.c], c = ch(id), d = t.dataset;
    if (t.id == "close") return close();
    if (d.c != null) { V.c = +d.c; V.prev = null; V.bsel = null; V.gsel = null }
    else if (d.v) { V.view = d.v; V.bsel = null; V.gsel = null }
    else if (d.x) { var L = LV(), r = L[id] || (L[id] = { lv: 1, xp: 0 }), cap = Math.min(capA(c.asc), storyCap()); S.exp[d.x]--; r.xp = (r.xp || 0) + EXPV[d.x]; var up = 0; while (r.lv < cap && r.xp >= need(r.lv)) { r.xp -= need(r.lv); r.lv++; up++ } if (r.lv >= cap) r.xp = Math.min(r.xp, need(r.lv) - 1); setLV(L); if (up) toast(nameOf(id) + " Lv." + r.lv) }
    else if (t.id == "asc") { var m = ASCM[c.asc]; S.mat.a -= m[0]; S.mat.b -= m[1]; S.mat.c -= m[2]; S.mat.boss -= m[3]; S.money -= m[4]; var tk = c.asc % 2 ? "tix" : "stix"; c.asc++; try { var gs = JSON.parse(localStorage.getItem("fq_gacha") || "null"); if (gs) { gs[tk] = (gs[tk] || 0) + 1; localStorage.setItem("fq_gacha", JSON.stringify(gs)) } } catch (er) { } toast("เลื่อนขั้นสำเร็จ · ได้" + (tk == "tix" ? "บัตรนัดพิเศษ" : "บัตรนัดเพื่อน") + " 1 ใบ") }
    else if (d.b) { V.bsel = d.b }
    else if (d.bs) V.bseg = d.bs;
    else if (d.bx) { var o = S.books[V.bsel || c.book]; if (!o) return; S.bexp[d.bx]--; o.xp += BEXPV[d.bx]; while (o.lv < capA(o.asc) && o.xp >= needB(o.lv)) { o.xp -= needB(o.lv); o.lv++ } if (o.lv >= capA(o.asc)) o.xp = 0 }
    else if (t.id == "basc") { var ob = S.books[V.bsel || c.book]; S.mat.ink -= BASC[ob.asc][0]; S.money -= BASC[ob.asc][1]; ob.asc++ }
    else if (t.id == "bun") { V.bsel = c.book; c.book = null }
    else if (t.id == "beq") { var bid = V.bsel || c.book, other = bookOwner(bid); if (other && other != id) ch(other).book = c.book; c.book = bid }
    else if (d.u) { V.gsel = +d.u; var gg = gOf(V.gsel); if (gg) gg.fresh = -1 }
    else if (d.g != null) { V.slot = +d.g; V.gsel = null }
    else if (t.id == "geq") { var g = gOf(V.gsel), ow = g && ownerOf(g.u); if (!g) return; if (ow && ow != id) ch(ow).eq[V.slot] = c.eq[V.slot]; c.eq[V.slot] = g.u }
    else if (t.id == "gun") { V.gsel = c.eq[V.slot]; c.eq[V.slot] = null }
    else if (t.id == "up") { var s = gOf(V.gsel), gu = s && s.si == V.slot ? s : gOf(c.eq[V.slot]); if (!gu) return; var uc = upCost(gu); S.money -= uc[0]; S.mat.gp -= uc[1]; grow(gu) }
    else if (d.f) { var fp = d.f.split(":"); return farmGo(fp[0], +fp[1]) }
    else if (t.id == "xt" || t.id == "xt2") { if (S.shard.big < 160) return; S.shard.big -= 160; var s2 = gs(); if (s2) { var kk = t.id == "xt" ? "stix" : "tix"; s2[kk] = (s2[kk] || 0) + 1; gput(s2) } toast("แลกตั๋วแล้ว") }
    else if (t.id == "salv") { var gx = gOf(V.gsel); if (!gx || ownerOf(gx.u)) return; S.gear.splice(S.gear.indexOf(gx), 1); S.mat.gp += [2, 5, 10][RAR[gx.r][4]] + gx.lv / 2; V.gsel = null; toast("ได้" + MATN.gp + "คืน") }
    else return;
    save(); draw();
  }
  function open(view) {
    init(); if (typeof view == "string") V.view = view; if (host) return draw();
    host = document.createElement("div"); host.id = "fq-charwin"; root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style>' + CSS + '</style><div class="scene" id="sky"><div class="floor"></div></div><div class="ui"><div class="top"><div class="crumb"><small>รายละเอียดตัวละคร · <span id="idl"></span></small><b id="crumb"></b></div><div class="bar" id="bar"></div><div class="cur" id="cur"></div><button class="x" id="close" aria-label="ปิด">✕</button></div><nav class="menu" id="menu"></nav><section class="stage" id="stage"></section><aside class="right" id="right"></aside></div><div class="toast"></div>';
    var sky = root.getElementById("sky"); for (var i = 0; i < 60; i++) { var d = document.createElement("i"); d.style.left = Math.random() * 100 + "%"; d.style.top = Math.random() * 60 + "%"; d.style.opacity = .3 + Math.random() * .6; sky.appendChild(d) }
    root.addEventListener("click", click);
    document.addEventListener("keydown", key);
    document.body.appendChild(host); V.prev = null; draw(); warm(roster());
  }
  function key(e) { if (e.key == "Escape" && host) close() }
  function close() { if (!host) return; document.removeEventListener("keydown", key); host.remove(); host = null; root = null }
  setInterval(function () { try { tick() } catch (e) { } }, 1500);
  window.FQCharWin = { BOOKS: BOOKS, open: open, close: close, build: build, reward: reward, _S: function () { init(); return S } };
  // button on the episode map, next to "✦ ตู้สุ่ม"
  setInterval(function () {
    var t = document.querySelector(".fq-gachabtn"); if (!t || t.parentNode.querySelector(".fq-cwbtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = t.className.replace("fq-gachabtn", "") + " fq-cwbtn"; b.textContent = "👤 ตัวละคร"; b.onclick = open;
    t.parentNode.insertBefore(b, t.nextSibling);
  }, 400);
})();
