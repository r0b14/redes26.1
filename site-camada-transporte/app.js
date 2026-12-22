/* A Camada de Transporte — explicação visual
 * Visualizações em D3 v7. Cada seção "scrolly" expõe step(i), chamado
 * quando o passo de texto correspondente chega ao centro da tela. */
(() => {
'use strict';

const C = {
  teal: '#13a49b', coral: '#f2665a', gold: '#eba92a', violet: '#6c5ce7',
  ink: '#1d1d27', ink2: '#4a4a58', muted: '#8b8a97', line: '#e3dfd5',
  paper: '#fbf9f4', soft: '#f0ece2', grey: '#a6a2ae'
};
const COLOR_NAME = { [C.teal]: 'teal', [C.coral]: 'coral', [C.gold]: 'gold', [C.violet]: 'violet', [C.ink]: 'ink', [C.muted]: 'muted', [C.grey]: 'grey' };
const mk = c => `url(#arr-${COLOR_NAME[c] || 'ink'})`;
const fmt = (x, d = 2) => x.toFixed(d).replace('.', ',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const end = t => t.end().catch(() => {});
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- marcadores de seta globais ---------- */
const defs = d3.select('body').append('svg').attr('width', 0).attr('height', 0)
  .style('position', 'absolute').append('defs');
Object.entries(COLOR_NAME).forEach(([hex, name]) => {
  defs.append('marker').attr('id', 'arr-' + name).attr('viewBox', '0 0 10 10')
    .attr('refX', 9).attr('refY', 5).attr('markerUnits', 'userSpaceOnUse')
    .attr('markerWidth', 11).attr('markerHeight', 11).attr('orient', 'auto-start-reverse')
    .append('path').attr('d', 'M0,0 L10,5 L0,10 z').attr('fill', hex);
});

/* ---------- utilidades de desenho ---------- */
function icon(g, type, color = C.ink, s = 1) {
  const gg = g.append('g').attr('class', 'icon').attr('transform', `scale(${s})`);
  if (type === 'laptop') {
    gg.append('rect').attr('x', -19).attr('y', -15).attr('width', 38).attr('height', 26).attr('rx', 3)
      .attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.4);
    gg.append('rect').attr('x', -14).attr('y', -10).attr('width', 28).attr('height', 16).attr('fill', color).attr('opacity', .16);
    gg.append('path').attr('d', 'M-25 12 H25 L21 18 H-21 Z').attr('fill', color);
  } else if (type === 'phone') {
    gg.append('rect').attr('x', -11).attr('y', -19).attr('width', 22).attr('height', 38).attr('rx', 5)
      .attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.4);
    gg.append('rect').attr('x', -7).attr('y', -13).attr('width', 14).attr('height', 22).attr('fill', color).attr('opacity', .16);
    gg.append('circle').attr('cy', 14).attr('r', 1.8).attr('fill', color);
  } else if (type === 'server') {
    [-22, -8, 6].forEach(y => {
      gg.append('rect').attr('x', -17).attr('y', y).attr('width', 34).attr('height', 12).attr('rx', 2.5)
        .attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.2);
      gg.append('circle').attr('cx', 10).attr('cy', y + 6).attr('r', 2).attr('fill', color);
      gg.append('line').attr('x1', -11).attr('x2', 2).attr('y1', y + 6).attr('y2', y + 6).attr('stroke', color).attr('stroke-width', 1.5).attr('opacity', .5);
    });
  } else if (type === 'router') {
    gg.append('ellipse').attr('rx', 18).attr('ry', 12).attr('fill', color);
    gg.append('path').attr('d', 'M-9 -3 L-3 -3 M3 3 L9 3 M-9 -3 l3 -3 M9 3 l-3 3').attr('stroke', '#fff').attr('stroke-width', 2).attr('fill', 'none');
  } else if (type === 'tv') {
    gg.append('rect').attr('x', -24).attr('y', -17).attr('width', 48).attr('height', 30).attr('rx', 3).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.4);
    gg.append('rect').attr('x', -19).attr('y', -12).attr('width', 38).attr('height', 20).attr('fill', color).attr('opacity', .16);
    gg.append('path').attr('d', 'M-8 19 H8 M0 13 V19').attr('stroke', color).attr('stroke-width', 2.4);
  } else if (type === 'cloud') {
    gg.append('path').attr('d', 'M-20 12 a11 11 0 0 1 1-22 a14 14 0 0 1 26-4 a10 10 0 0 1 14 12 a8 8 0 0 1 -3 14 z')
      .attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.4);
  } else if (type === 'doc') {
    gg.append('path').attr('d', 'M-10 -13 h13 l7 7 v19 h-20 z').attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2);
    gg.append('path').attr('d', 'M-5 -2 h10 M-5 3 h10 M-5 8 h7').attr('stroke', color).attr('stroke-width', 1.4).attr('opacity', .6);
  } else if (type === 'db') {
    gg.append('path').attr('d', 'M-16 -14 v28 a16 6 0 0 0 32 0 v-28').attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.2);
    gg.append('ellipse').attr('cy', -14).attr('rx', 16).attr('ry', 6).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.2);
    gg.append('path').attr('d', 'M-16 0 a16 6 0 0 0 32 0').attr('fill', 'none').attr('stroke', color).attr('stroke-width', 1.5).attr('opacity', .6);
  }
  return gg;
}
function node(g, x, y, type, color, label, sub) {
  const n = g.append('g').attr('transform', `translate(${x},${y})`);
  icon(n, type, color);
  if (label) n.append('text').attr('y', type === 'phone' ? 36 : 36).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text(label);
  if (sub) n.append('text').attr('y', 51).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(sub);
  return n;
}
function mtext(g, x, y, lines, cls = 'lbl', anchor = 'middle') {
  const t = g.append('text').attr('x', x).attr('y', y).attr('text-anchor', anchor).attr('class', cls);
  [].concat(lines).forEach((l, i) => t.append('tspan').attr('x', x).attr('dy', i ? '1.25em' : 0).text(l));
  return t;
}
function curve(a, b, bend = .18) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
  return `M${a.x},${a.y} Q${mx - dy * bend},${my + dx * bend} ${b.x},${b.y}`;
}
function shrink(a, b, ra, rb = ra) {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
  return [{ x: a.x + ux * ra, y: a.y + uy * ra }, { x: b.x - ux * rb, y: b.y - uy * rb }];
}
/* seta que "se desenha" */
function drawArrow(g, d, color, { delay = 0, dur = 550, width = 2.2, dash = null, label = null, lx, ly, anchor = 'middle', cls = 'lbl' } = {}) {
  const p = g.append('path').attr('d', d).attr('fill', 'none').attr('stroke', color).attr('stroke-width', width);
  const L = p.node().getTotalLength();
  p.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L);
  const t = p.transition().delay(delay).duration(dur).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0);
  t.on('end', () => p.attr('stroke-dasharray', dash).attr('marker-end', mk(color)));
  if (label) {
    const mid = p.node().getPointAtLength(L / 2);
    const tx = mtext(g, lx ?? mid.x, ly ?? mid.y - 8, label, cls, anchor).attr('opacity', 0);
    tx.transition().delay(delay + dur * .6).duration(300).attr('opacity', 1);
  }
  return t;
}
function envelope(g, color = C.coral) {
  const e = g.append('g').attr('class', 'anim');
  e.append('rect').attr('x', -12).attr('y', -8).attr('width', 24).attr('height', 16).attr('rx', 2).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2);
  e.append('path').attr('d', 'M-12 -8 L0 2 L12 -8').attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2);
  return e;
}
function moveAlong(sel, pathNode, dur, ease = d3.easeCubicInOut) {
  const L = pathNode.getTotalLength();
  return end(sel.transition().duration(dur).ease(ease)
    .attrTween('transform', () => t => { const p = pathNode.getPointAtLength(t * L); return `translate(${p.x},${p.y})`; }));
}
function fadeTo(sel, op, dur = 450) { return sel.interrupt().transition().duration(dur).attr('opacity', op); }

/* ---------- scrollytelling ---------- */
function setupScrolly(section, viz) {
  const steps = [...section.querySelectorAll('.step')];
  let current = -1;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const i = +e.target.dataset.step;
      if (i === current) return;
      current = i;
      steps.forEach(s => s.classList.toggle('is-active', s === e.target));
      viz.step(i);
    });
  }, { rootMargin: '-48% 0px -48% 0px' });
  steps.forEach(s => io.observe(s));
  // indicador de passos clicável na figura
  const fig = section.querySelector('.scrolly-fig');
  const dots = document.createElement('div'); dots.className = 'fig-dots';
  steps.forEach((s, k) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Ir para o passo ' + (k + 1) + ': ' + (s.querySelector('h3')?.textContent || ''));
    b.title = s.querySelector('h3')?.textContent || '';
    b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    dots.appendChild(b);
  });
  fig.appendChild(dots);
  const markDots = i => dots.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); });
  const _step = viz.step;
  viz.step = i => { markDots(i); fig.classList.remove('swap'); void fig.offsetWidth; fig.classList.add('swap'); _step(i); };
  viz.step(0);
}

/* controlador de animações: cancela tudo quando o passo muda */
function runner() {
  let tok = 0, timers = [];
  return {
    next() { tok++; timers.forEach(t => t.stop()); timers = []; return tok; },
    alive(t) { return t === tok; },
    add(t) { timers.push(t); return t; }
  };
}

/* ===== HERO ===== */
function hero() {
  const svg = d3.select('#hero-bg');
  const el = svg.node();
  let W = el.clientWidth, H = el.clientHeight;
  const rnd = d3.randomLcg(7);
  const pts = d3.range(34).map(() => ({ x: rnd() * W, y: rnd() * H }));
  const links = [];
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => ({ j, d: Math.hypot(p.x - q.x, p.y - q.y) })).filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
    near.forEach(o => { if (!links.find(l => (l.a === o.j && l.b === i))) links.push({ a: i, b: o.j }); });
  });
  const g = svg.append('g');
  g.selectAll('line').data(links).join('line')
    .attr('x1', d => pts[d.a].x).attr('y1', d => pts[d.a].y).attr('x2', d => pts[d.b].x).attr('y2', d => pts[d.b].y)
    .attr('stroke', C.line).attr('stroke-width', 1.4);
  g.selectAll('circle.n').data(pts).join('circle').attr('class', 'n').attr('cx', d => d.x).attr('cy', d => d.y).attr('r', 4).attr('fill', '#d8d2c4');
  const protos = ['SYN', 'SYNACK', 'ACK=100', 'FIN', 'seq=42', 'rwnd', 'cwnd', 'UDP', 'TCP', 'QUIC'];
  const colors = [C.teal, C.coral, C.gold, C.violet];
  const packets = g.append('g');
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(el);
  // leve paralaxe com o mouse e rajada de pacotes ao clicar
  const hero = el.parentNode;
  hero.addEventListener('mousemove', e => {
    if (RM) return;
    const r = hero.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    g.attr('transform', `translate(${-dx * 24},${-dy * 18})`);
  });
  hero.addEventListener('click', e => {
    if (e.target.closest('a,button')) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const near = pts.map((q, j) => ({ j, d: Math.hypot(q.x - mx, q.y - my) })).sort((a, b) => a.d - b.d)[0];
    const src = pts[near.j];
    links.filter(l => l.a === near.j || l.b === near.j).forEach((l, k) => {
      const dst = pts[l.a === near.j ? l.b : l.a];
      const col = colors[k % 4];
      packets.append('circle').attr('r', 6).attr('fill', col).attr('cx', src.x).attr('cy', src.y)
        .transition().duration(700).ease(d3.easeCubicOut).attr('cx', dst.x).attr('cy', dst.y)
        .transition().duration(300).attr('r', 14).attr('opacity', 0).remove();
    });
    packets.append('circle').attr('cx', src.x).attr('cy', src.y).attr('r', 6).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2)
      .transition().duration(700).attr('r', 60).attr('opacity', 0).remove();
  });
  d3.interval(() => {
    if (!visible || document.hidden || RM) return;
    const l = links[Math.floor(Math.random() * links.length)];
    const [a, b] = Math.random() < .5 ? [pts[l.a], pts[l.b]] : [pts[l.b], pts[l.a]];
    const col = colors[Math.floor(Math.random() * 4)];
    const p = packets.append('g').attr('transform', `translate(${a.x},${a.y})`).attr('opacity', 0);
    p.append('circle').attr('r', 5).attr('fill', col);
    if (Math.random() < .35) p.append('text').attr('x', 8).attr('y', -6).attr('class', 'mono').style('font-size', '11px').style('fill', col).text(protos[Math.floor(Math.random() * protos.length)]);
    p.transition().duration(300).attr('opacity', .8)
      .transition().duration(Math.hypot(b.x - a.x, b.y - a.y) * 9).ease(d3.easeLinear).attr('transform', `translate(${b.x},${b.y})`)
      .transition().duration(300).attr('opacity', 0).remove();
  }, 260);
}

/* ===== utilidades compartilhadas ===== */
function typeText(sel, str, dur = 600, delay = 0) {
  sel.text('');
  return sel.transition().delay(delay).duration(dur).ease(d3.easeLinear)
    .tween('text', function () { return t => { this.textContent = str.slice(0, Math.round(t * str.length)); }; });
}
function pill(g, x, y, w, label, color, { h = 34, sub = null, fill = null, txt = '#fff' } = {}) {
  const p = g.append('g').attr('transform', `translate(${x},${y})`);
  p.append('rect').attr('x', -w / 2).attr('y', -h / 2).attr('width', w).attr('height', h).attr('rx', h / 2)
    .attr('fill', fill || color).attr('stroke', fill ? color : 'none').attr('stroke-width', 2);
  p.append('text').attr('y', sub ? -1 : 5).attr('text-anchor', 'middle').style('font-weight', 600).style('font-size', '13px').style('fill', txt).text(label);
  if (sub) p.append('text').attr('y', 12).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('fill', txt).style('opacity', .85).text(sub);
  return p;
}
function box(g, x, y, w, h, title, sub, { stroke = C.line, fill = '#fff' } = {}) {
  g.append('rect').attr('x', x).attr('y', y).attr('width', w).attr('height', h).attr('rx', 14).attr('fill', fill).attr('stroke', stroke).attr('stroke-width', 2);
  if (title) g.append('text').attr('x', x + w / 2).attr('y', y + 28).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text(title);
  if (sub) g.append('text').attr('x', x + w / 2).attr('y', y + 47).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').style('fill', C.coral).text(sub);
}
function segment(sel, fn) {
  const root = document.querySelector(sel);
  root.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    fn(b);
  }));
}
function onVisible(el, fn) {
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { fn(); io.disconnect(); } }, { threshold: .35 });
  io.observe(el);
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function glossary() {
  const grid = document.getElementById('gloss');
  Object.values(G).forEach(g => {
    const card = document.createElement('button');
    card.className = 'gcard'; card.style.setProperty('--c', `var(--${g.c})`);
    card.innerHTML = `<span class="gin"><span class="gf"><b>${g.t}</b><span>${g.d}</span></span><span class="gb"><em>Analogia</em><span>${g.a}</span></span></span>`;
    card.addEventListener('click', () => card.classList.toggle('flip'));
    grid.appendChild(card);
  });
  const tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  const showTip = el => {
    const g = G[el.dataset.g]; if (!g) return;
    tip.innerHTML = `<b class="hl-${g.c}">${g.t}</b>${g.d}`;
    const r = el.getBoundingClientRect();
    tip.classList.add('on');
    const tw = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + r.width / 2 - tw / 2)) + 'px';
    tip.style.top = (r.top + window.scrollY - tip.offsetHeight - 10) + 'px';
  };
  document.querySelectorAll('.term').forEach(el => {
    el.tabIndex = 0;
    el.addEventListener('mouseenter', () => showTip(el));
    el.addEventListener('focus', () => showTip(el));
    el.addEventListener('mouseleave', () => tip.classList.remove('on'));
    el.addEventListener('blur', () => tip.classList.remove('on'));
  });
}
function reveal() {
  const els = document.querySelectorAll('main > .prose, main > .widget, main > .section-title, main > .gloss-grid, main > .section-sub');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
function progress() {
  const bar = document.getElementById('progress');
  const f = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; };
  window.addEventListener('scroll', f, { passive: true }); f();
}

/* =====================================================================
 * helpers do capítulo 3
 * ===================================================================== */
/* diagrama de linha do tempo remetente/destinatário, animado */
function timeline(g, spec, o = {}) {
  const x1 = o.x1 ?? 230, x2 = o.x2 ?? 570, y0 = o.y0 ?? 130, U = o.unit ?? 32, ms = o.ms ?? 420;
  const msgs = spec.msgs || [];
  const tmax = o.tmax ?? (d3.max(msgs, m => m.t + (m.d ?? 2)) + 1);
  const X = [x1, x2];
  const L = o.labels ?? ['remetente', 'destinatário'];
  [0, 1].forEach(s => {
    g.append('text').attr('x', X[s]).attr('y', y0 - 34).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '16px').text(L[s]);
    g.append('line').attr('x1', X[s]).attr('x2', X[s]).attr('y1', y0 - 18).attr('y2', y0 + tmax * U).attr('stroke', C.line).attr('stroke-width', 3);
  });
  (spec.timers || []).forEach(tm => {
    const r = g.append('rect').attr('x', X[0] - 13).attr('y', y0 + tm.t0 * U).attr('width', 6).attr('height', 0).attr('rx', 3).attr('fill', C.gold).attr('opacity', .8);
    r.transition().delay(tm.t0 * ms).duration((tm.t1 - tm.t0) * ms).ease(d3.easeLinear).attr('height', (tm.t1 - tm.t0) * U);
    const lb = g.append('text').attr('x', X[0] - 18).attr('y', y0 + tm.t0 * U + 10).attr('text-anchor', 'end').attr('class', 'lbl-sm').style('fill', C.gold).style('font-weight', 700).text('⏱ timer').attr('opacity', 0);
    lb.transition().delay(tm.t0 * ms).duration(200).attr('opacity', 1);
    if (tm.fire) {
      const f = g.append('text').attr('x', X[0] - 18).attr('y', y0 + tm.t1 * U + 4).attr('text-anchor', 'end').attr('class', 'halo').style('font-size', '12px').style('font-weight', 700).style('fill', C.coral).text('timeout!').attr('opacity', 0);
      f.transition().delay(tm.t1 * ms).duration(200).attr('opacity', 1);
    }
  });
  msgs.forEach(m => {
    const xa = X[m.from], xb = X[1 - m.from], d = m.d ?? 2;
    const ya = y0 + m.t * U, yb = y0 + (m.t + d) * U;
    const f = m.lost ?? 1, ex = xa + (xb - xa) * f, ey = ya + (yb - ya) * f;
    const col = m.color ?? (m.from ? C.violet : C.teal);
    const delay = m.t * ms, dur = Math.max(80, d * f * ms);
    const p = g.append('path').attr('d', `M${xa},${ya} L${ex},${ey}`).attr('stroke', col).attr('stroke-width', 2.2).attr('fill', 'none');
    const len = p.node().getTotalLength();
    p.attr('stroke-dasharray', `${len} ${len}`).attr('stroke-dashoffset', len)
      .transition().delay(delay).duration(dur).ease(d3.easeLinear).attr('stroke-dashoffset', 0)
      .on('end', () => { p.attr('stroke-dasharray', m.dash || null); if (!m.lost) p.attr('marker-end', mk(col)); });
    if (m.lost) {
      const x = g.append('g').attr('transform', `translate(${ex},${ey})`).attr('opacity', 0);
      x.append('path').attr('d', 'M-8 -8 L8 8 M8 -8 L-8 8').attr('stroke', C.coral).attr('stroke-width', 3.2);
      x.append('text').attr('x', 12).attr('y', 4).attr('class', 'halo').style('font-size', '11px').style('font-weight', 700).style('fill', C.coral).text('perdido');
      x.transition().delay(delay + dur).duration(200).attr('opacity', 1);
    }
    if (m.corrupt) {
      const z = g.append('text').attr('x', xb + (m.from ? -8 : 8)).attr('y', yb + 4).attr('text-anchor', m.from ? 'end' : 'start').attr('class', 'halo').style('font-size', '12px').style('font-weight', 700).style('fill', C.coral).text('⚡ corrompido').attr('opacity', 0);
      z.transition().delay(delay + dur).duration(200).attr('opacity', 1);
    }
    if (m.label) {
      const q = m.lost ? .5 * f : .5;
      const mx = xa + (xb - xa) * q, my = ya + (yb - ya) * q;
      let ang = Math.atan2(yb - ya, xb - xa) * 180 / Math.PI;
      if (ang > 90 || ang < -90) ang += 180;
      const t = g.append('text').attr('transform', `translate(${mx},${my}) rotate(${ang})`).attr('y', -6).attr('text-anchor', 'middle')
        .attr('class', 'halo mono').style('font-size', '11.5px').style('font-weight', 600).style('fill', col).text(m.label).attr('opacity', 0);
      t.transition().delay(delay + dur * .35).duration(250).attr('opacity', 1);
    }
  });
  (spec.notes || []).forEach(n => {
    const x = n.side ? X[1] + 14 : X[0] - 22;
    const t = mtext(g, x, y0 + n.t * U + 4, n.text, 'lbl', n.side ? 'start' : 'end').attr('class', 'lbl halo').style('fill', n.color || C.ink2).style('font-size', '12px').attr('opacity', 0);
    t.transition().delay(n.t * ms).duration(250).attr('opacity', 1);
  });
  return tmax * ms;
}

/* cabeçalho de protocolo clicável (grade de 32 bits) */
function headerWidget(rootId, infoId, rows, info) {
  const root = document.getElementById(rootId), box = document.getElementById(infoId);
  let html = '<div class="hdr-ruler"><span>0</span><span>15 16</span><span>31</span></div><div class="hdr-cells">';
  rows.forEach(r => r.forEach(c => {
    html += `<button class="hc${c.tall ? ' tall' : ''}" data-f="${c.f}" style="grid-column: span ${c.w}; --c: var(--${c.c || 'teal'})"><b>${c.l}</b>${c.v ? `<i>${c.v}</i>` : ''}</button>`;
  }));
  root.innerHTML = html + '</div>';
  root.querySelectorAll('.hc').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('.hc').forEach(x => x.classList.toggle('on', x === b));
    const f = info[b.dataset.f];
    box.innerHTML = `<h4>${f[0]}</h4><p>${f[1]}</p>`;
  }));
}

/* eixos simples para mini-gráficos dentro de um SVG */
function miniChart(g, x, y, w, h, { xl = '', yl = '', xmax = 1, ymax = 1, xt = [], yt = [] } = {}) {
  const sx = d3.scaleLinear().domain([0, xmax]).range([x, x + w]);
  const sy = d3.scaleLinear().domain([0, ymax]).range([y + h, y]);
  g.append('path').attr('d', `M${x},${y - 6} V${y + h} H${x + w + 6}`).attr('fill', 'none').attr('stroke', C.ink2).attr('stroke-width', 1.6);
  g.append('text').attr('x', x + w).attr('y', y + h + 30).attr('text-anchor', 'end').attr('class', 'lbl-sm').style('font-weight', 600).text(xl);
  g.append('text').attr('x', x - 8).attr('y', y - 12).attr('class', 'lbl-sm').style('font-weight', 600).text(yl);
  xt.forEach(([v, l]) => { g.append('line').attr('x1', sx(v)).attr('x2', sx(v)).attr('y1', y + h).attr('y2', y + h + 5).attr('stroke', C.ink2); g.append('text').attr('x', sx(v)).attr('y', y + h + 17).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(l); });
  yt.forEach(([v, l]) => { g.append('line').attr('x1', x - 5).attr('x2', x).attr('y1', sy(v)).attr('y2', sy(v)).attr('stroke', C.ink2); g.append('text').attr('x', x - 8).attr('y', sy(v) + 4).attr('text-anchor', 'end').attr('class', 'lbl-sm').text(l); });
  return { sx, sy };
}
function drawLine(g, pts, sx, sy, color, { width = 2.6, dash = null, dur = 900, delay = 0, curve = d3.curveMonotoneX } = {}) {
  const p = g.append('path').attr('d', d3.line().x(d => sx(d[0])).y(d => sy(d[1])).curve(curve)(pts)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', width);
  const L = p.node().getTotalLength();
  p.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L).transition().delay(delay).duration(dur).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0).on('end', () => p.attr('stroke-dasharray', dash));
  return p;
}
function seg(g, parts, h = 26) {
  const s = g.append('g');
  let x = 0;
  parts.forEach(p => {
    s.append('rect').attr('x', x).attr('y', -h / 2).attr('width', p.w - 2).attr('height', h).attr('rx', 4).attr('fill', p.c);
    s.append('text').attr('x', x + (p.w - 2) / 2).attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('font-weight', 600).style('fill', '#fff').text(p.t);
    x += p.w;
  });
  s.attr('data-w', x);
  return s;
}
function house(g, x, w, label) {
  const hh = g.append('g');
  hh.append('path').attr('d', `M${x - 14},235 L${x + w / 2},125 L${x + w + 14},235 Z`).attr('fill', '#efeae0').attr('stroke', C.ink2).attr('stroke-width', 2);
  hh.append('rect').attr('x', x).attr('y', 232).attr('width', w).attr('height', 240).attr('rx', 6).attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-width', 2);
  hh.append('text').attr('x', x + w / 2).attr('y', 205).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text(label);
  return hh;
}
function kid(g, x, y, color, label) {
  const k = g.append('g').attr('transform', `translate(${x},${y})`);
  k.append('circle').attr('cy', -14).attr('r', 10).attr('fill', color);
  k.append('path').attr('d', 'M-13 14 Q-13 -2 0 -2 Q13 -2 13 14 Z').attr('fill', color).attr('opacity', .8);
  if (label) k.append('text').attr('y', 30).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 600).text(label);
  return k;
}

/* =====================================================================
 * 0. O QUE A CAMADA DE TRANSPORTE FAZ
 * ===================================================================== */
function vizBase() {
  const svg = d3.select('#viz-base');
  const run = runner();
  const L = {};
  ['net', 'house', 'act', 'svc'].forEach(k => { L[k] = svg.append('g').attr('opacity', 0); });
  const layers = ['aplicação', 'transporte', 'rede', 'enlace', 'física'];

  /* ---- passos 0 e 2: dois hosts e a rede ---- */
  const gN = L.net;
  const layerR = {};
  [[40, 'host A', 'IP 177.37.120.8'], [580, 'host B', 'IP 189.24.29.107']].forEach(([x, t, ip], side) => {
    gN.append('rect').attr('x', x).attr('y', 100).attr('width', 180).attr('height', 380).attr('rx', 14).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
    gN.append('text').attr('x', x + 90).attr('y', 128).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text(t);
    gN.append('text').attr('x', x + 90).attr('y', 146).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('fill', C.violet).text(ip);
    layers.forEach((l, i) => {
      const r = gN.append('rect').attr('x', x + 20).attr('y', 162 + i * 61).attr('width', 140).attr('height', 50).attr('rx', 8).attr('fill', i === 1 ? '#fde3df' : '#ebe6db').attr('stroke', 'none');
      gN.append('text').attr('x', x + 90).attr('y', 192 + i * 61).attr('text-anchor', 'middle').style('font-weight', 600).style('font-size', '13px').style('fill', i === 1 ? C.coral : C.ink).text(l);
      layerR[side + '-' + i] = r;
    });
  });
  gN.append('ellipse').attr('cx', 400).attr('cy', 425).attr('rx', 125).attr('ry', 62).attr('fill', '#efeae0');
  gN.append('text').attr('x', 400).attr('y', 478).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('letter-spacing', '.1em').text('REDE (roteadores)');
  [[330, 430], [400, 400], [470, 430]].forEach(([x, y]) => icon(gN.append('g').attr('transform', `translate(${x},${y})`), 'router', C.grey));
  const real = gN.append('path').attr('d', 'M130,348 V420 L330,430 L400,400 L470,430 L670,420 V248').attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2).attr('stroke-dasharray', '2 6').attr('opacity', .7);
  const realFull = gN.append('path').attr('d', 'M130,248 V420 L330,430 L400,400 L470,430 L670,420 V248').attr('fill', 'none').attr('stroke', 'none');
  const logical = gN.append('path').attr('d', 'M210,248 C 300,40 500,40 590,248').attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 3).attr('stroke-dasharray', '9 7').attr('class', 'flow');
  const logLbl = mtext(gN, 400, 78, ['comunicação lógica fim a fim', 'processo ↔ processo (portas)'], 'lbl').style('font-weight', 600).style('fill', C.teal);
  const netOv = gN.append('g').attr('opacity', 0);
  netOv.append('path').attr('d', 'M220,525 H580').attr('stroke', C.violet).attr('stroke-width', 3).attr('marker-end', mk(C.violet)).attr('marker-start', mk(C.violet));
  mtext(netOv, 400, 552, ['camada de rede: host ↔ host (endereços IP)'], 'lbl').style('font-weight', 600).style('fill', C.violet);
  const procs = gN.append('g');
  [[95, 'P1'], [150, 'P2'], [635, 'P3'], [690, 'P4']].forEach(([x, l]) => {
    procs.append('circle').attr('cx', x).attr('cy', 165).attr('r', 0);
  });
  async function netLoop(tk) {
    while (run.alive(tk)) {
      const e = envelope(gN, C.coral).attr('transform', 'translate(130,248)');
      await moveAlong(e, realFull.node(), 3600);
      e.remove(); if (!run.alive(tk)) return;
      await sleep(300);
    }
  }

  /* ---- passo 1: a analogia das casas ---- */
  const gH = L.house;
  house(gH, 50, 240, 'casa da Ana (host)');
  house(gH, 510, 240, 'casa do Beto (host)');
  const kidsL = [[100, C.teal, 'Lia'], [170, C.violet, 'Rui'], [240, C.gold, 'Bia']].map(([x, c, n]) => ({ x, y: 300, c, k: kid(gH, x, 300, c, n) }));
  const kidsR = [[560, C.gold, 'Caio'], [630, C.teal, 'Duda'], [700, C.violet, 'Edu']].map(([x, c, n]) => ({ x, y: 300, c, k: kid(gH, x, 300, c, n) }));
  const ana = kid(gH, 255, 420, C.coral, 'Ana');
  const beto = kid(gH, 545, 420, C.coral, 'Beto');
  gH.append('path').attr('d', 'M290,448 H510').attr('stroke', C.grey).attr('stroke-width', 10).attr('stroke-linecap', 'round').attr('opacity', .35);
  gH.append('text').attr('x', 400).attr('y', 478).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 700).text('correio (camada de rede)');
  const legend = [['casas', 'hosts'], ['crianças', 'processos'], ['cartas', 'mensagens'], ['Ana e Beto', 'transporte'], ['correio', 'rede']];
  legend.forEach(([a, b], i) => {
    const g = gH.append('g').attr('transform', `translate(${24 + i * 154},535)`);
    g.append('rect').attr('width', 146).attr('height', 40).attr('rx', 8).attr('fill', '#f6f3ec');
    g.append('text').attr('x', 73).attr('y', 17).attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 600).text(a);
    g.append('text').attr('x', 73).attr('y', 32).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).text('= ' + b);
  });
  const hNote = gH.append('text').attr('x', 400).attr('y', 100).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600);
  async function houseLoop(tk) {
    let k = 0;
    while (run.alive(tk)) {
      const a = kidsL[k % 3], b = kidsR[(k + 1) % 3]; k++;
      const e = envelope(gH, a.c).attr('transform', `translate(${a.x},${a.y})`);
      hNote.text('a criança entrega a carta à Ana');
      await end(e.transition().duration(700).attr('transform', 'translate(255,405)'));
      if (!run.alive(tk)) return;
      hNote.text('Ana junta as cartas e entrega ao correio (multiplexa)').style('fill', C.coral);
      await end(e.transition().duration(1300).ease(d3.easeCubicInOut).attr('transform', 'translate(545,405)'));
      if (!run.alive(tk)) return;
      hNote.text('Beto lê o nome e entrega ao irmão certo (demultiplexa)').style('fill', C.teal);
      await end(e.transition().duration(700).attr('transform', `translate(${b.x},${b.y})`));
      b.k.select('circle').transition().duration(200).attr('r', 13).transition().duration(300).attr('r', 10);
      e.transition().duration(300).attr('opacity', 0).remove();
      hNote.style('fill', C.ink);
      await sleep(600);
    }
  }

  /* ---- passos 3 e 4: ações do remetente / destinatário ---- */
  const gA = L.act;
  const LY = i => 120 + i * 74;
  const stackG = gA.append('g');
  layers.forEach((l, i) => {
    stackG.append('rect').attr('x', 70).attr('y', LY(i)).attr('width', 200).attr('height', 60).attr('rx', 9).attr('fill', i === 1 ? C.coral : '#ebe6db');
    stackG.append('text').attr('x', 170).attr('y', LY(i) + 36).attr('text-anchor', 'middle').style('font-weight', 600).style('fill', i === 1 ? '#fff' : C.ink).text(l);
  });
  const actTitle = gA.append('text').attr('x', 170).attr('y', 92).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '18px');
  const procRow = gA.append('g');
  const gPk = gA.append('g'), gList = gA.append('g');
  function checklist(items, color) {
    gList.selectAll('*').remove();
    return items.map((t, i) => {
      const g = gList.append('g').attr('transform', `translate(500,${150 + i * 74})`).attr('opacity', .25);
      g.append('circle').attr('r', 14).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2);
      g.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '13px').style('fill', color).text(i + 1);
      mtext(g, 24, -2, t, 'lbl', 'start').style('fill', C.ink);
      return g;
    });
  }
  const on = g => g.transition().duration(300).attr('opacity', 1);
  async function senderLoop(tk) {
    actTitle.text('remetente');
    procRow.selectAll('*').remove();
    while (run.alive(tk)) {
      const it = checklist([['recebe a mensagem', 'da camada de aplicação'], ['define os valores dos', 'campos do cabeçalho'], ['cria o segmento'], ['passa o segmento', 'para o IP']], C.coral);
      gPk.selectAll('*').remove();
      let p = seg(gPk, [{ t: 'msg da app', c: C.teal, w: 96 }]).attr('transform', `translate(300,${LY(0) + 30})`).attr('opacity', 0);
      p.transition().duration(300).attr('opacity', 1); on(it[0]);
      await sleep(1000); if (!run.alive(tk)) return;
      await end(p.transition().duration(600).attr('transform', `translate(300,${LY(1) + 30})`));
      on(it[1]); await sleep(800); if (!run.alive(tk)) return;
      p.remove();
      p = seg(gPk, [{ t: 'Th', c: C.gold, w: 40 }, { t: 'msg da app', c: C.teal, w: 96 }]).attr('transform', `translate(300,${LY(1) + 30})`);
      p.select('rect').attr('opacity', 0).transition().duration(400).attr('opacity', 1);
      on(it[2]); await sleep(900); if (!run.alive(tk)) return;
      await end(p.transition().duration(600).attr('transform', `translate(300,${LY(2) + 30})`));
      on(it[3]); await sleep(1600);
    }
  }
  async function recvLoop(tk) {
    actTitle.text('destinatário');
    procRow.selectAll('*').remove();
    const ps = [['navegador', 52814, C.teal], ['Spotify', 50110, C.violet], ['jogo', 49733, C.gold]];
    ps.forEach(([n, port, c], i) => {
      const x = 90 + i * 64;
      procRow.append('rect').attr('x', x - 4).attr('y', 30).attr('width', 60).attr('height', 26).attr('rx', 13).attr('fill', c).attr('class', 'pr' + i);
      procRow.append('text').attr('x', x + 26).attr('y', 47).attr('text-anchor', 'middle').style('font-size', '10.5px').style('font-weight', 700).style('fill', '#fff').text(n);
      procRow.append('text').attr('x', x + 26).attr('y', 70).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('fill', C.gold).text(':' + port);
    });
    actTitle.attr('y', 104);
    let k = 0;
    while (run.alive(tk)) {
      const tgt = k++ % 3;
      const it = checklist([['recebe o segmento', 'do IP'], ['confere os valores', 'do cabeçalho (ex.: checksum)'], ['extrai a mensagem', 'da aplicação'], ['demultiplexa: entrega pelo', 'socket ao processo certo']], C.teal);
      gPk.selectAll('*').remove();
      let p = seg(gPk, [{ t: ':' + ps[tgt][1], c: C.gold, w: 58 }, { t: 'msg', c: C.teal, w: 50 }]).attr('transform', `translate(300,${LY(2) + 30})`).attr('opacity', 0);
      p.transition().duration(300).attr('opacity', 1);
      await end(p.transition().delay(300).duration(600).attr('transform', `translate(300,${LY(1) + 30})`));
      on(it[0]); await sleep(700); if (!run.alive(tk)) return;
      p.select('rect').transition().duration(200).attr('fill', '#ffd27a').transition().duration(300).attr('fill', C.gold);
      on(it[1]); await sleep(900); if (!run.alive(tk)) return;
      p.remove();
      p = seg(gPk, [{ t: 'msg', c: C.teal, w: 50 }]).attr('transform', `translate(300,${LY(1) + 30})`);
      on(it[2]); await sleep(700); if (!run.alive(tk)) return;
      on(it[3]);
      await end(p.transition().duration(800).attr('transform', `translate(${90 + tgt * 64},${LY(0) + 18})`));
      await end(p.transition().duration(500).attr('transform', `translate(${90 + tgt * 64},64)`).attr('opacity', 0));
      procRow.select('.pr' + tgt).transition().duration(200).attr('stroke', C.ink).attr('stroke-width', 3).transition().delay(500).duration(300).attr('stroke-width', 0);
      await sleep(900);
    }
  }

  /* ---- passo 5: serviços ---- */
  const gS = L.svc;
  const cards = [
    { x: 40, t: 'TCP', c: C.teal, s: 'Transmission Control Protocol', f: ['entrega confiável e em ordem', 'controle de congestionamento', 'controle de fluxo', 'estabelecimento de conexão'] },
    { x: 420, t: 'UDP', c: C.coral, s: 'User Datagram Protocol', f: ['entrega não confiável', 'sem garantia de ordem', 'extensão “sem frescuras”', 'do IP de melhor esforço'] }
  ];
  const feats = [];
  cards.forEach(cd => {
    gS.append('rect').attr('x', cd.x).attr('y', 70).attr('width', 340).attr('height', 340).attr('rx', 14).attr('fill', '#fff').attr('stroke', cd.c).attr('stroke-width', 2.5);
    gS.append('text').attr('x', cd.x + 24).attr('y', 118).attr('class', 'ttl').style('font-size', '34px').style('fill', cd.c).text(cd.t);
    gS.append('text').attr('x', cd.x + 24).attr('y', 142).attr('class', 'lbl-sm').text(cd.s);
    cd.f.forEach((f, i) => {
      const g = gS.append('g').attr('transform', `translate(${cd.x + 28},${190 + i * 52})`);
      g.append('circle').attr('r', 11).attr('fill', cd.c).attr('opacity', .15);
      g.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-weight', 700).style('fill', cd.c).text(cd.t === 'TCP' ? '✓' : (i < 2 ? '✗' : '·'));
      g.append('text').attr('x', 22).attr('y', 5).style('font-size', '14px').text(f);
      feats.push(g);
    });
  });
  gS.append('text').attr('x', 400).attr('y', 458).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('serviços que nenhum dos dois oferece');
  [['garantia de atraso', 250], ['garantia de banda', 550]].forEach(([t, x]) => {
    const g = gS.append('g').attr('transform', `translate(${x},500)`);
    g.append('rect').attr('x', -110).attr('y', -20).attr('width', 220).attr('height', 40).attr('rx', 20).attr('fill', '#f6f3ec');
    g.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-size', '14px').style('fill', C.muted).text(t);
    g.append('line').attr('x1', -90).attr('x2', 90).attr('y1', 0).attr('y2', 0).attr('stroke', C.coral).attr('stroke-width', 2.5);
  });

  const show = { 0: 'net', 1: 'house', 2: 'net', 3: 'act', 4: 'act', 5: 'svc' };
  return {
    step(i) {
      const tk = run.next();
      gN.selectAll('.anim').interrupt().remove();
      gH.selectAll('.anim').interrupt().remove();
      gPk.selectAll('*').interrupt().remove();
      Object.entries(L).forEach(([k, g]) => fadeTo(g, show[i] === k ? 1 : 0, 400));
      if (i === 0 || i === 2) {
        netLoop(tk);
        fadeTo(netOv, i === 2 ? 1 : 0);
        [0, 1].forEach(s => {
          layerR[s + '-2'].transition().duration(400).attr('fill', i === 2 ? '#e4e0fb' : '#ebe6db');
        });
        logLbl.transition().duration(300).attr('opacity', 1);
      }
      if (i === 1) houseLoop(tk);
      if (i === 3) senderLoop(tk);
      if (i === 4) recvLoop(tk);
      if (i === 5) feats.forEach((g, k) => g.attr('opacity', 0).transition().delay(150 + k * 110).duration(350).attr('opacity', 1));
    }
  };
}

/* =====================================================================
 * 1. MULTIPLEXAÇÃO / DEMULTIPLEXAÇÃO
 * ===================================================================== */
function hostCard(g, x, y, w, h, title, sub) {
  g.append('rect').attr('x', x).attr('y', y).attr('width', w).attr('height', h).attr('rx', 12).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
  g.append('text').attr('x', x + w / 2).attr('y', y + 24).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '15px').text(title);
  if (sub) g.append('text').attr('x', x + w / 2).attr('y', y + 41).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('fill', C.violet).text(sub);
}
function sockChip(g, x, y, label, port, color = C.teal) {
  const s = g.append('g').attr('transform', `translate(${x},${y})`);
  s.append('rect').attr('x', -38).attr('y', -16).attr('width', 76).attr('height', 32).attr('rx', 16).attr('fill', color);
  s.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 700).style('fill', '#fff').text(label);
  const d = s.append('g').attr('transform', 'translate(0,28)');
  d.append('rect').attr('x', -30).attr('y', -10).attr('width', 60).attr('height', 20).attr('rx', 4).attr('fill', C.gold);
  d.append('text').attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10.5px').style('font-weight', 600).style('fill', '#fff').text(port);
  return s;
}
function portEnv(g, color, text) {
  const e = envelope(g, color);
  e.append('text').attr('y', -14).attr('text-anchor', 'middle').attr('class', 'halo mono').style('font-size', '10.5px').style('font-weight', 600).style('fill', color).text(text);
  return e;
}

function vizDemux() {
  const svg = d3.select('#viz-demux');
  const run = runner();
  const L = {};
  ['q', 'fmt', 'udp', 'tcp', 'sum'].forEach(k => { L[k] = svg.append('g').attr('opacity', 0); });

  /* passo 0 */
  const gQ = L.q;
  hostCard(gQ, 340, 50, 430, 470, 'seu computador', 'IP 177.37.120.8');
  const ps = [['navegador', 52814, C.teal], ['Netflix', 50110, C.coral], ['Skype', 49733, C.violet]];
  const px = [430, 555, 680];
  ps.forEach(([n, p, c], i) => sockChip(gQ, px[i], 120, n, ':' + p, c));
  gQ.append('rect').attr('x', 365).attr('y', 205).attr('width', 380).attr('height', 50).attr('rx', 8).attr('fill', '#fde3df');
  gQ.append('text').attr('x', 555).attr('y', 235).attr('text-anchor', 'middle').style('font-weight', 600).style('fill', C.coral).text('transporte: demultiplexa');
  ['rede', 'enlace', 'física'].forEach((l, i) => {
    gQ.append('rect').attr('x', 365).attr('y', 270 + i * 60).attr('width', 380).attr('height', 46).attr('rx', 8).attr('fill', '#ebe6db');
    gQ.append('text').attr('x', 555).attr('y', 298 + i * 60).attr('text-anchor', 'middle').attr('class', 'lbl').text(l);
  });
  gQ.append('ellipse').attr('cx', 150).attr('cy', 470).attr('rx', 120).attr('ry', 55).attr('fill', '#efeae0');
  gQ.append('text').attr('x', 150).attr('y', 475).attr('text-anchor', 'middle').attr('class', 'lbl').text('Internet');
  const qMark = gQ.append('text').attr('x', 555).attr('y', 190).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '28px').style('fill', C.coral).text('?');
  async function qLoop(tk) {
    let k = 0;
    while (run.alive(tk)) {
      const i = [1, 0, 2, 0][k++ % 4];
      const e = portEnv(gQ, ps[i][2], 'porta destino ' + ps[i][1]).attr('transform', 'translate(150,470)');
      await end(e.transition().duration(900).ease(d3.easeCubicInOut).attr('transform', 'translate(420,440)'));
      if (!run.alive(tk)) return;
      await end(e.transition().duration(800).attr('transform', 'translate(555,232)'));
      if (!run.alive(tk)) return;
      qMark.transition().duration(200).attr('opacity', 0);
      await sleep(350);
      await end(e.transition().duration(700).attr('transform', `translate(${px[i]},148)`));
      e.transition().duration(300).attr('opacity', 0).remove();
      await sleep(500);
    }
  }

  /* passo 1: formato */
  const gF = L.fmt;
  gF.append('rect').attr('x', 130).attr('y', 70).attr('width', 540).attr('height', 380).attr('rx', 12).attr('fill', '#f3f0fb').attr('stroke', C.violet).attr('stroke-width', 2).attr('stroke-dasharray', '6 5');
  gF.append('text').attr('x', 150).attr('y', 95).attr('class', 'lbl-sm').style('font-weight', 700).style('fill', C.violet).style('letter-spacing', '.08em').text('DATAGRAMA IP');
  const fr = [];
  const row = (y, h, cells) => { const g = gF.append('g'); cells.forEach(([x, w, t, c, txt]) => { g.append('rect').attr('x', x).attr('y', y).attr('width', w).attr('height', h).attr('rx', 6).attr('fill', c).attr('stroke', '#fff').attr('stroke-width', 3); mtext(g, x + w / 2, y + h / 2 + 5, t, 'lbl').style('font-weight', 600).style('fill', txt || C.ink); }); fr.push(g); };
  row(108, 46, [[160, 240, 'IP de origem', '#d9d4f7'], [400, 240, 'IP de destino', '#d9d4f7']]);
  row(170, 46, [[160, 240, 'porta de origem', C.gold, '#fff'], [400, 240, 'porta de destino', C.gold, '#fff']]);
  row(216, 46, [[160, 480, 'outros campos do cabeçalho', '#ebe6db']]);
  row(262, 150, [[160, 480, ['dados da aplicação', '(payload)'], '#d6f1ee']]);
  gF.append('path').attr('d', 'M160,470 H640').attr('stroke', C.ink2).attr('stroke-width', 1.5).attr('marker-end', mk(C.ink)).attr('marker-start', mk(C.ink));
  gF.append('text').attr('x', 400).attr('y', 492).attr('text-anchor', 'middle').attr('class', 'lbl').text('32 bits');
  mtext(gF, 400, 535, ['IP leva ao host · porta leva ao socket'], 'lbl').style('font-weight', 600).style('fill', C.ink);
  const segBr = gF.append('g');
  segBr.append('path').attr('d', 'M680,170 h12 V412 h-12').attr('fill', 'none').attr('stroke', C.gold).attr('stroke-width', 2.5);
  mtext(segBr, 700, 290, ['segmento', 'TCP/UDP'], 'lbl', 'start').style('font-weight', 700).style('fill', '#c98a0c');

  /* passo 2: UDP */
  const gU = L.udp;
  hostCard(gU, 290, 60, 220, 190, 'servidor B', 'IP B');
  sockChip(gU, 400, 140, 'P1', 'UDP :6428', C.coral);
  gU.append('text').attr('x', 400).attr('y', 225).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').text('bind(myaddr, 6428)');
  hostCard(gU, 40, 360, 200, 170, 'cliente A', 'IP A');
  sockChip(gU, 140, 440, 'P3', 'UDP :9157', C.teal);
  hostCard(gU, 560, 360, 200, 170, 'cliente C', 'IP C');
  sockChip(gU, 660, 440, 'P4', 'UDP :5775', C.violet);
  const uNote = gU.append('text').attr('x', 400).attr('y', 330).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600);
  const sockHit = gU.append('circle').attr('cx', 400).attr('cy', 140).attr('r', 44).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 3).attr('opacity', 0);
  async function udpLoop(tk) {
    const trips = [
      { from: [140, 420], to: [400, 165], c: C.teal, t: 'orig 9157 → dest 6428', n: 'A → B: cai no socket da porta 6428' },
      { from: [400, 165], to: [140, 420], c: C.coral, t: 'orig 6428 → dest 9157', n: 'resposta: portas trocadas', back: true },
      { from: [660, 420], to: [400, 165], c: C.violet, t: 'orig 5775 → dest 6428', n: 'C → B: o MESMO socket da porta 6428' }
    ];
    while (run.alive(tk)) {
      for (const tr of trips) {
        uNote.text(tr.n).style('fill', tr.c);
        const e = portEnv(gU, tr.c, tr.t).attr('transform', `translate(${tr.from})`);
        await end(e.transition().duration(1400).ease(d3.easeCubicInOut).attr('transform', `translate(${tr.to})`));
        if (!run.alive(tk)) return;
        if (!tr.back) sockHit.attr('opacity', 1).attr('r', 40).transition().duration(600).attr('r', 56).attr('opacity', 0);
        e.transition().duration(300).attr('opacity', 0).remove();
        await sleep(700);
      }
    }
  }

  /* passo 3: TCP */
  const gT = L.tcp;
  hostCard(gT, 220, 50, 360, 230, 'servidor B', 'IP B · porta 80');
  const tSock = [[290, 'P4', 'A:9157', C.teal], [400, 'P5', 'C:5775', C.violet], [510, 'P6', 'C:9157', C.gold]];
  tSock.forEach(([x, l, t, c]) => {
    sockChip(gT, x, 130, l, ':80', c);
    mtext(gT, x, 200, ['(' + t + ',', 'B:80)'], 'mono').style('font-size', '10.5px').style('fill', c).style('font-weight', 600);
  });
  gT.append('text').attr('x', 400).attr('y', 260).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('um socket por conexão: (IP orig, porta orig, IP dest, porta dest)');
  hostCard(gT, 40, 380, 200, 170, 'cliente A', 'IP A');
  sockChip(gT, 140, 460, 'P1', ':9157', C.teal);
  hostCard(gT, 510, 380, 260, 170, 'cliente C', 'IP C');
  sockChip(gT, 580, 460, 'P2', ':5775', C.violet);
  sockChip(gT, 700, 460, 'P3', ':9157', C.gold);
  const tNote = gT.append('text').attr('x', 400).attr('y', 340).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600);
  async function tcpLoop(tk) {
    const trips = [
      { from: [140, 440], to: [290, 155], c: C.teal, t: 'A:9157 → B:80' },
      { from: [580, 440], to: [400, 155], c: C.violet, t: 'C:5775 → B:80' },
      { from: [700, 440], to: [510, 155], c: C.gold, t: 'C:9157 → B:80' }
    ];
    while (run.alive(tk)) {
      for (const tr of trips) {
        tNote.text('mesmo destino B:80, quádrupla diferente → socket diferente').style('fill', tr.c);
        const e = portEnv(gT, tr.c, tr.t).attr('transform', `translate(${tr.from})`);
        await end(e.transition().duration(1300).ease(d3.easeCubicInOut).attr('transform', `translate(${tr.to})`));
        if (!run.alive(tk)) return;
        e.transition().duration(300).attr('opacity', 0).remove();
        await sleep(450);
      }
      await sleep(800);
    }
  }
  /* passo 4: resumo */
  const gR = L.sum;
  [[40, 'UDP', C.coral, 'só a porta de destino', 1], [420, 'TCP', C.teal, 'a quádrupla inteira', 3]].forEach(([x, t, c, s, n]) => {
    gR.append('rect').attr('x', x).attr('y', 70).attr('width', 340).attr('height', 380).attr('rx', 14).attr('fill', '#fff').attr('stroke', c).attr('stroke-width', 2.5);
    gR.append('text').attr('x', x + 170).attr('y', 112).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '28px').style('fill', c).text(t);
    gR.append('text').attr('x', x + 170).attr('y', 138).attr('text-anchor', 'middle').attr('class', 'lbl').text('demultiplexa por ' + s);
    const srcY = [200, 280, 360];
    srcY.forEach((y, k) => {
      gR.append('circle').attr('cx', x + 60).attr('cy', y).attr('r', 18).attr('fill', [C.teal, C.violet, C.gold][k]).attr('opacity', .9);
      const ty = n === 1 ? 280 : y;
      gR.append('path').attr('d', `M${x + 80},${y} C ${x + 160},${y} ${x + 180},${ty} ${x + 250},${ty}`).attr('fill', 'none').attr('stroke', [C.teal, C.violet, C.gold][k]).attr('stroke-width', 2.4).attr('marker-end', mk(c)).attr('class', 'flow');
    });
    (n === 1 ? [280] : srcY).forEach(y => { gR.append('rect').attr('x', x + 256).attr('y', y - 16).attr('width', 56).attr('height', 32).attr('rx', 6).attr('fill', C.gold); gR.append('text').attr('x', x + 284).attr('y', y + 5).attr('text-anchor', 'middle').style('font-size', '11px').style('font-weight', 700).style('fill', '#fff').text('socket'); });
  });
  mtext(gR, 400, 510, ['multiplexação e demultiplexação acontecem em todas as camadas'], 'lbl').style('font-weight', 600).style('fill', C.ink);

  const show = { 0: 'q', 1: 'fmt', 2: 'udp', 3: 'tcp', 4: 'sum' };
  return {
    step(i) {
      const tk = run.next();
      svg.selectAll('.anim').interrupt().remove();
      Object.entries(L).forEach(([k, g]) => fadeTo(g, show[i] === k ? 1 : 0, 400));
      if (i === 0) { qMark.attr('opacity', 1); qLoop(tk); }
      if (i === 1) fr.forEach((g, k) => g.attr('opacity', 0).transition().delay(150 + k * 220).duration(400).attr('opacity', 1));
      if (i === 2) udpLoop(tk);
      if (i === 3) tcpLoop(tk);
    }
  };
}

/* ---------- widget: seja o demultiplexador ---------- */
function widgetDemux() {
  const svg = d3.select('#dmx-svg'), cap = document.getElementById('dmx-cap');
  let proto = 'udp', conns = [], log = [];
  const CL = { A: { y: 70, c: C.teal }, C: { y: 180, c: C.violet }, D: { y: 290, c: C.gold } };
  const gBase = svg.append('g'), gS = svg.append('g'), gAnim = svg.append('g');
  Object.entries(CL).forEach(([k, v]) => {
    const g = gBase.append('g').attr('transform', `translate(70,${v.y})`);
    icon(g, 'laptop', v.c);
    g.append('text').attr('x', 40).attr('y', 5).style('font-weight', 600).text('cliente ' + k);
    g.append('text').attr('x', 40).attr('y', 21).attr('class', 'mono').style('font-size', '11px').style('fill', C.muted).text('IP ' + k);
  });
  gBase.append('rect').attr('x', 480).attr('y', 20).attr('width', 400).attr('height', 320).attr('rx', 14).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
  gBase.append('text').attr('x', 680).attr('y', 46).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text('servidor B');
  function sockets() {
    gS.selectAll('*').remove();
    if (proto === 'udp') {
      const g = gS.append('g').attr('transform', 'translate(510,80)');
      g.append('rect').attr('width', 340).attr('height', 60).attr('rx', 10).attr('fill', C.coral);
      g.append('text').attr('x', 18).attr('y', 26).style('font-weight', 700).style('fill', '#fff').text('socket UDP · porta 6428');
      g.append('text').attr('x', 18).attr('y', 46).attr('class', 'mono').style('font-size', '11px').style('fill', '#fff').text('recebido de: ' + (log.join(', ') || '—'));
      return [{ x: 510, y: 110 }];
    }
    const out = [];
    const w = gS.append('g').attr('transform', 'translate(510,70)');
    w.append('rect').attr('width', 340).attr('height', 44).attr('rx', 10).attr('fill', '#efeae0').attr('stroke', C.ink2).attr('stroke-dasharray', '4 4');
    w.append('text').attr('x', 16).attr('y', 27).style('font-weight', 600).style('font-size', '13px').text('socket de boas-vindas · porta 80 (listen)');
    out.push({ x: 510, y: 92 });
    conns.forEach((c, i) => {
      const g = gS.append('g').attr('transform', `translate(510,${130 + i * 50})`);
      g.append('rect').attr('width', 340).attr('height', 42).attr('rx', 10).attr('fill', CL[c.c].c);
      g.append('text').attr('x', 16).attr('y', 18).style('font-weight', 700).style('font-size', '12px').style('fill', '#fff').text(`socket P${i + 4} · conexão própria`);
      g.append('text').attr('x', 16).attr('y', 34).attr('class', 'mono').style('font-size', '11px').style('fill', '#fff').text(`(${c.c}, ${c.port}, B, 80) · ${c.n} segmento(s)`);
      out.push({ x: 510, y: 151 + i * 50 });
    });
    return out;
  }
  let pos = sockets();
  function send(c, port) {
    const v = CL[c];
    const tuple = `${c}:${port}`;
    let target, msg;
    if (proto === 'udp') {
      log.push(tuple); if (log.length > 6) log.shift();
      target = pos[0]; msg = `UDP olha só a porta de destino (6428): o segmento de ${tuple} vai para o único socket.`;
    } else {
      let idx = conns.findIndex(k => k.c === c && k.port === port);
      if (idx < 0) {
        target = pos[0];
        msg = `Quádrupla nova (${c}, ${port}, B, 80): o socket de boas-vindas aceita e cria um socket só para essa conexão.`;
      } else { target = pos[idx + 1]; msg = `Quádrupla (${c}, ${port}, B, 80) já conhecida: vai direto para o socket P${idx + 4}.`; }
    }
    const e = portEnv(gAnim, v.c, `${tuple} → B:${proto === 'udp' ? 6428 : 80}`).attr('transform', `translate(110,${v.y})`);
    e.transition().duration(1000).ease(d3.easeCubicInOut).attr('transform', `translate(${target.x},${target.y})`)
      .on('end', () => {
        e.transition().duration(250).attr('opacity', 0).remove();
        if (proto === 'tcp') {
          const idx = conns.findIndex(k => k.c === c && k.port === port);
          if (idx < 0) { if (conns.length >= 4) conns.shift(); conns.push({ c, port, n: 1 }); } else conns[idx].n++;
        }
        pos = sockets();
        cap.textContent = msg;
      });
  }
  segment('#dmx-proto', b => { proto = b.dataset.p; conns = []; log = []; pos = sockets(); cap.textContent = proto === 'udp' ? 'Modo UDP: um socket para todos.' : 'Modo TCP: um socket por quádrupla.'; });
  document.querySelectorAll('#dmx-send button').forEach(b => b.addEventListener('click', () => send(b.dataset.c, +b.dataset.port)));
  document.getElementById('dmx-reset').addEventListener('click', () => { conns = []; log = []; pos = sockets(); cap.textContent = 'Envie um segmento.'; });
}

/* =====================================================================
 * 2. UDP
 * ===================================================================== */
function widgetUdp() {
  headerWidget('udp-hdr', 'udp-info', [
    [{ f: 'sp', l: 'porta de origem', w: 16, v: '52814', c: 'gold' }, { f: 'dp', l: 'porta de destino', w: 16, v: '53', c: 'gold' }],
    [{ f: 'len', l: 'comprimento', w: 16, v: '41', c: 'violet' }, { f: 'ck', l: 'checksum', w: 16, v: '0x1c46', c: 'coral' }],
    [{ f: 'data', l: 'dados da aplicação (payload) · ex.: uma consulta DNS', w: 32, c: 'teal', tall: true }]
  ], {
    sp: ['Porta de origem (16 bits)', 'A porta do socket que enviou. Serve como “endereço de retorno”: a resposta virá com ela como porta de destino. No exemplo, uma porta efêmera do cliente DNS.'],
    dp: ['Porta de destino (16 bits)', 'É o único campo que o UDP usa para <b>demultiplexar</b>: o segmento vai para o socket ligado a essa porta. 53 é a porta do DNS.'],
    len: ['Comprimento (16 bits)', 'Tamanho do segmento UDP inteiro, <b>em bytes, incluindo o cabeçalho</b> de 8 bytes. Aqui: 8 de cabeçalho + 33 de dados = 41.'],
    ck: ['Checksum (16 bits)', 'Detecta erros (bits invertidos) no segmento. Calculado sobre o cabeçalho, os dados e também os endereços IP (pseudo-cabeçalho). Veja o widget logo abaixo.'],
    data: ['Dados da aplicação', 'A mensagem que veio da (ou vai para a) camada de aplicação, sem nenhuma alteração. O UDP não corta nem junta mensagens: cada <code>sendto()</code> vira um segmento.']
  });
}

function widgetChecksum() {
  const grid = document.getElementById('ck-grid'), verdict = document.getElementById('ck-verdict');
  const P = { book: [0b1110011001100110, 0b1101010101010101] };
  let a = P.book[0], b = P.book[1], fa = 0, fb = 0;
  const bits = (v, n = 16) => v.toString(2).padStart(n, '0').split('');
  const wrap = s => { while (s > 0xffff) s = (s & 0xffff) + (s >>> 16); return s; };
  function row(label, v, opts = {}) {
    const n = opts.n || 16;
    const bs = bits(v, n);
    const cells = bs.map((x, i) => {
      const idx = n - 1 - i;
      const flip = opts.flip && (opts.flip >> idx) & 1;
      return `<button class="bit${flip ? ' err' : ''}${opts.cls ? ' ' + opts.cls : ''}" data-r="${opts.r || ''}" data-i="${idx}" ${opts.r ? '' : 'tabindex="-1"'}>${x}</button>`;
    }).join('');
    return `<div class="ck-row${opts.sum ? ' sum' : ''}"><span class="ck-l">${label}</span><span class="ck-b" style="--n:${n}">${n === 17 ? cells : '<i></i>' + cells}</span></div>`;
  }
  function render() {
    const s = a + b, w = wrap(s), ck = (~w) & 0xffff;
    const ra = a ^ fa, rb = b ^ fb;
    const rs = wrap(wrap(ra + rb) + ck);
    const ok = rs === 0xffff;
    grid.innerHTML = `
      <div class="ck-side"><p class="mini-label">remetente</p>
        ${row('1ª palavra', a, { r: 'a' })}
        ${row('2ª palavra', b, { r: 'b' })}
        ${row('soma', s, { n: 17, sum: true, cls: s > 0xffff ? 'carry' : '' })}
        ${row('wraparound', w, { sum: true })}
        ${row('checksum', ck, { cls: 'ck' })}
      </div>
      <div class="ck-side"><p class="mini-label">destinatário</p>
        ${row('1ª recebida', ra, { r: 'fa', flip: fa })}
        ${row('2ª recebida', rb, { r: 'fb', flip: fb })}
        ${row('checksum', ck, { cls: 'ck' })}
        ${row('soma de tudo', rs, { sum: true, cls: ok ? 'ok' : 'bad' })}
        <p class="ck-note">${s > 0xffff ? 'Houve “vai-um” no bit 17: ele foi somado de volta (wraparound). ' : ''}O destinatário soma tudo, incluindo o checksum: se o resultado for <b>só 1s</b>, não detecta erro.</p>
      </div>`;
    const changed = (fa | fb) !== 0;
    verdict.innerHTML = !changed ? '✓ Nenhum bit mudou no caminho: soma = 1111111111111111.'
      : ok ? '<b class="hl-coral">⚠ Erro NÃO detectado!</b> Os bits mudaram, mas as trocas se cancelaram na soma: a proteção do checksum é fraca.'
        : '<b class="hl-teal">✓ Erro detectado</b>: a soma não deu só 1s, então o segmento é descartado (ou entregue com aviso).';
    grid.querySelectorAll('.bit[data-r]').forEach(el => {
      const r = el.dataset.r; if (!r) return;
      el.addEventListener('click', () => {
        const m = 1 << +el.dataset.i;
        if (r === 'a') a ^= m; else if (r === 'b') b ^= m; else if (r === 'fa') fa ^= m; else fb ^= m;
        document.querySelectorAll('#ck-preset button').forEach(x => x.classList.remove('on'));
        render();
      });
    });
  }
  segment('#ck-preset', btn => {
    a = P.book[0]; b = P.book[1];
    fa = 0; fb = 0;
    if (btn.dataset.k === 'one') fa = 1 << 9;
    if (btn.dataset.k === 'two') { fa = 0b11; fb = 0b11; }
    render();
  });
  render();
}

/* =====================================================================
 * 3. TRANSFERÊNCIA CONFIÁVEL (scrolly)
 * ===================================================================== */
function fsmState(g, x, y, lines, color = C.teal) {
  g.append('ellipse').attr('cx', x).attr('cy', y).attr('rx', 88).attr('ry', 46).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2.6);
  mtext(g, x, y - (lines.length - 1) * 8 + 4, lines, 'lbl').style('font-weight', 600).style('fill', C.ink);
}
function fsmLoop(g, x, y, ev, acts, color = C.teal) {
  g.append('path').attr('d', `M${x - 40},${y - 42} C ${x - 90},${y - 150} ${x + 90},${y - 150} ${x + 40},${y - 42}`).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2).attr('marker-end', mk(color));
  const t = g.append('g').attr('transform', `translate(${x},${y - 200})`);
  t.append('text').attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('font-weight', 600).style('fill', color).text(ev);
  t.append('line').attr('x1', -90).attr('x2', 90).attr('y1', 8).attr('y2', 8).attr('stroke', C.ink2);
  acts.forEach((a, i) => t.append('text').attr('y', 26 + i * 16).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').text(a));
}

function vizRdt() {
  const svg = d3.select('#viz-rdt');
  const run = runner();
  const gAbs = svg.append('g').attr('opacity', 0), gImp = svg.append('g').attr('opacity', 0), gFsm = svg.append('g').attr('opacity', 0), gTl = svg.append('g');
  /* abstração */
  gAbs.append('text').attr('x', 30).attr('y', 50).attr('class', 'lbl-sm').style('letter-spacing', '.1em').style('font-weight', 700).text('ABSTRAÇÃO DO SERVIÇO');
  pill(gAbs, 150, 110, 170, 'processo remetente', C.teal, { h: 44 });
  pill(gAbs, 650, 110, 170, 'processo destinatário', C.teal, { h: 44 });
  gAbs.append('rect').attr('x', 240).attr('y', 92).attr('width', 320).attr('height', 36).attr('rx', 18).attr('fill', '#d6f1ee').attr('stroke', C.teal).attr('stroke-width', 2);
  gAbs.append('text').attr('x', 400).attr('y', 160).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).style('fill', C.teal).text('canal confiável');
  const absPath = gAbs.append('path').attr('d', 'M245,110 H555').attr('fill', 'none');
  /* implementação */
  gImp.append('text').attr('x', 30).attr('y', 225).attr('class', 'lbl-sm').style('letter-spacing', '.1em').style('font-weight', 700).text('IMPLEMENTAÇÃO DO SERVIÇO');
  [[60, 'lado remetente', 'do rdt'], [520, 'lado destinatário', 'do rdt']].forEach(([x, a, b]) => {
    gImp.append('rect').attr('x', x).attr('y', 300).attr('width', 220).attr('height', 76).attr('rx', 10).attr('fill', '#fff7e6').attr('stroke', C.gold).attr('stroke-width', 2);
    mtext(gImp, x + 110, 332, [a, b], 'lbl').style('font-weight', 600).style('fill', C.ink);
  });
  gImp.append('ellipse').attr('cx', 400).attr('cy', 500).attr('rx', 150).attr('ry', 56).attr('fill', '#efeae0');
  mtext(gImp, 400, 497, ['canal não confiável', '(perde, corrompe)'], 'lbl').style('font-weight', 600);
  const arrows = [
    ['M150,140 V292', 'rdt_send()', 160, 230, 'start'],
    ['M170,382 C 190,470 230,500 262,500', 'udt_send()', 160, 460, 'end'],
    ['M538,500 C 570,500 610,470 630,384', 'rdt_rcv()', 640, 460, 'start'],
    ['M650,296 V140', 'deliver_data()', 660, 230, 'start']
  ];
  arrows.forEach(([d, l, lx, ly, an]) => {
    gImp.append('path').attr('d', d).attr('fill', 'none').attr('stroke', C.ink2).attr('stroke-width', 2).attr('marker-end', mk(C.ink));
    gImp.append('text').attr('x', lx).attr('y', ly).attr('text-anchor', an).attr('class', 'mono').style('font-size', '12.5px').style('font-weight', 600).style('fill', C.violet).text(l);
  });
  const chPath = gImp.append('path').attr('d', 'M262,500 H538').attr('fill', 'none');
  async function absLoop(tk, withImp) {
    let k = 0;
    while (run.alive(tk)) {
      const e = envelope(gAbs, C.teal).attr('transform', 'translate(245,110)');
      moveAlong(e, absPath.node(), 1600).then(() => e.remove());
      if (withImp) {
        const kind = k++ % 4;
        const p = envelope(gImp, kind === 1 ? C.coral : C.gold).attr('transform', 'translate(262,500)');
        const Ln = chPath.node().getTotalLength();
        await end(p.transition().duration(1500).ease(d3.easeLinear).attrTween('transform', () => t => { const q = chPath.node().getPointAtLength(t * Ln * (kind === 3 ? .5 : 1)); return `translate(${q.x},${q.y})`; }));
        if (!run.alive(tk)) return;
        if (kind === 3) { p.append('path').attr('d', 'M-9 -9 L9 9 M9 -9 L-9 9').attr('stroke', C.coral).attr('stroke-width', 3); p.append('text').attr('y', -14).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).text('perdido'); }
        if (kind === 1) p.append('text').attr('y', -14).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).text('⚡ corrompido');
        p.transition().delay(500).duration(300).attr('opacity', 0).remove();
        await sleep(600);
      } else await sleep(1900);
    }
  }
  /* rdt1.0 */
  gFsm.append('text').attr('x', 220).attr('y', 470).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text('remetente');
  gFsm.append('text').attr('x', 580).attr('y', 470).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text('destinatário');
  fsmState(gFsm, 220, 380, ['Espera chamada', 'de cima']);
  fsmLoop(gFsm, 220, 380, 'rdt_send(data)', ['packet = make_pkt(data)', 'udt_send(packet)']);
  fsmState(gFsm, 580, 380, ['Espera chamada', 'de baixo'], C.violet);
  fsmLoop(gFsm, 580, 380, 'rdt_rcv(packet)', ['extract(packet, data)', 'deliver_data(data)'], C.violet);
  gFsm.append('path').attr('d', 'M120,530 H680').attr('stroke', C.teal).attr('stroke-width', 8).attr('stroke-linecap', 'round').attr('opacity', .25);
  gFsm.append('text').attr('x', 400).attr('y', 565).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('canal perfeitamente confiável: sem erros de bit, sem perdas');
  const fsmPath = gFsm.append('path').attr('d', 'M120,530 H680').attr('fill', 'none');
  async function fsmLoopAnim(tk) {
    while (run.alive(tk)) {
      const e = envelope(gFsm, C.teal);
      await moveAlong(e, fsmPath.node(), 2000);
      e.remove(); await sleep(400);
    }
  }
  /* timelines */
  const TL = {
    3: { unit: 34, spec: {
      msgs: [{ from: 0, t: 0, label: 'pkt', corrupt: true }, { from: 1, t: 2.4, label: 'NAK', color: C.coral }, { from: 0, t: 4.8, label: 'pkt (retransmitido)', color: C.gold }, { from: 1, t: 7.2, label: 'ACK' }],
      notes: [{ side: 0, t: 0, text: ['envia e espera'] }, { side: 1, t: 2.2, text: ['checksum falhou:', 'responde NAK'], color: C.coral }, { side: 0, t: 4.6, text: ['NAK: retransmite'] }, { side: 1, t: 7, text: ['ok: entrega', 'e responde ACK'], color: C.teal }, { side: 0, t: 9.4, text: ['ACK: próximo dado'] }] } },
    4: { unit: 34, spec: {
      msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.4, label: 'ACK', corrupt: true }, { from: 0, t: 4.8, label: 'pkt0 (de novo)', color: C.gold }, { from: 1, t: 7.2, label: 'ACK' }],
      notes: [{ side: 1, t: 2.2, text: ['recebe pkt0, entrega,', 'responde ACK'] }, { side: 0, t: 4.6, text: ['ACK corrompido:', 'retransmite pkt0'], color: C.coral }, { side: 1, t: 7, text: ['pkt0 de novo = duplicata:', 'descarta e reenvia ACK'], color: C.gold }, { side: 0, t: 9.4, text: ['ACK ok: envia pkt1'] }] } },
    5: { unit: 29, spec: {
      msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.4, label: 'ACK0' }, { from: 0, t: 4.8, label: 'pkt1', corrupt: true }, { from: 1, t: 7.2, label: 'ACK0 (duplicado)', color: C.coral }, { from: 0, t: 9.6, label: 'pkt1 (de novo)', color: C.gold }, { from: 1, t: 12, label: 'ACK1' }],
      notes: [{ side: 1, t: 7, text: ['pkt1 corrompido:', 'confirma o último bom (0)'], color: C.coral }, { side: 0, t: 9.4, text: ['ACK duplicado =', 'NAK: retransmite'], color: C.coral }] } },
    6: { unit: 29, spec: {
      msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.4, label: 'ack0' }, { from: 0, t: 4.8, label: 'pkt1', lost: .5 }, { from: 0, t: 10, label: 'pkt1 (retransmitido)', color: C.gold }, { from: 1, t: 12.4, label: 'ack1' }],
      timers: [{ t0: 0, t1: 4.4 }, { t0: 4.8, t1: 9.8, fire: true }],
      notes: [{ side: 1, t: 12.2, text: ['recebe pkt1, envia ack1'] }] } }
  };
  async function tlLoop(tk, i) {
    while (run.alive(tk)) {
      gTl.selectAll('*').interrupt().remove();
      const dur = timeline(gTl, TL[i].spec, { unit: TL[i].unit, y0: 110, ms: 380 });
      await sleep(dur + 2800);
    }
  }
  return {
    step(i) {
      const tk = run.next();
      svg.selectAll('.anim').interrupt().remove();
      gTl.selectAll('*').interrupt().remove();
      fadeTo(gAbs, i <= 1 ? 1 : 0); fadeTo(gImp, i === 1 ? 1 : 0); fadeTo(gFsm, i === 2 ? 1 : 0);
      if (i <= 1) absLoop(tk, i === 1);
      if (i === 2) fsmLoopAnim(tk);
      if (i >= 3) tlLoop(tk, i);
    }
  };
}

/* ---------- widget: rdt3.0 em ação ---------- */
function widgetRdt3() {
  const svg = d3.select('#rdt3-svg');
  const S = {
    a: { msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.2, label: 'ack0' }, { from: 0, t: 4.4, label: 'pkt1' }, { from: 1, t: 6.6, label: 'ack1' }, { from: 0, t: 8.8, label: 'pkt0' }, { from: 1, t: 11, label: 'ack0' }],
      notes: [{ side: 1, t: 2, text: 'recebe pkt0, envia ack0' }, { side: 1, t: 6.4, text: 'recebe pkt1, envia ack1' }, { side: 1, t: 10.8, text: 'recebe pkt0, envia ack0' }],
      timers: [{ t0: 0, t1: 4.2 }, { t0: 4.4, t1: 8.6 }, { t0: 8.8, t1: 13 }] },
    b: { msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.2, label: 'ack0' }, { from: 0, t: 4.4, label: 'pkt1', lost: .5 }, { from: 0, t: 9.6, label: 'pkt1 (reenvio)', color: C.gold }, { from: 1, t: 11.8, label: 'ack1' }, { from: 0, t: 14, label: 'pkt0' }, { from: 1, t: 16.2, label: 'ack0' }],
      notes: [{ side: 1, t: 2, text: 'recebe pkt0, envia ack0' }, { side: 1, t: 11.6, text: 'recebe pkt1, envia ack1' }, { side: 1, t: 16, text: 'recebe pkt0, envia ack0' }],
      timers: [{ t0: 0, t1: 4.2 }, { t0: 4.4, t1: 9.4, fire: true }, { t0: 9.6, t1: 13.8 }] },
    c: { msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.2, label: 'ack0' }, { from: 0, t: 4.4, label: 'pkt1' }, { from: 1, t: 6.6, label: 'ack1', lost: .5 }, { from: 0, t: 9.6, label: 'pkt1 (reenvio)', color: C.gold }, { from: 1, t: 11.8, label: 'ack1' }, { from: 0, t: 14, label: 'pkt0' }, { from: 1, t: 16.2, label: 'ack0' }],
      notes: [{ side: 1, t: 6.4, text: 'recebe pkt1, envia ack1' }, { side: 1, t: 11.6, text: ['recebe pkt1 de novo:', 'duplicata! descarta, reenvia ack1'], color: C.gold }],
      timers: [{ t0: 0, t1: 4.2 }, { t0: 4.4, t1: 9.4, fire: true }, { t0: 9.6, t1: 13.8 }] },
    d: { msgs: [{ from: 0, t: 0, label: 'pkt0' }, { from: 1, t: 2.2, label: 'ack0' }, { from: 0, t: 4.4, label: 'pkt1' }, { from: 1, t: 6.6, label: 'ack1 (atrasado)', d: 4, color: C.violet }, { from: 0, t: 8.8, label: 'pkt1 (reenvio)', color: C.gold }, { from: 0, t: 10.8, label: 'pkt0' }, { from: 1, t: 11, label: 'ack1', d: 2 }, { from: 1, t: 13, label: 'ack0' }],
      notes: [{ side: 0, t: 10.6, text: ['recebe ack1: envia pkt0'] }, { side: 1, t: 10.8, text: ['pkt1 duplicado:', 'descarta, reenvia ack1'], color: C.gold }, { side: 1, t: 12.8, text: 'recebe pkt0, envia ack0' }, { side: 0, t: 13.2, text: ['ack1 de novo: ignora'], color: C.muted }],
      timers: [{ t0: 0, t1: 4.2 }, { t0: 4.4, t1: 8.6, fire: true }, { t0: 10.8, t1: 15 }] }
  };
  let cur = 'a';
  function play() {
    svg.selectAll('*').interrupt().remove();
    timeline(svg.append('g'), S[cur], { x1: 260, x2: 540, y0: 70, unit: 26, ms: 340, tmax: 18.5 });
  }
  segment('#rdt3-sc', b => { cur = b.dataset.s; play(); });
  document.getElementById('rdt3-play').addEventListener('click', play);
  onVisible(document.getElementById('w-rdt3'), play);
}

/* ---------- widget: utilização pare e espere x pipelining ---------- */
function widgetUtil() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#u-svg'), stats = $('u-stats');
  const fmtRate = r => r >= 1e9 ? fmt(r / 1e9, r % 1e9 ? 1 : 0) + ' Gbps' : r >= 1e6 ? fmt(r / 1e6, r % 1e6 ? 1 : 0) + ' Mbps' : fmt(r / 1e3, 1) + ' kbps';
  const fmtT = s => s >= 1e-3 ? fmt(s * 1e3, s * 1e3 < 10 ? 3 : 1) + ' ms' : fmt(s * 1e6, 1) + ' µs';
  const g = svg.append('g');
  function upd() {
    const R = Math.pow(10, 6 + +$('u-r').value);
    const Rr = +(R.toPrecision(2));
    const d = +$('u-d').value / 1000, L = +$('u-l').value;
    const N = Math.max(1, Math.round(Math.pow(10, +$('u-n').value)));
    const tr = L / Rr, RTT = 2 * d, cyc = RTT + tr;
    const U = Math.min(1, N * tr / cyc);
    $('u-r-o').textContent = fmtRate(Rr); $('u-d-o').textContent = $('u-d').value + ' ms';
    $('u-l-o').textContent = L + ' bits'; $('u-n-o').textContent = N + (N === 1 ? ' (pare e espere)' : '');
    g.selectAll('*').remove();
    const x0 = 40, W = 820;
    g.append('text').attr('x', x0).attr('y', 26).attr('class', 'lbl-sm').style('font-weight', 700).text(`UM CICLO: RTT + L/R = ${fmtT(cyc)}`);
    g.append('rect').attr('x', x0).attr('y', 40).attr('width', W).attr('height', 56).attr('rx', 8).attr('fill', '#f1ede4');
    const bw = Math.max(2, W * Math.min(1, N * tr / cyc));
    g.append('rect').attr('x', x0).attr('y', 40).attr('width', 0).attr('height', 56).attr('rx', 8).attr('fill', U > .95 ? C.teal : C.coral)
      .transition().duration(500).attr('width', bw);
    g.append('text').attr('x', x0 + 10).attr('y', 74).style('font-weight', 700).style('fill', bw > 160 ? '#fff' : C.coral).attr('x', bw > 160 ? x0 + 12 : x0 + bw + 10).text(`transmitindo: ${fmtT(Math.min(N * tr, cyc))}`);
    g.append('text').attr('x', x0 + W - 12).attr('y', 74).attr('text-anchor', 'end').style('font-weight', 600).style('fill', C.muted).text(U < .97 ? 'parado esperando ACKs…' : '');
    // mini linha do tempo
    const y1 = 130, y2 = 215, xs = x0 + 60, xr = x0 + W - 60;
    g.append('text').attr('x', xs).attr('y', y1 - 8).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('remetente');
    g.append('text').attr('x', xr).attr('y', y1 - 8).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('destinatário');
    const shown = Math.min(N, 12);
    for (let k = 0; k < shown; k++) {
      const ty = y1 + (y2 - y1) * Math.min(1, (k * tr) / cyc) * .5;
      g.append('line').attr('x1', xs).attr('y1', ty).attr('x2', xr).attr('y2', ty + 28).attr('stroke', C.teal).attr('stroke-width', 1.6).attr('opacity', .8);
    }
    g.append('line').attr('x1', xr).attr('y1', y1 + 28).attr('x2', xs).attr('y2', y2).attr('stroke', C.violet).attr('stroke-width', 1.6).attr('stroke-dasharray', '4 3');
    g.append('text').attr('x', (xs + xr) / 2).attr('y', y2 + 12).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(N > 12 ? `${N} pacotes saem antes do primeiro ACK voltar (12 desenhados)` : `${N} pacote(s) em voo antes do primeiro ACK voltar`);
    const need = Math.ceil(cyc / tr);
    stats.innerHTML = `
      <div><span>tempo de transmissão L/R</span><b>${fmtT(tr)}</b></div>
      <div><span>utilização U</span><b>${U < .001 ? U.toExponential(2).replace('.', ',') : fmt(U, U < .1 ? 4 : 2)}</b></div>
      <div><span>vazão efetiva U·R</span><b>${fmtRate(U * Rr)}</b></div>
      <div><span>N para encher o cano</span><b>${need.toLocaleString('pt-BR')}</b></div>`;
  }
  ['u-r', 'u-d', 'u-l', 'u-n'].forEach(id => $(id).addEventListener('input', upd));
  upd();
}

/* ---------- widget: Go-Back-N x Selective Repeat ---------- */
function simPipe(proto, N, lostSet, M = 10, D = 5, TO = 13) {
  const msgs = [], snaps = [], log = [];
  let base = 0, next = 0, queue = [];
  const acked = new Array(M).fill(false), sentCount = new Array(M).fill(0), timer = new Array(M).fill(null);
  let gTimer = null;
  let expected = 0; const buf = new Set(), delivered = new Set();
  let rcvbase = 0;
  const arrivals = [];
  let tx = 0, retx = 0, t = 0;
  for (t = 0; t < 140; t++) {
    // chegadas
    arrivals.filter(a => a.t === t).forEach(a => {
      if (a.kind === 'pkt') {
        const k = a.n;
        if (a.lost) return;
        if (proto === 'gbn') {
          if (k === expected) { delivered.add(k); expected++; log.push({ t, s: 1, txt: `recebe pkt${k}, entrega, envia ack${k}` }); sendAck(k, t); }
          else { log.push({ t, s: 1, txt: `recebe pkt${k} fora de ordem: descarta, (re)envia ack${expected - 1}`, c: 'warn' }); if (expected > 0) sendAck(expected - 1, t); }
        } else {
          if (k >= rcvbase && k < rcvbase + N) {
            sendAck(k, t);
            if (k === rcvbase) {
              buf.add(k); const run = [];
              while (buf.has(rcvbase)) { buf.delete(rcvbase); delivered.add(rcvbase); run.push(rcvbase); rcvbase++; }
              log.push({ t, s: 1, txt: `recebe pkt${k}; entrega ${run.map(x => 'pkt' + x).join(', ')}; envia ack${k}` });
            } else { buf.add(k); log.push({ t, s: 1, txt: `recebe pkt${k}: guarda no buffer, envia ack${k}`, c: 'buf' }); }
          } else if (k >= rcvbase - N && k < rcvbase) { sendAck(k, t); log.push({ t, s: 1, txt: `pkt${k} repetido: reenvia ack${k}` }); }
        }
      } else {
        const n = a.n;
        if (proto === 'gbn') {
          if (n >= base) { for (let i = base; i <= n; i++) acked[i] = true; base = n + 1; queue = queue.filter(q => q >= base); log.push({ t, s: 0, txt: `recebe ack${n}: janela avança para ${base}` }); gTimer = base === next ? null : t; }
          else log.push({ t, s: 0, txt: `ack${n} duplicado: ignora`, c: 'muted' });
        } else {
          if (!acked[n]) { acked[n] = true; timer[n] = null; const ob = base; while (base < M && acked[base]) base++; log.push({ t, s: 0, txt: `recebe ack${n}` + (base > ob ? `: janela avança para ${base}` : ': marca como confirmado') }); }
        }
      }
    });
    // timeouts
    if (proto === 'gbn') {
      if (gTimer !== null && t >= gTimer + TO && base < next) { queue = d3.range(base, next); gTimer = t; log.push({ t, s: 0, txt: `timeout do pkt${base}: retransmite pkt${base}–pkt${next - 1}`, c: 'warn' }); }
    } else {
      for (let k = base; k < next; k++) if (!acked[k] && timer[k] !== null && t >= timer[k] + TO && !queue.includes(k)) { queue.push(k); timer[k] = null; log.push({ t, s: 0, txt: `timeout do pkt${k}: retransmite só o pkt${k}`, c: 'warn' }); }
    }
    // envio (um por tick)
    let k = null;
    if (queue.length) k = queue.shift();
    else if (next < base + N && next < M) { k = next; next++; }
    if (k !== null) {
      sentCount[k]++; tx++; const re = sentCount[k] > 1; if (re) retx++;
      const lost = lostSet.has(k) && sentCount[k] === 1;
      msgs.push({ kind: 'pkt', n: k, t0: t, t1: t + D, lost, re });
      arrivals.push({ kind: 'pkt', n: k, t: t + D, lost });
      if (proto === 'gbn') { if (gTimer === null) gTimer = t; } else timer[k] = t;
    }
    snaps.push({ base, next, acked: acked.slice(), delivered: new Set(delivered), buf: new Set(buf), rcv: proto === 'gbn' ? expected : rcvbase });
    if (base >= M && !arrivals.some(a => a.t > t)) break;
  }
  function sendAck(n, tt) { msgs.push({ kind: 'ack', n, t0: tt, t1: tt + D }); arrivals.push({ kind: 'ack', n, t: tt + D }); }
  return { msgs, snaps, log: log.sort((a, b) => a.t - b.t), T: t, tx, retx, M };
}
function widgetGbn() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#gbn-svg'), logEl = $('gbn-log'), stats = $('gbn-stats');
  let proto = 'gbn', N = 4, lost = new Set([2]), sim, tNow = 0, timerD = null;
  const M = 10, xs = 150, xr = 520, yTop = 150, H = 470;
  const gWin = svg.append('g'), gLines = svg.append('g');
  function rebuild() { sim = simPipe(proto, N, lost, M); tNow = 0; draw(); renderLog(-1); }
  const yOf = t => yTop + (t / Math.max(sim.T, 30)) * H;
  function strip(y, label, cellFn, clickable) {
    gWin.append('text').attr('x', 20).attr('y', y + 15).attr('class', 'lbl-sm').style('font-weight', 700).text(label);
    for (let k = 0; k < M; k++) {
      const c = cellFn(k);
      const g = gWin.append('g').attr('transform', `translate(${150 + k * 44},${y})`).style('cursor', clickable ? 'pointer' : 'default');
      g.append('rect').attr('width', 38).attr('height', 24).attr('rx', 5).attr('fill', c.f).attr('stroke', c.s || 'none').attr('stroke-width', 1.6);
      g.append('text').attr('x', 19).attr('y', 16).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('font-weight', 600).style('fill', c.t || C.ink).text(k);
      if (clickable && lost.has(k)) g.append('text').attr('x', 19).attr('y', -5).attr('text-anchor', 'middle').style('font-size', '12px').style('fill', C.coral).style('font-weight', 700).text('✗');
      if (clickable) g.on('click', () => { lost.has(k) ? lost.delete(k) : lost.add(k); rebuild(); });
    }
  }
  function draw() {
    gWin.selectAll('*').remove(); gLines.selectAll('*').remove();
    const s = sim.snaps[Math.min(tNow, sim.snaps.length - 1)];
    strip(20, 'remetente', k => {
      if (s.acked[k]) return { f: '#9fd9d3' };
      if (k >= s.base && k < s.next) return { f: C.gold, t: '#fff' };
      if (k >= s.base && k < s.base + N) return { f: '#fff', s: C.teal };
      return { f: '#eee9de', t: C.muted };
    }, true);
    gWin.append('rect').attr('x', 146 + s.base * 44).attr('y', 16).attr('width', Math.max(0, Math.min(N, M - s.base) * 44 - 2)).attr('height', 32).attr('rx', 7).attr('fill', 'none').attr('stroke', C.ink).attr('stroke-width', 2).style('display', s.base >= M ? 'none' : null);
    strip(64, 'destinatário', k => {
      if (s.delivered.has(k)) return { f: '#9fd9d3' };
      if (s.buf.has(k)) return { f: C.violet, t: '#fff' };
      if (proto === 'sr' && k >= s.rcv && k < s.rcv + N) return { f: '#fff', s: C.violet };
      if (proto === 'gbn' && k === s.rcv) return { f: '#fff', s: C.violet };
      return { f: '#eee9de', t: C.muted };
    });
    gWin.append('text').attr('x', 150).attr('y', 112).attr('class', 'lbl-sm').text('verde = confirmado/entregue · amarelo = em voo · violeta = no buffer · contorno = janela · clique p/ perder');
    gLines.append('line').attr('x1', xs).attr('x2', xs).attr('y1', yTop - 10).attr('y2', yTop + H + 6).attr('stroke', C.line).attr('stroke-width', 3);
    gLines.append('line').attr('x1', xr).attr('x2', xr).attr('y1', yTop - 10).attr('y2', yTop + H + 6).attr('stroke', C.line).attr('stroke-width', 3);
    gLines.append('text').attr('x', xs).attr('y', yTop - 16).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 700).text('remetente');
    gLines.append('text').attr('x', xr).attr('y', yTop - 16).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 700).text('destinatário');
    sim.msgs.forEach(m => {
      if (m.t0 > tNow) return;
      const f = Math.min(1, (tNow - m.t0) / (m.t1 - m.t0));
      const fa = m.lost ? Math.min(f, .5) : f;
      const [xa, xb] = m.kind === 'pkt' ? [xs, xr] : [xr, xs];
      const ya = yOf(m.t0), yb = yOf(m.t1);
      const col = m.kind === 'ack' ? C.violet : m.re ? C.gold : C.teal;
      gLines.append('line').attr('x1', xa).attr('y1', ya).attr('x2', xa + (xb - xa) * fa).attr('y2', ya + (yb - ya) * fa)
        .attr('stroke', col).attr('stroke-width', 1.8).attr('marker-end', f >= 1 && !m.lost ? mk(col) : null);
      if (m.lost && f >= .5) gLines.append('path').attr('transform', `translate(${(xa + xb) / 2},${(ya + yb) / 2})`).attr('d', 'M-6 -6 L6 6 M6 -6 L-6 6').attr('stroke', C.coral).attr('stroke-width', 2.6);
      gLines.append('text').attr('x', m.kind === 'pkt' ? xs - 8 : xr + 8).attr('y', ya + 4).attr('text-anchor', m.kind === 'pkt' ? 'end' : 'start').attr('class', 'mono').style('font-size', '10.5px').style('fill', col).text((m.kind === 'pkt' ? 'pkt' : 'ack') + m.n);
    });
    const done = tNow >= sim.snaps.length - 1;
    stats.innerHTML = `<div><span>transmissões</span><b>${sim.tx}</b></div><div><span>retransmissões</span><b>${sim.retx}</b></div><div><span>tempo total (ticks)</span><b>${sim.T}</b></div><div><span>instante</span><b>${Math.min(tNow, sim.T)}${done ? ' ✓' : ''}</b></div>`;
  }
  function renderLog(upTo) {
    logEl.innerHTML = sim.log.filter(l => l.t <= upTo).map(l => `<li class="${l.c || ''}"><b>t=${l.t}</b> ${l.s ? '⬅ dest.' : '➡ rem.'}: ${l.txt}</li>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  function stepOnce() { if (tNow < sim.snaps.length - 1) { tNow++; draw(); renderLog(tNow); return true; } return false; }
  function play() {
    if (timerD) { timerD.stop(); timerD = null; }
    tNow = 0; draw(); renderLog(-1);
    timerD = d3.interval(() => { if (!stepOnce()) { timerD.stop(); timerD = null; } }, 170);
  }
  segment('#gbn-proto', b => { proto = b.dataset.p; if (timerD) timerD.stop(); rebuild(); });
  $('gbn-n').addEventListener('input', e => { N = +e.target.value; $('gbn-n-o').textContent = N; if (timerD) timerD.stop(); rebuild(); });
  $('gbn-play').addEventListener('click', play);
  $('gbn-step').addEventListener('click', () => { if (timerD) { timerD.stop(); timerD = null; } stepOnce(); });
  rebuild();
  onVisible($('w-gbn'), play);
}

/* =====================================================================
 * 4. TCP
 * ===================================================================== */
function widgetTcpHeader() {
  const fl = (f, l) => ({ f, l, w: 1, c: 'coral' });
  headerWidget('tcp-hdr', 'tcp-info', [
    [{ f: 'sp', l: 'porta de origem', w: 16, v: '443', c: 'gold' }, { f: 'dp', l: 'porta de destino', w: 16, v: '52814', c: 'gold' }],
    [{ f: 'seq', l: 'número de sequência', w: 32, v: '1.024.001', c: 'teal' }],
    [{ f: 'ack', l: 'número de reconhecimento (ACK)', w: 32, v: '3.377.102', c: 'violet' }],
    [{ f: 'hl', l: 'compr.', w: 4, v: '5', c: 'ink' }, { f: 'nu', l: 'não usado', w: 4, c: 'muted' }, fl('C', 'C'), fl('E', 'E'), fl('U', 'U'), fl('A', 'A'), fl('P', 'P'), fl('R', 'R'), fl('S', 'S'), fl('F', 'F'), { f: 'rw', l: 'janela de recepção (rwnd)', w: 16, v: '65.535', c: 'teal' }],
    [{ f: 'ck', l: 'checksum', w: 16, c: 'coral' }, { f: 'up', l: 'ponteiro de urgência', w: 16, c: 'muted' }],
    [{ f: 'opt', l: 'opções (tamanho variável)', w: 32, c: 'muted' }],
    [{ f: 'data', l: 'dados da aplicação (tamanho variável)', w: 32, c: 'teal', tall: true }]
  ], {
    sp: ['Portas de origem e destino', 'Como no UDP: identificam os processos. Junto com os IPs formam a <b>quádrupla</b> que identifica a conexão.'],
    dp: ['Portas de origem e destino', 'Como no UDP: identificam os processos. Junto com os IPs formam a <b>quádrupla</b> que identifica a conexão.'],
    seq: ['Número de sequência (32 bits)', 'A posição, no fluxo de bytes, do <b>primeiro byte de dados</b> deste segmento. Conta bytes, não segmentos. O valor inicial é escolhido no handshake.'],
    ack: ['Número de reconhecimento (32 bits)', 'O número do <b>próximo byte esperado</b> do outro lado. É <b>cumulativo</b>: ACK=120 confirma tudo até o byte 119. Só vale se o bit A estiver ligado.'],
    hl: ['Comprimento do cabeçalho (4 bits)', 'Tamanho do cabeçalho em palavras de 32 bits. Normalmente 5 (20 bytes); mais que isso quando há opções.'],
    nu: ['Não usado', 'Bits reservados.'],
    C: ['C (CWR)', 'Congestion Window Reduced: o remetente avisa que já reduziu a janela em resposta a um ECE. Parte da notificação explícita de congestionamento (ECN).'],
    E: ['E (ECE)', 'ECN-Echo: o destinatário avisa o remetente de que um roteador marcou congestionamento no cabeçalho IP.'],
    U: ['U (URG)', 'Indica dados urgentes, apontados pelo ponteiro de urgência. Quase não é usado.'],
    A: ['A (ACK)', 'Indica que o campo de número de reconhecimento é válido. Ligado em praticamente todos os segmentos depois do primeiro SYN.'],
    P: ['P (PSH)', 'Pede que os dados sejam entregues à aplicação imediatamente. Raramente usado.'],
    R: ['R (RST)', 'Reset: aborta a conexão (por exemplo, segmento para uma porta onde ninguém escuta).'],
    S: ['S (SYN)', 'Usado no <b>handshake</b> para abrir a conexão e sincronizar os números de sequência iniciais.'],
    F: ['F (FIN)', 'O lado que envia não tem mais dados: usado para <b>encerrar</b> a conexão.'],
    rw: ['Janela de recepção (16 bits)', 'Quantos bytes o destinatário ainda aceita: o espaço livre no buffer. É o mecanismo de <b>controle de fluxo</b>.'],
    ck: ['Checksum', 'O mesmo checksum da Internet do UDP, sobre cabeçalho, dados e pseudo-cabeçalho IP.'],
    up: ['Ponteiro de urgência', 'Aponta o fim dos dados urgentes quando URG está ligado.'],
    opt: ['Opções', 'Campos opcionais negociados, como MSS, fator de escala da janela (RFC 7323), timestamps e SACK (RFC 2018).'],
    data: ['Dados', 'Os bytes do fluxo da aplicação, até um MSS por segmento. Um segmento pode não ter dados, como um ACK puro.']
  });
}

function vizTcp() {
  const svg = d3.select('#viz-tcp');
  const run = runner();
  const gStream = svg.append('g').attr('opacity', 0), gTl = svg.append('g');
  /* passo 0: fluxo de bytes */
  const text = 'O RATO ROEU A ROUPA DO REI DE ROMA!';
  const chars = text.split('');
  const MSS = 8, cw = 19, x0 = 400 - (chars.length * cw) / 2;
  gStream.append('text').attr('x', 30).attr('y', 70).attr('class', 'lbl-sm').style('font-weight', 700).style('letter-spacing', '.08em').text('APLICAÇÃO ESCREVE NO SOCKET (buffer de envio)');
  gStream.append('text').attr('x', 30).attr('y', 430).attr('class', 'lbl-sm').style('font-weight', 700).style('letter-spacing', '.08em').text('APLICAÇÃO DESTINO LÊ DO SOCKET (buffer de recepção)');
  const send = chars.map((ch, i) => {
    const g = gStream.append('g').attr('transform', `translate(${x0 + i * cw},90)`);
    g.append('rect').attr('width', cw - 2).attr('height', 26).attr('rx', 3).attr('fill', '#d6f1ee');
    g.append('text').attr('x', (cw - 2) / 2).attr('y', 18).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13px').style('font-weight', 600).text(ch === ' ' ? '·' : ch);
    if (i % MSS === 0) g.append('text').attr('x', 0).attr('y', 44).attr('class', 'mono').style('font-size', '9.5px').style('fill', C.muted).text(i);
    return g;
  });
  const recv = chars.map((ch, i) => {
    const g = gStream.append('g').attr('transform', `translate(${x0 + i * cw},450)`).attr('opacity', .15);
    g.append('rect').attr('width', cw - 2).attr('height', 26).attr('rx', 3).attr('fill', '#d6f1ee');
    g.append('text').attr('x', (cw - 2) / 2).attr('y', 18).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13px').style('font-weight', 600).text(ch === ' ' ? '·' : ch);
    return g;
  });
  gStream.append('text').attr('x', 400).attr('y', 540).attr('text-anchor', 'middle').attr('class', 'lbl').text('MSS = 8 bytes (exemplo) · seq = posição do primeiro byte do segmento');
  const gSegs = gStream.append('g');
  async function streamLoop(tk) {
    while (run.alive(tk)) {
      recv.forEach(r => r.attr('opacity', .15));
      gSegs.selectAll('*').remove();
      const nseg = Math.ceil(chars.length / MSS);
      const order = d3.range(nseg); [order[1], order[2]] = [order[2], order[1]];
      for (const s of order) {
        if (!run.alive(tk)) return;
        const a = s * MSS, b = Math.min(chars.length, a + MSS);
        const sg = gSegs.append('g').attr('transform', `translate(${x0 + a * cw},140)`);
        sg.append('rect').attr('x', -4).attr('y', -18).attr('width', (b - a) * cw + 6).attr('height', 62).attr('rx', 8).attr('fill', '#fff').attr('stroke', C.teal).attr('stroke-width', 2);
        sg.append('rect').attr('x', 0).attr('y', -12).attr('width', (b - a) * cw - 2).attr('height', 16).attr('rx', 3).attr('fill', C.gold);
        sg.append('text').attr('x', 4).attr('y', 0).attr('class', 'mono').style('font-size', '10.5px').style('font-weight', 600).style('fill', '#fff').text(`seq=${a}`);
        sg.append('text').attr('x', 4).attr('y', 26).attr('class', 'mono').style('font-size', '11px').text(chars.slice(a, b).join('').replace(/ /g, '·'));
        await end(sg.transition().duration(900).ease(d3.easeCubicInOut).attr('transform', `translate(${x0 + a * cw},${s === 2 ? 250 : 290})`));
        if (s === 2) sg.append('text').attr('x', (b - a) * cw / 2).attr('y', 62).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).text('chegou antes da hora: espera no buffer');
        await end(sg.transition().duration(700).attr('transform', `translate(${x0 + a * cw},${s === 2 ? 340 : 380})`));
        if (s === 2) continue;
        sg.transition().duration(300).attr('opacity', 0).remove();
        for (let k = a; k < b; k++) recv[k].transition().duration(250).attr('opacity', 1);
        if (s === 1) { gSegs.selectAll('g').transition().duration(300).attr('opacity', 0).remove(); for (let k = 2 * MSS; k < 3 * MSS; k++) recv[k].transition().delay(200).duration(250).attr('opacity', 1); }
        await sleep(300);
      }
      await sleep(2200);
    }
  }
  const AB = ['Host A', 'Host B'];
  const TL = {
    1: { unit: 40, labels: AB, spec: {
      msgs: [{ from: 0, t: 0.5, label: 'Seq=42, ACK=79, data=‘C’', d: 2.2 }, { from: 1, t: 3.4, label: 'Seq=79, ACK=43, data=‘C’', d: 2.2 }, { from: 0, t: 6.3, label: 'Seq=43, ACK=80', d: 2.2 }],
      notes: [{ side: 0, t: 0.5, text: ['usuário', 'digita ‘C’'] }, { side: 1, t: 3.2, text: ['confirma ‘C’', 'e ecoa a letra'] }, { side: 0, t: 6.1, text: ['confirma o eco'] }] } },
    2: { unit: 34, labels: AB, spec: {
      msgs: [{ from: 0, t: 0, label: 'Seq=92, 8 bytes' }, { from: 1, t: 2.2, label: 'ACK=100', lost: .55 }, { from: 0, t: 6.4, label: 'Seq=92, 8 bytes', color: C.gold }, { from: 1, t: 8.6, label: 'ACK=100' }],
      timers: [{ t0: 0, t1: 6.2, fire: true }],
      notes: [{ side: 0, t: 0, text: 'SendBase=92' }, { side: 1, t: 8.4, text: ['duplicata: descarta', 'e reenvia ACK=100'], color: C.gold }, { side: 0, t: 10.8, text: 'SendBase=100', color: C.teal }] } },
    3: { unit: 34, labels: AB, spec: {
      msgs: [{ from: 0, t: 0, label: 'Seq=92, 8 bytes' }, { from: 0, t: 0.8, label: 'Seq=100, 20 bytes' }, { from: 1, t: 2.2, label: 'ACK=100', d: 3.6 }, { from: 1, t: 3, label: 'ACK=120', d: 3.6 }, { from: 0, t: 5, label: 'Seq=92, 8 bytes', color: C.gold }, { from: 1, t: 7.2, label: 'ACK=120' }],
      timers: [{ t0: 0, t1: 4.8, fire: true }],
      notes: [{ side: 0, t: 5.9, text: 'SendBase=100' }, { side: 0, t: 6.7, text: 'SendBase=120', color: C.teal }, { side: 1, t: 7, text: ['envia ACK', 'cumulativo 120'] }] } },
    4: { unit: 34, labels: AB, spec: {
      msgs: [{ from: 0, t: 0, label: 'Seq=92, 8 bytes' }, { from: 0, t: 0.8, label: 'Seq=100, 20 bytes' }, { from: 1, t: 2.2, label: 'ACK=100', lost: .5 }, { from: 1, t: 3, label: 'ACK=120' }, { from: 0, t: 5.6, label: 'Seq=120, 15 bytes' }],
      timers: [{ t0: 0, t1: 5 }],
      notes: [{ side: 0, t: 5.2, text: ['ACK=120 cobre o', 'ACK perdido: nada', 'a retransmitir'], color: C.teal }] } },
    5: { unit: 27, labels: AB, spec: {
      msgs: [{ from: 0, t: 0, label: 'Seq=92' }, { from: 0, t: 0.7, label: 'Seq=100', lost: .5 }, { from: 0, t: 1.4, label: 'Seq=120' }, { from: 0, t: 2.1, label: 'Seq=135' }, { from: 0, t: 2.8, label: 'Seq=141' },
        { from: 1, t: 2.2, label: 'ACK=100' }, { from: 1, t: 3.6, label: 'ACK=100', color: C.coral }, { from: 1, t: 4.3, label: 'ACK=100', color: C.coral }, { from: 1, t: 5, label: 'ACK=100', color: C.coral },
        { from: 0, t: 7.3, label: 'Seq=100 (reenvio)', color: C.gold }, { from: 1, t: 9.5, label: 'ACK=156' }],
      timers: [{ t0: 0, t1: 13 }],
      notes: [{ side: 1, t: 3.6, text: ['cada segmento fora', 'de ordem gera um', 'ACK duplicado'], color: C.coral }, { side: 0, t: 7.1, text: ['3 ACKs duplicados:', 'retransmite já,', 'antes do timeout'], color: C.gold }] } }
  };
  async function tlLoop(tk, i) {
    while (run.alive(tk)) {
      gTl.selectAll('*').interrupt().remove();
      const dur = timeline(gTl, TL[i].spec, { unit: TL[i].unit, labels: TL[i].labels, y0: 110, ms: 380, x1: 250, x2: 560 });
      await sleep(dur + 2800);
    }
  }
  return {
    step(i) {
      const tk = run.next();
      gTl.selectAll('*').interrupt().remove();
      gSegs.selectAll('*').interrupt().remove();
      fadeTo(gStream, i === 0 ? 1 : 0);
      if (i === 0) streamLoop(tk); else tlLoop(tk, i);
    }
  };
}

/* ---------- widget: EWMA do RTT ---------- */
function widgetRtt() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#rtt-svg'), cap = $('rtt-cap');
  const W = 900, Hh = 330, m = { l: 56, r: 20, t: 44, b: 40 };
  const sx = d3.scaleLinear().domain([0, 99]).range([m.l, W - m.r]);
  const sy = d3.scaleLinear().domain([100, 450]).range([Hh - m.b, m.t]);
  const gAx = svg.append('g'), gL = svg.append('g'), gLeg = svg.append('g');
  gAx.append('g').attr('transform', `translate(0,${Hh - m.b})`).call(d3.axisBottom(sx).ticks(10)).call(g => g.selectAll('text').attr('class', 'lbl-sm'));
  gAx.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(sy).ticks(6)).call(g => g.selectAll('text').attr('class', 'lbl-sm'));
  gAx.append('text').attr('x', W - m.r).attr('y', Hh - 6).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('amostra (segmento confirmado)');
  gAx.append('text').attr('x', m.l + 4).attr('y', m.t - 4).attr('class', 'lbl-sm').text('RTT (ms)');
  [['SampleRTT', C.grey], ['EstimatedRTT', C.teal], ['TimeoutInterval', C.coral]].forEach(([t, c], i) => {
    gLeg.append('rect').attr('x', 470 + i * 140).attr('y', 12).attr('width', 16).attr('height', 4).attr('fill', c);
    gLeg.append('text').attr('x', 490 + i * 140).attr('y', 18).attr('class', 'lbl-sm').text(t);
  });
  let samples;
  function newSeries() {
    const rnd = d3.randomNormal(0, 22);
    let base = 220; samples = [];
    for (let i = 0; i < 100; i++) {
      if (i === 40) base = 300; if (i === 65) base = 190;
      let v = base + rnd();
      if (Math.random() < .06) v += 90 + Math.random() * 60;
      samples.push(Math.max(120, Math.min(440, v)));
    }
  }
  const line = d3.line().x((d, i) => sx(i)).y(d => sy(d));
  function draw(animate) {
    const a = +$('rtt-a').value, b = +$('rtt-b').value;
    $('rtt-a-o').textContent = fmt(a, 3); $('rtt-b-o').textContent = fmt(b, 2);
    let est = samples[0], dev = samples[0] / 2;
    const E = [], T = [];
    let spurious = 0;
    samples.forEach((s, i) => {
      if (i > 0 && s > T[i - 1]) spurious++;
      if (i > 0) { dev = (1 - b) * dev + b * Math.abs(s - est); est = (1 - a) * est + a * s; }
      E.push(est); T.push(est + 4 * dev);
    });
    gL.selectAll('*').remove();
    const p1 = gL.append('path').attr('d', line(samples)).attr('fill', 'none').attr('stroke', C.grey).attr('stroke-width', 1.4);
    gL.selectAll('circle').data(samples).join('circle').attr('cx', (d, i) => sx(i)).attr('cy', d => sy(d)).attr('r', (d, i) => i > 0 && d > T[i - 1] ? 4.5 : 2).attr('fill', (d, i) => i > 0 && d > T[i - 1] ? C.coral : C.grey);
    const p2 = gL.append('path').attr('d', line(E)).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.8);
    const p3 = gL.append('path').attr('d', line(T.map(v => Math.min(450, v)))).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2.2).attr('stroke-dasharray', '6 4');
    if (animate) [p1, p2].forEach(p => { const L = p.node().getTotalLength(); p.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L).transition().duration(1600).ease(d3.easeLinear).attr('stroke-dashoffset', 0).on('end', () => p.attr('stroke-dasharray', null)); });
    cap.innerHTML = `Último EstimatedRTT: <b>${fmt(E[99], 0)} ms</b> · TimeoutInterval: <b>${fmt(T[99], 0)} ms</b> · <b class="hl-coral">${spurious}</b> amostra(s) passaram do timeout da época (pontos vermelhos) e teriam causado retransmissão desnecessária. α grande segue o RTT rápido mas fica “nervoso”; α pequeno é estável mas demora a reagir.`;
  }
  newSeries();
  ['rtt-a', 'rtt-b'].forEach(id => $(id).addEventListener('input', () => draw(false)));
  $('rtt-new').addEventListener('click', () => { newSeries(); draw(true); });
  draw(false);
  onVisible($('w-rtt'), () => draw(true));
}

/* ---------- widget: controle de fluxo ---------- */
function widgetFlow() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#fl-svg'), stats = $('fl-stats');
  const BUF = 4096, SEND = 600, DELAY = 6;
  let buffered = 0, rwndKnown = BUF, inflight = [], acks = [], dropped = 0, delivered = 0, sentTot = 0, t = 0, unacked = 0;
  const g = svg.append('g');
  const snd = g.append('g').attr('transform', 'translate(70,150)'); icon(snd, 'server', C.teal, 1.3);
  snd.append('text').attr('y', 52).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('remetente');
  const rwLbl = g.append('text').attr('x', 70).attr('y', 230).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('fill', C.violet);
  g.append('path').attr('d', 'M120,130 H560').attr('stroke', '#e5e0d4').attr('stroke-width', 26).attr('stroke-linecap', 'round');
  g.append('path').attr('d', 'M560,190 H120').attr('stroke', '#efeaf9').attr('stroke-width', 18).attr('stroke-linecap', 'round');
  g.append('text').attr('x', 340).attr('y', 100).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('segmentos de dados →');
  g.append('text').attr('x', 340).attr('y', 225).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.violet).text('← ACKs anunciando rwnd (espaço livre)');
  const bx = 600, bw = 110, by = 50, bh = 200;
  g.append('rect').attr('x', bx).attr('y', by).attr('width', bw).attr('height', bh).attr('rx', 8).attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-width', 2);
  const fill = g.append('rect').attr('x', bx + 3).attr('width', bw - 6).attr('rx', 5).attr('fill', C.teal).attr('opacity', .8);
  const free = g.append('text').attr('x', bx + bw / 2).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('fill', C.violet);
  const over = g.append('text').attr('x', bx + bw / 2).attr('y', by - 10).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '12px').style('fill', C.coral);
  g.append('text').attr('x', bx + bw / 2).attr('y', by + bh + 20).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('RcvBuffer = 4096 bytes');
  const app = g.append('g').attr('transform', `translate(820,150)`);
  app.append('rect').attr('x', -48).attr('y', -26).attr('width', 96).attr('height', 52).attr('rx', 26).attr('fill', C.violet);
  app.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-weight', 700).style('fill', '#fff').style('font-size', '13px').text('aplicação');
  g.append('path').attr('d', `M${bx + bw + 6},150 H770`).attr('stroke', C.violet).attr('stroke-width', 2.4).attr('marker-end', mk(C.violet)).attr('class', 'flow');
  const gPk = g.append('g');
  function reset() { buffered = 0; rwndKnown = BUF; inflight = []; acks = []; dropped = 0; delivered = 0; sentTot = 0; t = 0; unacked = 0; gPk.selectAll('*').interrupt().remove(); }
  function tick() {
    t++;
    const on = $('fl-on').checked, rate = +$('fl-app').value / 100 * 700;
    $('fl-app-o').textContent = Math.round(rate) + ' bytes/tick';
    const allow = on ? Math.max(0, rwndKnown - unacked) : SEND;
    const b = Math.min(SEND, allow);
    if (b > 0) { inflight.push({ b, t: t + DELAY }); sentTot += b; unacked += b; const p = gPk.append('rect').attr('x', 120).attr('y', 120).attr('width', Math.max(6, b / 30)).attr('height', 20).attr('rx', 3).attr('fill', C.teal); p.transition().duration(DELAY * 140).ease(d3.easeLinear).attr('x', 560).remove(); }
    inflight.filter(p => p.t <= t).forEach(p => {
      const fit = Math.min(p.b, BUF - buffered);
      buffered += fit; dropped += p.b - fit;
      if (p.b - fit > 0) over.text('buffer cheio: bytes descartados!');
      acks.push({ rwnd: BUF - buffered, b: p.b, t: t + DELAY });
      const a = gPk.append('rect').attr('x', 560).attr('y', 184).attr('width', 10).attr('height', 12).attr('rx', 2).attr('fill', C.violet); a.transition().duration(DELAY * 140).ease(d3.easeLinear).attr('x', 120).remove();
    });
    inflight = inflight.filter(p => p.t > t);
    acks.filter(a => a.t <= t).forEach(a => { rwndKnown = a.rwnd; unacked -= a.b; });
    acks = acks.filter(a => a.t > t);
    const rd = Math.min(buffered, rate); buffered -= rd; delivered += rd;
    if (t % 8 === 0) over.text('');
    const hh = (buffered / BUF) * (bh - 6);
    fill.transition().duration(130).attr('y', by + bh - 3 - hh).attr('height', hh).attr('fill', buffered > BUF * .9 ? C.coral : C.teal);
    free.attr('y', by + 22).text(`livre: ${BUF - Math.round(buffered)}`);
    rwLbl.text(on ? `rwnd: ${Math.round(rwndKnown)} · em voo: ${Math.round(unacked)}` : 'ignorando rwnd');
    stats.innerHTML = `<div><span>enviados</span><b>${(sentTot / 1000).toFixed(1).replace('.', ',')} kB</b></div><div><span>entregues à aplicação</span><b>${(delivered / 1000).toFixed(1).replace('.', ',')} kB</b></div><div><span>no buffer</span><b>${Math.round(buffered)} B</b></div><div><span>descartados</span><b class="${dropped ? 'hl-coral' : ''}">${(dropped / 1000).toFixed(1).replace('.', ',')} kB</b></div>`;
  }
  $('fl-reset').addEventListener('click', reset);
  $('fl-on').addEventListener('change', reset);
  let visible = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe($('w-flow'));
  d3.interval(() => { if (visible && !document.hidden) tick(); }, 140);
}

/* ---------- widget: handshake ---------- */
function widgetHandshake() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#hs-svg'), cap = $('hs-cap');
  const codeC = ['clientSocket = socket(AF_INET, SOCK_STREAM)', 'clientSocket.connect((serverName, serverPort))', '# ... troca de dados ...', 'clientSocket.close()'];
  const codeS = ['serverSocket = socket(AF_INET, SOCK_STREAM)', "serverSocket.bind(('', serverPort))", 'serverSocket.listen(1)', 'connectionSocket, addr = serverSocket.accept()', '# ... troca de dados ...', 'connectionSocket.close()'];
  const SC = {
    '3way': { labels: ['cliente', 'servidor'], steps: [
      { cs: 'CLOSED', ss: 'LISTEN', lc: 0, ls: 2, cap: 'O servidor cria o socket, faz bind e listen: estado LISTEN. O cliente cria o seu socket.' },
      { m: { from: 0, label: 'SYN=1, Seq=x' }, cs: 'SYN SENT', ss: 'LISTEN', lc: 1, ls: 3, cap: 'connect(): o cliente escolhe um número de sequência inicial x e envia um segmento SYN.' },
      { m: { from: 1, label: 'SYN=1, Seq=y, ACK=1, ACKnum=x+1' }, cs: 'SYN SENT', ss: 'SYN RCVD', lc: 1, ls: 3, cap: 'O servidor escolhe o seu número inicial y e responde com SYNACK, confirmando o SYN (ACKnum = x+1).' },
      { m: { from: 0, label: 'ACK=1, ACKnum=y+1' }, cs: 'ESTAB', ss: 'SYN RCVD', lc: 2, ls: 3, cap: 'O SYNACK mostra que o servidor está vivo: o cliente confirma. Este segmento já pode levar dados do cliente para o servidor.' },
      { cs: 'ESTAB', ss: 'ESTAB', lc: 2, ls: 4, cap: 'O ACK mostra que o cliente está vivo: accept() retorna um novo socket só para essa conexão. Os dois lados estão em ESTAB. (Em escalada: “Seguro?” “Seguro.” “Subindo.”)' }
    ] },
    half: { labels: ['cliente', 'servidor'], steps: [
      { m: { from: 0, label: 'req_conn(x)', d: 2.2 }, cs: 'ESCOLHE x', ss: '', cap: 'Handshake de 2 vias: o cliente pede a conexão x.' },
      { m: { from: 0, label: 'req_conn(x) (retransmissão)', stuck: true, color: C.gold }, cs: 'ESCOLHE x', ss: '', cap: 'A resposta demora, o cliente retransmite o pedido, e esse segmento fica preso na rede.' },
      { m: { from: 1, label: 'acc_conn(x)' }, cs: 'ESTAB', ss: 'ESTAB', cap: 'O servidor aceita o primeiro pedido. Os dois entram em ESTAB, conversam e a conexão termina; o servidor esquece x.' },
      { note: { side: 0, text: 'cliente termina' }, cs: 'CLOSED', ss: 'CLOSED', cap: 'O cliente encerra e vai embora.' },
      { arrive: true, m: { from: 0, label: 'req_conn(x) atrasado', color: C.coral }, cs: 'CLOSED', ss: 'ESTAB ?!', cap: 'O pedido atrasado chega e o servidor abre de novo a conexão x: conexão meio aberta, sem cliente nenhum do outro lado!' }
    ] },
    dup: { labels: ['cliente', 'servidor'], steps: [
      { m: { from: 0, label: 'req_conn(x)' }, cs: 'ESCOLHE x', ss: '', cap: 'O cliente pede a conexão x.' },
      { m: { from: 1, label: 'acc_conn(x)' }, cs: 'ESTAB', ss: 'ESTAB', cap: 'O servidor aceita. Os dois em ESTAB.' },
      { m: { from: 0, label: 'data(x+1) (retransmissão)', stuck: true, color: C.gold }, cs: 'ESTAB', ss: 'ESTAB', cap: 'O cliente envia dados; uma retransmissão (e também um req_conn antigo) fica presa na rede.' },
      { note: { side: 0, text: 'cliente termina' }, cs: 'CLOSED', ss: 'CLOSED', cap: 'A conexão termina e o servidor esquece x.' },
      { arrive: true, m: { from: 0, label: 'data(x+1) atrasado', color: C.coral }, cs: 'CLOSED', ss: 'ESTAB ?!', cap: 'O req_conn e os dados atrasados chegam: o servidor abre a conexão de novo e aceita dados duplicados! O 3 vias com números de sequência aleatórios evita isso.' }
    ] },
    fin: { labels: ['cliente', 'servidor'], steps: [
      { cs: 'ESTAB', ss: 'ESTAB', lc: 2, ls: 4, cap: 'Conexão estabelecida. Cada lado fecha a sua metade enviando um segmento com o bit FIN.' },
      { m: { from: 0, label: 'FIN=1, seq=x' }, cs: 'FIN_WAIT_1', ss: 'ESTAB', lc: 3, ls: 4, cap: 'clientSocket.close(): o cliente envia FIN. Não pode mais enviar dados, mas ainda pode receber.' },
      { m: { from: 1, label: 'ACK=1, ACKnum=x+1' }, cs: 'FIN_WAIT_2', ss: 'CLOSE_WAIT', lc: 3, ls: 4, cap: 'O servidor confirma o FIN. Ele ainda pode enviar dados; o cliente espera o servidor fechar.' },
      { m: { from: 1, label: 'FIN=1, seq=y' }, cs: 'FIN_WAIT_2', ss: 'LAST_ACK', lc: 3, ls: 5, cap: 'O servidor também fecha: envia o seu FIN. Não pode mais enviar dados.' },
      { m: { from: 0, label: 'ACK=1, ACKnum=y+1' }, cs: 'TIMED_WAIT', ss: 'CLOSED', lc: 3, ls: 5, cap: 'O cliente confirma e espera 2× o tempo máximo de vida de um segmento (para reenviar o ACK se ele se perder). Depois, CLOSED nos dois lados.' }
    ] }
  };
  let sc = '3way', k = 0;
  const xc = 110, xs = 410, y0 = 70, U = 70;
  function code(id, lines, hl) { $(id).innerHTML = lines.map((l, i) => `<span class="ln${i === hl ? ' on' : ''}"><i>${i + 1}</i>${esc(l)}</span>`).join(''); }
  function render(animLast) {
    svg.selectAll('*').interrupt().remove();
    const s = SC[sc];
    [[xc, s.labels[0]], [xs, s.labels[1]]].forEach(([x, l]) => {
      svg.append('text').attr('x', x).attr('y', 26).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '16px').text(l);
      svg.append('line').attr('x1', x).attr('x2', x).attr('y1', 40).attr('y2', 460).attr('stroke', C.line).attr('stroke-width', 3);
    });
    let tt = 0, stuckPt = null;
    s.steps.slice(0, k + 1).forEach((st, i) => {
      if (st.m) {
        const m = st.m, d = m.d ?? 1;
        const xa = m.from ? xs : xc, xb = m.from ? xc : xs;
        let ya = y0 + tt * U, yb = ya + d * U * .6;
        let xe = xb;
        if (m.stuck) { xe = (xa + xb) / 2; yb = ya + d * U * .5; stuckPt = [xe, yb]; }
        let xs0 = xa;
        if (st.arrive && stuckPt) { [xs0, ya] = stuckPt; yb = y0 + (tt + .4) * U; }
        const col = m.color ?? (m.from ? C.violet : C.teal);
        const p = svg.append('path').attr('d', `M${xs0},${ya} L${xe},${yb}`).attr('stroke', col).attr('stroke-width', 2.2).attr('fill', 'none').attr('stroke-dasharray', st.arrive ? '6 4' : null).attr('marker-end', m.stuck ? null : mk(col));
        if (m.stuck) svg.append('circle').attr('cx', xe).attr('cy', yb).attr('r', 6).attr('fill', col);
        if (animLast && i === k) { const L = p.node().getTotalLength(); p.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L).transition().duration(700).attr('stroke-dashoffset', 0); }
        let ang = Math.atan2(yb - ya, xe - xs0) * 180 / Math.PI; if (ang > 90 || ang < -90) ang += 180;
        svg.append('text').attr('transform', `translate(${(xs0 + xe) / 2},${(ya + yb) / 2}) rotate(${ang})`).attr('y', -6).attr('text-anchor', 'middle').attr('class', 'halo mono').style('font-size', '11px').style('font-weight', 600).style('fill', col).text(m.label);
        tt += st.arrive ? .65 : m.stuck ? .7 : d * .6 + .25;
      }
      if (st.note) { svg.append('text').attr('x', st.note.side ? xs + 10 : xc - 10).attr('y', y0 + tt * U).attr('text-anchor', st.note.side ? 'start' : 'end').attr('class', 'lbl-sm').style('font-weight', 700).text(st.note.text); tt += .4; }
    });
    const st = s.steps[k];
    [[xc, st.cs, 'end'], [xs, st.ss, 'start']].forEach(([x, v, an]) => {
      if (!v) return;
      const gx = svg.append('g').attr('transform', `translate(${an === 'end' ? x - 12 : x + 12},${y0 + tt * U + 8})`);
      const w = v.length * 7.6 + 18;
      gx.append('rect').attr('x', an === 'end' ? -w : 0).attr('y', -13).attr('width', w).attr('height', 24).attr('rx', 12).attr('fill', v.includes('?!') ? C.coral : v === 'ESTAB' ? C.teal : C.ink);
      gx.append('text').attr('x', an === 'end' ? -w / 2 : w / 2).attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('font-weight', 600).style('fill', '#fff').text(v);
    });
    code('hs-code-c', codeC, st.lc ?? -1); code('hs-code-s', codeS, st.ls ?? -1);
    cap.textContent = `Passo ${k + 1} de ${s.steps.length}: ${st.cap}`;
    $('hs-prev').disabled = k === 0; $('hs-next').disabled = k === s.steps.length - 1;
  }
  segment('#hs-sc', b => { sc = b.dataset.s; k = 0; render(true); });
  $('hs-next').addEventListener('click', () => { k = Math.min(SC[sc].steps.length - 1, k + 1); render(true); });
  $('hs-prev').addEventListener('click', () => { k = Math.max(0, k - 1); render(false); });
  render(false);
}

/* =====================================================================
 * 5. PRINCÍPIOS DO CONTROLE DE CONGESTIONAMENTO
 * ===================================================================== */
function vizCong() {
  const svg = d3.select('#viz-cong');
  const run = runner();
  const L = {};
  ['what', 's1', 's2', 's3', 'ap'].forEach(k => { L[k] = svg.append('g').attr('opacity', 0); });

  /* passo 0 */
  const gW = L.what;
  const srcs = [[70, 90], [70, 200], [70, 310], [70, 420]];
  srcs.forEach(([x, y], i) => { const g = gW.append('g').attr('transform', `translate(${x},${y})`); icon(g, 'laptop', [C.teal, C.violet, C.gold, C.coral][i]); });
  const rt = { x: 360, y: 255 };
  icon(gW.append('g').attr('transform', `translate(${rt.x},${rt.y})`), 'router', C.ink2, 1.3);
  const qx = 400, qy = 240;
  gW.append('rect').attr('x', qx).attr('y', qy).attr('width', 200).attr('height', 30).attr('rx', 4).attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-width', 1.6);
  gW.append('text').attr('x', qx + 100).attr('y', qy - 10).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('buffer do roteador (fila)');
  gW.append('path').attr('d', `M${qx + 205},255 H720`).attr('stroke', C.ink2).attr('stroke-width', 3).attr('marker-end', mk(C.ink));
  gW.append('text').attr('x', 665).attr('y', 245).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('enlace R');
  const qCells = d3.range(8).map(k => gW.append('rect').attr('x', qx + 200 - 24 - k * 24).attr('y', qy + 4).attr('width', 20).attr('height', 22).attr('rx', 3).attr('fill', C.coral).attr('opacity', 0));
  const wNote = gW.append('text').attr('x', 400).attr('y', 345).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600);
  const fc = gW.append('g').attr('transform', 'translate(0,440)');
  fc.append('rect').attr('x', 210).attr('y', 0).attr('width', 560).attr('height', 120).attr('rx', 12).attr('fill', '#f6f3ec');
  fc.append('text').attr('x', 230).attr('y', 28).style('font-weight', 700).style('font-size', '13px').text('controle de fluxo');
  mtext(fc, 230, 50, ['um remetente rápido demais', 'para UM destinatário'], 'lbl', 'start');
  fc.append('text').attr('x', 500).attr('y', 28).style('font-weight', 700).style('font-size', '13px').style('fill', C.coral).text('controle de congestionamento');
  mtext(fc, 500, 50, ['remetentes demais, rápido', 'demais, para A REDE'], 'lbl', 'start');
  fc.append('text').attr('x', 490).attr('y', 104).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('um problema “top-10” das redes');
  async function whatLoop(tk) {
    let q = 0;
    while (run.alive(tk)) {
      const s = srcs[Math.floor(Math.random() * 4)];
      const p = gW.append('circle').attr('class', 'anim').attr('cx', s[0] + 30).attr('cy', s[1]).attr('r', 6).attr('fill', C.coral);
      p.transition().duration(600).ease(d3.easeLinear).attr('cx', rt.x - 20).attr('cy', rt.y).remove();
      await sleep(600 / 1); if (!run.alive(tk)) return;
      if (q < 8) { q++; wNote.text(q > 5 ? 'a fila cresce: atraso aumenta' : '').style('fill', C.gold); }
      else { wNote.text('buffer cheio: pacote descartado!').style('fill', C.coral); const x = gW.append('text').attr('class', 'anim').attr('x', rt.x).attr('y', rt.y - 26).attr('text-anchor', 'middle').style('font-weight', 700).style('fill', C.coral).text('✗'); x.transition().duration(700).attr('y', rt.y - 50).attr('opacity', 0).remove(); }
      if (Math.random() < .28 && q > 0) q--;
      qCells.forEach((c, k) => c.attr('opacity', k < q ? .85 : 0));
    }
  }

  /* curvas de vazão/atraso */
  function chartsS1(g) {
    const a = miniChart(g, 460, 70, 280, 170, { xl: 'λin (taxa de chegada)', yl: 'vazão λout', xmax: 1, ymax: 1, xt: [[.5, 'R/2']], yt: [[.5, 'R/2']] });
    drawLine(g, [[0, 0], [.5, .5], [1, .5]], a.sx, a.sy, C.teal, { curve: d3.curveLinear, delay: 200 });
    const b = miniChart(g, 460, 330, 280, 170, { xl: 'λin', yl: 'atraso', xmax: 1, ymax: 1, xt: [[.5, 'R/2']] });
    drawLine(g, d3.range(0, .485, .005).map(x => [x, Math.min(1, .04 / (.5 - x) * .5)]), b.sx, b.sy, C.coral, { delay: 900 });
    g.append('line').attr('x1', b.sx(.5)).attr('x2', b.sx(.5)).attr('y1', 330).attr('y2', 500).attr('stroke', C.muted).attr('stroke-dasharray', '3 4');
  }
  function netS12(g, finite) {
    [[80, 120, 'host A', C.teal], [80, 380, 'host B', C.violet]].forEach(([x, y, l, c]) => { const n = g.append('g').attr('transform', `translate(${x},${y})`); icon(n, 'laptop', c); n.append('text').attr('y', 34).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(l); });
    icon(g.append('g').attr('transform', 'translate(230,250)'), 'router', C.ink2, 1.2);
    g.append('rect').attr('x', 255).attr('y', 236).attr('width', finite ? 90 : 150).attr('height', 28).attr('rx', 4).attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-dasharray', finite ? null : '5 4');
    g.append('text').attr('x', 300).attr('y', 225).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(finite ? 'buffer finito' : 'buffer infinito');
    g.append('path').attr('d', `M${finite ? 350 : 410},250 H430`).attr('stroke', C.ink2).attr('stroke-width', 2.5).attr('marker-end', mk(C.ink));
    g.append('text').attr('x', 400).attr('y', 280).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('R');
    g.append('path').attr('d', 'M110,130 Q180,160 210,240').attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2).attr('marker-end', mk(C.teal));
    g.append('path').attr('d', 'M110,370 Q180,340 210,262').attr('fill', 'none').attr('stroke', C.violet).attr('stroke-width', 2).attr('marker-end', mk(C.violet));
    g.append('text').attr('x', 140).attr('y', 190).attr('class', 'mono').style('font-size', '12px').style('fill', C.teal).text(finite ? "λ'in ≥ λin" : 'λin');
  }
  const gS1 = L.s1; netS12(gS1, false);
  mtext(gS1, 230, 470, ['vazão máxima por conexão: R/2', 'sem perdas, sem retransmissões'], 'lbl').style('fill', C.ink);
  const gS1c = gS1.append('g');
  const gS2 = L.s2; netS12(gS2, true);
  const gS2c = gS2.append('g');
  function chartsS2(g) {
    const a = miniChart(g, 470, 90, 280, 300, { xl: "λ'in (inclui retransmissões)", yl: 'vazão útil λout', xmax: 1, ymax: 1, xt: [[.5, 'R/2']], yt: [[.5, 'R/2']] });
    drawLine(g, [[0, 0], [.5, .5]], a.sx, a.sy, C.teal, { curve: d3.curveLinear, delay: 100 });
    drawLine(g, d3.range(0, 1.001, .02).map(x => [x, .42 * (1 - Math.exp(-x * 2.6))]), a.sx, a.sy, C.gold, { delay: 900 });
    drawLine(g, d3.range(0, 1.001, .02).map(x => [x, .26 * (1 - Math.exp(-x * 3.2))]), a.sx, a.sy, C.coral, { delay: 1700 });
    [[.62, .52, 'ideal: conhecimento perfeito', C.teal], [.62, .43, 'perdas conhecidas', '#c98a0c'], [.62, .29, 'com duplicatas desnecessárias', C.coral]].forEach(([x, y, t, c], i) => {
      const tx = g.append('text').attr('x', a.sx(x)).attr('y', a.sy(y)).attr('class', 'lbl-sm halo').style('font-weight', 700).style('fill', c).text(t).attr('opacity', 0);
      tx.transition().delay(600 + i * 800).duration(400).attr('opacity', 1);
    });
    mtext(g, 610, 470, ['capacidade “desperdiçada”', 'com retransmissões'], 'lbl').style('fill', C.coral);
  }
  mtext(gS2, 230, 470, ['pacotes descartados no buffer cheio', 'são retransmitidos (às vezes à toa)'], 'lbl').style('fill', C.ink);

  /* cenário 3 */
  const gS3 = L.s3;
  const R3 = [[200, 140], [400, 140], [400, 340], [200, 340]];
  [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b]) => gS3.append('line').attr('x1', R3[a][0]).attr('y1', R3[a][1]).attr('x2', R3[b][0]).attr('y2', R3[b][1]).attr('stroke', '#d8d2c6').attr('stroke-width', 4));
  R3.forEach(([x, y]) => icon(gS3.append('g').attr('transform', `translate(${x},${y})`), 'router', C.ink2));
  [['A', 80, 90], ['B', 520, 90], ['C', 520, 400], ['D', 80, 400]].forEach(([l, x, y]) => { const n = gS3.append('g').attr('transform', `translate(${x},${y})`); icon(n, 'laptop', C.ink); n.append('text').attr('y', 34).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('host ' + l); });
  gS3.append('path').attr('d', 'M110,95 L190,135 L390,135 L420,90 L500,90').attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 3).attr('marker-end', mk(C.teal)).attr('class', 'flow');
  gS3.append('path').attr('d', 'M500,400 L410,345 L405,150 L230,145 L110,95').attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 3).attr('marker-end', mk(C.coral)).attr('class', 'flow').attr('opacity', .9);
  gS3.append('text').attr('x', 300).attr('y', 118).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 700).text('buffer disputado');
  const a3 = miniChart(gS3, 520, 190, 240, 180, { xl: "λ'in (vermelho)", yl: 'vazão λout (azul)', xmax: 1, ymax: 1, xt: [[.5, 'R/2']], yt: [[.5, 'R/2']] });
  const gS3c = gS3.append('g');
  mtext(gS3, 300, 480, ['quando o vermelho cresce, todo pacote azul que chega', 'ao buffer de cima é descartado: vazão azul → 0'], 'lbl').style('fill', C.ink);

  /* abordagens */
  const gAp = L.ap;
  [[40, 'fim a fim', C.teal, ['sem retorno explícito da rede', 'congestionamento inferido pela', 'perda e pelo atraso observados', '', 'abordagem do TCP']], [420, 'assistida pela rede', C.violet, ['roteadores dão retorno direto', 'aos hosts cujos fluxos passam', 'pelo roteador congestionado', '', 'ex.: ECN, ATM, DECbit']]].forEach(([x, t, c, lines]) => {
    gAp.append('rect').attr('x', x).attr('y', 60).attr('width', 340).attr('height', 470).attr('rx', 14).attr('fill', '#fff').attr('stroke', c).attr('stroke-width', 2.5);
    gAp.append('text').attr('x', x + 170).attr('y', 98).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '22px').style('fill', c).text(t);
    const s = gAp.append('g').attr('transform', `translate(${x + 60},200)`); icon(s, 'laptop', C.ink);
    const r = gAp.append('g').attr('transform', `translate(${x + 170},200)`); icon(r, 'router', C.ink2);
    const d = gAp.append('g').attr('transform', `translate(${x + 280},200)`); icon(d, 'laptop', C.ink);
    gAp.append('path').attr('d', `M${x + 85},190 H${x + 150} M${x + 190},190 H${x + 255}`).attr('stroke', C.teal).attr('stroke-width', 2.4).attr('marker-end', mk(C.teal)).attr('class', 'flow');
    gAp.append('path').attr('d', `M${x + 255},215 Q${x + 170},260 ${x + 85},215`).attr('fill', 'none').attr('stroke', C.ink2).attr('stroke-width', 1.8).attr('stroke-dasharray', '4 4').attr('marker-end', mk(C.ink));
    gAp.append('text').attr('x', x + 170).attr('y', 270).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('ACKs');
    if (c === C.violet) {
      gAp.append('path').attr('d', `M${x + 170},178 Q${x + 120},120 ${x + 70},168`).attr('fill', 'none').attr('stroke', C.violet).attr('stroke-width', 2.4).attr('marker-end', mk(C.violet)).attr('class', 'flow');
      gAp.append('text').attr('x', x + 120).attr('y', 130).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.violet).style('font-weight', 700).text('informação explícita');
    } else {
      gAp.append('text').attr('x', x + 60).attr('y', 160).attr('text-anchor', 'middle').style('font-size', '20px').text('🤔');
    }
    mtext(gAp, x + 170, 330, lines, 'lbl').style('fill', C.ink);
  });

  const show = { 0: 'what', 1: 's1', 2: 's2', 3: 's3', 4: 'ap' };
  return {
    step(i) {
      const tk = run.next();
      svg.selectAll('.anim').interrupt().remove();
      Object.entries(L).forEach(([k, g]) => fadeTo(g, show[i] === k ? 1 : 0, 400));
      if (i === 0) whatLoop(tk);
      if (i === 1) { gS1c.selectAll('*').remove(); chartsS1(gS1c); }
      if (i === 2) { gS2c.selectAll('*').remove(); chartsS2(gS2c); }
      if (i === 3) { gS3c.selectAll('*').remove(); drawLine(gS3c, d3.range(0, 1.001, .02).map(x => [x, x < .45 ? x * .95 : .43 * Math.max(0, 1 - Math.pow((x - .45) / .55, 1.4))]), a3.sx, a3.sy, C.teal, { dur: 1500, delay: 200 }); }
    }
  };
}

/* ---------- widget: enlace gargalo ---------- */
function widgetNeck() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#nk-svg'), stats = $('nk-stats');
  const g = svg.append('g');
  const src = g.append('g').attr('transform', 'translate(60,120)'); icon(src, 'laptop', C.teal, 1.2);
  src.append('text').attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('remetentes');
  icon(g.append('g').attr('transform', 'translate(300,120)'), 'router', C.ink2, 1.3);
  const qx = 330, qw = 360, qy = 102;
  g.append('rect').attr('x', qx).attr('y', qy).attr('width', qw).attr('height', 36).attr('rx', 5).attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-width', 1.6);
  g.append('path').attr('d', `M${qx + qw + 4},120 H860`).attr('stroke', C.ink2).attr('stroke-width', 3).attr('marker-end', mk(C.ink));
  g.append('text').attr('x', 780).attr('y', 108).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('enlace de saída R');
  const capLbl = g.append('text').attr('x', qx + qw / 2).attr('y', qy - 10).attr('text-anchor', 'middle').attr('class', 'lbl-sm');
  const gQ = g.append('g'), gF = g.append('g');
  const hist = [];
  const cx = 60, cw = 800, cy = 190, chh = 90;
  g.append('text').attr('x', cx).attr('y', cy - 6).attr('class', 'lbl-sm').style('font-weight', 700).text('tamanho da fila ao longo do tempo');
  g.append('line').attr('x1', cx).attr('x2', cx + cw).attr('y1', cy + chh).attr('y2', cy + chh).attr('stroke', C.ink2);
  const histPath = g.append('path').attr('fill', '#fde3df').attr('stroke', C.coral).attr('stroke-width', 1.8);
  let q = 0, acc = 0, serv = 0, sent = 0, drop = 0, out = 0, delaySum = 0, t = 0;
  function tick() {
    t++;
    const rate = +$('nk-rate').value, B = +$('nk-buf').value;
    $('nk-rate-o').textContent = fmt(rate, 2) + ' × R'; $('nk-buf-o').textContent = B + ' pacotes';
    capLbl.text(`buffer: ${B} pacotes`);
    acc += rate;
    while (acc >= 1) {
      acc -= 1; sent++;
      const lost = q >= B;
      const p = gF.append('circle').attr('cx', 100).attr('cy', 120).attr('r', 6).attr('fill', lost ? C.coral : C.teal);
      if (lost) { drop++; p.transition().duration(400).attr('cx', 290).transition().duration(400).attr('cy', 170).attr('opacity', 0).remove(); }
      else { q++; delaySum += q; p.transition().duration(400).attr('cx', 300).remove(); }
    }
    serv += 1;
    if (q > 0) { q--; out++; const o = gF.append('circle').attr('cx', qx + qw).attr('cy', 120).attr('r', 6).attr('fill', C.teal); o.transition().duration(500).ease(d3.easeLinear).attr('cx', 860).remove(); }
    gQ.selectAll('rect').data(d3.range(Math.min(q, 24))).join('rect').attr('x', d => qx + qw - 16 - d * 14.6).attr('y', qy + 6).attr('width', 12).attr('height', 24).attr('rx', 2).attr('fill', q >= B ? C.coral : C.gold);
    hist.push(q); if (hist.length > 160) hist.shift();
    const sy = d3.scaleLinear().domain([0, 24]).range([cy + chh, cy]);
    histPath.attr('d', d3.area().x((d, i) => cx + i * (cw / 160)).y0(cy + chh).y1(d => sy(d))(hist));
    if (t % 10 === 0) {
      stats.innerHTML = `<div><span>vazão (fração de R)</span><b>${fmt(Math.min(1, out / Math.max(1, t)), 2)}</b></div><div><span>fila média</span><b>${fmt(delaySum / Math.max(1, sent - drop), 1)} pkts</b></div><div><span>perda</span><b class="${drop ? 'hl-coral' : ''}">${fmt(100 * drop / Math.max(1, sent), 1)}%</b></div><div><span>atraso de fila</span><b>${q >= B * .8 ? 'alto' : q > 3 ? 'médio' : 'baixo'}</b></div>`;
    }
  }
  ['nk-rate', 'nk-buf'].forEach(id => $(id).addEventListener('input', () => { sent = drop = out = delaySum = t = 0; }));
  let visible = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe($('w-neck'));
  d3.interval(() => { if (visible && !document.hidden) tick(); }, 160);
}

/* =====================================================================
 * 6. CONTROLE DE CONGESTIONAMENTO DO TCP
 * ===================================================================== */
function widgetCwnd() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#cw-svg'), cap = $('cw-cap');
  const W = 900, H = 360, m = { l: 50, r: 20, t: 20, b: 40 }, ROUNDS = 40;
  let alg = 'reno', pts, ss, cwnd, state, rnd, events, timer = null, pending = null, wmax = 0, tLoss = 0, logs = [];
  const sx = d3.scaleLinear().domain([0, ROUNDS]).range([m.l, W - m.r]);
  let sy = d3.scaleLinear().domain([0, 50]).range([H - m.b, m.t]);
  const gAx = svg.append('g'), gP = svg.append('g');
  function axes() {
    gAx.selectAll('*').remove();
    gAx.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(sx).ticks(20)).call(g => g.selectAll('text').attr('class', 'lbl-sm'));
    gAx.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(sy).ticks(6)).call(g => g.selectAll('text').attr('class', 'lbl-sm'));
    gAx.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('rodada de transmissão (RTTs)');
    gAx.append('text').attr('x', m.l + 4).attr('y', m.t - 6).attr('class', 'lbl-sm').text('cwnd (em MSS)');
  }
  function reset() {
    if (timer) { timer.stop(); timer = null; }
    ss = +$('cw-ss').value; cwnd = 1; state = 'ss'; rnd = 0; events = []; pending = null; wmax = 0; tLoss = 0; logs = [];
    pts = [{ r: 0, c: 1, ss }];
    $('cw-play').textContent = '▶ Iniciar';
    draw(); log(`Início: cwnd = 1 MSS, ssthresh = ${ss} MSS → partida lenta.`);
  }
  function log(t) { logs.push(t); cap.innerHTML = t; }
  function setState(s) { state = s; document.querySelectorAll('#cw-states span').forEach(e => e.classList.toggle('on', e.dataset.s === s)); }
  function advance() {
    if (rnd >= ROUNDS) { if (timer) { timer.stop(); timer = null; $('cw-play').textContent = '▶ Iniciar'; } return; }
    rnd++;
    const capN = +$('cw-cap').value;
    if (!pending && capN > 0 && cwnd > capN) pending = Math.random() < .15 ? 'to' : 'dup';
    if (pending) {
      const kind = pending; pending = null;
      events.push({ r: rnd, kind });
      if (alg === 'cubic' && kind === 'dup') {
        wmax = cwnd; cwnd = Math.max(1, Math.round(cwnd * .7 * 10) / 10); ss = cwnd; tLoss = 0; setState('ca');
        log(`Rodada ${rnd}: perda (3 ACKs dup). CUBIC: Wmax = ${fmt(wmax, 1)}, janela cai para 0,7·Wmax = ${fmt(cwnd, 1)} e depois cresce em forma de cúbica.`);
      } else if (kind === 'to') {
        ss = Math.max(2, Math.round(cwnd / 2)); cwnd = 1; setState('ss'); wmax = 0;
        log(`Rodada ${rnd}: <b class="hl-coral">timeout</b>. ssthresh = cwnd/2 = ${ss}; cwnd = 1 MSS; volta à partida lenta.`);
      } else if (alg === 'tahoe') {
        ss = Math.max(2, Math.round(cwnd / 2)); cwnd = 1; setState('ss');
        log(`Rodada ${rnd}: 3 ACKs duplicados. <b>Tahoe</b>: ssthresh = ${ss}; cwnd = 1 MSS; partida lenta.`);
      } else {
        ss = Math.max(2, Math.round(cwnd / 2)); cwnd = ss + 3; setState('fr');
        log(`Rodada ${rnd}: 3 ACKs duplicados. <b>Reno</b>: ssthresh = ${ss}; cwnd = ssthresh + 3 = ${cwnd} (recuperação rápida), depois cresce linearmente.`);
      }
    } else if (state === 'fr') { cwnd = ss; setState('ca'); log(`Rodada ${rnd}: chegou ACK novo, sai da recuperação rápida: cwnd = ssthresh = ${ss}, prevenção de congestionamento.`); }
    else if (alg === 'cubic' && wmax > 0) {
      tLoss++; const Cc = .4, K = Math.cbrt(wmax * .3 / Cc);
      cwnd = Math.max(1, Cc * Math.pow(tLoss - K, 3) + wmax);
      cap.innerHTML = `Rodada ${rnd}: CUBIC, t = ${tLoss} RTT desde a perda, K ≈ ${fmt(K, 1)}. ${Math.abs(tLoss - K) < 1.2 ? 'Perto de Wmax: crescimento cauteloso.' : tLoss < K ? 'Longe de Wmax: sobe rápido.' : 'Passou de Wmax: sonda mais banda, acelerando.'}`;
    } else if (cwnd < ss) {
      const n = Math.min(cwnd * 2, ss);
      if (n >= ss) { cwnd = ss; setState('ca'); log(`Rodada ${rnd}: cwnd atingiu ssthresh = ${ss}: passa de exponencial para linear (prevenção de congestionamento).`); }
      else { cwnd = n; setState('ss'); cap.innerHTML = `Rodada ${rnd}: partida lenta, cwnd dobra a cada RTT: ${cwnd} MSS.`; }
    } else { cwnd += 1; setState('ca'); cap.innerHTML = `Rodada ${rnd}: prevenção de congestionamento, +1 MSS por RTT: ${fmt(cwnd, 0)} MSS. Taxa ≈ cwnd·MSS/RTT ≈ ${fmt(cwnd * 1460 * 8 / .1 / 1e6, 2)} Mbps (MSS 1460 B, RTT 100 ms).`; }
    pts.push({ r: rnd, c: cwnd, ss });
    draw();
  }
  function draw() {
    const ymax = Math.max(20, d3.max(pts, p => Math.max(p.c, p.ss)) * 1.15, (+$('cw-cap').value || 0) * 1.15);
    sy = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
    axes(); gP.selectAll('*').remove();
    const capN = +$('cw-cap').value;
    if (capN > 0) { gP.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', sy(capN)).attr('y2', sy(capN)).attr('stroke', C.gold).attr('stroke-width', 1.6).attr('stroke-dasharray', '6 5'); gP.append('text').attr('x', W - m.r - 4).attr('y', sy(capN) - 6).attr('text-anchor', 'end').attr('class', 'lbl-sm').style('fill', '#c98a0c').text('capacidade do gargalo'); }
    gP.append('path').attr('d', d3.line().x(p => sx(p.r)).y(p => sy(p.ss)).curve(d3.curveStepAfter)(pts)).attr('fill', 'none').attr('stroke', C.violet).attr('stroke-width', 1.6).attr('stroke-dasharray', '4 4');
    gP.append('text').attr('x', sx(pts[pts.length - 1].r) + 6).attr('y', sy(pts[pts.length - 1].ss) + 4).attr('class', 'lbl-sm').style('fill', C.violet).text('ssthresh');
    gP.append('path').attr('d', d3.line().x(p => sx(p.r)).y(p => sy(p.c))(pts)).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.8);
    gP.selectAll('circle').data(pts).join('circle').attr('cx', p => sx(p.r)).attr('cy', p => sy(p.c)).attr('r', 3.4).attr('fill', C.teal);
    events.forEach(e => {
      const p = pts.find(q => q.r === e.r - 1) || pts[0];
      gP.append('text').attr('x', sx(p.r)).attr('y', sy(p.c) - 10).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '13px').style('fill', C.coral).text(e.kind === 'to' ? '⏱' : '✗');
    });
  }
  function play() {
    if (timer) { timer.stop(); timer = null; $('cw-play').textContent = '▶ Continuar'; return; }
    if (rnd >= ROUNDS) reset();
    timer = d3.interval(advance, 520); $('cw-play').textContent = '❚❚ Pausar';
  }
  segment('#cw-alg', b => { alg = b.dataset.a; reset(); });
  $('cw-play').addEventListener('click', play);
  $('cw-dup').addEventListener('click', () => { pending = 'dup'; if (!timer) advance(); });
  $('cw-to').addEventListener('click', () => { pending = 'to'; if (!timer) advance(); });
  $('cw-reset').addEventListener('click', reset);
  $('cw-ss').addEventListener('input', () => { $('cw-ss-o').textContent = $('cw-ss').value + ' MSS'; reset(); });
  $('cw-cap').addEventListener('input', () => { $('cw-cap-o').textContent = +$('cw-cap').value ? $('cw-cap').value + ' MSS' : 'desligado'; draw(); });
  $('cw-ss-o').textContent = $('cw-ss').value + ' MSS'; $('cw-cap-o').textContent = 'desligado';
  reset(); setState('ss');
  onVisible($('w-cwnd'), () => { if (!timer && rnd === 0) { $('cw-cap').value = 24; $('cw-cap-o').textContent = '24 MSS'; play(); } });
}

function widgetBbr() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#bb-svg'), cap = $('bb-cap');
  const g = svg.append('g');
  function draw() {
    const R = +$('bb-r').value, rtt = +$('bb-rtt').value, n = +$('bb-n').value;
    $('bb-r-o').textContent = R + ' Mbps'; $('bb-rtt-o').textContent = rtt + ' ms';
    const bdp = R * 1e6 / 8 * rtt / 1000 / 1000;
    const buf = bdp * .8, nmax = (bdp + buf) * 1.25;
    const inf = n / 100 * nmax;
    $('bb-n-o').textContent = fmt(inf, 0) + ' kB';
    g.selectAll('*').remove();
    const x0 = 70, w = 780;
    const sx = d3.scaleLinear().domain([0, nmax]).range([x0, x0 + w]);
    const thr = v => Math.min(R, R * v / bdp);
    const rt = v => v <= bdp ? rtt : v <= bdp + buf ? rtt * v / bdp : null;
    const a = { sy: d3.scaleLinear().domain([0, R * 1.2]).range([160, 30]) }, b = { sy: d3.scaleLinear().domain([0, rtt * 2.3]).range([340, 210]) };
    [[a, 'vazão (Mbps)', 160], [b, 'RTT (ms)', 340]].forEach(([s, l, base]) => {
      g.append('line').attr('x1', x0).attr('x2', x0 + w).attr('y1', base).attr('y2', base).attr('stroke', C.ink2);
      g.append('line').attr('x1', x0).attr('x2', x0).attr('y1', base).attr('y2', base - 140).attr('stroke', C.ink2);
      g.append('text').attr('x', x0 + 6).attr('y', base - 128).attr('class', 'lbl-sm').style('font-weight', 600).text(l);
    });
    g.append('text').attr('x', x0 + w).attr('y', 366).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('dados em voo (kB)');
    const xs = d3.range(0, nmax, nmax / 200);
    g.append('path').attr('d', d3.line().x(v => sx(v)).y(v => a.sy(thr(v)))(xs.filter(v => v <= bdp + buf))).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.8);
    g.append('path').attr('d', d3.line().x(v => sx(v)).y(v => b.sy(rt(v)))(xs.filter(v => v <= bdp + buf))).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2.8);
    [[bdp, 'produto banda·atraso', C.teal], [bdp + buf, 'BDP + buffer cheio', C.coral]].forEach(([v, l, c]) => {
      g.append('line').attr('x1', sx(v)).attr('x2', sx(v)).attr('y1', 20).attr('y2', 340).attr('stroke', c).attr('stroke-dasharray', '4 4');
      g.append('text').attr('x', sx(v)).attr('y', 14).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', c).style('font-weight', 700).text(`${l} (${fmt(v, 0)} kB)`);
    });
    g.append('rect').attr('x', sx(bdp + buf)).attr('y', 20).attr('width', x0 + w - sx(bdp + buf)).attr('height', 320).attr('fill', '#fde3df').attr('opacity', .5);
    g.append('text').attr('x', (sx(bdp + buf) + x0 + w) / 2).attr('y', 200).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).style('font-weight', 700).text('perdas');
    g.append('text').attr('x', sx(bdp)).attr('y', 192).attr('text-anchor', 'middle').attr('class', 'lbl-sm halo').style('font-weight', 700).text('BBR opera aqui');
    g.append('text').attr('x', sx(bdp + buf)).attr('y', 192).attr('text-anchor', 'middle').attr('class', 'lbl-sm halo').style('font-weight', 700).text('TCP por perda opera aqui');
    const vT = inf <= bdp + buf ? thr(inf) : R, vR = rt(inf);
    g.append('circle').attr('cx', sx(Math.min(inf, nmax))).attr('cy', a.sy(vT)).attr('r', 7).attr('fill', C.ink);
    if (vR !== null) g.append('circle').attr('cx', sx(inf)).attr('cy', b.sy(vR)).attr('r', 7).attr('fill', C.ink);
    cap.innerHTML = inf < bdp ? `Em voo &lt; produto banda·atraso: o cano não está cheio. Vazão ${fmt(vT, 1)} Mbps de ${R}; RTT continua no mínimo (${rtt} ms). Dá para enviar mais.`
      : inf <= bdp * 1.04 ? `<b>Ponto ideal:</b> vazão máxima (${R} Mbps) com RTT mínimo (${rtt} ms). “Cano cheio, mas não mais que cheio.”`
        : inf <= bdp + buf ? `Acima do BDP: a vazão não aumenta (${R} Mbps), só a fila e o RTT: ${fmt(vR, 0)} ms. É aqui que o TCP baseado em perdas vive.`
          : 'Buffer transbordou: perdas. O TCP clássico só reduz a taxa depois disso.';
  }
  ['bb-r', 'bb-rtt', 'bb-n'].forEach(id => $(id).addEventListener('input', draw));
  draw();
}

function widgetEcn() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#ecn-svg'), cap = $('ecn-cap');
  const g = svg.append('g'), gA = svg.append('g');
  const S = { x: 90, y: 110 }, Rr = { x: 450, y: 110 }, D = { x: 810, y: 110 };
  const sN = g.append('g').attr('transform', `translate(${S.x},${S.y})`); icon(sN, 'laptop', C.teal, 1.2); sN.append('text').attr('y', 42).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('origem');
  const rN = g.append('g').attr('transform', `translate(${Rr.x},${Rr.y})`); icon(rN, 'router', C.ink2, 1.4); rN.append('text').attr('y', 42).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('roteador congestionado');
  const dN = g.append('g').attr('transform', `translate(${D.x},${D.y})`); icon(dN, 'laptop', C.violet, 1.2); dN.append('text').attr('y', 42).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('destino');
  d3.range(6).forEach(k => g.append('rect').attr('x', Rr.x + 30 + k * 12).attr('y', Rr.y - 40).attr('width', 10).attr('height', 16).attr('rx', 2).attr('fill', C.coral).attr('opacity', .8));
  g.append('path').attr('d', `M130,${S.y} H410 M490,${S.y} H770`).attr('stroke', '#e5e0d4').attr('stroke-width', 3);
  g.append('path').attr('d', `M770,200 H130`).attr('stroke', '#efeaf9').attr('stroke-width', 3);
  const cw = g.append('text').attr('x', S.x).attr('y', 200).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('fill', C.teal).text('cwnd = 20');
  function chip(t, c) { const e = gA.append('g'); const w = t.length * 7 + 16; e.append('rect').attr('x', -w / 2).attr('y', -12).attr('width', w).attr('height', 24).attr('rx', 5).attr('fill', c); e.append('text').attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('font-weight', 600).style('fill', '#fff').text(t); return e; }
  async function play() {
    gA.selectAll('*').interrupt().remove(); cw.text('cwnd = 20');
    cap.textContent = '1. A origem marca o datagrama IP como capaz de ECN (ECN=10).';
    let p = chip('IP: ECN=10', C.teal).attr('transform', `translate(130,${S.y - 30})`);
    await end(p.transition().duration(1400).ease(d3.easeCubicInOut).attr('transform', `translate(${Rr.x},${S.y - 30})`));
    cap.textContent = '2. O roteador congestionado não descarta: marca ECN=11 no cabeçalho IP.';
    p.remove(); p = chip('IP: ECN=11', C.coral).attr('transform', `translate(${Rr.x},${S.y - 30})`);
    await sleep(700);
    await end(p.transition().duration(1400).ease(d3.easeCubicInOut).attr('transform', `translate(770,${S.y - 30})`));
    cap.textContent = '3. O destino vê a marca e liga o bit ECE no ACK do TCP.';
    p.remove(); p = chip('TCP ACK: ECE=1', C.violet).attr('transform', `translate(770,224)`);
    await sleep(600);
    await end(p.transition().duration(2000).ease(d3.easeCubicInOut).attr('transform', 'translate(140,224)'));
    cap.textContent = '4. A origem reduz cwnd (como numa perda) e avisa com o bit CWR, sem ter perdido pacote nenhum.';
    p.remove(); cw.text('cwnd = 10').style('font-weight', 700);
  }
  $('ecn-play').addEventListener('click', play);
  onVisible($('w-ecn'), play);
}

function widgetFair() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#fair-svg'), cap = $('fair-cap');
  const S = 360, x0 = 50, y0 = 400;
  const sc = d3.scaleLinear().domain([0, 1]).range([0, S]);
  const P = (x, y) => [x0 + sc(x), y0 - sc(y)];
  svg.append('path').attr('d', `M${x0},${y0 - S - 10} V${y0} H${x0 + S + 10}`).attr('fill', 'none').attr('stroke', C.ink2).attr('stroke-width', 1.6);
  svg.append('line').attr('x1', P(0, 1)[0]).attr('y1', P(0, 1)[1]).attr('x2', P(1, 0)[0]).attr('y2', P(1, 0)[1]).attr('stroke', C.gold).attr('stroke-width', 2).attr('stroke-dasharray', '6 5');
  svg.append('line').attr('x1', P(0, 0)[0]).attr('y1', P(0, 0)[1]).attr('x2', P(1, 1)[0]).attr('y2', P(1, 1)[1]).attr('stroke', C.violet).attr('stroke-width', 2).attr('stroke-dasharray', '6 5');
  svg.append('text').attr('x', P(.62, .42)[0]).attr('y', P(.62, .42)[1]).attr('class', 'lbl-sm').style('fill', '#c98a0c').style('font-weight', 700).text('uso total = R');
  svg.append('text').attr('x', P(.78, .86)[0]).attr('y', P(.78, .86)[1]).attr('class', 'lbl-sm').style('fill', C.violet).style('font-weight', 700).text('divisão igual');
  svg.append('text').attr('x', x0 + S).attr('y', y0 + 28).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('vazão da conexão 1 → R');
  svg.append('text').attr('x', x0 - 8).attr('y', y0 - S - 16).attr('class', 'lbl-sm').text('conexão 2 ↑ R');
  const gT = svg.append('g');
  let start = [.12, .62], tm = null;
  const hit = svg.append('rect').attr('x', x0).attr('y', y0 - S).attr('width', S).attr('height', S).attr('fill', 'transparent').style('cursor', 'crosshair');
  hit.on('click', e => { const [mx, my] = d3.pointer(e); start = [Math.max(.02, sc.invert(mx - x0)), Math.max(.02, sc.invert(y0 - my))]; play(); });
  function play() {
    if (tm) tm.stop();
    gT.selectAll('*').remove();
    let [x, y] = start; const slow = $('fair-rtt').checked;
    const path = [[x, y]];
    let step = 0;
    gT.append('circle').attr('cx', P(x, y)[0]).attr('cy', P(x, y)[1]).attr('r', 6).attr('fill', C.ink);
    const line = gT.append('path').attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.2);
    const dot = gT.append('circle').attr('r', 7).attr('fill', C.coral);
    tm = d3.interval(() => {
      step++;
      if (x + y > 1) { x /= 2; y /= 2; }
      else { x += .02; y += slow ? .01 : .02; }
      path.push([x, y]);
      line.attr('d', d3.line().x(p => P(...p)[0]).y(p => P(...p)[1])(path));
      dot.attr('cx', P(x, y)[0]).attr('cy', P(x, y)[1]);
      cap.innerHTML = `Conexão 1: <b>${fmt(x, 2)}·R</b> · conexão 2: <b>${fmt(y, 2)}·R</b>. ${slow ? 'Com RTT maior, a conexão 2 aumenta mais devagar e fica com uma fatia menor: injusto.' : Math.abs(x - y) < .04 ? 'As duas convergiram para a divisão igual.' : 'Cada corte pela metade reduz a diferença entre as duas.'}`;
      if (step > 260) tm.stop();
    }, 40);
  }
  $('fair-play').addEventListener('click', play);
  $('fair-reset').addEventListener('click', () => { start = [.12, .62]; play(); });
  $('fair-rtt').addEventListener('change', play);
  onVisible($('w-fair'), play);
  /* conexões paralelas */
  const bar = $('par-bar');
  function par() {
    const k = +$('par-k').value; $('par-k-o').textContent = k;
    bar.innerHTML = d3.range(9 + k).map(i => `<span style="background:${i < 9 ? '#d8d2c4' : 'var(--coral)'}"></span>`).join('');
    $('par-cap').innerHTML = `A aplicação nova fica com <b>${k}/${9 + k} de R ≈ ${fmt(k / (9 + k) * 100, 0)}%</b>. Com 1 conexão, R/10; com 11, R/2. Navegadores abrem várias conexões em paralelo.`;
  }
  $('par-k').addEventListener('input', par); par();
}

/* =====================================================================
 * 7. QUIC
 * ===================================================================== */
function widgetQuic() {
  const $ = id => document.getElementById(id);
  const svg = d3.select('#quic-svg'), cap = $('quic-cap');
  let mode = 'tcp';
  const gS = svg.append('g'), gA = svg.append('g');
  const cols = [C.teal, C.violet, C.gold];
  function stack() {
    gS.selectAll('*').remove();
    const L = mode === 'tcp' ? [['HTTP/2', C.teal], ['TLS', C.violet], ['TCP', C.coral], ['IP', C.grey]] : [['HTTP/3 (HTTP/2 enxuto)', C.teal], ['QUIC: confiabilidade, congestionamento, criptografia', C.violet], ['UDP', C.coral], ['IP', C.grey]];
    gS.append('text').attr('x', 20).attr('y', 30).attr('class', 'lbl-sm').style('font-weight', 700).style('letter-spacing', '.08em').text(mode === 'tcp' ? 'HTTP/2 SOBRE TCP' : 'HTTP/3 SOBRE UDP');
    L.forEach(([t, c], i) => {
      gS.append('rect').attr('x', 20).attr('y', 44 + i * 52).attr('width', 230).attr('height', 44).attr('rx', 8).attr('fill', c).attr('opacity', .9);
      mtext(gS, 135, 71 + i * 52, t.length > 24 ? ['QUIC', '(confiab. + cong. + cripto)'] : [t], 'lbl').attr('y', t.length > 24 ? 64 + i * 52 : 71 + i * 52).selectAll('tspan').style('fill', '#fff').style('font-weight', 600);
    });
    gS.append('text').attr('x', 135).attr('y', 270).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(mode === 'tcp' ? 'TCP + TLS: 2 handshakes em série' : 'conexão + cripto em 1 RTT (ou 0)');
    ['fluxo 1 (GET)', 'fluxo 2 (GET)', 'fluxo 3 (GET)'].forEach((t, i) => {
      gS.append('text').attr('x', 300).attr('y', 72 + i * 70).attr('class', 'lbl').style('font-weight', 600).style('fill', cols[i]).text(t);
      gS.append('rect').attr('x', 420).attr('y', 58 + i * 70).attr('width', 440).attr('height', 22).attr('rx', 11).attr('fill', '#f1ede4');
    });
    gS.append('text').attr('x', 640).attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('dados entregues à aplicação, por fluxo');
  }
  async function play() {
    gA.selectAll('*').interrupt().remove(); stack();
    const bars = cols.map((c, i) => gA.append('rect').attr('x', 420).attr('y', 58 + i * 70).attr('width', 0).attr('height', 22).attr('rx', 11).attr('fill', c));
    const prog = [0, 0, 0];
    const lostAt = 5, stream = 1;
    cap.textContent = 'Três fluxos multiplexados numa conexão. O 6º pacote (do fluxo 2) vai se perder…';
    for (let k = 0; k < 18; k++) {
      const s = k % 3;
      if (k === lostAt) {
        const x = gA.append('text').attr('x', 420 + prog[s] * 440 + 10).attr('y', 75 + s * 70).style('font-weight', 700).style('fill', C.coral).text('✗ perdido');
        x.transition().delay(1400).duration(300).attr('opacity', 0).remove();
        cap.textContent = mode === 'tcp' ? 'Perda! O TCP entrega bytes em ordem: TODOS os fluxos esperam a retransmissão (bloqueio de cabeça de fila).' : 'Perda! O QUIC tem entrega confiável por fluxo: só o fluxo 2 espera; os outros seguem.';
        if (mode === 'tcp') { await sleep(1800); } else { await sleep(300); }
        continue;
      }
      if (mode === 'quic' && s === stream && k > lostAt && k < lostAt + 7) { await sleep(300); continue; }
      prog[s] = Math.min(1, prog[s] + 1 / 6);
      if (mode === 'quic' && s === stream && k === lostAt + 7) prog[s] = Math.min(1, prog[s] + 2 / 6);
      bars[s].transition().duration(260).attr('width', prog[s] * 440);
      await sleep(300);
    }
    prog.forEach((p, s) => bars[s].transition().duration(300).attr('width', 440));
    cap.textContent = mode === 'tcp' ? 'Com TCP, uma única perda atrasou os três fluxos.' : 'Com QUIC, a perda atrasou só o fluxo 2: sem bloqueio de cabeça de fila entre fluxos.';
  }
  segment('#quic-mode', b => { mode = b.dataset.m; play(); });
  $('quic-play').addEventListener('click', play);
  stack();
  onVisible($('w-quic'), play);
}

function widgetMathis() {
  const $ = id => document.getElementById(id);
  function upd() {
    const mss = +$('m-mss').value, rtt = +$('m-rtt').value / 1000, T = Math.pow(10, +$('m-t').value) * 1e9;
    $('m-mss-o').textContent = mss + ' bytes'; $('m-rtt-o').textContent = $('m-rtt').value + ' ms';
    $('m-t-o').textContent = T >= 1e9 ? fmt(T / 1e9, T < 1e10 ? 2 : 0) + ' Gbps' : fmt(T / 1e6, 0) + ' Mbps';
    const W = T * rtt / (mss * 8);
    const Lr = Math.pow(1.22 * mss * 8 / (rtt * T), 2);
    const [mant, ex] = Lr.toExponential(1).split('e');
    $('m-stats').innerHTML = `<div><span>segmentos em voo (W)</span><b>${Math.round(W).toLocaleString('pt-BR')}</b></div><div><span>taxa de perda máxima L</span><b>${mant.replace('.', ',')}·10<sup>${+ex}</sup></b></div><div><span>em outras palavras</span><b>1 perda a cada ${Math.round(1 / Lr).toLocaleString('pt-BR')} segmentos</b></div><div><span>produto banda·atraso</span><b>${fmt(T * rtt / 8 / 1e6, 1)} MB</b></div>`;
  }
  ['m-mss', 'm-rtt', 'm-t'].forEach(id => $(id).addEventListener('input', upd));
  upd();
}

/* ---------- glossário ---------- */
const G = {
  segmento: { t: 'Segmento', c: 'coral', d: 'A unidade de dados da camada de transporte: cabeçalho de transporte + mensagem da aplicação.', a: 'A carta dentro de um envelope com o nome do destinatário escrito.' },
  processo: { t: 'Processo', c: 'violet', d: 'Um programa em execução num host. O transporte entrega dados a processos, não a hosts.', a: 'Uma das crianças da casa.' },
  porta: { t: 'Porta', c: 'gold', d: 'Número de 16 bits no cabeçalho de transporte que identifica o socket (e o processo) no host.', a: 'O nome da criança no envelope.' },
  mux: { t: 'Multiplexação', c: 'teal', d: 'Na origem, juntar dados de vários sockets e acrescentar o cabeçalho de transporte.', a: 'A Ana juntando as cartas dos irmãos para o correio.' },
  demux: { t: 'Demultiplexação', c: 'teal', d: 'No destino, usar o cabeçalho para entregar cada segmento ao socket certo.', a: 'O Beto distribuindo as cartas aos irmãos.' },
  checksum: { t: 'Checksum', c: 'coral', d: 'Soma em complemento de 1 usada para detectar bits invertidos no segmento.', a: 'Conferir o total da nota fiscal: se não bater, algo mudou no caminho.' },
  ack: { t: 'ACK', c: 'violet', d: 'Reconhecimento: o destinatário confirma o que recebeu. No TCP, é o número do próximo byte esperado.', a: '“Recebi até a página 12, pode mandar a 13.”' },
  seq: { t: 'Número de sequência', c: 'teal', d: 'Numeração dos dados que permite detectar perdas, duplicatas e reordenar. No TCP, conta bytes.', a: 'O número da página de um livro enviado aos pedaços.' },
  timeout: { t: 'Temporizador', c: 'gold', d: 'Relógio regressivo do remetente: se o ACK não chega a tempo, retransmite.', a: 'Se a resposta não vier até sexta, mando a carta de novo.' },
  janela: { t: 'Janela', c: 'gold', d: 'Quantos dados podem estar enviados e ainda não confirmados ao mesmo tempo.', a: 'Quantos pratos o garçom carrega antes de voltar à cozinha.' },
  rtt: { t: 'RTT', c: 'teal', d: 'Round-trip time: tempo de ida e volta de um segmento até o seu ACK.', a: 'O tempo entre perguntar e ouvir a resposta.' },
  mss: { t: 'MSS', c: 'violet', d: 'Maximum segment size: o máximo de dados da aplicação num segmento TCP (ex.: 1460 bytes).', a: 'O tamanho máximo da caixa aceita pelo correio.' },
  rwnd: { t: 'rwnd', c: 'teal', d: 'Janela de recepção: espaço livre no buffer do destinatário, anunciado em cada segmento.', a: '“Ainda cabem 3 caixas na minha garagem.”' },
  cwnd: { t: 'cwnd', c: 'coral', d: 'Janela de congestionamento: limite que o remetente impõe a si mesmo para não congestionar a rede.', a: 'O motorista que tira o pé quando vê o trânsito engarrafando.' },
  handshake: { t: 'Handshake', c: 'violet', d: 'Troca inicial de mensagens que estabelece a conexão e sincroniza os números de sequência.', a: '“Seguro?” “Seguro.” “Subindo.” na escalada.' },
  congestionamento: { t: 'Congestionamento', c: 'coral', d: 'Fontes demais enviando rápido demais para a rede: filas longas e perdas nos roteadores.', a: 'Hora do rush numa ponte de uma faixa só.' }
};

/* ---------- quiz ---------- */
function quiz() {
  const Q = [
    { q: 'Um servidor recebe três segmentos TCP para a porta 80, vindos de (A, 9157), (C, 5775) e (C, 9157). Em quantos sockets eles caem?', o: ['1', '2', '3', 'depende do tamanho'], a: 2, e: 'O TCP demultiplexa pela quádrupla. As três quádruplas são diferentes, então são três sockets (um por conexão), todos na porta 80.' },
    { q: 'E se fossem segmentos UDP para a porta 6428, vindos de origens diferentes?', o: ['um socket para cada origem', 'todos no mesmo socket', 'são descartados', 'um socket por IP de origem'], a: 1, e: 'O UDP demultiplexa só pela porta de destino: mesma porta de destino = mesmo socket, qualquer que seja a origem.' },
    { q: 'Por que o rdt2.1 precisa de números de sequência?', o: ['para criptografar', 'para detectar duplicatas quando o ACK/NAK chega corrompido', 'para controlar o congestionamento', 'para medir o RTT'], a: 1, e: 'Se o ACK/NAK chega corrompido, o remetente retransmite. Sem número de sequência, o destinatário não saberia se é um pacote novo ou uma duplicata.' },
    { q: 'Enlace de 1 Gbps, 15 ms de propagação, pacotes de 8000 bits, pare e espere. Qual a utilização aproximada?', o: ['0,27', '0,027', '0,00027', '0,5'], a: 2, e: 'U = (L/R) / (RTT + L/R) = 0,008 ms / 30,008 ms ≈ 0,00027.' },
    { q: 'No Go-Back-N com janela 4, o pacote 2 se perde e os pacotes 3, 4 e 5 chegam. O que o destinatário faz?', o: ['guarda 3, 4 e 5 e confirma cada um', 'descarta 3, 4 e 5 e reenvia ack1', 'pede só o pacote 2 com um NAK', 'entrega 3, 4 e 5 à aplicação'], a: 1, e: 'O destinatário do GBN não guarda pacotes fora de ordem: descarta e reenvia o ACK do último pacote em ordem (ack1). No timeout, o remetente reenvia de 2 em diante.' },
    { q: 'O host A envia um segmento com Seq=92 e 8 bytes de dados. Qual ACK o host B envia se tudo chegou?', o: ['ACK=92', 'ACK=93', 'ACK=99', 'ACK=100'], a: 3, e: 'O ACK é o número do próximo byte esperado: 92 + 8 = 100.' },
    { q: 'O que dispara a retransmissão rápida do TCP?', o: ['um timeout', 'um NAK', 'três ACKs duplicados', 'rwnd = 0'], a: 2, e: 'Três ACKs duplicados (4 ACKs iguais) indicam que segmentos posteriores chegaram e um anterior provavelmente se perdeu: retransmite sem esperar o timeout.' },
    { q: 'No TCP Reno, cwnd = 12 MSS quando chegam 3 ACKs duplicados. Quais os novos ssthresh e cwnd?', o: ['6 e 1', '6 e 9', '12 e 6', '6 e 6'], a: 1, e: 'ssthresh = cwnd/2 = 6; o Reno entra na recuperação rápida com cwnd = ssthresh + 3 = 9 e depois cresce linearmente. O Tahoe voltaria a 1.' },
    { q: 'Qual a diferença entre controle de fluxo e controle de congestionamento?', o: ['são sinônimos', 'fluxo protege o buffer do destinatário; congestionamento protege a rede', 'fluxo é do UDP; congestionamento é do TCP', 'fluxo usa cwnd; congestionamento usa rwnd'], a: 1, e: 'Controle de fluxo (rwnd): um remetente não afoga um destinatário. Controle de congestionamento (cwnd): os remetentes não afogam a rede.' },
    { q: 'Por que o handshake de 2 vias não basta?', o: ['é lento demais', 'mensagens atrasadas ou retransmitidas podem abrir conexões meio abertas ou aceitar dados duplicados', 'não usa portas', 'o servidor não tem IP'], a: 1, e: 'Com atrasos variáveis e retransmissões, um req_conn antigo pode chegar depois do fim da conexão e o servidor a reabre sem cliente. O 3 vias com números de sequência iniciais evita isso.' },
    { q: 'O que o QUIC resolve em relação ao HTTP/2 sobre TCP?', o: ['a falta de portas', 'o bloqueio de cabeça de fila entre fluxos causado por uma perda', 'a ausência de checksum', 'o tamanho do cabeçalho IP'], a: 1, e: 'No TCP, uma perda trava a entrega de todo o fluxo de bytes. O QUIC tem entrega confiável por fluxo, então uma perda só atrasa o fluxo afetado.' }
  ];
  const box = document.getElementById('quiz-box'), score = document.getElementById('quiz-score');
  let right = 0, done = 0;
  Q.forEach((q, qi) => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<h4><span>${qi + 1}.</span>${q.q}</h4><div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><p class="expl">${q.e}</p>`;
    d.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      d.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('right'); });
      if (i !== q.a) b.classList.add('wrong'); else right++;
      d.classList.add('done'); done++;
      score.textContent = `${right} de ${done} corretas` + (done === Q.length ? (right === Q.length ? '. Perfeito! 🎉' : '. Revise as seções acima e tente de novo.') : '');
    }));
    box.appendChild(d);
  });
}

/* =====================================================================
 * init
 * ===================================================================== */
function init() {
  const safe = (name, fn) => { try { return fn(); } catch (e) { console.error('[' + name + ']', e); } };
  safe('progress', progress);
  safe('hero', hero);
  const makers = { base: vizBase, demux: vizDemux, rdt: vizRdt, tcp: vizTcp, cong: vizCong };
  document.querySelectorAll('.scrolly').forEach(s => {
    const viz = safe('viz-' + s.dataset.viz, () => makers[s.dataset.viz] && makers[s.dataset.viz]());
    if (viz) safe('scrolly-' + s.dataset.viz, () => setupScrolly(s, viz));
  });
  [glossary, reveal, widgetDemux, widgetUdp, widgetChecksum, widgetRdt3, widgetUtil, widgetGbn, widgetTcpHeader,
   widgetRtt, widgetFlow, widgetHandshake, widgetNeck, widgetCwnd, widgetBbr, widgetEcn, widgetFair, widgetQuic, widgetMathis, quiz]
    .forEach(f => safe(f.name, f));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
