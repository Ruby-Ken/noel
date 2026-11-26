/* =====================================================
   THIỆP GIÁNG SINH 圣诞贺卡 – script.js
   Chỉ cần sửa phần "CHỈNH Ở ĐÂY". Mỗi câu có 2 dòng: vi (Việt) và zh (Trung).
   {name} = tên người mở thiệp.
   ===================================================== */

/* ====== CHỈNH Ở ĐÂY ====== */
const SENDER = "WynN";              // người gửi, hiện ở cuối thiệp

const WISHES = [
  { vi: "Giáng sinh này, chúc {name} luôn bình an, ấm áp và thật nhiều niềm vui.",
    zh: "圣诞快乐！愿{name}平安喜乐，温暖常伴。" },
  { vi: "Mong mọi điều {name} ước sẽ thành hiện thực, và năm mới mang đến thật nhiều may mắn.",
    zh: "愿{name}心想事成，新的一年好运连连。" },
  { vi: "Chúc {name} luôn có người thương ở bên và những bữa ăn ngon cùng nhau 🎄",
    zh: "祝{name}身边永远有爱你的人，一起享受每一顿美味 🎄" }
];
const THANKS = {
  vi: "Cảm ơn {name} đã mở thiệp nha! Chúc bạn một mùa Giáng sinh thật vui, thật nhiều quà 🎁",
  zh: "谢谢{name}打开贺卡！祝你圣诞快乐，礼物多 🎁"
};

/* Hộp nhận điều ước + biết ai đã mở thiệp (qua Google Form). Để url = "" thì tắt cả hai. */
const FORM = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLSfeKFmD9EdPQ5pwySygNFPKTO6CN5Cyq2t6TdrTRNpa1GLffw/formResponse",
  nameField: "entry.2083996711",
  wishField: "entry.76369999",
  logOpen: true
};

const FLYERS = ["🎅", "⭐"];                // nhãn bay (tối đa 4): emoji hoặc ảnh, vd "assets/stickers/gau.png"; [] = tắt
const BG_IMAGE   = "";                     // ảnh nền, vd "assets/images/nen.jpg"
const MUSIC_FILE = "";                     // nhạc riêng, vd "assets/music/jingle.mp3"; trống = Jingle Bells tự tạo
const TREE_TEXT  = "MERRY CHRISTMAS 圣诞快乐";  // chữ tạo nên cây thông (nối thêm tên người mở)
const TREE_SPEED = 0.25;                   // tốc độ chữ bay tụ lại: nhỏ = chậm
const TREE_SHOW_MS = 7000;                 // ngắm cây bao lâu (ms) rồi tự lướt xuống thiệp
const HOLD_MS    = 1400;                   // thời gian giữ tay để mở
const TAP_EMOJI  = ["❄️","⭐","🎁","💖","🔔","✨"];
/* ========================= */

const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cover = $('cover'), inside = $('inside'), nameIn = $('name'), holdBtn = $('hold'), bar = $('bar');
let userName = "", opened = false;
const fill = s => s.replace(/{name}/g, userName);

if (BG_IMAGE) document.querySelector('.sky').style.background =
  `linear-gradient(180deg,#0b1d3aaa,#0f2a24aa 55%,#17463baa),url("${BG_IMAGE}") center/cover no-repeat`;

/* ===== 1. HIỆU ỨNG NỀN: tuyết, sao, pháo hoa, pháo giấy ===== */
const cv = $('fx'), cx = cv.getContext('2d');
let W, H, starsOn = false;
const flakes = [], stars = [], parts = [], conf = [], rockets = [];

function size(){
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildLights();
}
for (let i = 0; i < (reduce ? 25 : 110); i++)
  flakes.push({x:Math.random()*innerWidth, y:Math.random()*innerHeight, r:rand(1,3.6), v:rand(.4,1.5), w:Math.random()*6});
for (let i = 0; i < 70; i++)
  stars.push({x:Math.random()*innerWidth, y:Math.random()*innerHeight*.7, r:rand(1,2.4), sp:rand(.6,2), ph:Math.random()*6});

function spark(x, y, o){
  const p = {x, y, vx:0, vy:0, g:.04, drag:.98, life:40, s:2.5, c:'#f2c14e', ...o};
  p.max = p.life; parts.push(p);
}
function burst(x, y, n = 16){
  for (let i = 0; i < n; i++){
    const a = rand(0, 6.28), s = rand(1, 4.5);
    spark(x, y, {vx:Math.cos(a)*s, vy:Math.sin(a)*s, life:rand(30,55), c:pick(['#f2c14e','#fff','#ff7a90','#9be7ff'])});
  }
}
function confetti(n = 120){
  const cols = ['#c8102e','#f2c14e','#fff8ec','#2e9e6b','#4aa8ff'];
  for (let i = 0; i < n; i++)
    conf.push({x:W/2, y:H*.55, vx:rand(-8,8), vy:rand(-15,-4), rot:rand(0,6), vr:rand(-.3,.3), c:pick(cols), life:140});
}
function launch(){ rockets.push({x:rand(W*.15, W*.85), y:H, vy:-rand(9,12), ty:rand(H*.15, H*.42), hue:rand(0,360)}); }
function explode(x, y, hue){
  for (let i = 0; i < 90; i++){
    const a = rand(0, 6.28), s = rand(1, 5.8);
    spark(x, y, {vx:Math.cos(a)*s, vy:Math.sin(a)*s, g:.045, drag:.985, life:rand(55,95), s:2.2, c:`hsl(${hue+rand(-25,25)},100%,65%)`});
  }
}
function fireworks(list){ if (!reduce) list.forEach(d => setTimeout(launch, d)); }
function finale(){ if (!reduce){ confetti(90); fireworks([0, 400, 800, 1300]); } }

function loop(t){
  cx.clearRect(0, 0, W, H);
  if (starsOn){
    cx.fillStyle = '#fff';
    stars.forEach(s => { cx.globalAlpha = .25 + .75*Math.abs(Math.sin(t/700*s.sp + s.ph)); cx.fillRect(s.x, s.y, s.r, s.r); });
  }
  const pr = $('letter').classList.contains('reveal') ? document.querySelector('.paper').getBoundingClientRect() : null;
  cx.fillStyle = '#fff';
  flakes.forEach(f => {
    f.y += f.v; f.w += .02; f.x += Math.sin(f.w) * .5;
    if (f.y > H){ f.y = -5; f.x = Math.random()*W; }
    if (pr && f.x > pr.left-4 && f.x < pr.right+4 && f.y > pr.top-4 && f.y < pr.bottom+4) return;   // tuyết không đè lên chữ
    cx.globalAlpha = .45 + f.r/7;
    cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill();
  });
  for (let i = conf.length-1; i >= 0; i--){
    const c = conf[i]; c.vy += .35; c.vx *= .99; c.x += c.vx; c.y += c.vy; c.rot += c.vr;
    if (--c.life <= 0){ conf.splice(i,1); continue; }
    cx.save(); cx.globalAlpha = Math.min(1, c.life/40); cx.translate(c.x, c.y); cx.rotate(c.rot);
    cx.fillStyle = c.c; cx.fillRect(-4, -2, 8, 4); cx.restore();
  }
  for (let i = rockets.length-1; i >= 0; i--){
    const r = rockets[i]; r.y += r.vy;
    spark(r.x, r.y, {vx:rand(-.3,.3), vy:1, g:0, life:18, s:1.8, c:'#fff3c4'});
    if (r.y <= r.ty){ explode(r.x, r.y, r.hue); rockets.splice(i,1); }
  }
  cx.globalCompositeOperation = 'lighter';
  for (let i = parts.length-1; i >= 0; i--){
    const p = parts[i]; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy;
    if (--p.life <= 0){ parts.splice(i,1); continue; }
    const a = p.life/p.max; cx.globalAlpha = a; cx.fillStyle = p.c;
    cx.beginPath(); cx.arc(p.x, p.y, p.s*a + .5, 0, 7); cx.fill();
  }
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
  requestAnimationFrame(loop);
}

function buildLights(){
  const box = $('lights'), cols = ['#ff3b5c','#f2c14e','#38d9a9','#4aa8ff','#ff9f43'];
  box.innerHTML = '';
  for (let i = 0; i < Math.ceil(W/34); i++){
    const b = document.createElement('i'); b.className = 'bulb';
    b.style.left = (i*34 + 10) + 'px'; b.style.top = (8 + Math.sin(i*.75)*7) + 'px';
    b.style.setProperty('--c', cols[i % cols.length]); b.style.setProperty('--d', (i % 7) * .22 + 's');
    box.appendChild(b);
  }
}
size(); addEventListener('resize', size); requestAnimationFrame(loop);

/* ===== 2. NHẬP TÊN + GIỮ TAY ĐỂ MỞ THIỆP ===== */
const qs = new URLSearchParams(location.search).get('to');     // link dạng ?to=Lan
if (qs) nameIn.value = qs.slice(0,24);

function checkName(){
  const ok = nameIn.value.trim().length > 0, h = $('hint').children;
  holdBtn.disabled = !ok;
  h[0].textContent = ok ? "Giữ ngón tay vào cây thông để mở thiệp" : "Nhập tên trước nhé";
  h[1].textContent = ok ? "按住圣诞树，打开贺卡" : "请先输入你的名字";
}
nameIn.addEventListener('input', checkName); checkName();

let raf = 0, t0 = 0;
function frame(now){
  const p = Math.min((now - t0) / HOLD_MS, 1), a = p * 5;
  bar.style.strokeDashoffset = 408 * (1 - p);
  cover.style.setProperty('--p', p.toFixed(3));
  holdBtn.style.setProperty('--sx', rand(-a, a) + 'px'); holdBtn.style.setProperty('--sy', rand(-a, a) + 'px');
  if (!reduce){
    const r = holdBtn.getBoundingClientRect(), mx = r.left + r.width/2, my = r.top + r.height/2;
    for (let i = 0; i < 1 + p*3; i++){
      const ang = rand(0, 6.28);
      spark(mx + Math.cos(ang)*62, my + Math.sin(ang)*62, {vx:Math.cos(ang)*rand(.5,2.5), vy:Math.sin(ang)*rand(.5,2.5) - .5, g:0, life:rand(25,45), c:pick(['#f2c14e','#ff4d6d','#fff'])});
    }
  }
  if (p >= 1) return openCard();
  raf = requestAnimationFrame(frame);
}
function startHold(e){
  if (holdBtn.disabled || opened) return;
  if (e.type === 'keydown' && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return;
  prepAudio();                              // mở khoá âm thanh ngay lúc chạm (iPhone bắt buộc)
  holdBtn.classList.add('pressing');
  if (navigator.vibrate) navigator.vibrate(15);
  t0 = performance.now(); raf = requestAnimationFrame(frame);
}
function stopHold(){
  if (opened) return;
  cancelAnimationFrame(raf);
  holdBtn.classList.remove('pressing'); bar.style.strokeDashoffset = 408;
  cover.style.setProperty('--p', 0); holdBtn.style.setProperty('--sx', '0px'); holdBtn.style.setProperty('--sy', '0px');
}
holdBtn.addEventListener('pointerdown', startHold);
['pointerup','pointerleave','pointercancel'].forEach(ev => holdBtn.addEventListener(ev, stopHold));
holdBtn.addEventListener('keydown', startHold);
holdBtn.addEventListener('keyup', stopHold);
holdBtn.addEventListener('contextmenu', e => e.preventDefault());

/* ===== 3. MỞ THIỆP → CÂY THÔNG CHỮ → TỰ LƯỚT XUỐNG LỜI CHÚC ===== */
function openCard(){
  opened = true; userName = nameIn.value.trim();
  if (navigator.vibrate) navigator.vibrate([30,40,60]);
  cover.classList.add('open'); inside.classList.add('show');
  ['music','lights'].forEach(id => $(id).classList.add('show'));
  $('sleigh').classList.add('fly'); starsOn = true;
  $('toVi').textContent = "Gửi " + userName + " 💌";
  $('toZh').textContent = "致 " + userName;
  $('thanksVi').textContent = fill(THANKS.vi); $('thanksZh').textContent = fill(THANKS.zh);
  $('sign').textContent = "— " + SENDER;
  logOpen(); initTree(); startMusic(); startFlyers();
  if (!reduce){ confetti(140); fireworks([0, 300, 650, 1000, 1400]); }
  setTimeout(() => $('down').classList.add('show'), Math.max(0, TREE_SHOW_MS - 1200));
  setTimeout(goLetter, TREE_SHOW_MS);
  $('down').onclick = goLetter;             // bấm mũi tên để lướt sớm
  setTimeout(() => cover.style.display = 'none', 1500);
}

/* Cây thông bằng chữ: chữ bay lơ lửng rồi tụ lại thành hình cây */
function initTree(){
  const c = $('tree'), g = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
  const w = c.clientWidth, h = c.clientHeight;
  c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);

  const text = Array.from((TREE_TEXT + userName).toUpperCase().replace(/\s+/g, ''));
  const pts = [], cxm = w / 2, top = 56, bot = h - 62, th = (bot - top) / 3;
  let k = 0;
  function add(x, y, leaf){
    const orn = leaf && Math.random() < .09;                  // quả châu nhấp nháy
    pts.push({tx:x, ty:y, x:0, y:0, vx:0, vy:0, orn, ph:rand(0, 6.28), k:rand(.012, .03) * TREE_SPEED,
      ch: orn ? '●' : text[k++ % text.length],
      c: orn ? pick(['#ff3b5c','#f2c14e','#4aa8ff','#ffffff'])
             : leaf ? `hsl(${rand(125,150)},${rand(50,70)}%,${rand(38,58)}%)` : '#a0643a'});
  }
  for (let y = top; y < bot; y += 15){                        // 3 tầng tán cây
    const t = Math.floor((y - top) / th), local = (y - top - t * th) / th;
    const half = 12 + t * 16 + local * (36 + t * 8);
    for (let x = cxm - half; x <= cxm + half; x += 13) add(x, y, true);
  }
  for (let y = bot; y < h - 14; y += 15)                      // thân cây
    for (let x = cxm - 13; x <= cxm + 13; x += 13) add(x, y, false);

  const scatter = () => pts.forEach(p => { p.x = rand(0, w); p.y = rand(-40, h); p.vx = p.vy = 0; });
  scatter();
  let vis = false, ready = false;
  setTimeout(() => { ready = true; scatter(); }, 700);        // đợi thiệp hiện rồi mới bay
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !vis && ready) scatter();         // kéo lên xem lại → bay tụ lần nữa
    vis = e.isIntersecting;
  }, {threshold: .3}).observe(c);

  (function draw(now){
    requestAnimationFrame(draw);
    if (!vis || !ready) return;
    g.clearRect(0, 0, w, h);
    g.font = 'bold 13px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    pts.forEach(p => {
      if (reduce){ p.x = p.tx; p.y = p.ty; }
      else { p.vx += (p.tx - p.x) * p.k; p.vy += (p.ty - p.y) * p.k; p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy; }
      const fx = reduce ? 0 : Math.sin(now / 700 + p.ph) * 1.6, fy = reduce ? 0 : Math.cos(now / 800 + p.ph) * 1.6;
      g.globalAlpha = p.orn ? .45 + .55 * Math.abs(Math.sin(now / 450 + p.ph)) : 1;
      g.fillStyle = p.c; g.fillText(p.ch, p.x + fx, p.y + fy);
    });
    g.globalAlpha = .75 + .25 * Math.sin(now / 300);          // ngôi sao đỉnh cây
    g.shadowColor = '#f2c14e'; g.shadowBlur = 16; g.fillStyle = '#f2c14e';
    g.font = '32px sans-serif'; g.fillText('★', cxm, 30);
    g.shadowBlur = 0; g.globalAlpha = 1;
  })(0);
}

let scrolled = false;
function goLetter(){
  if (scrolled) return; scrolled = true;
  $('down').classList.remove('show'); inside.classList.remove('locked');
  inside.scrollTo({top: Math.max(0, $('letter').offsetTop - 70), behavior: reduce ? 'auto' : 'smooth'});
  setTimeout(() => $('letter').classList.add('reveal'), reduce ? 0 : 900);
  setTimeout(typeWishes, reduce ? 200 : 2100);
}

/* Lời chúc: câu Việt và câu Trung chạy CÙNG LÚC, về đích cùng nhau */
function typeWishes(){
  const box = $('wish');
  let n = 0;
  (function next(){
    if (n >= WISHES.length){ $('thanks').classList.add('show'); showWishBox(); finale(); return; }
    const w = WISHES[n++], vi = Array.from(fill(w.vi)), zh = Array.from(fill(w.zh));
    const pair = document.createElement('div'); pair.className = 'pair'; box.appendChild(pair);
    const els = [['vi', vi], ['zh', zh]].map(([l, t]) => {
      const p = document.createElement('p'), txt = document.createTextNode(''), cur = document.createElement('span');
      p.className = l; cur.className = 'cursor'; p.append(txt, cur); pair.appendChild(p);
      return {t, txt, cur};
    });
    let i = 0;
    (function ch(){
      i++;
      els.forEach(e => e.txt.data = e.t.slice(0, Math.ceil(i / vi.length * e.t.length)).join(''));
      if (i < vi.length) setTimeout(ch, reduce ? 4 : 38);
      else { els.forEach(e => e.cur.remove()); setTimeout(next, reduce ? 0 : 400); }
    })();
  })();
}

/* Chạm bất kỳ đâu: tia sáng + emoji bay + tiếng ting */
inside.addEventListener('pointerdown', e => {
  if (e.target.closest('.wishbox')) return;
  burst(e.clientX, e.clientY, reduce ? 6 : 18);
  const f = document.createElement('div');
  f.className = 'float'; f.textContent = pick(TAP_EMOJI);
  f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
  chime();
});

/* Nhãn bay cố định, nhấp nhô + xoay chậm */
const isImg = s => /\.(png|jpe?g|gif|webp|svg)$/i.test(s);
function startFlyers(){
  FLYERS.slice(0, 4).forEach((s, i) => {
    const el = document.createElement('div'), spin = document.createElement('div');
    el.className = 'flyer p' + i; spin.className = 'spin';
    el.style.animationDelay = `${2.5 + i*.2}s, ${-i*1.3}s`;
    el.style.animationDuration = `1s, ${3.4 + i*.5}s`;
    if (isImg(s)){ const img = new Image(); img.src = s; img.alt = ''; img.draggable = false; img.onerror = () => el.remove(); spin.appendChild(img); }
    else spin.textContent = s;
    el.appendChild(spin); document.body.appendChild(el);
  });
}

/* ===== 4. ĐIỀU ƯỚC → GOOGLE FORM ===== */
const sendForm = (name, wish) => {
  const b = new URLSearchParams(); b.append(FORM.nameField, name); b.append(FORM.wishField, wish);
  return fetch(FORM.url, {method:'POST', mode:'no-cors', body:b});
};
function logOpen(){
  if (!FORM.url || !FORM.logOpen) return;
  try { if (localStorage.getItem('xmas-' + userName)) return; localStorage.setItem('xmas-' + userName, '1'); } catch(e){}
  sendForm(userName, "(đã mở thiệp / 打开了贺卡)").catch(()=>{});
}
function showWishBox(){
  if (!FORM.url) return;
  const box = $('wishbox'); box.hidden = false;
  requestAnimationFrame(() => box.classList.add('show'));
}
$('wishSend').onclick = async () => {
  const text = $('wishText').value.trim(), btn = $('wishSend'), msg = $('wishMsg');
  if (!text){ msg.textContent = "Hãy viết điều ước trước nhé 🌠\n请先写下你的愿望"; return; }
  btn.disabled = $('wishText').disabled = true;
  try {
    await sendForm(userName, text);
    msg.textContent = "Điều ước đã bay đến " + SENDER + " rồi 🌠\n愿望已飞到 " + SENDER + " 身边";
    if (!reduce){ confetti(60); fireworks([0, 300]); }
  } catch(e){
    msg.textContent = "Chưa gửi được, bạn thử lại nhé.\n发送失败，请再试一次。";
    btn.disabled = $('wishText').disabled = false;
  }
};

/* ===== 5. NHẠC ===== */
let actx, audioEl, playing = false, prepared = false, loopTimer;
const AC = window.AudioContext || window.webkitAudioContext;
const F = {C:261.63, D:293.66, E:329.63, F:349.23, G:392};
const SONG = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 " +
             "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1 F1 F1 E1 E1 E1 G1 G1 F1 D1 C4";

function prepAudio(){
  if (prepared) return; prepared = true;
  try {
    if (MUSIC_FILE){ audioEl = new Audio(MUSIC_FILE); audioEl.loop = true; audioEl.play().then(() => audioEl.pause()).catch(()=>{}); }
    else { actx = new AC(); actx.resume(); }
  } catch(e){}
}
function playSong(){
  if (!actx) return;
  const beat = .34; let t = actx.currentTime + .1;
  SONG.split(' ').forEach(tok => {
    const d = parseFloat(tok.slice(1)) || 1, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = F[tok[0]];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + d*beat*.95);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d*beat); t += d*beat;
  });
  loopTimer = setTimeout(() => playing && playSong(), (t - actx.currentTime + 1.2) * 1000);
}
function startMusic(){
  prepAudio(); playing = true; $('music').textContent = '🔔';
  if (MUSIC_FILE && audioEl){ audioEl.currentTime = 0; audioEl.play().catch(() => { playing = false; $('music').textContent = '🔕'; }); }
  else if (actx){ actx.resume(); playSong(); }
}
function stopMusic(){
  playing = false; $('music').textContent = '🔕'; clearTimeout(loopTimer);
  if (MUSIC_FILE && audioEl) audioEl.pause();
  else if (actx){ actx.close().catch(()=>{}); actx = new AC(); }
}
$('music').onclick = () => playing ? stopMusic() : startMusic();

function chime(){                           // tiếng "ting" khi chạm (chỉ với nhạc tự tạo)
  if (!playing || MUSIC_FILE || !actx) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = 'sine'; o.frequency.value = pick([784, 988, 1175, 1319, 1568]);
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .6);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .6);
}
