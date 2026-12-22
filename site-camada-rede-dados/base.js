/* =====================================================================
 * ESTILO 2 · base.js: kit reaproveitável (não tem conteúdo de capítulo).
 * Copie este arquivo junto com styles.css; o capítulo vai em app.js e
 * chama boot({ makers, widgets, glossary: G, quiz: Q }).
 * Regras completas: .ai_instructions/estilos-sites.md
 * ===================================================================== */
'use strict';

/* ---------- paleta e utilidades ---------- */
const C = {
  ink: '#232f3e', ink2: '#47525f', muted: '#7b8692', line: '#b4bfc0', grid: '#a4b0b1',
  bg: '#d5dbdb', panel: '#eef1f1', paper: '#f6f8f8',
  pink: '#d6409f', pinkD: '#a5206f', pinkL: '#f5c6e2',
  blue: '#7fd0e6', blueD: '#1f86ad', blueL: '#c9ecf5',
  gold: '#f0b232', goldL: '#fbe3ad', green: '#2e9e6b'
};
const fmt = (x, d = 2) => x.toFixed(d).replace('.', ',');
const fmtInt = x => Math.round(x).toLocaleString('pt-BR');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const end = t => t.end().catch(() => {});
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const $ = id => document.getElementById(id);

/* ---------- setas (marcadores SVG compartilhados) ---------- */
const _markers = new Set();
let _defs = null;
function mk(color = C.ink) {
  const id = 'ar-' + color.replace(/[^a-z0-9]/gi, '');
  if (!_markers.has(id)) {
    if (!_defs) {
      const s = d3.select('body').append('svg').attr('width', 0).attr('height', 0).style('position', 'absolute');
      _defs = s.append('defs');
    }
    _defs.append('marker').attr('id', id).attr('viewBox', '0 0 10 10').attr('refX', 8.5).attr('refY', 5)
      .attr('markerWidth', 6.5).attr('markerHeight', 6.5).attr('orient', 'auto-start-reverse')
      .append('path').attr('d', 'M0,0.8 L9.5,5 L0,9.2 Z').attr('fill', color);
    _markers.add(id);
  }
  return `url(#${id})`;
}

/* ---------- traço "à mão" (estilo anotação) ---------- */
function _rnd(seed) { let s = seed || 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
/* linha levemente irregular, desenhada duas vezes, como caneta */
function rough(g, pts, { color = C.ink, width = 2, seed = 3, jitter = 1.6, arrow = false, cls = '' } = {}) {
  const r = _rnd(seed);
  const line = d3.line().curve(d3.curveCatmullRom.alpha(.5));
  const out = g.append('g').attr('class', 'rough ' + cls);
  for (let k = 0; k < 2; k++) {
    const p = pts.map(([x, y], i) => (i === 0 || i === pts.length - 1) && k === 0 ? [x, y] : [x + (r() - .5) * jitter * 2, y + (r() - .5) * jitter * 2]);
    const path = out.append('path').attr('d', line(p)).attr('fill', 'none').attr('stroke', color)
      .attr('stroke-width', k ? width * .6 : width).attr('stroke-linecap', 'round').attr('opacity', k ? .55 : 1);
    if (arrow && k === 0) path.attr('marker-end', mk(color));
  }
  return out;
}
/* seta curva de anotação de (x1,y1) até (x2,y2) */
function annotArrow(g, x1, y1, x2, y2, { color = C.ink, bend = .25, seed = 5, width = 2 } = {}) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const q = d3.range(0, 1.001, .125).map(t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2]);
  return rough(g, q, { color, seed, arrow: true, width, jitter: .8 });
}
/* desenha um path a partir do zero (stroke-dashoffset) */
function drawIn(path, dur = 700, delay = 0) {
  if (RM) return path;
  const L = path.node().getTotalLength();
  path.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L)
    .transition().delay(delay).duration(dur).ease(d3.easeCubicInOut).attr('stroke-dashoffset', 0)
    .on('end', function () { d3.select(this).attr('stroke-dasharray', null); });
  return path;
}

/* ---------- texto multilinha ---------- */
function mtext(g, x, y, lines, cls = 'lbl', anchor = 'middle') {
  const t = g.append('text').attr('x', x).attr('y', y).attr('text-anchor', anchor).attr('class', cls);
  [].concat(lines).forEach((l, i) => t.append('tspan').attr('x', x).attr('dy', i ? '1.25em' : 0).text(l));
  return t;
}
function fadeTo(sel, op, dur = 450) { return sel.interrupt().transition().duration(RM ? 0 : dur).attr('opacity', op); }
function box(g, x, y, w, h, { fill = C.panel, stroke = C.ink, sw = 2.2, label, sub, cls = 'lbl', tc = C.ink } = {}) {
  const gg = g.append('g').attr('transform', `translate(${x},${y})`);
  gg.append('rect').attr('width', w).attr('height', h).attr('fill', fill).attr('stroke', stroke).attr('stroke-width', sw);
  if (label) gg.append('text').attr('x', w / 2).attr('y', sub ? h / 2 - 3 : h / 2 + 4).attr('text-anchor', 'middle').attr('class', cls).style('fill', tc).style('font-weight', 700).text(label);
  if (sub) gg.append('text').attr('x', w / 2).attr('y', h / 2 + 11).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(sub);
  return gg;
}

/* ---------- ícones (traço azul-marinho, preenchimento chapado) ---------- */
function icon(g, kind, color = C.blue, s = 1) {
  const n = g.append('g').attr('class', 'icon').attr('transform', `scale(${s})`);
  const st = { stroke: C.ink, 'stroke-width': 2 / s * s, 'stroke-linejoin': 'round' };
  const ap = (el, a) => { Object.entries(a).forEach(([k, v]) => el.attr(k, v)); return el; };
  if (kind === 'router') {
    ap(n.append('ellipse').attr('cx', 0).attr('cy', 4).attr('rx', 22).attr('ry', 9).attr('fill', C.ink), {});
    ap(n.append('rect').attr('x', -22).attr('y', -6).attr('width', 44).attr('height', 10).attr('fill', color), st).attr('stroke', 'none');
    ap(n.append('ellipse').attr('cx', 0).attr('cy', -6).attr('rx', 22).attr('ry', 9).attr('fill', color), st);
    const a = (x1, y1, x2, y2) => n.append('path').attr('d', `M${x1},${y1} L${x2},${y2}`).attr('stroke', C.ink).attr('stroke-width', 1.8).attr('marker-end', mk(C.ink));
    a(-15, -9, -5, -5); a(15, -3, 5, -7); a(-4, -12, -10, -13); a(4, 0, 11, 1);
  } else if (kind === 'switch') {
    ap(n.append('rect').attr('x', -22).attr('y', -10).attr('width', 44).attr('height', 20).attr('fill', color), st);
    n.append('path').attr('d', 'M-14,-4 H12 M14,4 H-12').attr('stroke', C.ink).attr('stroke-width', 1.8).attr('marker-end', mk(C.ink));
  } else if (kind === 'host' || kind === 'laptop') {
    ap(n.append('rect').attr('x', -16).attr('y', -14).attr('width', 32).attr('height', 21).attr('fill', color), st);
    ap(n.append('path').attr('d', 'M-21,7 H21 L18,12 H-18 Z').attr('fill', C.ink), {});
  } else if (kind === 'server') {
    for (let k = 0; k < 3; k++) ap(n.append('rect').attr('x', -15).attr('y', -20 + k * 13).attr('width', 30).attr('height', 11).attr('fill', color), st);
    for (let k = 0; k < 3; k++) n.append('circle').attr('cx', 9).attr('cy', -14.5 + k * 13).attr('r', 1.8).attr('fill', C.ink);
  } else if (kind === 'cloud') {
    ap(n.append('path').attr('d', 'M-26,10 Q-34,-4 -18,-8 Q-14,-22 2,-16 Q14,-26 22,-10 Q36,-6 28,10 Z').attr('fill', color), st);
  } else if (kind === 'phone') {
    ap(n.append('rect').attr('x', -9).attr('y', -16).attr('width', 18).attr('height', 32).attr('rx', 3).attr('fill', color), st);
  }
  return n;
}
/* "pacote": retângulo com cabeçalho */
function packet(g, { w = 34, h = 18, color = C.pink, label = '', head = C.ink } = {}) {
  const p = g.append('g').attr('class', 'pkt');
  p.append('rect').attr('x', -w / 2).attr('y', -h / 2).attr('width', w).attr('height', h).attr('fill', color).attr('stroke', C.ink).attr('stroke-width', 2);
  p.append('rect').attr('x', -w / 2).attr('y', -h / 2).attr('width', 7).attr('height', h).attr('fill', head);
  if (label) p.append('text').attr('x', 3).attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('font-weight', 600).text(label);
  return p;
}
/* move um grupo ao longo de pontos */
async function travel(sel, pts, msPerPx = 3.2) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    await end(sel.transition().duration(RM ? 0 : d * msPerPx).ease(d3.easeLinear).attr('transform', `translate(${x1},${y1})`));
  }
}

/* ---------- eixos no estilo do caderno ---------- */
function axes(g, sx, sy, { x0, y0, w, h, xt, yt, xTicks = 5, yTicks = 5, xf, yf, grid = true } = {}) {
  if (grid) {
    const gg = g.append('g').attr('class', 'grid');
    sx.ticks(xTicks).forEach(t => gg.append('line').attr('x1', sx(t)).attr('x2', sx(t)).attr('y1', y0).attr('y2', y0 - h));
    sy.ticks(yTicks).forEach(t => gg.append('line').attr('x1', x0).attr('x2', x0 + w).attr('y1', sy(t)).attr('y2', sy(t)));
  }
  g.append('g').attr('class', 'axis').attr('transform', `translate(0,${y0})`).call(d3.axisBottom(sx).ticks(xTicks).tickSize(4).tickFormat(xf || null));
  g.append('g').attr('class', 'axis').attr('transform', `translate(${x0},0)`).call(d3.axisLeft(sy).ticks(yTicks).tickSize(4).tickFormat(yf || null));
  if (xt) g.append('text').attr('x', x0 + w / 2).attr('y', y0 + 34).attr('text-anchor', 'middle').attr('class', 'cap').text(xt);
  if (yt) g.append('text').attr('transform', `translate(${x0 - 40},${y0 - h / 2}) rotate(-90)`).attr('text-anchor', 'middle').attr('class', 'cap').text(yt);
}

/* ---------- scrollytelling ---------- */
function runner() {
  let tok = 0, timers = [];
  return {
    next() { tok++; timers.forEach(t => t.stop()); timers = []; return tok; },
    alive(t) { return t === tok; },
    add(t) { timers.push(t); return t; }
  };
}
function setupScrolly(section, viz) {
  const steps = [...section.querySelectorAll('.step')];
  steps.forEach((s, k) => { s.dataset.step = k; });
  let current = -1;
  const fig = section.querySelector('.scrolly-fig');
  const dots = document.createElement('div'); dots.className = 'fig-dots';
  steps.forEach((s, k) => {
    const b = document.createElement('button');
    const t = s.querySelector('h3')?.textContent || '';
    b.setAttribute('aria-label', `Ir para o passo ${k + 1}: ${t}`); b.title = t;
    b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    dots.appendChild(b);
  });
  fig.appendChild(dots);
  const go = i => {
    if (i === current) return; current = i;
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); });
    viz.step(i);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) go(+e.target.dataset.step); }), { rootMargin: window.matchMedia('(max-width: 860px)').matches ? '-72% 0px -18% 0px' : '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
  go(0);
}

/* ---------- controles ---------- */
function segment(sel, fn) {
  const root = typeof sel === 'string' ? document.querySelector(sel) : sel;
  root.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    fn(b);
  }));
}
function onVisible(el, fn, threshold = .35) {
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { fn(); io.disconnect(); } }, { threshold });
  io.observe(el);
}
function whileVisible(el) {
  const st = { on: false };
  new IntersectionObserver(e => { st.on = e[0].isIntersecting; }).observe(el);
  return () => st.on && !document.hidden;
}

/* ---------- glossário, dicas, quiz, revelação, progresso ---------- */
function glossary(G) {
  const grid = $('gloss');
  if (grid) Object.values(G).forEach(g => {
    const card = document.createElement('button');
    card.className = 'gcard'; card.style.setProperty('--c', g.c === 'blue' ? 'var(--blue)' : g.c === 'gold' ? 'var(--gold)' : 'var(--pink)');
    card.innerHTML = `<span class="front"><b>${g.t}</b><span>${g.d}</span></span><span class="back"><b>Analogia</b><span>${g.a}</span></span>`;
    card.addEventListener('click', () => card.classList.toggle('flip'));
    grid.appendChild(card);
  });
  const tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  const show = el => {
    const g = G[el.dataset.g]; if (!g) return;
    tip.innerHTML = `<b>${g.t}</b>${g.d}`;
    tip.classList.add('on');
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + r.width / 2 - tw / 2)) + 'px';
    tip.style.top = (r.top + window.scrollY - tip.offsetHeight - 10) + 'px';
  };
  document.querySelectorAll('.term').forEach(el => {
    el.tabIndex = 0;
    el.addEventListener('mouseenter', () => show(el)); el.addEventListener('focus', () => show(el));
    el.addEventListener('mouseleave', () => tip.classList.remove('on')); el.addEventListener('blur', () => tip.classList.remove('on'));
  });
}
function quiz(Q) {
  const box = $('quiz-box'), score = $('quiz-score');
  let right = 0, done = 0;
  Q.forEach((q, qi) => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<h4><span>${qi + 1}.</span>${q.q}</h4><div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><p class="expl">${q.e}</p>`;
    d.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      d.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('right'); });
      if (i !== q.a) b.classList.add('wrong'); else right++;
      d.classList.add('done'); done++;
      score.textContent = `${right} de ${done} corretas` + (done === Q.length ? (right === Q.length ? '. Perfeito!' : '. Revise as seções acima e tente de novo.') : '');
    }));
    box.appendChild(d);
  });
}
function reveal() {
  const els = document.querySelectorAll('main > .prose, main > .widget, main > .gloss');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
function progress() {
  const bar = $('progress');
  const f = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; };
  window.addEventListener('scroll', f, { passive: true }); f();
}

/* ---------- inicialização à prova de falhas ---------- */
function boot({ makers = {}, widgets = [], G = {}, Q = [] }) {
  const safe = (name, fn) => { try { return fn(); } catch (e) { console.error('[' + name + ']', e); } };
  const run = () => {
    safe('progress', progress);
    document.querySelectorAll('.scrolly').forEach(s => {
      const viz = safe('viz-' + s.dataset.viz, () => makers[s.dataset.viz] && makers[s.dataset.viz]());
      if (viz) safe('scrolly-' + s.dataset.viz, () => setupScrolly(s, viz));
    });
    safe('glossary', () => glossary(G));
    safe('quiz', () => quiz(Q));
    safe('reveal', reveal);
    widgets.forEach(f => safe(f.name, f));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}
