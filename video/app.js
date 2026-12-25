(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
const play = v => { load(v); const p = v.play(); if (p) p.catch(() => {}); };
const mk = (tag, props = {}) => Object.assign(document.createElement(tag), props);

/* wide = landscape. k = filter group. n = one honest line shown in the player. off = not in the grid. */
const works = [
  { id: 'twin3', k: 'edit', t: 'Talking-head clip with captions', n: 'My own video. I wrote, cut and captioned it. The presenter is an AI version of me.' },
  { id: 'bottle', k: 'ugc', t: 'UGC ad, water bottle', n: 'Portfolio sample for a made-up brand. AI-generated presenter and footage.' },
  { id: 'tidewell', k: 'ugc', t: 'Product ad, water bottle', n: 'Portfolio sample for a made-up brand. AI-generated footage.', wide: true },
  { id: 'jar', k: 'edit', t: 'Skincare re-edit', n: 'Portfolio sample, edited from stock footage.' },
  { id: 'outfit', k: 'edit', t: 'Outfit re-edit', n: 'Portfolio sample, edited from stock footage.' },
  { id: 'halcyra', k: 'ugc', t: 'Product ad, face serum', n: 'Portfolio sample for a made-up brand. AI-generated footage.', wide: true },
  { id: 'orita', k: 'ugc', t: 'UGC ad, wardrobe freshener (in Mandarin)', n: 'Portfolio sample in Mandarin. AI-generated presenter.' },
  { id: 'laksa', k: 'ugc', t: 'Food ad, laksa (in Mandarin)', n: 'Portfolio sample in Mandarin. AI-generated footage.' },
  { id: 'twin1', k: 'edit', t: 'Explainer with graphics', n: 'My own video. I wrote, cut and captioned it. The presenter is an AI version of me.' },
  { id: 'travel', k: 'edit', t: 'Fast travel edit', n: 'Portfolio sample. AI-generated footage, cut to music.' },
  { id: 'candle', k: 'ugc', t: 'Brand story, scented candle', n: 'Concept film. AI-generated footage.' },
  { id: 'flame', k: 'ugc', t: 'Brand story, table lamp', n: 'Concept film. AI-generated footage.' },
  { id: 'indigo', k: 'ugc', t: 'Brand story, handwoven textiles', n: 'Concept film. AI-generated footage.' },
  { id: 'catbed', k: 'ugc', t: 'Brand story, cat bed', n: 'Concept film. AI-generated footage.' },
  { id: 'basket', k: 'ugc', t: 'Brand story, woven basket', n: 'Concept film. AI-generated footage.' },
  { id: 'tea', k: 'ugc', t: 'Brand story, oolong tea', n: 'Concept film. AI-generated footage.' },
  { id: 'brookpaw', k: 'ugc', t: 'Product ad, pet fountain', n: 'Portfolio sample for a made-up brand. AI-generated footage.', wide: true },
  { id: 'haven', k: 'ugc', t: 'Product ad, children’s play rug', n: 'Sample made for Rug Branch. AI-generated footage.', off: true },
];
const byId = Object.fromEntries(works.map(w => [w.id, w]));

/* nav */
const nav = $('#nav'), mb = $('.menu-btn');
const menu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
mb.onclick = () => menu(!nav.classList.contains('open'));
$$('#menu a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); mb.focus(); } });

/* player with sound */
const dlg = $('#player'), pv = $('video', dlg);
const open = id => { pv.src = `media/full/${id}.mp4`; pv.poster = `media/poster/${id}.jpg`; $('.pt', dlg).textContent = byId[id].t; $('.pn', dlg).textContent = byId[id].n; dlg.showModal(); play(pv); };
dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('.close', dlg).onclick = () => dlg.close();
$$('[data-open]').forEach(b => b.onclick = () => open(b.dataset.open));

/* caption headlines */
$$('[data-caption]').forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  h.setAttribute('aria-label', words.join(' '));
  h.replaceChildren(...words.flatMap(w => [mk('span', { className: 'w', textContent: w, ariaHidden: 'true' }), ' ']));
  const ws = $$('.w', h);
  if (calm) return;
  let run = 0;
  const go = () => { const me = ++run; ws.forEach((w, i) => setTimeout(() => { if (me !== run) return; ws.forEach(x => x.classList.remove('on')); w.classList.add('on'); }, 250 + i * 270));
    setTimeout(() => { if (me === run) ws.forEach(x => x.classList.remove('on')); }, 250 + ws.length * 270 + 900); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .6 }).observe(h);
  ws.forEach(w => { w.onpointerenter = () => { run++; ws.forEach(x => x.classList.remove('on')); w.classList.add('on'); }; w.onpointerleave = () => w.classList.remove('on'); });
});

/* hero deck: one clip plays, its colours light the screen */
const deck = $('#deck'), amb = $('.ambient').getContext('2d');
const cards = [['twin3'], ['bottle'], ['tidewell', 'tidewell-v'], ['jar'], ['travel']].map(([id, file = id]) => {
  const b = mk('button', { type: 'button', ariaLabel: `Play: ${byId[id].t}` });
  const v = mk('video', { muted: true, playsInline: true, preload: 'none', poster: `media/poster/${file}.jpg` }); v.dataset.src = `media/loop/${file}.mp4`;
  const bar = mk('span', { className: 'bar' });
  b.append(v, bar, mk('span', { className: 'snd', textContent: 'Play with sound' }));
  deck.append(b); return { b, v, bar, id };
});
let cur = -1, heroSeen = true;
const show = i => {
  if (i === cur) return; cur = i;
  cards.forEach((c, j) => { const on = j === i; c.b.classList.toggle('on', on);
    c.b.setAttribute('aria-label', (on ? 'Play with sound: ' : 'Show: ') + byId[c.id].t);
    if (on) { if (!calm) { load(c.v); c.v.currentTime = 0; if (heroSeen) play(c.v); } } else { c.v.pause(); c.bar.style.transform = 'scaleX(0)'; } });
  if (calm) { const im = new Image; im.onload = () => amb.drawImage(im, 0, 0, 48, 27); im.src = cards[i].v.poster; }
};
cards.forEach((c, i) => {
  c.b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i); });
  c.b.onclick = () => { if (cur === i) open(c.id); else show(i); };
  c.v.onended = () => { let n = i; do n = (n + 1) % cards.length; while (!cards[n].b.offsetParent); show(n); };
});
show(0);
new IntersectionObserver(e => { heroSeen = e[0].isIntersecting; const v = cards[cur].v; if (calm) return; heroSeen ? play(v) : v.pause(); }).observe($('.hero'));

/* before / after: one file holds both halves, so they never drift */
const sl = $('#slider'), sc = $('canvas', sl), sx = sc.getContext('2d'), rng = $('input', sl);
sc.width = 520; sc.height = 924;
const sv = mk('video', { muted: true, loop: true, playsInline: true, preload: 'none' }); let sp = 50, still = new Image, touched = false;
const srcOf = n => { still = new Image; still.src = `media/poster/compare-${n}.jpg`; still.onload = paint; sv.src = `media/compare-${n}.mp4`; if (seen.slider && !calm) play(sv); };
const seen = {};
const paint = () => { const s = sv.readyState > 1 ? sv : still; if (s === still && !still.naturalWidth) return; const x = 520 * sp / 100;
  sx.drawImage(s, 521, 0, 518, 924, 0, 0, 520, 924);
  if (x > 0) sx.drawImage(s, 0, 0, 518 * sp / 100, 924, 0, 0, x, 924); };
const setS = v => { sp = v; $('.handle', sl).style.left = v + '%'; $('.tag-l', sl).style.opacity = v < 24 ? 0 : 1; $('.tag-r', sl).style.opacity = v > 76 ? 0 : 1; paint(); };
rng.oninput = () => { touched = true; setS(+rng.value); };
sl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; touched = true; const r = sl.getBoundingClientRect(); const v = clamp((e.clientX - r.left) / r.width) * 100; rng.value = v; setS(v); });
srcOf('jar');
$$('[data-cmp]').forEach(b => b.onclick = () => { $$('[data-cmp]').forEach(x => x.setAttribute('aria-pressed', x === b)); srcOf(b.dataset.cmp); });
let sweep = 0;
new IntersectionObserver(e => { seen.slider = e[0].isIntersecting; if (calm) return; if (seen.slider) { play(sv); sweep = sweep || performance.now(); } else sv.pause(); }, { threshold: .3 }).observe(sl);

/* scroll scene. Segment times are the real positions in the 105 s recording. */
const peaks = [6,6,6,69,21,44,53,83,30,27,63,64,29,16,57,24,34,68,53,31,75,55,52,41,6,57,18,64,44,17,51,42,19,6,17,49,41,6,6,79,16,64,31,52,22,88,82,47,46,6,44,59,40,55,44,33,54,36,40,53,31,6,6,56,58,66,48,28,6,52,68,12,46,51,36,61,55,30,7,58,55,31,6,61,62,57,37,47,48,8,58,31,16,22,6,6,84,47,47,71,16,72,51,25,6,45,51,43,27,63,46,35,6,100,52,47,21,70,40,39,48,35,63,39,39,6,67,39,28,6,6,56,48,50,10,51,59,18,57,23];
const DUR = 105, segs = [
  { a: 46, b: 53, t: 'I made this game because my son loves this kind of game' },
  { a: 53, b: 58, t: 'I tried adding a diamond shop' },
  { a: 67, b: 71, t: 'Try it and share your feedback' },
  { a: 88, b: 95, t: 'Getting an idea this far is already big progress' }];
const wave = $('.wave'), bars = peaks.map((p, i) => { const b = mk('i'); b.style.height = p + '%'; b.at = i / peaks.length * DUR; wave.append(b); return b; });
const cutsEl = $('#cuts'), cuts = segs.map((s, i) => {
  const d = mk('div', { className: 'cut' }), v = mk('video', { muted: true, loop: true, playsInline: true, preload: 'none', poster: `media/poster/cut${i + 1}.jpg` }); v.dataset.src = `media/loop/cut${i + 1}.mp4`;
  const t = mk('div', { className: 't' }), words = s.t.split(' ');
  d.append(v, t); cutsEl.append(d);
  const groups = []; for (let j = 0; j < words.length; j += 3) groups.push(words.slice(j, j + 3));
  return { d, v, t, groups, n: words.length, last: -1 };
});
const room = $('.cutroom'), rec = $('.rec'), recV = $('video', rec), head = $('.head'), tl = $('#timeline'), steps = $$('.steps li');
let roomSeen = false;
new IntersectionObserver(e => { roomSeen = e[0].isIntersecting; const all = [recV, ...cuts.map(c => c.v)]; all.forEach(v => roomSeen && !calm ? play(v) : v.pause()); if (roomSeen) scene(); }).observe(room);
const ease = x => 1 - Math.pow(1 - x, 3);
function scene() {
  const r = room.getBoundingClientRect(), p = calm ? 1 : clamp(-r.top / (r.height - innerHeight));
  const scan = clamp((p - .04) / .46), out = clamp((p - .5) / .3), T = calm ? 95 : scan * DUR;
  head.style.left = T / DUR * 100 + '%'; head.classList.toggle('flip', T > 90);
  head.firstChild.textContent = `${Math.floor(T / 60)}:${String(Math.floor(T % 60)).padStart(2, '0')}`;
  bars.forEach(b => b.classList.toggle('k', b.at <= T && segs.some(s => b.at >= s.a && b.at < s.b)));
  const st = p < .06 && !calm ? 0 : p < .5 && !calm ? 1 : 2; steps.forEach((l, i) => l.classList.toggle('on', i === st));
  rec.style.setProperty('--s', 1 - .22 * ease(out)); rec.style.setProperty('--o', 1 - clamp(out * 1.7));
  const base = tl.getBoundingClientRect();
  cuts.forEach((c, i) => {
    const q = ease(clamp(out * 1.75 - i * .2)); c.d.style.opacity = clamp(q * 2.2);
    if (q >= 1) { c.d.style.transform = 'none'; return; }
    /* each clip rises out of its own place on the timeline */
    const mid = base.width * (segs[i].a + segs[i].b) / 2 / DUR, own = c.d.offsetLeft + c.d.offsetWidth / 2, drop = $('#stage').offsetHeight - c.d.offsetTop - c.d.offsetHeight / 2 + 40;
    c.d.style.transform = `translate(${(mid - own) * (1 - q)}px,${drop * (1 - q)}px) scale(${.12 + .88 * q})`;
  });
}
addEventListener('scroll', () => { nav.classList.toggle('solid', scrollY > 40); if (roomSeen) requestAnimationFrame(scene); }, { passive: true });
addEventListener('resize', scene);
nav.classList.toggle('solid', scrollY > 40);
function captions() {
  cuts.forEach(c => { const d = c.v.duration || 4.6, w = calm ? 1 : Math.min(c.n - 1, Math.floor(c.v.currentTime / d * c.n * 1.12)); if (w === c.last) return; c.last = w;
    const g = Math.floor(w / 3); c.t.replaceChildren(...c.groups[g].flatMap((x, j) => [mk('b', { textContent: x, className: j === w % 3 ? 'on' : '' }), ' '])); });
}

/* work grid */
const grid = $('#grid'); grid.classList.add('short');
const tiles = works.filter(w => !w.off).map(w => {
  const b = mk('button', { type: 'button', className: 'tile' + (w.wide ? ' wide' : ''), ariaLabel: `Watch: ${w.t}` });
  const v = mk('video', { muted: true, loop: true, playsInline: true, preload: 'none' }); v.dataset.src = `media/loop/${w.id}.mp4`;
  const u = mk('u');
  b.append(mk('img', { src: `media/poster/${w.id}.jpg`, alt: '', loading: 'lazy' }), v, mk('span', { textContent: w.t }), u);
  v.addEventListener('playing', () => b.classList.add('play'));
  const go = () => { if (!calm) play(v); }, stop = () => { v.pause(); b.classList.remove('play'); u.style.transform = 'scaleX(0)'; };
  b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && go()); b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && stop());
  b.addEventListener('focus', () => b.matches(':focus-visible') && go()); b.addEventListener('blur', stop);
  b.onclick = () => open(w.id); grid.append(b);
  return { b, v, u, w, go, stop };
});
if (touch) { const io = new IntersectionObserver(es => es.forEach(e => { const t = tiles.find(x => x.b === e.target); e.isIntersecting ? t.go() : t.stop(); }), { rootMargin: '-22% 0px -22% 0px', threshold: .5 }); tiles.forEach(t => io.observe(t.b)); }
$$('[data-f]').forEach(b => b.onclick = () => {
  const f = b.dataset.f, apply = () => { $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); tiles.forEach(t => t.b.hidden = f !== 'all' && t.w.k !== f); grid.classList.toggle('short', f === 'all' && !grid.dataset.all); grid.classList.toggle('few', f !== 'all'); };
  if (document.startViewTransition && !calm) document.startViewTransition(apply); else apply();
});
$('#more').onclick = () => { grid.dataset.all = 1; grid.classList.remove('short'); tiles[8].b.focus({ preventScroll: true }); };

/* plan calendar */
const cal = $('#cal'), days = Array.from({ length: 28 }, (_, i) => { const d = mk('div', { className: 'day' }), m = mk('img', { alt: '' }); d.style.setProperty('--d', i * 14 + 'ms'); d.append(m); cal.append(d); return { d, m }; });
const pool = { edit: works.filter(w => w.k === 'edit').map(w => w.id), ugc: works.filter(w => w.k === 'ugc' && !w.off).map(w => w.id) };
/* No prices on the page: every video is quoted (CJ, 2026-12-25). */
const re = $('#r-edit'), ru = $('#r-ugc'); let plan = '';
/* posting order inside a week, so every week stays even */
const order = [1, 3, 0, 4, 2, 5, 6];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function drawPlan() {
  const e = +re.value, u = +ru.value, tot = e + u; $('#o-edit').textContent = e; $('#o-ugc').textContent = u;
  const slots = []; for (let r = 0; r < 7; r++) for (let w = 0; w < 4; w++) slots.push(w * 7 + order[r]);
  const fill = {}; for (let i = 0; i < Math.min(tot, 28); i++) fill[slots[i]] = i < e ? 'edit' : 'ugc';
  let c = { edit: 0, ugc: 0 };
  days.forEach((x, i) => { const k = fill[i]; x.d.classList.toggle('f', !!k); x.d.classList.toggle('u', k === 'ugc'); if (k) x.m.src = `media/poster/${pool[k][c[k]++ % pool[k].length]}.jpg`; });
  const rest = tot > 28 ? ` ${plural(tot - 28, 'day gets', 'days get')} two posts.` : '';
  const what = [e && plural(e, 'edited clip', 'edited clips'), u && plural(u, 'UGC video', 'UGC videos')].filter(Boolean).join(' and ');
  const level = $('[name=level]:checked').value;
  plan = what && `${what} a month${e ? ` (editing level: ${level})` : ''}`;
  $('#summary').textContent = tot ? `${what} a month, up to 45 seconds each.${rest} I will reply with a price per video.` : 'Move a slider to plan your month.';
}
re.oninput = ru.oninput = drawPlan;
$$('[name=level]').forEach(r => r.onchange = drawPlan);
drawPlan();
const form = $('#form'), msg = form.elements.message; let auto = '';
const askFor = text => { if (!msg.value || msg.value === auto) msg.value = auto = `${text}\n\nWhat we sell: `; setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700); };
$('#ask').onclick = () => { if (plan) askFor(`I'm interested in ${plan}.`); };
$('#ask-trial').onclick = () => askFor("I'd like a price for one video. Length and level: ");

/* contact form: sends only on the real domain. The endpoint has no company field, so it goes into the message. */
const LIVE = /^(www\.)?cj-chan\.work$/.test(location.hostname), out = $('.status'), send = $('button', form);
form.onsubmit = async e => { e.preventDefault(); let bad = null;
  $$('[required]', form).forEach(f => { const ok = f.checkValidity() && f.value.trim() !== ''; f.setAttribute('aria-invalid', !ok); if (!ok && !bad) bad = f; });
  if (bad) { bad.focus(); out.textContent = { name: 'Please add your name.', email: 'Please add a valid email address.', message: 'Please write a short message.' }[bad.name]; return; }
  if (!LIVE) { out.textContent = 'Preview page: nothing was sent.'; return; }
  const d = Object.fromEntries(new FormData(form)); send.disabled = true; out.textContent = 'Sending…';
  try {
    const r = await fetch('https://contact.cj-chan.work', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: d.name, email: d.email, website: d.website, interest: 'Video editing', message: (d.company ? `Company: ${d.company}\n\n` : '') + d.message }) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); auto = ''; out.textContent = 'Thanks. Your message is in. I will reply by email within one business day.';
  } catch { out.textContent = 'Could not send. Please email cj@cj-chan.work instead.'; }
  finally { send.disabled = false; } };

/* background videos */
$$('.review > video').forEach(v => new IntersectionObserver(e => e[0].isIntersecting && !calm ? play(v) : v.pause()).observe(v));

/* one shared loop for everything that follows playback */
let n = 0;
(function tick(now) {
  n++;
  if (heroSeen && !calm) { const { v, bar } = cards[cur]; if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`; if (n % 3 === 0 && v.readyState > 1) { amb.globalAlpha = .25; amb.drawImage(v, 0, v.videoHeight * .2, v.videoWidth, v.videoWidth * .5625, 0, 0, 48, 27); } }
  if (seen.slider) { if (sweep && !touched && !calm) { const s = (now - sweep) / 2600; if (s < 1) setS(50 + Math.sin(s * Math.PI * 2) * 32); else if (s < 1.1) setS(50); } paint(); }
  if (roomSeen) captions();
  tiles.forEach(t => { if (!t.v.paused && t.v.duration) t.u.style.transform = `scaleX(${t.v.currentTime / t.v.duration})`; });
  requestAnimationFrame(tick);
})(performance.now());
})();
