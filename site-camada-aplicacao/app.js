/* A Camada de Aplicação — explicação visual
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

/* =====================================================================
 * HERO
 * ===================================================================== */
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
  const protos = ['HTTP', 'DNS', 'SMTP', 'QUIC', 'IMAP', 'TLS', 'DASH', 'GET /', '200 OK'];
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

/* =====================================================================
 * 0. FUNDAMENTOS
 * ===================================================================== */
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

function vizFundamentos() {
  const svg = d3.select('#viz-fundamentos');
  const run = runner();
  const L = {};
  ['hosts', 'proc', 'sock', 'api', 'enc', 'dom', 'hosp', 'seq'].forEach(k => { L[k] = svg.append('g').attr('opacity', 0); });
  const ME = '177.37.120.8', VPS = '189.24.29.107';

  /* ---- 0. hosts ---- */
  const gH = L.hosts;
  gH.append('ellipse').attr('cx', 400).attr('cy', 300).attr('rx', 150).attr('ry', 95).attr('fill', '#efeae0');
  gH.append('text').attr('x', 400).attr('y', 296).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', C.muted).text('Internet');
  gH.append('text').attr('x', 400).attr('y', 318).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('roteadores, enlaces, provedores');
  const HS = [
    { x: 130, y: 130, t: 'laptop', n: 'seu notebook', ip: ME },
    { x: 115, y: 470, t: 'phone', n: 'seu celular', ip: '177.37.120.9' },
    { x: 400, y: 520, t: 'tv', n: 'smart TV', ip: '200.17.9.44' },
    { x: 680, y: 300, t: 'server', n: 'servidor (VPS)', ip: VPS, srv: true }
  ];
  const hostIp = [], hostRing = [];
  HS.forEach(h => {
    const [a] = shrink(h, { x: 400, y: 300 }, 42);
    const edge = { x: 400 + (h.x - 400) * .55, y: 300 + (h.y - 300) * .55 };
    gH.append('line').attr('x1', a.x).attr('y1', a.y).attr('x2', edge.x).attr('y2', edge.y).attr('stroke', h.srv ? C.coral : C.teal).attr('stroke-width', 2.4).attr('class', 'flow');
    const g = gH.append('g').attr('transform', `translate(${h.x},${h.y})`);
    hostRing.push(g.append('circle').attr('r', 40).attr('fill', 'none').attr('stroke', h.srv ? C.coral : C.teal).attr('stroke-width', 2).attr('opacity', 0));
    g.append('circle').attr('r', 36).attr('fill', '#fff');
    icon(g, h.t, h.srv ? C.coral : C.ink);
    g.append('text').attr('y', 52).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text(h.n);
    hostIp.push(g.append('text').attr('y', 68).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('fill', h.srv ? C.coral : C.teal));
  });
  const hNote = mtext(gH, 680, 400, ['sempre ligado,', 'esperando pedidos'], 'lbl-sm');
  gH.append('text').attr('x', 30).attr('y', 40).attr('class', 'lbl-sm').style('letter-spacing', '.1em').text('TODO HOST TEM UM ENDEREÇO IP');

  /* ---- 1 e 2. processos e portas ---- */
  const gP = L.proc;
  box(gP, 30, 60, 340, 400, 'seu notebook', 'IP ' + ME);
  box(gP, 430, 60, 340, 400, 'servidor (VPS)', 'IP ' + VPS, { stroke: '#f6c6c0' });
  const cliP = [
    { n: 'navegador', pid: 4120, port: 52814, c: C.teal },
    { n: 'Spotify', pid: 2231, port: 50110, c: C.violet },
    { n: 'WhatsApp', pid: 3307, port: 49733, c: C.gold },
    { n: 'editor de texto', pid: 5012, port: null, c: C.grey }
  ];
  const srvP = [
    { n: 'proxy reverso (Caddy)', pid: 812, port: 443, c: C.coral },
    { n: 'SSH', pid: 640, port: 22, c: C.violet },
    { n: 'nginx (esta página)', pid: 1530, port: 12360, c: C.teal },
    { n: 'banco de dados', pid: 977, port: 5432, c: C.gold }
  ];
  const gPorts = gP.append('g').attr('opacity', 0);
  const procNodes = {};
  function procCol(list, x0, side) {
    list.forEach((p, i) => {
      const y = 115 + i * 78;
      const g = gP.append('g').attr('transform', `translate(${x0},${y})`);
      g.append('rect').attr('width', 220).attr('height', 54).attr('rx', 12).attr('fill', '#fff').attr('stroke', p.c).attr('stroke-width', 2);
      g.append('text').attr('x', 14).attr('y', 23).style('font-weight', 600).style('font-size', '13.5px').text(p.n);
      g.append('text').attr('x', 14).attr('y', 41).attr('class', 'mono').style('font-size', '11px').style('fill', C.muted).text('PID ' + p.pid);
      // barra de CPU
      const bars = g.append('g').attr('transform', 'translate(150,40)');
      d3.range(6).forEach(k => bars.append('rect').attr('class', 'cpu').attr('x', k * 9).attr('y', -14).attr('width', 6).attr('height', 14).attr('rx', 1.5).attr('fill', p.c).attr('opacity', .7));
      procNodes[p.n] = { g, x: x0, y, p };
      // porta
      const px = side === 'L' ? x0 + 228 : x0 - 8;
      const t = gPorts.append('g').attr('transform', `translate(${px},${y + 27})`);
      if (p.port) {
        const w = 62;
        t.append('rect').attr('x', side === 'L' ? 0 : -w).attr('y', -12).attr('width', w).attr('height', 24).attr('rx', 5).attr('fill', C.gold);
        t.append('text').attr('x', side === 'L' ? w / 2 : -w / 2).attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('font-weight', 600).style('fill', '#fff').text(':' + p.port);
      } else {
        t.append('text').attr('x', side === 'L' ? 4 : -4).attr('y', 4).attr('text-anchor', side === 'L' ? 'start' : 'end').attr('class', 'lbl-sm').text('sem rede');
      }
    });
  }
  procCol(cliP, 50, 'L');
  procCol(srvP, 530, 'R');
  const progLine = gP.append('g');
  const disk = progLine.append('g').attr('transform', 'translate(110,520)');
  disk.append('path').attr('d', 'M-14 -18 h20 l8 8 v28 h-28 z').attr('fill', '#fff').attr('stroke', C.ink2).attr('stroke-width', 2);
  disk.append('text').attr('x', 22).attr('y', -2).style('font-size', '13px').style('font-weight', 600).text('programa');
  disk.append('text').attr('x', 22).attr('y', 14).attr('class', 'lbl-sm').text('arquivo parado no disco');
  progLine.append('path').attr('d', 'M300,520 H420').attr('stroke', C.ink2).attr('stroke-width', 2).attr('marker-end', mk(C.ink)).attr('class', 'flow');
  progLine.append('text').attr('x', 360).attr('y', 510).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('abrir');
  pill(progLine, 540, 520, 200, 'processo · PID 4120', C.violet, { sub: 'rodando na memória' });
  const portNote = gP.append('g').attr('opacity', 0);
  mtext(portNote, 400, 506, ['IP = endereço do prédio  ·  porta = número do apartamento'], 'lbl').style('font-weight', 600).style('fill', C.ink);
  const portDest = mtext(portNote, 400, 532, [''], 'mono').style('font-size', '12.5px').style('fill', C.coral);
  const gPk = gP.append('g');

  async function cpuLoop(tk) {
    while (run.alive(tk)) {
      gP.selectAll('.cpu').each(function () {
        const h = 3 + Math.random() * 11;
        d3.select(this).transition().duration(500).attr('height', h).attr('y', -h);
      });
      await sleep(550);
    }
  }
  async function portLoop(tk) {
    const targets = [{ port: 443, n: 'proxy reverso (Caddy)' }, { port: 22, n: 'SSH' }];
    let k = 0;
    while (run.alive(tk)) {
      const tg = targets[k++ % targets.length], dst = procNodes[tg.n];
      portDest.text(`destino do pacote: ${VPS} : ${tg.port}`);
      const src = procNodes.navegador;
      const pk = envelope(gPk, C.coral).attr('transform', `translate(${src.x + 304},${src.y + 27})`);
      const path = gPk.append('path').attr('d', `M${src.x + 304},${src.y + 27} C 410,${src.y - 30} 390,${dst.y + 80} ${dst.x - 74},${dst.y + 27}`).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 1.6).attr('stroke-dasharray', '3 5').attr('opacity', .6);
      await moveAlong(pk, path.node(), 1600);
      if (!run.alive(tk)) return;
      dst.g.select('rect').transition().duration(200).attr('fill', '#fde6e3').transition().delay(700).duration(400).attr('fill', '#fff');
      pk.raise().transition().duration(400).attr('transform', `translate(${dst.x + 20},${dst.y + 27}) scale(.4)`).attr('opacity', 0).remove();
      path.transition().delay(300).duration(400).attr('opacity', 0).remove();
      await sleep(1300);
    }
  }

  /* ---- 3. socket ---- */
  const gS = L.sock;
  function sockHost(x, title, ip, proc, port) {
    box(gS, x, 70, 290, 400, title, ip);
    pill(gS, x + 145, 150, 200, proc, C.teal, { h: 44 });
    const door = gS.append('g').attr('transform', `translate(${x + 145},205)`);
    door.append('rect').attr('x', -34).attr('y', -16).attr('width', 68).attr('height', 32).attr('rx', 5).attr('fill', C.gold);
    door.append('text').attr('y', -1).attr('text-anchor', 'middle').style('font-size', '11px').style('font-weight', 700).style('fill', '#fff').text('socket');
    door.append('text').attr('y', 11).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('fill', '#fff').text(':' + port);
    gS.append('rect').attr('x', x + 25).attr('y', 245).attr('width', 240).attr('height', 200).attr('rx', 10).attr('fill', '#f3f0fb');
    gS.append('text').attr('x', x + 145).attr('y', 268).attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 700).style('fill', C.violet).style('letter-spacing', '.08em').text('SISTEMA OPERACIONAL');
    ['transporte (TCP/UDP)', 'rede (IP)', 'enlace + física'].forEach((l, i) => {
      gS.append('rect').attr('x', x + 45).attr('y', 282 + i * 52).attr('width', 200).attr('height', 40).attr('rx', 7).attr('fill', i === 0 ? '#d9d4f7' : '#ebe6db');
      gS.append('text').attr('x', x + 145).attr('y', 307 + i * 52).attr('text-anchor', 'middle').attr('class', 'lbl').text(l);
    });
  }
  sockHost(40, 'seu notebook', ME, 'navegador', 52814);
  sockHost(470, 'servidor', VPS, 'proxy reverso', 443);
  gS.append('line').attr('x1', 20).attr('x2', 780).attr('y1', 228).attr('y2', 228).attr('stroke', C.gold).attr('stroke-dasharray', '3 5');
  gS.append('text').attr('x', 400).attr('y', 216).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('↑ desenvolvedor da aplicação');
  gS.append('text').attr('x', 400).attr('y', 246).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('↓ sistema operacional');
  gS.append('ellipse').attr('cx', 400).attr('cy', 525).attr('rx', 120).attr('ry', 32).attr('fill', '#efeae0');
  gS.append('text').attr('x', 400).attr('y', 530).attr('text-anchor', 'middle').attr('class', 'lbl').text('Internet');
  const tuple = gS.append('g').attr('transform', 'translate(400,30)');
  const tt = tuple.append('text').attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13.5px');
  [['conexão TCP = (', C.ink2], [ME, C.teal], [', ', C.ink2], ['52814', C.gold], ['  →  ', C.ink2], [VPS, C.coral], [', ', C.ink2], ['443', C.gold], [')', C.ink2]]
    .forEach(([s, c]) => tt.append('tspan').style('fill', c).style('font-weight', c === C.ink2 ? 400 : 600).text(s));
  const sockPath = gS.append('path').attr('d', 'M185,150 V490 Q185,525 220,525 H580 Q615,525 615,490 V150').attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2).attr('stroke-dasharray', '2 6').attr('opacity', .55);
  async function sockLoop(tk) {
    while (run.alive(tk)) {
      const pk = envelope(gS, C.coral).attr('transform', 'translate(185,150)');
      pk.append('text').attr('x', 18).attr('y', 4).attr('class', 'mono').style('font-size', '10px').style('fill', C.coral).text('GET /');
      await moveAlong(pk, sockPath.node(), 3400);
      pk.remove();
      if (!run.alive(tk)) return;
      await sleep(400);
    }
  }

  /* ---- 4. API ---- */
  const gA = L.api;
  gA.append('text').attr('x', 30).attr('y', 38).attr('class', 'lbl-sm').style('letter-spacing', '.1em').style('font-weight', 700).text('API DE SOCKETS · dentro do seu computador');
  gA.append('rect').attr('x', 30).attr('y', 52).attr('width', 380).attr('height', 220).attr('rx', 10).attr('fill', C.ink);
  const calls = [
    ['s = socket(AF_INET, SOCK_STREAM)', 'socket nº 3'],
    [`s.connect(("${VPS}", 443))`, 'conectado'],
    ['s.send(b"GET / HTTP/1.1 ...")', '18 bytes enviados'],
    ['resp = s.recv(4096)', 'b"HTTP/1.1 200 OK..."'],
    ['s.close()', 'conexão encerrada']
  ];
  const codeLn = calls.map((c, i) => {
    const g = gA.append('g').attr('transform', `translate(30,${78 + i * 40})`);
    const bg = g.append('rect').attr('x', 6).attr('y', -16).attr('width', 368).attr('height', 26).attr('rx', 4).attr('fill', C.teal).attr('opacity', 0);
    g.append('text').attr('x', 16).attr('class', 'mono').style('font-size', '12px').style('fill', '#e9e6f3').text(c[0]);
    return bg;
  });
  gA.append('rect').attr('x', 560).attr('y', 52).attr('width', 210).attr('height', 220).attr('rx', 10).attr('fill', '#f3f0fb').attr('stroke', C.violet).attr('stroke-width', 2);
  mtext(gA, 665, 150, ['sistema', 'operacional'], 'ttl').style('font-size', '18px').style('fill', C.violet);
  gA.append('text').attr('x', 665, 0).attr('y', 205).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('implementa TCP/IP');
  const apiCall = gA.append('g'), apiRet = gA.append('g');
  gA.append('line').attr('x1', 20).attr('x2', 780).attr('y1', 300).attr('y2', 300).attr('stroke', C.line).attr('stroke-width', 2);
  gA.append('text').attr('x', 30).attr('y', 336).attr('class', 'lbl-sm').style('letter-spacing', '.1em').style('font-weight', 700).text('API WEB · pela rede, usando HTTP');
  const app = gA.append('g').attr('transform', 'translate(95,450)'); icon(app, 'phone', C.ink, 1.3);
  app.append('text').attr('y', 46).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('app do clima');
  const api = gA.append('g').attr('transform', 'translate(705,450)'); icon(api, 'server', C.coral, 1.3);
  api.append('text').attr('y', 50).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('servidor da API');
  const webReq = gA.append('g'), webRes = gA.append('g');
  async function apiLoop(tk) {
    while (run.alive(tk)) {
      for (let i = 0; i < calls.length && run.alive(tk); i++) {
        codeLn.forEach((b, k) => b.transition().duration(200).attr('opacity', k === i ? .45 : 0));
        apiCall.selectAll('*').remove(); apiRet.selectAll('*').remove();
        const y = 78 + i * 40 - 4;
        drawArrow(apiCall, `M420,${y} H550`, C.teal, { dur: 350 });
        await sleep(450); if (!run.alive(tk)) return;
        drawArrow(apiRet, `M550,${y + 14} H420`, C.violet, { dur: 350, label: calls[i][1], lx: 485, ly: y + 34, cls: 'lbl-sm' });
        await sleep(1100);
      }
      await sleep(600);
    }
  }
  async function webLoop(tk) {
    await sleep(900);
    while (run.alive(tk)) {
      webReq.selectAll('*').remove(); webRes.selectAll('*').remove();
      drawArrow(webReq, 'M150,420 Q400,380 645,420', C.teal, { dur: 700 });
      mtext(webReq, 400, 382, ['GET /v1/forecast?cidade=recife'], 'mono').style('font-size', '12px').style('fill', C.teal);
      await sleep(900); if (!run.alive(tk)) return;
      drawArrow(webRes, 'M645,480 Q400,520 150,480', C.coral, { dur: 700 });
      const card = webRes.append('g').attr('transform', 'translate(290,520)').attr('opacity', 0);
      card.append('rect').attr('width', 220).attr('height', 54).attr('rx', 8).attr('fill', C.ink);
      mtext(card, 12, 22, ['200 OK  Content-Type: json', '{ "temperatura": 29.4 }'], 'mono', 'start').style('font-size', '11.5px').selectAll('tspan').style('fill', (d, k) => k ? '#ffcf70' : '#7fe0d6');
      card.transition().delay(500).duration(400).attr('opacity', 1);
      await sleep(3600);
      if (!run.alive(tk)) return;
      webReq.selectAll('*').transition().duration(300).attr('opacity', 0);
      webRes.selectAll('*').transition().duration(300).attr('opacity', 0);
      await sleep(700);
    }
  }

  /* ---- 5. camadas / encapsulamento ---- */
  const gE = L.enc;
  const layersE = [
    { n: 'aplicação', u: 'mensagem', h: null, c: C.teal },
    { n: 'transporte', u: 'segmento', h: 'TCP', c: C.violet },
    { n: 'rede', u: 'datagrama', h: 'IP', c: C.gold },
    { n: 'enlace', u: 'quadro', h: 'Eth', c: C.coral },
    { n: 'física', u: 'bits', h: null, c: C.grey }
  ];
  const LY = i => 110 + i * 82;
  [[40, 'remetente'], [600, 'destinatário']].forEach(([x, t]) => {
    gE.append('text').attr('x', x + 80).attr('y', 82).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '17px').text(t);
    layersE.forEach((l, i) => {
      gE.append('rect').attr('x', x).attr('y', LY(i)).attr('width', 160).attr('height', 62).attr('rx', 9)
        .attr('fill', i === 0 ? C.teal : '#ebe6db').attr('stroke', i === 0 ? 'none' : 'none');
      gE.append('text').attr('x', x + 80).attr('y', LY(i) + 30).attr('text-anchor', 'middle').style('font-weight', 600).style('fill', i === 0 ? '#fff' : C.ink).text(l.n);
      gE.append('text').attr('x', x + 80).attr('y', LY(i) + 48).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', i === 0 ? '#e7fbf8' : C.muted).text(l.u);
    });
  });
  gE.append('rect').attr('x', 34).attr('y', LY(0) - 6).attr('width', 172).attr('height', 74).attr('rx', 12).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.5).attr('class', 'pulse');
  gE.append('text').attr('x', 400).attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl').text('HTTP · DNS · SMTP · IMAP · QUIC · DASH ...');
  gE.append('path').attr('d', 'M270,46 Q200,60 200,96').attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 1.5).attr('marker-end', mk(C.teal));
  const encDir = gE.append('text').attr('x', 400).attr('y', 86).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-weight', 600);
  const gPkt = gE.append('g');
  const gBits = gE.append('g');
  function packet(depth, side) {
    gPkt.selectAll('*').remove();
    const parts = [];
    for (let i = depth; i >= 1; i--) if (layersE[i].h) parts.push(layersE[i]);
    parts.push({ h: 'GET /', c: C.teal, data: true });
    const ws = parts.map(p => p.data ? 64 : 42), W = d3.sum(ws);
    let x = side === 'L' ? 220 : 580 - W;
    const g = gPkt.append('g').attr('transform', `translate(0,${LY(Math.min(depth, 3)) + 31})`);
    parts.forEach((p, k) => {
      g.append('rect').attr('x', x).attr('y', -15).attr('width', ws[k] - 2).attr('height', 30).attr('rx', 4).attr('fill', p.c);
      g.append('text').attr('x', x + (ws[k] - 2) / 2).attr('y', 5).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').style('font-weight', 600).style('fill', '#fff').text(p.h);
      x += ws[k];
    });
    g.attr('opacity', 0).transition().duration(250).attr('opacity', 1);
    return g;
  }
  async function encLoop(tk) {
    while (run.alive(tk)) {
      encDir.text('↓ cada camada acrescenta o seu cabeçalho (encapsula)').style('fill', C.ink2);
      for (let d = 0; d <= 3 && run.alive(tk); d++) { packet(d, 'L'); await sleep(900); }
      if (!run.alive(tk)) return;
      gPkt.selectAll('*').remove();
      encDir.text('bits atravessam o meio físico');
      for (let b = 0; b < 14 && run.alive(tk); b++) {
        gBits.append('text').attr('x', 215).attr('y', LY(4) + 36).attr('class', 'mono').style('font-size', '14px').style('fill', C.ink2).text(Math.random() < .5 ? '0' : '1')
          .transition().duration(1100).ease(d3.easeLinear).attr('x', 585).remove();
        await sleep(80);
      }
      await sleep(1100); if (!run.alive(tk)) return;
      encDir.text('↑ cada camada lê e retira o seu cabeçalho (desencapsula)');
      for (let d = 3; d >= 0 && run.alive(tk); d--) { packet(d, 'R'); await sleep(900); }
      await sleep(900);
      gPkt.selectAll('*').remove();
    }
  }

  /* ---- 6. domínio ---- */
  const gD = L.dom;
  const dparts = [
    { s: 'redes-aplicacao', c: C.violet, l: 'subdomínio' },
    { s: '.', c: C.muted },
    { s: 'r0b14', c: C.coral, l: 'domínio registrado' },
    { s: '.', c: C.muted },
    { s: 'com', c: C.teal, l: 'TLD' },
    { s: '.', c: C.gold, l: 'raiz' }
  ];
  const dText = gD.append('text').attr('x', 400).attr('y', 92).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '32px').style('font-weight', 600);
  dparts.forEach(p => { p.ts = dText.append('tspan').style('fill', p.c).text(p.s); });
  const dLabels = gD.append('g');
  gD.append('path').attr('d', 'M640,130 H180').attr('stroke', C.muted).attr('stroke-width', 1.5).attr('marker-end', mk(C.muted)).attr('stroke-dasharray', '4 4');
  gD.append('text').attr('x', 410).attr('y', 150).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('lê-se da direita para a esquerda: do geral para o específico');
  // árvore
  const T = { x: 400, y: 200 };
  const tlds = [{ n: 'com', x: 230 }, { n: 'org', x: 400 }, { n: 'br', x: 570 }];
  const doms = [{ n: 'r0b14', x: 150, p: 0, hl: true }, { n: 'google', x: 300, p: 0 }, { n: 'wikipedia', x: 400, p: 1 }, { n: 'ufpe', x: 520, p: 2, pre: 'edu.' }, { n: 'gov', x: 640, p: 2 }];
  const subs = [{ n: 'redes-aplicacao', x: 90, hl: true }, { n: 'www', x: 210 }];
  const gTree = gD.append('g');
  function tnode(x, y, label, color, hl) {
    const g = gTree.append('g').attr('class', 'tn').attr('transform', `translate(${x},${y})`);
    const w = Math.max(44, label.length * 8.4 + 22);
    g.append('rect').attr('x', -w / 2).attr('y', -15).attr('width', w).attr('height', 30).attr('rx', 15).attr('fill', hl ? color : '#fff').attr('stroke', color).attr('stroke-width', 2);
    g.append('text').attr('y', 5).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12.5px').style('font-weight', 600).style('fill', hl ? '#fff' : color).text(label);
  }
  const edge = (a, b, hl) => gTree.append('line').attr('x1', a.x).attr('y1', a.y + 15).attr('x2', b.x).attr('y2', b.y - 15).attr('stroke', hl ? C.coral : '#d8d2c6').attr('stroke-width', hl ? 2.6 : 1.6);
  tlds.forEach((t, i) => edge(T, { x: t.x, y: 270 }, i === 0));
  doms.forEach(d => edge({ x: tlds[d.p].x, y: 270 }, { x: d.x, y: 340 }, d.hl));
  subs.forEach(s => edge({ x: 150, y: 340 }, { x: s.x, y: 410 }, s.hl));
  tnode(T.x, T.y, '. (raiz)', C.gold, false);
  tlds.forEach((t, i) => tnode(t.x, 270, t.n, C.teal, i === 0));
  doms.forEach(d => tnode(d.x, 340, (d.pre || '') + d.n, C.coral, d.hl));
  subs.forEach(s => tnode(s.x, 410, s.n, C.violet, s.hl));
  // registro DNS
  const rec = gD.append('g').attr('transform', 'translate(240,470)');
  rec.append('rect').attr('width', 530).attr('height', 96).attr('rx', 10).attr('fill', C.ink);
  rec.append('text').attr('x', 16).attr('y', 24).attr('class', 'mono').style('font-size', '11px').style('fill', '#8a86a6').text('; registro criado pelo dono do domínio no DNS');
  const recT = rec.append('text').attr('x', 16).attr('y', 52).attr('class', 'mono').style('font-size', '13.5px');
  [['redes-aplicacao.r0b14.com.', '#c7bfff'], ['  A  ', '#ffcf70'], [VPS, '#ff8d80'], ['  TTL 300', '#8a86a6']].forEach(([s, c]) => recT.append('tspan').style('fill', c).text(s));
  const recAns = rec.append('text').attr('x', 16).attr('y', 80).attr('class', 'mono').style('font-size', '12px').style('fill', '#7fe0d6');
  const regi = gD.append('g').attr('transform', 'translate(110,518)');
  icon(regi, 'doc', C.coral, 1);
  mtext(regi, 0, 34, ['registrador:', 'aluga o nome'], 'lbl-sm');
  function domAnim(tk) {
    dLabels.selectAll('*').remove();
    // mede cada pedaço do texto para posicionar as legendas
    const box0 = dText.node().getBBox();
    let x = box0.x;
    dparts.forEach((p, k) => {
      const w = p.ts.node().getComputedTextLength();
      if (p.l) {
        const cx = x + w / 2;
        const g = dLabels.append('g').attr('opacity', 0);
        g.append('line').attr('x1', x + 2).attr('x2', x + w - 2).attr('y1', 104).attr('y2', 104).attr('stroke', p.c).attr('stroke-width', 3);
        g.append('text').attr('x', cx + (p.s === '.' ? 14 : 0)).attr('y', p.s === '.' ? 52 : 52).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', p.c).style('font-weight', 700).text(p.l);
        g.transition().delay((5 - k) * 260 + 200).duration(400).attr('opacity', 1);
      }
      x += w;
    });
    gTree.selectAll('.tn').attr('opacity', 0).transition().delay((d, k) => 1400 + k * 70).duration(300).attr('opacity', 1);
    typeText(recAns, `→ o navegador recebe o IP ${VPS} e conecta nele`, 1100, 2600);
  }

  /* ---- 7. hospedagem ---- */
  const gO = L.hosp;
  const br = gO.append('g').attr('transform', 'translate(70,300)'); icon(br, 'laptop', C.ink, 1.3);
  br.append('text').attr('y', 46).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('navegador');
  const cf = gO.append('g').attr('transform', 'translate(215,300)'); icon(cf, 'cloud', C.gold, 1.2);
  mtext(cf, 0, 46, ['CDN / proxy', '(Cloudflare)'], 'lbl-sm');
  gO.append('rect').attr('x', 300).attr('y', 70).attr('width', 480).attr('height', 470).attr('rx', 16).attr('fill', '#f6f3ec').attr('stroke', C.line).attr('stroke-dasharray', '6 5').attr('stroke-width', 2);
  gO.append('text').attr('x', 318).attr('y', 96).attr('class', 'lbl-sm').style('letter-spacing', '.1em').style('font-weight', 700).text('DATA CENTER');
  box(gO, 330, 110, 430, 400, 'VPS · servidor virtual alugado', 'IP ' + VPS, { stroke: '#f6c6c0' });
  pill(gO, 545, 200, 290, 'proxy reverso (Caddy) · porta 443', C.coral, { h: 40, sub: 'HTTPS + escolhe o destino pelo nome' });
  const conts = [
    { x: 405, n: 'nginx :12360', s: 'esta página', c: C.teal, hl: true },
    { x: 545, n: 'site B :12300', s: 'outro site', c: C.grey },
    { x: 685, n: 'API C :12350', s: 'outro serviço', c: C.grey }
  ];
  conts.forEach(k => {
    const g = gO.append('g').attr('transform', `translate(${k.x},320)`);
    g.append('rect').attr('x', -62).attr('y', -30).attr('width', 124).attr('height', 60).attr('rx', 8).attr('fill', '#fff').attr('stroke', k.c).attr('stroke-width', k.hl ? 2.6 : 1.6).attr('stroke-dasharray', k.hl ? null : '4 4');
    g.append('text').attr('y', -4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').style('font-weight', 600).style('fill', k.hl ? C.teal : C.muted).text(k.n);
    g.append('text').attr('y', 14).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(k.s);
    gO.append('line').attr('x1', 545).attr('y1', 222).attr('x2', k.x).attr('y2', 288).attr('stroke', k.hl ? C.teal : '#d8d2c6').attr('stroke-width', k.hl ? 2.4 : 1.4).attr('stroke-dasharray', k.hl ? null : '4 4');
  });
  gO.append('text').attr('x', 545).attr('y', 380).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('cada site/serviço roda num container (processo isolado)');
  ['index.html', 'styles.css', 'app.js'].forEach((f, i) => {
    const g = gO.append('g').attr('transform', `translate(${365 + i * 135},440)`);
    icon(g, 'doc', C.teal, .8);
    g.append('text').attr('x', 18).attr('y', 5).attr('class', 'mono').style('font-size', '11.5px').text(f);
  });
  gO.append('line').attr('x1', 405).attr('y1', 352).attr('x2', 405).attr('y2', 420).attr('stroke', C.teal).attr('stroke-width', 1.6).attr('stroke-dasharray', '3 4');
  const p1 = gO.append('path').attr('d', 'M105,290 H190').attr('fill', 'none');
  const p2 = gO.append('path').attr('d', 'M240,290 C300,290 320,200 400,200').attr('fill', 'none');
  const p3 = gO.append('path').attr('d', 'M545,222 L405,292').attr('fill', 'none');
  const hostLbl = gO.append('text').attr('x', 150).attr('y', 240).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('fill', C.coral);
  async function hostLoop(tk) {
    while (run.alive(tk)) {
      hostLbl.style('fill', C.coral); typeText(hostLbl, 'GET /  Host: redes-aplicacao.r0b14.com', 700);
      for (const p of [p1, p2, p3]) {
        const pk = envelope(gO, C.coral);
        await moveAlong(pk, p.node(), 800);
        pk.remove(); if (!run.alive(tk)) return;
      }
      await sleep(300);
      hostLbl.style('fill', C.teal); typeText(hostLbl, '200 OK  ·  index.html', 500);
      for (const p of [p3, p2, p1]) {
        const pk = envelope(gO, C.teal);
        const L0 = p.node().getTotalLength();
        await end(pk.transition().duration(700).ease(d3.easeCubicInOut).attrTween('transform', () => t => { const q = p.node().getPointAtLength((1 - t) * L0); return `translate(${q.x},${q.y})`; }));
        pk.remove(); if (!run.alive(tk)) return;
      }
      await sleep(1200);
    }
  }

  /* ---- 8. sequência ---- */
  const gQ = L.seq;
  const X = { nav: 110, dns: 400, web: 690 };
  [['nav', 'navegador', 'laptop', C.ink], ['dns', 'servidor DNS', 'db', C.violet], ['web', 'servidor web', 'server', C.coral]].forEach(([k, n, t, c]) => {
    const g = gQ.append('g').attr('transform', `translate(${X[k]},40)`); icon(g, t, c, .9);
    g.append('text').attr('y', 38).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text(n);
    gQ.append('line').attr('x1', X[k]).attr('x2', X[k]).attr('y1', 92).attr('y2', 585).attr('stroke', C.line).attr('stroke-width', 2);
  });
  const msgs = [
    { ph: '① DNS', c: C.violet, a: 'nav', b: 'dns', t: 'qual o IP de redes-aplicacao.r0b14.com?' },
    { c: C.violet, a: 'dns', b: 'nav', t: VPS },
    { ph: '② TCP', c: C.ink2, a: 'nav', b: 'web', t: 'SYN' },
    { c: C.ink2, a: 'web', b: 'nav', t: 'SYN-ACK' },
    { c: C.ink2, a: 'nav', b: 'web', t: 'ACK' },
    { ph: '③ TLS', c: C.gold, a: 'nav', b: 'web', t: 'ClientHello' },
    { c: C.gold, a: 'web', b: 'nav', t: 'ServerHello + certificado' },
    { ph: '④ HTTP', c: C.teal, a: 'nav', b: 'web', t: 'GET / HTTP/1.1' },
    { c: C.teal, a: 'web', b: 'nav', t: '200 OK + HTML' },
    { ph: '⑥ objetos', c: C.coral, a: 'nav', b: 'web', t: 'GET styles.css, app.js, fontes...' },
    { c: C.coral, a: 'web', b: 'nav', t: '200 OK (×3)' }
  ];
  const gMsg = gQ.append('g');
  function seqAnim() {
    gMsg.selectAll('*').remove();
    msgs.forEach((m, i) => {
      const y = 108 + i * 43, x1 = X[m.a], x2 = X[m.b], dir = Math.sign(x2 - x1);
      const d = `M${x1 + dir * 4},${y} L${x2 - dir * 6},${y + 22}`;
      drawArrow(gMsg, d, m.c, { delay: i * 380, dur: 360, width: 2 });
      const tx = gMsg.append('text').attr('x', (x1 + x2) / 2).attr('y', y - 1).attr('class', 'halo mono').attr('text-anchor', 'middle').style('font-size', '11px').style('fill', m.c).text(m.t).attr('opacity', 0);
      tx.transition().delay(i * 380 + 220).duration(300).attr('opacity', 1);
      if (m.ph) {
        const p = gMsg.append('text').attr('x', 12).attr('y', y + 16).attr('class', 'lbl-sm').style('font-weight', 700).style('fill', m.c).text(m.ph).attr('opacity', 0);
        p.transition().delay(i * 380).duration(300).attr('opacity', 1);
      }
    });
    const tot = gMsg.append('text').attr('x', 780).attr('y', 590).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('tempo ↓  ·  ⑤ o navegador monta a página enquanto os objetos chegam').attr('opacity', 0);
    tot.transition().delay(msgs.length * 380).duration(400).attr('opacity', 1);
  }

  const show = { 0: 'hosts', 1: 'proc', 2: 'proc', 3: 'sock', 4: 'api', 5: 'enc', 6: 'dom', 7: 'hosp', 8: 'seq' };
  return {
    step(i) {
      const tk = run.next();
      gPk.selectAll('*').interrupt().remove();
      gS.selectAll('.anim').interrupt().remove();
      gO.selectAll('.anim').interrupt().remove();
      gBits.selectAll('*').interrupt().remove();
      Object.entries(L).forEach(([k, g]) => fadeTo(g, show[i] === k ? 1 : 0, 400));
      if (i === 0) {
        HS.forEach((h, k) => {
          typeText(hostIp[k], 'IP ' + h.ip, 500, 300 + k * 350);
          hostRing[k].attr('opacity', 0).attr('r', 36).transition().delay(300 + k * 350).duration(700).attr('opacity', .8).attr('r', 48).transition().duration(500).attr('opacity', 0);
        });
        hNote.attr('opacity', 0).transition().delay(1800).duration(400).attr('opacity', 1);
      }
      if (i === 1 || i === 2) {
        cpuLoop(tk);
        fadeTo(gPorts, i === 2 ? 1 : 0, 400);
        fadeTo(progLine, i === 1 ? 1 : 0, 400);
        fadeTo(portNote, i === 2 ? 1 : 0, 400);
        if (i === 2) portLoop(tk);
      }
      if (i === 3) sockLoop(tk);
      if (i === 4) { codeLn.forEach(b => b.attr('opacity', 0)); apiCall.selectAll('*').remove(); apiRet.selectAll('*').remove(); webReq.selectAll('*').remove(); webRes.selectAll('*').remove(); apiLoop(tk); webLoop(tk); }
      if (i === 5) { gPkt.selectAll('*').remove(); encLoop(tk); }
      if (i === 6) domAnim(tk);
      if (i === 7) hostLoop(tk);
      if (i === 8) seqAnim();
    }
  };
}

/* ---------- widget: desmonte uma URL ---------- */
function widgetUrl() {
  const inp = document.getElementById('url-in'), bar = document.getElementById('url-bar');
  const info = document.getElementById('url-info'), flow = document.getElementById('url-flow');
  const COMPOSITE = ['com', 'org', 'gov', 'edu', 'net', 'ac', 'co'];
  const INFO = {
    scheme: (v) => ({ h: 'Protocolo (esquema)', c: 'teal', b: v === 'https' ? '<b>https</b> = HTTP por cima do <b>TLS</b> (criptografado). É o protocolo da <b>camada de aplicação</b> que o navegador vai falar com o servidor. Porta padrão: 443.' : v === 'http' ? '<b>http</b> = HTTP sem criptografia. Qualquer um no caminho pode ler as mensagens. Porta padrão: 80.' : `<b>${v}</b>: o esquema diz qual protocolo de aplicação usar para buscar o recurso.` }),
    sub: (v) => ({ h: 'Subdomínio', c: 'violet', b: `<b>${v}</b> é um nome criado pelo dono do domínio, sem custo extra. Cada subdomínio pode apontar para um IP diferente (um registro DNS por nome).` }),
    dom: (v) => ({ h: 'Domínio registrado', c: 'coral', b: `<b>${v}</b> é a parte <em>alugada</em> num registrador. Quem o registra controla os servidores DNS autoritativos dele e pode criar subdomínios à vontade.` }),
    tld: (v) => ({ h: 'TLD (domínio de topo)', c: 'teal', b: `<b>.${v}</b> é o nível mais alto abaixo da raiz. Os servidores TLD sabem quais servidores autoritativos respondem por cada domínio dentro de <b>.${v}</b>.` }),
    local: (v) => ({ h: 'Host especial', c: 'violet', b: v === 'localhost' ? '<b>localhost</b> é o próprio computador (IP <code>127.0.0.1</code>). A requisição nem sai da máquina: cliente e servidor são dois <em>processos</em> do mesmo host.' : `<b>${v}</b> já é um endereço IP, então não há consulta ao DNS.` }),
    port: (v, implicit) => ({ h: 'Porta', c: 'gold', b: implicit ? `Não aparece na URL, mas está lá: <b>${v}</b> é a porta padrão do protocolo. Ela identifica o <em>processo</em> servidor dentro do host.` : `<b>${v}</b> foi escrita explicitamente. É o número que identifica o <em>processo</em> servidor dentro do host (o “apartamento” no prédio).` }),
    path: (v) => ({ h: 'Caminho', c: 'coral', b: `<b>${v}</b> diz <em>qual recurso</em> você quer. Vai na primeira linha da requisição HTTP: <code>GET ${v} HTTP/1.1</code>. O servidor decide o que fazer com ele: devolver um arquivo, consultar um banco, rodar código.` }),
    query: (v) => ({ h: 'Parâmetros (query string)', c: 'gold', b: `<b>${v}</b>: pares <code>chave=valor</code> separados por <code>&amp;</code>. É assim que muitas <b>APIs web</b> recebem argumentos, como uma chamada de função pela rede.` }),
    frag: (v) => ({ h: 'Fragmento', c: 'violet', b: `<b>${v}</b> <em>nunca é enviado ao servidor</em>. O navegador usa sozinho, por exemplo para rolar até um trecho da página.` })
  };
  let cur = null;
  function parts(u) {
    const out = [];
    const scheme = u.protocol.replace(':', '');
    out.push({ k: 'scheme', s: scheme, l: 'protocolo' }, { k: 'sep', s: '://' });
    const host = u.hostname;
    const isIp = /^[\d.]+$/.test(host) || host.includes(':');
    if (host === 'localhost' || isIp) out.push({ k: 'local', s: host, l: isIp ? 'IP' : 'host local' });
    else {
      const lab = host.split('.');
      let tl = 1;
      if (lab.length >= 3 && lab[lab.length - 1].length === 2 && COMPOSITE.includes(lab[lab.length - 2])) tl = 2;
      const tld = lab.slice(-tl).join('.'), dom = lab[lab.length - tl - 1], sub = lab.slice(0, lab.length - tl - 1).join('.');
      if (sub) out.push({ k: 'sub', s: sub, l: 'subdomínio' }, { k: 'sep', s: '.' });
      if (dom) out.push({ k: 'dom', s: dom, l: 'domínio' }, { k: 'sep', s: '.' });
      out.push({ k: 'tld', s: tld, l: 'TLD' });
    }
    const def = { 'https:': '443', 'http:': '80', 'ftp:': '21', 'ws:': '80', 'wss:': '443' }[u.protocol];
    if (u.port) out.push({ k: 'port', s: ':' + u.port, l: 'porta', v: u.port });
    else if (def) out.push({ k: 'port', s: ':' + def, l: 'porta (implícita)', v: def, ghost: true });
    out.push({ k: 'path', s: u.pathname || '/', l: 'caminho' });
    if (u.search) out.push({ k: 'query', s: u.search, l: 'parâmetros' });
    if (u.hash) out.push({ k: 'frag', s: u.hash, l: 'fragmento' });
    return out;
  }
  function select(p, el) {
    bar.querySelectorAll('.up').forEach(x => x.classList.toggle('on', x === el));
    const f = INFO[p.k](esc(p.k === 'port' ? p.v : p.s.replace(/^:/, '')), p.ghost);
    info.innerHTML = `<h4 class="hl-${f.c}">${f.h}</h4><p>${f.b}</p>`;
    cur = p.k;
  }
  function render() {
    let u;
    try { u = new URL(inp.value.trim()); } catch (e) {
      bar.innerHTML = '<span class="hint">URL inválida. Comece com <code>https://</code> ou <code>http://</code>.</span>';
      flow.innerHTML = ''; return;
    }
    const ps = parts(u);
    bar.innerHTML = '';
    ps.forEach((p, i) => {
      const s = document.createElement('span');
      if (p.k === 'sep') { s.className = 'usep'; s.textContent = p.s; bar.appendChild(s); return; }
      s.className = `up up-${p.k}${p.ghost ? ' ghost' : ''}`;
      s.style.animationDelay = (i * 45) + 'ms';
      s.innerHTML = `<b>${esc(p.s)}</b><i>${p.l}</i>`;
      s.tabIndex = 0;
      s.addEventListener('click', () => select(p, s));
      s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p, s); } });
      bar.appendChild(s);
    });
    const first = [...bar.querySelectorAll('.up')].find(x => x.classList.contains('up-' + (cur || 'scheme'))) || bar.querySelector('.up');
    if (first) first.click();
    const host = esc(u.hostname), local = host === 'localhost', ip = /^[\d.]+$/.test(host);
    const pth = esc(u.pathname + u.search), hash = esc(u.hash);
    const port = u.port || ({ 'https:': '443', 'http:': '80' }[u.protocol] || '?');
    const steps = [];
    if (local) steps.push(`<b>localhost</b> vira <code>127.0.0.1</code> direto, sem DNS: o servidor é outro processo nesta mesma máquina.`);
    else if (ip) steps.push(`O host já é um IP (<code>${host}</code>), então não há consulta ao DNS.`);
    else steps.push(`Pergunta ao <b>DNS</b>: “qual é o IP de <code>${host}</code>?” (normalmente por UDP, porta 53; a resposta pode vir do cache).`);
    if (u.protocol === 'https:') steps.push(`Abre uma conexão <b>TCP</b> (ou QUIC, no HTTP/3) com esse IP na porta <b>${port}</b> e negocia a criptografia com <b>TLS</b>.`);
    else steps.push(`Abre uma conexão <b>TCP</b> com esse IP na porta <b>${port}</b>. Sem TLS: tudo trafega em texto puro.`);
    steps.push(`Escreve no socket: <code>GET ${pth} HTTP/1.1</code> e o cabeçalho <code>Host: ${host}</code>, que permite a um mesmo servidor hospedar vários sites.`);
    steps.push('O processo servidor responde, por exemplo <code>200 OK</code> com HTML ou JSON, e o navegador pede os demais objetos.');
    if (u.hash) steps.push(`O fragmento <code>${hash}</code> fica só no navegador, que rola até ele.`);
    flow.innerHTML = steps.map(s => `<li>${s}</li>`).join('');
  }
  inp.addEventListener('input', () => { document.querySelectorAll('#url-ex button').forEach(b => b.classList.remove('on')); render(); });
  segment('#url-ex', b => { inp.value = b.dataset.u; cur = null; render(); });
  render();
}

/* ---------- glossário + dicas flutuantes ---------- */
const G = {
  host: { t: 'Host', c: 'teal', d: 'Qualquer dispositivo na borda da rede que roda aplicações: notebook, celular, servidor.', a: 'Uma casa na rua da Internet. O IP é o endereço dela.' },
  ip: { t: 'Endereço IP', c: 'teal', d: 'Número que identifica um host na rede, como 189.24.29.107 (IPv4) ou 2804:…(IPv6).', a: 'O CEP + número da casa. Os roteadores usam isso para levar o pacote até lá.' },
  processo: { t: 'Processo', c: 'violet', d: 'Um programa em execução, com memória própria e um PID. Quem conversa na rede são processos.', a: 'O morador da casa. Uma casa (host) pode ter muitos moradores.' },
  porta: { t: 'Porta', c: 'gold', d: 'Número de 16 bits (0–65535) que identifica o processo destino dentro do host.', a: 'O número do apartamento. 443 = HTTPS, 53 = DNS, 25 = SMTP.' },
  socket: { t: 'Socket', c: 'gold', d: 'A interface entre o processo de aplicação e o transporte (TCP/UDP), oferecida pelo sistema operacional.', a: 'A porta da frente do apartamento: você entrega a carta ali e o correio faz o resto.' },
  api: { t: 'API', c: 'coral', d: 'Contrato de funções e regras que um software oferece para outro usar sem conhecer o código interno.', a: 'O cardápio do restaurante: você pede pelo nome do prato, sem entrar na cozinha.' },
  protocolo: { t: 'Protocolo', c: 'coral', d: 'Regras de formato e ordem das mensagens trocadas e das ações tomadas ao enviá-las ou recebê-las.', a: 'A etiqueta de uma conversa: “alô” → “alô, quem fala?” → …' },
  camada: { t: 'Camada de aplicação', c: 'teal', d: 'A camada do topo, onde ficam os protocolos que as aplicações usam: HTTP, DNS, SMTP, IMAP…', a: 'O conteúdo da carta. As outras camadas são o envelope, o carteiro e a estrada.' },
  dominio: { t: 'Domínio', c: 'violet', d: 'Nome hierárquico e legível (r0b14.com) que o DNS traduz para endereços IP.', a: 'O nome do contato na agenda; o IP é o número de telefone.' },
  dns: { t: 'DNS', c: 'violet', d: 'Banco de dados distribuído e hierárquico que traduz nomes em IPs (e outros registros: MX, CNAME…).', a: 'A lista telefônica da Internet, espalhada por milhares de servidores.' },
  hospedagem: { t: 'Hospedagem', c: 'coral', d: 'Manter um serviço rodando num host sempre ligado, com IP fixo: VPS, nuvem, compartilhada, serverless.', a: 'Alugar uma loja num ponto fixo e movimentado em vez de vender em casa.' },
  servidor: { t: 'Servidor', c: 'coral', d: 'Processo (e, por extensão, o host) que espera ser contatado e atende pedidos.', a: 'O balcão de atendimento que fica aberto esperando clientes.' },
  cliente: { t: 'Cliente', c: 'teal', d: 'Processo que inicia a comunicação, como o navegador que pede uma página.', a: 'Quem chega no balcão e faz o pedido.' }
};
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

/* ---------- revelação ao rolar ---------- */
function reveal() {
  const els = document.querySelectorAll('main > .prose, main > .widget, main > .section-title, main > .gloss-grid, main > .section-sub');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

/* =====================================================================
 * 1. PRINCÍPIOS
 * ===================================================================== */
function vizPrincipios() {
  const svg = d3.select('#viz-principios');
  const run = runner();
  const gNet = svg.append('g'), gOv = svg.append('g');
  const gStack = svg.append('g').attr('opacity', 0), gSock = svg.append('g').attr('opacity', 0);
  const gTab = svg.append('g').attr('opacity', 0), gTcp = svg.append('g').attr('opacity', 0);

  // --- rede ---
  const core = { r1: { x: 330, y: 250 }, r2: { x: 475, y: 225 }, r3: { x: 405, y: 340 }, r4: { x: 545, y: 335 }, r5: { x: 285, y: 370 } };
  const coreLinks = [['r1', 'r2'], ['r1', 'r3'], ['r2', 'r4'], ['r3', 'r4'], ['r1', 'r5'], ['r3', 'r5'], ['r2', 'r3']];
  const hosts = [
    { id: 'h1', x: 115, y: 170, t: 'laptop', r: 'r1', name: 'notebook' },
    { id: 'h2', x: 105, y: 450, t: 'phone', r: 'r5', name: 'celular' },
    { id: 'h3', x: 300, y: 85, t: 'laptop', r: 'r1', name: 'notebook' },
    { id: 'h4', x: 665, y: 105, t: 'phone', r: 'r2', name: 'celular' },
    { id: 'h5', x: 390, y: 525, t: 'laptop', r: 'r3', name: 'notebook' },
    { id: 's1', x: 700, y: 455, t: 'server', r: 'r4', name: 'servidor' }
  ];
  const H = Object.fromEntries(hosts.map(h => [h.id, h]));
  gNet.append('ellipse').attr('cx', 415).attr('cy', 298).attr('rx', 195).attr('ry', 132).attr('fill', '#efeae0');
  gNet.append('text').attr('x', 415).attr('y', 412).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('letter-spacing', '.12em').text('NÚCLEO DA REDE');
  coreLinks.forEach(([a, b]) => gNet.append('line').attr('x1', core[a].x).attr('y1', core[a].y).attr('x2', core[b].x).attr('y2', core[b].y).attr('stroke', '#c9c3b6').attr('stroke-width', 3));
  hosts.forEach(h => gNet.append('line').attr('x1', h.x).attr('y1', h.y).attr('x2', core[h.r].x).attr('y2', core[h.r].y).attr('stroke', '#d8d2c6').attr('stroke-width', 2).attr('stroke-dasharray', '4 4'));
  const routerG = Object.entries(core).map(([, r]) => { const g = gNet.append('g').attr('transform', `translate(${r.x},${r.y})`); icon(g, 'router', C.grey); return g; });
  const hostG = {};
  hosts.forEach(h => {
    const g = gNet.append('g').attr('transform', `translate(${h.x},${h.y})`);
    g.append('circle').attr('r', 34).attr('fill', '#fff').attr('opacity', .85);
    icon(g, h.t, C.ink);
    g.append('text').attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(h.name);
    const b = g.append('g').attr('transform', 'translate(18,-30)').append('g').attr('class', 'badge');
    b.append('rect').attr('x', -16).attr('y', -10).attr('width', 32).attr('height', 18).attr('rx', 9).attr('fill', C.teal);
    b.append('text').attr('y', 3).attr('text-anchor', 'middle').style('font-size', '10px').style('font-weight', 700).style('fill', '#fff').text('app');
    hostG[h.id] = g;
  });
  const legend = gNet.append('g').attr('transform', 'translate(20,22)');
  legend.append('rect').attr('x', 0).attr('y', -10).attr('width', 26).attr('height', 14).attr('rx', 7).attr('fill', C.teal);
  legend.append('text').attr('x', 34).attr('y', 1).attr('class', 'lbl-sm').text('roda a aplicação');
  icon(legend.append('g').attr('transform', 'translate(175,-3) scale(.6)'), 'router', C.grey);
  legend.append('text').attr('x', 192).attr('y', 1).attr('class', 'lbl-sm').text('roteador: não roda aplicação');

  // --- pilhas ---
  const layers = ['aplicação', 'transporte', 'rede', 'enlace', 'física'];
  function stack(x, title, n) {
    gStack.append('text').attr('x', x + 95).attr('y', 120).attr('text-anchor', 'middle').attr('class', 'ttl').text(title);
    layers.forEach((l, i) => {
      const has = i >= 5 - n;
      const g = gStack.append('g').attr('class', 'layer').attr('transform', `translate(${x},${140 + i * 62})`);
      g.append('rect').attr('width', 190).attr('height', 52).attr('rx', 8)
        .attr('fill', !has ? 'none' : i === 0 ? C.teal : i === 1 ? '#d9d4f7' : '#ebe6db')
        .attr('stroke', has ? 'none' : C.grey).attr('stroke-dasharray', '5 5');
      g.append('text').attr('x', 95).attr('y', 31).attr('text-anchor', 'middle').style('font-weight', 600)
        .style('fill', !has ? C.grey : i === 0 ? '#fff' : C.ink).text(l);
    });
  }
  stack(130, 'Host (sistema final)', 5);
  stack(480, 'Roteador', 3);
  gStack.append('path').attr('d', 'M225,470 V 480 Q225,500 245,500 H555 Q575,500 575,480 V300').attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2.5).attr('class', 'flow');
  mtext(gStack, 400, 540, ['o datagrama sobe só até a camada de rede no roteador:', 'o HTTP dentro dele passa intacto'], 'lbl');

  // --- sockets ---
  function hostBox(x, title, sub, procLabel) {
    gSock.append('rect').attr('x', x).attr('y', 50).attr('width', 240).attr('height', 410).attr('rx', 14).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
    gSock.append('text').attr('x', x + 120).attr('y', 80).attr('text-anchor', 'middle').attr('class', 'ttl').style('font-size', '18px').text(title);
    if (sub) gSock.append('text').attr('x', x + 120).attr('y', 100).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('fill', C.coral).text(sub);
    gSock.append('rect').attr('x', x + 30).attr('y', 112).attr('width', 180).attr('height', 52).attr('rx', 26).attr('fill', C.teal);
    gSock.append('text').attr('x', x + 120).attr('y', 143).attr('text-anchor', 'middle').style('fill', '#fff').style('font-weight', 600).text(procLabel);
    gSock.append('rect').attr('x', x + 95).attr('y', 176).attr('width', 50).attr('height', 26).attr('rx', 4).attr('fill', C.gold);
    gSock.append('text').attr('x', x + 120).attr('y', 194).attr('text-anchor', 'middle').style('font-size', '11px').style('font-weight', 700).style('fill', '#fff').text('socket');
    ['transporte', 'rede', 'enlace', 'física'].forEach((l, i) => {
      gSock.append('rect').attr('x', x + 30).attr('y', 218 + i * 58).attr('width', 180).attr('height', 46).attr('rx', 8).attr('fill', i === 0 ? '#d9d4f7' : '#ebe6db');
      gSock.append('text').attr('x', x + 120).attr('y', 246 + i * 58).attr('text-anchor', 'middle').attr('class', 'lbl').text(l);
    });
  }
  hostBox(60, 'host cliente', '', 'processo');
  hostBox(500, 'host servidor', '128.119.245.12 : 80', 'processo');
  gSock.append('line').attr('x1', 40).attr('x2', 760).attr('y1', 189).attr('y2', 189).attr('stroke', C.gold).attr('stroke-dasharray', '3 5');
  mtext(gSock, 400, 172, ['↑ controlado pelo', 'desenvolvedor da app'], 'lbl-sm');
  mtext(gSock, 400, 214, ['↓ controlado pelo', 'sistema operacional'], 'lbl-sm');
  gSock.append('ellipse').attr('cx', 400).attr('cy', 520).attr('rx', 110).attr('ry', 34).attr('fill', '#efeae0');
  gSock.append('text').attr('x', 400).attr('y', 525).attr('text-anchor', 'middle').attr('class', 'lbl').text('Internet');
  const sockPath = gSock.append('path').attr('d', 'M180,140 V485 Q180,520 215,520 H585 Q620,520 620,485 V140').attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2).attr('stroke-dasharray', '2 6').attr('opacity', .6);

  // --- tabela de requisitos ---
  const cols = [{ x: 0, t: 'Aplicação' }, { x: 190, t: 'Perda de dados' }, { x: 330, t: 'Vazão' }, { x: 530, t: 'Sensível ao tempo' }, { x: 680, t: 'Transporte' }];
  const rows = [
    ['Transferência de arquivos', 'L', 'elástica', 'não', 'TCP'],
    ['E-mail', 'L', 'elástica', 'não', 'TCP'],
    ['Documentos Web', 'L', 'elástica', 'não', 'TCP / QUIC'],
    ['Áudio/vídeo em tempo real', 'T', 'áudio 5 Kbps–1 Mbps|vídeo 10 Kbps–5 Mbps', 'sim, ~10 ms', 'TCP ou UDP'],
    ['Streaming de áudio/vídeo', 'T', 'igual ao acima', 'sim, poucos s', 'TCP (DASH)'],
    ['Jogos interativos', 'T', 'Kbps ou mais', 'sim, ~10 ms', 'TCP ou UDP'],
    ['Mensagens de texto', 'L', 'elástica', 'sim e não', 'TCP']
  ];
  const tab = gTab.append('g').attr('transform', 'translate(10,90)');
  cols.forEach(c => tab.append('text').attr('x', c.x).attr('y', 0).attr('class', 'mini').style('font-size', '12px').style('font-weight', 700).style('fill', C.muted).style('letter-spacing', '.06em').text(c.t.toUpperCase()));
  rows.forEach((r, i) => {
    const g = tab.append('g').attr('class', 'row').attr('transform', `translate(0,${30 + i * 64})`);
    g.append('rect').attr('x', -10).attr('y', -4).attr('width', 790).attr('height', 56).attr('rx', 8).attr('fill', i % 2 ? '#fff' : '#f6f3ec');
    mtext(g, 0, 28, r[0], 'lbl', 'start').style('font-weight', 600).style('fill', C.ink);
    const loss = r[1] === 'L';
    g.append('rect').attr('x', 190).attr('y', 13).attr('width', loss ? 98 : 86).attr('height', 24).attr('rx', 12).attr('fill', loss ? C.coral : C.teal).attr('opacity', .9);
    g.append('text').attr('x', 190 + (loss ? 49 : 43)).attr('y', 30).attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 600).style('fill', '#fff').text(loss ? 'sem perdas' : 'tolerante');
    mtext(g, 330, r[2].includes('|') ? 20 : 30, r[2].split('|'), 'lbl', 'start').style('font-size', '12px');
    const tc = r[3] === 'não' ? C.muted : r[3].includes('10 ms') ? C.coral : C.gold;
    g.append('text').attr('x', 530).attr('y', 30).style('font-size', '13px').style('font-weight', 600).style('fill', tc).text(r[3]);
    g.append('text').attr('x', 680).attr('y', 30).attr('class', 'mono').style('font-size', '12px').text(r[4]);
  });

  // --- TCP vs UDP ---
  function laneFrame(y, title, color, feats) {
    gTcp.append('text').attr('x', 60).attr('y', y - 78).attr('class', 'ttl').style('fill', color).text(title);
    mtext(gTcp, 60, y - 56, feats, 'lbl-sm', 'start');
    gTcp.append('rect').attr('x', 130).attr('y', y - 22).attr('width', 540).attr('height', 44).attr('rx', 22).attr('fill', '#f1ede4');
    const s = gTcp.append('g').attr('transform', `translate(85,${y})`); icon(s, 'laptop', C.ink);
    s.append('text').attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('remetente');
    const r = gTcp.append('g').attr('transform', `translate(715,${y})`); icon(r, 'server', C.ink);
    r.append('text').attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('destinatário');
  }
  laneFrame(200, 'TCP', C.teal, ['confiável · entrega em ordem · orientado a conexão', 'controle de fluxo e de congestionamento']);
  laneFrame(450, 'UDP', C.coral, ['não confiável · sem conexão · sem controle de fluxo', 'nem de congestionamento: leve e direto']);
  const tcpOut = gTcp.append('text').attr('x', 400).attr('y', 262).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13px').style('fill', C.teal);
  const udpOut = gTcp.append('text').attr('x', 400).attr('y', 512).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13px').style('fill', C.coral);
  const gPk = gTcp.append('g');

  function lanes(tk) {
    gPk.selectAll('*').remove();
    let n = 0, next = 1, got = new Set(), udpGot = [], lost = 0;
    tcpOut.text('entregue em ordem: —'); udpOut.text('recebidos: —');
    function packet(y, num, color, isLost, onArrive, label) {
      const p = gPk.append('g').attr('transform', `translate(140,${y})`);
      p.append('rect').attr('x', -14).attr('y', -11).attr('width', 28).attr('height', 22).attr('rx', 5).attr('fill', color);
      p.append('text').attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').style('fill', '#fff').text(num);
      if (label) p.append('text').attr('y', -16).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(label);
      if (isLost) {
        p.transition().duration(1100).ease(d3.easeLinear).attr('transform', `translate(400,${y})`)
          .on('end', () => {
            if (!run.alive(tk)) return;
            p.select('rect').attr('fill', '#ccc');
            p.append('path').attr('d', 'M-9 -9 L9 9 M9 -9 L-9 9').attr('stroke', C.coral).attr('stroke-width', 3);
            p.transition().duration(700).attr('opacity', 0).remove();
          });
      } else {
        p.transition().duration(2200).ease(d3.easeLinear).attr('transform', `translate(660,${y})`)
          .on('end', () => { p.remove(); if (run.alive(tk)) onArrive(); });
      }
    }
    run.add(d3.interval(() => {
      if (!run.alive(tk)) return;
      n++;
      const k = n;
      const tLost = k % 6 === 3;
      const arriveTcp = () => {
        got.add(k); while (got.has(next)) next++;
        const inOrder = d3.range(Math.max(1, next - 9), next);
        const buf = [...got].filter(v => v >= next);
        tcpOut.text(`entregue em ordem: ${inOrder.join(' ')}${buf.length ? '   (aguardando no buffer: ' + buf.join(' ') + ')' : ''}`);
      };
      packet(200, k, C.teal, tLost, arriveTcp);
      if (tLost) setTimeout(() => run.alive(tk) && packet(200, k, C.gold, false, arriveTcp, 'retransmissão'), 1300);
      const uLost = k % 4 === 2;
      if (uLost) lost++;
      packet(450, k, C.coral, uLost, () => { udpGot.push(k); udpOut.text(`recebidos: ${udpGot.slice(-10).join(' ')}   ·   perdidos: ${lost}`); });
    }, 650));
  }

  function clientServer() {
    const s = H.s1;
    ['h1', 'h2', 'h3', 'h4', 'h5'].forEach((id, i) => {
      const [a, b] = shrink(H[id], s, 36, 40);
      gOv.append('path').attr('d', curve(a, b, .12)).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2.2).attr('marker-end', mk(C.coral)).attr('class', 'flow').attr('opacity', 0)
        .transition().delay(i * 120).duration(400).attr('opacity', .9);
    });
    const lbl = gOv.append('g').attr('opacity', 0);
    lbl.append('rect').attr('x', 560).attr('y', 515).attr('width', 230).attr('height', 52).attr('rx', 8).attr('fill', '#fff').attr('stroke', C.coral);
    mtext(lbl, 675, 537, ['sempre ligado · IP permanente', 'data center'], 'lbl');
    lbl.transition().delay(500).duration(400).attr('opacity', 1);
  }
  function p2p() {
    const pairs = [['h1', 'h3'], ['h1', 'h2'], ['h3', 'h4'], ['h4', 'h5'], ['h2', 'h5'], ['h1', 'h5'], ['h3', 'h5']];
    pairs.forEach(([a0, b0], i) => {
      const [a, b] = shrink(H[a0], H[b0], 36);
      gOv.append('path').attr('d', curve(a, b, .1)).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.2).attr('marker-end', mk(C.teal)).attr('marker-start', mk(C.teal)).attr('class', 'flow').attr('opacity', 0)
        .transition().delay(i * 100).duration(400).attr('opacity', .9);
    });
  }
  async function sockLoop(tk) {
    while (run.alive(tk)) {
      const pk = envelope(gSock, C.coral).attr('transform', 'translate(180,140)');
      await moveAlong(pk, sockPath.node(), 3200);
      pk.remove();
      if (!run.alive(tk)) return;
      await sleep(500);
    }
  }

  return {
    step(i) {
      const tk = run.next();
      gOv.selectAll('*').interrupt().remove();
      gSock.selectAll('.anim').interrupt().remove();
      gPk.selectAll('*').interrupt().remove();
      fadeTo(gNet, [0, 2, 3].includes(i) ? 1 : i === 1 ? .1 : 0);
      fadeTo(gStack, i === 1 ? 1 : 0); fadeTo(gSock, i === 4 ? 1 : 0);
      fadeTo(gTab, i === 5 ? 1 : 0); fadeTo(gTcp, i === 6 ? 1 : 0);
      gNet.selectAll('.badge').classed('pulse', i === 0);
      hostG.s1.interrupt().transition().duration(400).attr('opacity', i === 3 ? .25 : 1).attr('transform', `translate(${H.s1.x},${H.s1.y}) scale(${i === 2 ? 1.25 : 1})`);
      routerG.forEach(r => r.interrupt().transition().duration(400).attr('opacity', i === 0 ? .55 : 1));
      if (i === 1) gStack.selectAll('.layer').attr('opacity', 0).transition().delay((d, k) => (k % 5) * 90 + 150).duration(350).attr('opacity', 1);
      if (i === 2) clientServer();
      if (i === 3) p2p();
      if (i === 4) sockLoop(tk);
      if (i === 5) gTab.selectAll('.row').attr('opacity', 0).transition().delay((d, k) => k * 90 + 100).duration(350).attr('opacity', 1);
      if (i === 6) lanes(tk);
    }
  };
}

/* =====================================================================
 * 2. HTTP (scrolly)
 * ===================================================================== */
function timelineAxes(g, xc, xs, y0, y1, lc = 'cliente', ls = 'servidor') {
  [[xc, lc], [xs, ls]].forEach(([x, l]) => {
    g.append('line').attr('x1', x).attr('x2', x).attr('y1', y0).attr('y2', y1).attr('stroke', C.ink).attr('stroke-width', 2);
    g.append('text').attr('x', x).attr('y', y0 - 14).attr('text-anchor', 'middle').style('font-weight', 700).text(l);
  });
  g.append('text').attr('x', xc - 18).attr('y', y1).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('tempo ↓');
}
function bracket(g, x, ya, yb, label, color, side = -1, opts = {}) {
  const w = 8 * side;
  g.append('path').attr('d', `M${x},${ya} h${w} V${yb} h${-w}`).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2);
  return mtext(g, x + w + 6 * side, (ya + yb) / 2 + 4, label, opts.cls || 'lbl', side < 0 ? 'end' : 'start').style('fill', color).style('font-weight', 600);
}
function vizHttp() {
  const svg = d3.select('#viz-http');
  const run = runner();
  const g = svg.append('g');

  function page() {
    const w = g.append('g').attr('transform', 'translate(110,70)');
    w.append('rect').attr('width', 580).attr('height', 420).attr('rx', 14).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
    w.append('path').attr('d', 'M0,14 a14,14 0 0 1 14,-14 h552 a14,14 0 0 1 14,14 v28 h-580z').attr('fill', '#f1ede4');
    [C.coral, C.gold, C.teal].forEach((c, i) => w.append('circle').attr('cx', 22 + i * 18).attr('cy', 21).attr('r', 6).attr('fill', c));
    w.append('rect').attr('x', 90).attr('y', 9).attr('width', 470).attr('height', 24).attr('rx', 12).attr('fill', '#fff');
    const url = w.append('text').attr('x', 104).attr('y', 26).attr('class', 'mono').style('font-size', '13px');
    url.append('tspan').style('fill', C.coral).style('font-weight', 600).text('www.someschool.edu');
    url.append('tspan').style('fill', C.teal).style('font-weight', 600).text('/someDept/pic.gif');
    const base = w.append('g').attr('transform', 'translate(40,80)');
    base.append('rect').attr('width', 150).attr('height', 190).attr('rx', 8).attr('fill', '#f6f3ec').attr('stroke', C.ink).attr('stroke-width', 2);
    base.append('text').attr('x', 75).attr('y', 28).attr('text-anchor', 'middle').attr('class', 'mono').style('font-weight', 600).text('index.html');
    d3.range(6).forEach(i => base.append('rect').attr('x', 18).attr('y', 50 + i * 20).attr('width', i % 3 === 2 ? 80 : 114).attr('height', 7).attr('rx', 3).attr('fill', '#ddd6c8'));
    base.append('text').attr('x', 75).attr('y', 178).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('arquivo HTML base');
    const objs = [
      { n: 'logo.png', h: 'www.someschool.edu', c: C.coral, y: 70 }, { n: 'style.css', h: 'www.someschool.edu', c: C.violet, y: 140 },
      { n: 'pic.gif', h: 'www.someschool.edu', c: C.teal, y: 210 }, { n: 'app.js', h: 'cdn.jsdelivr.net', c: C.gold, y: 280 }
    ];
    objs.forEach((o, i) => {
      const og = w.append('g').attr('opacity', 0);
      og.append('path').attr('d', `M190,${150 + i * 10} C 270,${150 + i * 10} 270,${o.y + 25} 330,${o.y + 25}`).attr('fill', 'none').attr('stroke', o.c).attr('stroke-width', 2).attr('stroke-dasharray', '4 4');
      og.append('rect').attr('x', 330).attr('y', o.y).attr('width', 220).attr('height', 50).attr('rx', 8).attr('fill', '#fff').attr('stroke', o.c).attr('stroke-width', 2);
      og.append('rect').attr('x', 330).attr('y', o.y).attr('width', 8).attr('height', 50).attr('fill', o.c);
      og.append('text').attr('x', 350).attr('y', o.y + 22).attr('class', 'mono').style('font-weight', 600).style('font-size', '13px').text(o.n);
      og.append('text').attr('x', 350).attr('y', o.y + 39).attr('class', 'lbl-sm').text(o.h);
      og.transition().delay(300 + i * 250).duration(400).attr('opacity', 1);
    });
    mtext(g, 400, 530, ['cada objeto tem sua URL:', 'nome do host + caminho'], 'lbl');
  }
  async function clientServer(tk) {
    const pc = node(g, 140, 180, 'laptop', C.ink, 'PC com Firefox');
    const ph = node(g, 140, 430, 'phone', C.ink, 'iPhone com Safari');
    const sv = node(g, 650, 305, 'server', C.ink, 'Servidor Apache', 'porta 80');
    const paths = [];
    [[{ x: 140, y: 180 }, 0], [{ x: 140, y: 430 }, 1]].forEach(([c]) => {
      const [a, b] = shrink(c, { x: 650, y: 305 }, 40, 44);
      const req = g.append('path').attr('d', curve(a, b, .1)).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 2.2).attr('marker-end', mk(C.coral));
      const res = g.append('path').attr('d', curve(b, a, .1)).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2.2).attr('marker-end', mk(C.teal));
      paths.push([req, res]);
    });
    mtext(g, 380, 175, 'requisição HTTP', 'lbl').style('fill', C.coral).style('font-weight', 600);
    mtext(g, 420, 268, 'resposta HTTP', 'lbl').style('fill', C.teal).style('font-weight', 600);
    const chips = g.append('g').attr('transform', 'translate(400,545)');
    ['usa TCP', 'porta 80', 'sem estado'].forEach((t, i) => {
      const cg = chips.append('g').attr('transform', `translate(${(i - 1) * 130},0)`);
      cg.append('rect').attr('x', -58).attr('y', -16).attr('width', 116).attr('height', 30).attr('rx', 15).attr('fill', C.soft);
      cg.append('text').attr('y', 4).attr('text-anchor', 'middle').style('font-weight', 600).style('font-size', '13px').text(t);
    });
    let k = 0;
    while (run.alive(tk)) {
      const [req, res] = paths[k++ % 2];
      const e1 = envelope(g, C.coral);
      await moveAlong(e1, req.node(), 1300); e1.remove();
      if (!run.alive(tk)) return;
      const e2 = envelope(g, C.teal);
      await moveAlong(e2, res.node(), 1300); e2.remove();
      await sleep(250);
    }
  }
  function rtt() {
    const xc = 250, xs = 560, y0 = 90, sc = 165;
    timelineAxes(g, xc, xs, y0, y0 + 2.6 * sc);
    const Y = t => y0 + 20 + t * sc;
    drawArrow(g, `M${xc},${Y(0)} L${xs},${Y(.5)}`, C.muted, { delay: 100, label: 'SYN', lx: 405, ly: Y(.25) - 10 });
    drawArrow(g, `M${xs},${Y(.5)} L${xc},${Y(1)}`, C.muted, { delay: 700, label: 'SYN-ACK', lx: 405, ly: Y(.75) - 10 });
    drawArrow(g, `M${xc},${Y(1)} L${xs},${Y(1.5)}`, C.coral, { delay: 1300, label: 'GET /index.html', lx: 405, ly: Y(1.25) - 10 });
    const blk = g.append('path').attr('d', `M${xs},${Y(1.5)} L${xs},${Y(1.85)} L${xc},${Y(2.35)} L${xc},${Y(2)} Z`).attr('fill', C.teal).attr('opacity', 0);
    blk.transition().delay(1900).duration(600).attr('opacity', .35);
    drawArrow(g, `M${xs},${Y(1.5)} L${xc},${Y(2)}`, C.teal, { delay: 1900, label: 'arquivo', lx: 405, ly: Y(1.75) - 12 });
    const br = g.append('g').attr('opacity', 0);
    bracket(br, xc - 14, Y(0), Y(1), ['RTT', 'iniciar conexão TCP'], C.gold);
    bracket(br, xc - 14, Y(1), Y(2), ['RTT', 'requisitar arquivo'], C.gold);
    bracket(br, xc - 14, Y(2), Y(2.35), 'transmissão', C.teal);
    bracket(br, xs + 14, Y(0), Y(2.35), ['tempo total =', '2·RTT + transmissão'], C.ink, 1);
    br.transition().delay(2500).duration(500).attr('opacity', 1);
  }
  function compare() {
    const sc = 68;
    const sides = [
      { x0: 90, x1: 320, title: 'Não persistente', col: C.coral, n: 3, persistent: false },
      { x0: 480, x1: 710, title: 'Persistente + pipelining', col: C.teal, n: 3, persistent: true }
    ];
    sides.forEach((s, si) => {
      const y0 = 110;
      g.append('text').attr('x', (s.x0 + s.x1) / 2).attr('y', 50).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', s.col).text(s.title);
      timelineAxes(g, s.x0, s.x1, y0 - 10, y0 + 6.3 * sc);
      const Y = t => y0 + t * sc;
      let t = 0, d = 0;
      const step = 230;
      const conn = () => {
        drawArrow(g, `M${s.x0},${Y(t)} L${s.x1},${Y(t + .5)}`, C.muted, { delay: d, dur: 220, width: 1.6 }); d += step;
        drawArrow(g, `M${s.x1},${Y(t + .5)} L${s.x0},${Y(t + 1)}`, C.muted, { delay: d, dur: 220, width: 1.6 }); d += step; t += 1;
      };
      const obj = (k, dt = 0) => {
        drawArrow(g, `M${s.x0},${Y(t + dt)} L${s.x1},${Y(t + dt + .5)}`, C.coral, { delay: d, dur: 220, width: 1.8 }); d += step / (s.persistent && k ? 3 : 1);
        drawArrow(g, `M${s.x1},${Y(t + dt + .5)} L${s.x0},${Y(t + dt + 1)}`, C.teal, { delay: d, dur: 220, width: 1.8 }); d += step / (s.persistent && k ? 3 : 1);
      };
      if (!s.persistent) {
        for (let k = 0; k < s.n; k++) { conn(); obj(k); t += 1; }
      } else {
        conn(); obj(0); t += 1;
        obj(1, 0); obj(2, .12); t += 1.12;
      }
      const tot = s.persistent ? 3 : 6;
      const tg = g.append('g').attr('opacity', 0);
      tg.append('line').attr('x1', s.x0 - 30).attr('x2', s.x1 + 30).attr('y1', Y(tot) + 8).attr('y2', Y(tot) + 8).attr('stroke', s.col).attr('stroke-dasharray', '4 4');
      tg.append('text').attr('x', (s.x0 + s.x1) / 2).attr('y', Y(tot) + 28).attr('text-anchor', 'middle').style('font-weight', 700).style('fill', s.col).text(`≈ ${tot} RTT para 3 objetos`);
      tg.transition().delay(d).duration(400).attr('opacity', 1);
    });
    const leg = g.append('g').attr('transform', 'translate(220,575)');
    [[C.muted, 'handshake TCP'], [C.coral, 'requisição'], [C.teal, 'resposta']].forEach(([c, l], i) => {
      leg.append('line').attr('x1', i * 140).attr('x2', i * 140 + 24).attr('y1', 0).attr('y2', 0).attr('stroke', c).attr('stroke-width', 3);
      leg.append('text').attr('x', i * 140 + 30).attr('y', 4).attr('class', 'lbl-sm').text(l);
    });
  }
  return {
    step(i) {
      const tk = run.next();
      g.interrupt().selectAll('*').interrupt().remove();
      g.attr('opacity', 0).transition().duration(400).attr('opacity', 1);
      [page, () => clientServer(tk), rtt, compare][i]();
    }
  };
}

/* ---------- widget de RTT ---------- */
function widgetRtt() {
  const tl = d3.select('#rtt-timeline'), bars = d3.select('#rtt-bars');
  const nIn = document.getElementById('rtt-n'), rIn = document.getElementById('rtt-r');
  let mode = 'np';
  const P = 5;
  const MODES = [
    { k: 'np', name: 'Não persistente', col: C.coral },
    { k: 'par', name: `Não persist., ${P} paralelas`, col: C.gold },
    { k: 'p', name: 'Persistente', col: C.violet },
    { k: 'pp', name: 'Persist. + pipelining', col: C.teal }
  ];
  const total = (m, N) => m === 'np' ? 2 * (N + 1) : m === 'par' ? 2 + 2 * Math.ceil(N / P) : m === 'p' ? 2 + N : 3;
  function events(m, N) {
    const ev = [];
    const hs = (t, dt = 0) => { ev.push({ d: 'cs', t: t + dt, c: C.muted }); ev.push({ d: 'sc', t: t + dt + .5, c: C.muted }); };
    const rq = (t, dt = 0) => { ev.push({ d: 'cs', t: t + dt, c: C.coral }); ev.push({ d: 'sc', t: t + dt + .5, c: C.teal }); };
    hs(0); rq(1);
    if (m === 'np') for (let k = 0; k < N; k++) { hs(2 + 2 * k); rq(3 + 2 * k); }
    if (m === 'par') for (let b = 0; b < Math.ceil(N / P); b++) for (let j = 0; j < Math.min(P, N - b * P); j++) { hs(2 + 2 * b, j * .05); rq(3 + 2 * b, j * .05); }
    if (m === 'p') for (let k = 0; k < N; k++) rq(2 + k);
    if (m === 'pp') for (let k = 0; k < N; k++) rq(2, k * .05);
    return ev;
  }
  function draw(animate = true) {
    const N = +nIn.value, R = +rIn.value;
    document.getElementById('rtt-n-out').textContent = N;
    document.getElementById('rtt-r-out').textContent = R + ' ms';
    // linha do tempo
    tl.selectAll('*').interrupt().remove();
    const xc = 120, xs = 390, y0 = 60;
    const ev = events(mode, N);
    const T = Math.max(...ev.map(e => e.t + .5));
    const sc = Math.min(120, 450 / T);
    timelineAxes(tl, xc, xs, y0 - 10, y0 + T * sc + 20, 'navegador', 'servidor');
    for (let r = 1; r <= Math.floor(T + .01); r++) {
      if (sc < 22 && r % 2) continue;
      tl.append('line').attr('x1', xc - 6).attr('x2', xc).attr('y1', y0 + r * sc).attr('y2', y0 + r * sc).attr('stroke', C.ink);
      tl.append('text').attr('x', xc - 10).attr('y', y0 + r * sc + 4).attr('text-anchor', 'end').attr('class', 'mono').style('font-size', '10px').style('fill', C.muted).text(`${r} RTT`);
    }
    const per = animate ? Math.max(25, Math.min(160, 2600 / ev.length)) : 0;
    ev.forEach((e, i) => {
      const [x1, x2] = e.d === 'cs' ? [xc, xs] : [xs, xc];
      drawArrow(tl, `M${x1},${y0 + e.t * sc} L${x2},${y0 + (e.t + .5) * sc}`, e.c, { delay: i * per, dur: animate ? 260 : 1, width: 1.7 });
    });
    const m = MODES.find(o => o.k === mode);
    const tt = total(mode, N);
    tl.append('text').attr('x', (xc + xs) / 2).attr('y', y0 + T * sc + 44).attr('text-anchor', 'middle').style('font-weight', 700).style('fill', m.col)
      .text(`${tt} RTT = ${tt * R} ms`);
    // barras
    bars.selectAll('*').remove();
    const max = d3.max(MODES, o => total(o.k, N)) * R;
    const x = d3.scaleLinear().domain([0, max]).range([0, 250]);
    MODES.forEach((o, i) => {
      const v = total(o.k, N) * R, y = 20 + i * 66;
      const on = o.k === mode;
      bars.append('text').attr('x', 0).attr('y', y).style('font-size', '13px').style('font-weight', on ? 700 : 500).style('fill', on ? C.ink : C.ink2).text(o.name);
      bars.append('rect').attr('x', 0).attr('y', y + 8).attr('height', 26).attr('rx', 6).attr('fill', o.col).attr('opacity', on ? 1 : .35)
        .attr('width', 0).transition().duration(600).ease(d3.easeCubicOut).attr('width', Math.max(2, x(v)));
      bars.append('text').attr('x', x(v) + 8).attr('y', y + 26).attr('class', 'mono').style('font-size', '12px').style('fill', C.ink).attr('opacity', 0)
        .text(`${v} ms`).transition().delay(400).duration(300).attr('opacity', 1);
    });
    const f = {
      np: `Cada um dos ${N} objetos (mais o HTML base) paga 2 RTT: <b>2·(${N}+1) = ${2 * (N + 1)} RTT</b>.`,
      par: `O HTML base custa 2 RTT; depois o navegador abre até ${P} conexões ao mesmo tempo: <b>2 + 2·⌈${N}/${P}⌉ = ${total('par', N)} RTT</b>.`,
      p: `Uma única conexão TCP: 2 RTT para o HTML base e mais 1 RTT por objeto, um de cada vez: <b>2 + ${N} = ${2 + N} RTT</b>.`,
      pp: `Uma conexão e todas as requisições enviadas de uma vez: <b>≈ 3 RTT</b>, não importa quantos objetos (fora o tempo de transmissão).`
    };
    document.getElementById('rtt-readout').innerHTML = f[mode];
  }
  nIn.addEventListener('input', () => draw(false));
  rIn.addEventListener('input', () => draw(false));
  segment('#rtt-mode', b => { mode = b.dataset.mode; draw(true); });
  onVisible(document.getElementById('w-rtt'), () => draw(true));
  draw(false);
}

/* ---------- utilidades de UI ---------- */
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

/* =====================================================================
 * Anatomia de mensagem HTTP
 * ===================================================================== */
function widgetMsg() {
  const H = (k, v) => `<span class="k">${esc(k)}</span> ${esc(v)}`;
  const data = {
    req: [
      { h: '<span class="m">GET</span> /index.html HTTP/1.1', t: 'Linha de requisição', d: 'Traz o <b>método</b> (GET, POST, HEAD, PUT…), a <b>URL</b> do objeto (só o caminho; o host vai no cabeçalho) e a <b>versão</b> do HTTP.' },
      { h: H('Host:', 'www-net.cs.umass.edu'), t: 'Host', d: 'Obrigatório no HTTP/1.1. Diz qual site é desejado, porque um mesmo servidor (mesmo IP) pode hospedar vários sites.' },
      { h: H('User-Agent:', 'Firefox/3.6.10'), t: 'User-Agent', d: 'Identifica o navegador. O servidor pode adaptar o conteúdo a ele.' },
      { h: H('Accept:', 'text/html,application/xhtml+xml'), t: 'Accept', d: 'Tipos de conteúdo que o cliente aceita receber.' },
      { h: H('Accept-Language:', 'en-us,en;q=0.5'), t: 'Accept-Language', d: 'Idiomas preferidos. O parâmetro <code>q</code> indica a preferência relativa.' },
      { h: H('Accept-Encoding:', 'gzip,deflate'), t: 'Accept-Encoding', d: 'Formatos de compressão que o navegador sabe descompactar.' },
      { h: H('Connection:', 'keep-alive'), t: 'Connection: keep-alive', d: 'Pede uma <b>conexão persistente</b>: a conexão TCP continua aberta para as próximas requisições.' },
      { h: '', t: 'Linha em branco', d: 'Um <b>CR + LF</b> no início de uma linha indica o fim das linhas de cabeçalho. Em um <code>POST</code>, o corpo com os dados do formulário viria logo depois.' }
    ],
    res: [
      { h: 'HTTP/1.1 <span class="m">200 OK</span>', t: 'Linha de status', d: 'Versão do protocolo, <b>código de status</b> e frase de status.' },
      { h: H('Date:', 'Tue, 08 Sep 2020 00:53:20 GMT'), t: 'Date', d: 'Quando a resposta foi gerada.' },
      { h: H('Server:', 'Apache/2.4.6 (CentOS)'), t: 'Server', d: 'Software do servidor web.' },
      { h: H('Last-Modified:', 'Tue, 01 Mar 2016 18:57:50 GMT'), t: 'Last-Modified', d: 'Última modificação do objeto. Caches usam essa data no <b>GET condicional</b> (<code>If-modified-since</code>).' },
      { h: H('ETag:', '"a5b-52d015789ee9e"'), t: 'ETag', d: 'Identificador da versão do objeto. Também serve para validar cópias em cache.' },
      { h: H('Accept-Ranges:', 'bytes'), t: 'Accept-Ranges', d: 'O servidor aceita pedidos de intervalos de bytes, útil para retomar downloads e para vídeo.' },
      { h: H('Content-Length:', '2651'), t: 'Content-Length', d: 'Tamanho do corpo em bytes. É assim que o cliente sabe onde a resposta termina.' },
      { h: H('Content-Type:', 'text/html; charset=UTF-8'), t: 'Content-Type', d: 'Tipo (MIME) do objeto enviado.' },
      { h: '', t: 'Linha em branco', d: 'Separa os cabeçalhos do corpo.' },
      { h: 'data data data data data ...', t: 'Corpo', d: 'O objeto requisitado, aqui o arquivo HTML.', nocrlf: true }
    ]
  };
  const pre = document.getElementById('msg-pre'), info = document.getElementById('msg-info');
  let tab = 'req';
  function render() {
    pre.innerHTML = data[tab].map((l, i) => `<span class="part" data-i="${i}">${l.h}${l.nocrlf ? '' : '<span class="crlf">\\r\\n</span>'}</span>`).join('');
    info.innerHTML = '<p class="hint">← clique em uma linha da mensagem</p>';
    pre.querySelectorAll('.part').forEach(p => p.addEventListener('click', () => {
      pre.querySelectorAll('.part').forEach(x => x.classList.toggle('on', x === p));
      const l = data[tab][+p.dataset.i];
      info.innerHTML = `<h4>${l.t}</h4><p>${l.d}</p>`;
    }));
  }
  segment('#msg-tabs', b => { tab = b.dataset.tab; render(); });
  render();
  const methods = [
    ['GET', 'Pede um objeto. Dados do usuário podem ir na própria URL, depois do “?”: <code>/animalsearch?monkeys&banana</code>.'],
    ['POST', 'Envia dados do usuário (ex.: formulário) no <b>corpo</b> da requisição.'],
    ['HEAD', 'Pede só os cabeçalhos que seriam enviados em resposta a um GET, sem o corpo.'],
    ['PUT', 'Envia um novo arquivo (objeto) ao servidor, substituindo completamente o que existir na URL.']
  ];
  const status = [
    ['200 OK', 'Requisição bem-sucedida; o objeto vem no corpo da resposta.'],
    ['301 Moved Permanently', 'O objeto mudou de lugar; a nova URL vem no cabeçalho <code>Location:</code>.'],
    ['304 Not Modified', 'Resposta a um GET condicional: a cópia em cache ainda vale e nada é retransmitido.'],
    ['400 Bad Request', 'O servidor não entendeu a mensagem de requisição.'],
    ['404 Not Found', 'O documento requisitado não existe neste servidor.'],
    ['505 HTTP Version Not Supported', 'Versão do HTTP não suportada.']
  ];
  const ci = document.getElementById('chip-info');
  [['chips-methods', methods], ['chips-status', status]].forEach(([id, arr]) => {
    const box = document.getElementById(id);
    arr.forEach(([k, d]) => {
      const s = document.createElement('span'); s.className = 'chip'; s.textContent = k;
      const show = () => { document.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === s)); ci.innerHTML = `<b>${k}</b>: ${d}`; };
      s.addEventListener('mouseenter', show); s.addEventListener('click', show);
      box.appendChild(s);
    });
  });
}

/* =====================================================================
 * Cookies (scrolly)
 * ===================================================================== */
function vizCookies() {
  const svg = d3.select('#viz-cookies');
  const run = runner();
  const gA = svg.append('g'), gB = svg.append('g').attr('opacity', 0);
  const X = { c: 120, s: 500, db: 700 };
  node(gA, X.c, 60, 'laptop', C.ink, 'navegador de Susan');
  node(gA, X.s, 60, 'server', C.ink, 'servidor amazon');
  node(gA, X.db, 60, 'db', C.violet, 'banco (back-end)');
  Object.values(X).forEach(x => gA.append('line').attr('x1', x).attr('x2', x).attr('y1', 120).attr('y2', 585).attr('stroke', C.line).attr('stroke-width', 2).attr('stroke-dasharray', '4 5'));
  // arquivo de cookies
  const jar = gA.append('g').attr('transform', 'translate(180,10)');
  jar.append('rect').attr('width', 170).attr('height', 82).attr('rx', 8).attr('fill', '#fff7e3').attr('stroke', C.gold).attr('stroke-width', 2);
  jar.append('text').attr('x', 12).attr('y', 20).attr('class', 'lbl-sm').style('font-weight', 700).text('ARQUIVO DE COOKIES');
  jar.append('text').attr('x', 12).attr('y', 44).attr('class', 'mono').style('font-size', '13px').text('ebay: 8734');
  const jarAmz = jar.append('text').attr('x', 12).attr('y', 66).attr('class', 'mono').style('font-size', '13px').style('font-weight', 600).style('fill', C.coral).text('amazon: 1678').attr('opacity', 0);
  const dbEntry = gA.append('g').attr('opacity', 0).attr('transform', `translate(${X.db},120)`);
  dbEntry.append('rect').attr('x', -48).attr('y', 0).attr('width', 96).attr('height', 26).attr('rx', 6).attr('fill', C.violet);
  dbEntry.append('text').attr('y', 18).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('fill', '#fff').text('ID 1678');
  const gMsg = gA.append('g');

  const msgs = [
    { s: 0, a: 'c', b: 's', y: 160, c: C.coral, l: 'requisição HTTP usual' },
    { s: 1, a: 's', b: 'db', y: 195, c: C.violet, l: 'cria ID 1678' },
    { s: 1, a: 's', b: 'c', y: 240, c: C.teal, l: ['resposta HTTP usual', 'Set-cookie: 1678'] },
    { s: 2, a: 'c', b: 's', y: 310, c: C.coral, l: ['requisição HTTP', 'cookie: 1678'] },
    { s: 2, a: 's', b: 'db', y: 340, c: C.violet, l: 'acessa' },
    { s: 2, a: 's', b: 'c', y: 380, c: C.teal, l: 'resposta HTTP usual' },
    { s: 3, a: 'c', b: 's', y: 470, c: C.coral, l: ['requisição HTTP', 'cookie: 1678'] },
    { s: 3, a: 's', b: 'db', y: 500, c: C.violet, l: 'acessa' },
    { s: 3, a: 's', b: 'c', y: 540, c: C.teal, l: 'resposta HTTP usual' }
  ];
  function drawMsgs(step) {
    gMsg.selectAll('*').interrupt().remove();
    let d = 0;
    msgs.filter(m => m.s <= step).forEach(m => {
      const isNew = m.s === step;
      const x1 = X[m.a] + (X[m.a] < X[m.b] ? 6 : -6), x2 = X[m.b] + (X[m.a] < X[m.b] ? -8 : 8);
      const lines = [].concat(m.l);
      drawArrow(gMsg, `M${x1},${m.y} L${x2},${m.y}`, m.c, { delay: isNew ? d : 0, dur: isNew ? 600 : 1, label: lines, lx: (x1 + x2) / 2, ly: m.y - 8 - (lines.length - 1) * 15 });
      if (isNew) d += 700;
    });
    if (step >= 2) {
      const a = gMsg.append('g').attr('opacity', 0);
      a.append('rect').attr('x', X.s - 95).attr('y', 392).attr('width', 190).attr('height', 24).attr('rx', 12).attr('fill', C.gold);
      a.append('text').attr('x', X.s).attr('y', 408).attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 700).style('fill', '#fff').text('ação específica do cookie');
      a.transition().delay(step === 2 ? 1800 : 0).duration(400).attr('opacity', 1);
    }
    if (step >= 3) {
      const w = gMsg.append('g').attr('opacity', 0);
      w.append('line').attr('x1', 40).attr('x2', 760).attr('y1', 432).attr('y2', 432).attr('stroke', C.muted).attr('stroke-dasharray', '2 6');
      w.append('rect').attr('x', 330).attr('y', 420).attr('width', 140).attr('height', 24).attr('rx', 12).attr('fill', C.paper);
      w.append('text').attr('x', 400).attr('y', 437).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-style', 'italic').text('uma semana depois');
      w.transition().duration(400).attr('opacity', 1);
    }
    jarAmz.interrupt().transition().delay(step === 1 ? 1300 : 0).duration(400).attr('opacity', step >= 1 ? 1 : 0);
    dbEntry.interrupt().transition().delay(step === 1 ? 500 : 0).duration(400).attr('opacity', step >= 1 ? 1 : 0);
  }

  // terceiros
  function site(x, y, name, adText, col) {
    const g = gB.append('g').attr('transform', `translate(${x},${y})`);
    g.append('rect').attr('width', 230).attr('height', 150).attr('rx', 10).attr('fill', '#fff').attr('stroke', C.line).attr('stroke-width', 2);
    g.append('rect').attr('width', 230).attr('height', 26).attr('rx', 10).attr('fill', '#f1ede4');
    g.append('text').attr('x', 12).attr('y', 18).attr('class', 'mono').style('font-size', '12px').style('font-weight', 600).text(name);
    d3.range(4).forEach(i => g.append('rect').attr('x', 14).attr('y', 42 + i * 18).attr('width', 110).attr('height', 7).attr('rx', 3).attr('fill', '#e3ddd0'));
    const ad = g.append('g').attr('class', 'ad');
    ad.append('rect').attr('x', 138).attr('y', 40).attr('width', 80).attr('height', 96).attr('rx', 6).attr('fill', col).attr('opacity', .15).attr('stroke', col);
    mtext(ad, 178, 76, adText, 'lbl-sm').style('fill', col).style('font-weight', 700);
    return g;
  }
  async function third(tk) {
    gB.selectAll('*').interrupt().remove();
    site(40, 70, 'nytimes.com/sports', ['anúncio', 'AdX'], C.muted);
    const s2 = site(40, 380, 'socks.com', ['anúncio', 'AdX'], C.muted);
    node(gB, 620, 300, 'server', C.coral, 'AdX (rede de anúncios)');
    const log = gB.append('g').attr('transform', 'translate(520,380)').attr('opacity', 0);
    log.append('rect').attr('width', 230).attr('height', 82).attr('rx', 8).attr('fill', '#fdeeec').attr('stroke', C.coral);
    log.append('text').attr('x', 12).attr('y', 20).attr('class', 'lbl-sm').style('font-weight', 700).text('HISTÓRICO DO COOKIE 7493');
    const l1 = log.append('text').attr('x', 12).attr('y', 44).attr('class', 'mono').style('font-size', '12px').text('• nytimes.com/sports');
    const l2 = log.append('text').attr('x', 12).attr('y', 64).attr('class', 'mono').style('font-size', '12px').text('• socks.com').attr('opacity', 0);
    const step = async (fn, ms) => { if (!run.alive(tk)) throw 0; fn(); await sleep(ms); };
    try {
      await step(() => drawArrow(gB, 'M270,140 C 420,140 520,200 590,270', C.coral, { label: ['GET anúncio', 'Referer: nytimes.com/sports'], lx: 470, ly: 112 }), 900);
      await step(() => drawArrow(gB, 'M590,300 C 480,300 330,250 260,195', C.teal, { label: 'Set-cookie: 7493', lx: 420, ly: 300 }), 900);
      await step(() => log.transition().duration(400).attr('opacity', 1), 1000);
      await step(() => {
        const d = gB.append('g').attr('opacity', 0);
        d.append('rect').attr('x', 310).attr('y', 340).attr('width', 170).attr('height', 26).attr('rx', 13).attr('fill', C.paper).attr('stroke', C.line);
        d.append('text').attr('x', 395).attr('y', 358).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-style', 'italic').text('dias depois…');
        d.transition().duration(400).attr('opacity', 1);
      }, 800);
      await step(() => drawArrow(gB, 'M270,450 C 420,450 520,400 590,335', C.coral, { label: ['GET anúncio, cookie: 7493', 'Referer: socks.com'], lx: 430, ly: 490 }), 900);
      await step(() => l2.transition().duration(300).attr('opacity', 1), 700);
      await step(() => {
        const ad = s2.select('.ad');
        ad.select('rect').transition().duration(500).attr('fill', C.coral).attr('opacity', .9);
        ad.select('text').selectAll('tspan').remove();
        mtext(ad, 178, 70, ['meias', 'esportivas', 'para você!'], 'lbl-sm').style('fill', '#fff').style('font-weight', 700);
      }, 0);
    } catch (e) { /* passo trocado */ }
  }
  return {
    step(i) {
      const tk = run.next();
      fadeTo(gA, i < 4 ? 1 : 0); fadeTo(gB, i === 4 ? 1 : 0);
      if (i < 4) drawMsgs(i); else third(tk);
    }
  };
}

/* =====================================================================
 * Cache web
 * ===================================================================== */
function widgetCache() {
  const svg = d3.select('#cache-svg');
  let opt = 0, hit = .4;
  const hitIn = document.getElementById('hit'), hitLabel = document.getElementById('hit-label');
  // cena
  svg.append('rect').attr('x', 10).attr('y', 30).attr('width', 230).attr('height', 330).attr('rx', 16).attr('fill', '#f6f3ec');
  svg.append('text').attr('x', 24).attr('y', 54).attr('class', 'lbl-sm').style('font-weight', 700).style('letter-spacing', '.08em').text('REDE INSTITUCIONAL');
  svg.append('line').attr('x1', 120).attr('x2', 120).attr('y1', 80).attr('y2', 330).attr('stroke', C.ink2).attr('stroke-width', 4);
  svg.append('text').attr('x', 128).attr('y', 92).attr('class', 'lbl-sm').text('LAN 1 Gbps');
  const browsers = [{ x: 60, y: 120 }, { x: 60, y: 205 }, { x: 60, y: 290 }];
  browsers.forEach(b => { svg.append('line').attr('x1', b.x + 20).attr('x2', 120).attr('y1', b.y).attr('y2', b.y).attr('stroke', C.ink2).attr('stroke-width', 2); const g = svg.append('g').attr('transform', `translate(${b.x},${b.y})`); g.append('circle').attr('r', 28).attr('fill', '#f6f3ec'); icon(g, 'laptop'); });
  svg.append('line').attr('x1', 120).attr('x2', 205).attr('y1', 205).attr('y2', 205).attr('stroke', C.ink2).attr('stroke-width', 2);
  const cacheG = svg.append('g').attr('opacity', 0);
  cacheG.append('line').attr('x1', 120).attr('x2', 180).attr('y1', 300).attr('y2', 300).attr('stroke', C.ink2).attr('stroke-width', 2);
  const cg = cacheG.append('g').attr('transform', 'translate(190,300)'); cg.append('circle').attr('r', 30).attr('fill', '#f6f3ec'); icon(cg, 'server', C.teal);
  cacheG.append('text').attr('x', 190).attr('y', 345).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.teal).style('font-weight', 700).text('cache web');
  const link = svg.append('line').attr('x1', 215).attr('x2', 370).attr('y1', 205).attr('y2', 205).attr('stroke', C.ink2).attr('stroke-width', 3);
  const linkLbl = svg.append('text').attr('x', 292).attr('y', 186).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 600).text('acesso 1,54 Mbps');
  const rg = svg.append('g').attr('transform', 'translate(215,205)'); icon(rg, 'router', C.ink2);
  svg.append('path').attr('d', 'M370,205 c-10,-50 50,-90 90,-60 c20,-40 90,-30 90,20 c40,10 30,80 -10,80 c0,40 -80,50 -100,20 c-40,20 -90,-10 -70,-60z').attr('fill', '#efeae0');
  svg.append('text').attr('x', 465).attr('y', 245).attr('text-anchor', 'middle').attr('class', 'lbl').text('Internet pública');
  [[480, 80], [500, 325]].forEach(([x, y]) => node(svg, x, y, 'server', C.ink2, '', ''));
  svg.append('text').attr('x', 545).attr('y', 40).attr('text-anchor', 'end').attr('class', 'lbl-sm').text('servidores de origem');
  const queue = svg.append('g');
  const pk = svg.append('g');
  // partículas
  let acc = 0, accHit = 0, last = 0, u = 0, rate = 0;
  const color = d3.scaleLinear().domain([0, .6, .9, 1]).range([C.teal, C.teal, C.gold, C.coral]).clamp(true);
  let visible = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(svg.node());
  d3.timer(el => {
    const dt = (el - last) / 1000; last = el;
    if (!visible || dt > .5) return;
    acc += dt * rate * 4; accHit += dt * (opt === 2 ? 1.5 * hit * 4 : 0);
    while (acc >= 1) {
      acc--;
      const dur = 900 + 3800 * Math.pow(Math.min(u, 1), 6);
      const y = 205 + (Math.random() - .5) * (opt === 1 ? 10 : 2);
      const b = browsers[Math.floor(Math.random() * 3)];
      pk.append('circle').attr('r', 4).attr('fill', color(u)).attr('cx', 440).attr('cy', y)
        .transition().duration(dur).ease(d3.easeLinear).attr('cx', 215)
        .transition().duration(500).attr('cx', 120).attr('cy', b.y)
        .transition().duration(300).attr('cx', b.x + 20).attr('opacity', 0).remove();
    }
    while (accHit >= 1) {
      accHit--;
      const b = browsers[Math.floor(Math.random() * 3)];
      pk.append('circle').attr('r', 4).attr('fill', C.teal).attr('cx', 180).attr('cy', 300)
        .transition().duration(400).ease(d3.easeLinear).attr('cx', 120)
        .transition().duration(400).attr('cy', b.y)
        .transition().duration(300).attr('cx', b.x + 20).attr('opacity', 0).remove();
    }
  });
  function update() {
    const R = opt === 1 ? 154 : 1.54;
    const h = opt === 2 ? hit : 0;
    rate = 1.5 * (1 - h);
    u = rate / R;
    const q = u >= .95 ? Infinity : .01 * u / (1 - u) + (u > .8 ? 3 * Math.pow((u - .8) / .15, 3) : 0);
    const delay = (1 - h) * (2.01 + q) + h * .01;
    hitIn.disabled = opt !== 2; hitLabel.classList.toggle('disabled', opt !== 2);
    document.getElementById('hit-out').textContent = fmt(hit);
    link.transition().duration(600).attr('stroke-width', opt === 1 ? 14 : 3).attr('stroke', opt === 1 ? '#bdb6a8' : C.ink2);
    linkLbl.text(opt === 1 ? 'acesso 154 Mbps' : 'acesso 1,54 Mbps');
    cacheG.transition().duration(500).attr('opacity', opt === 2 ? 1 : 0);
    // fila no roteador
    const qn = u >= .95 ? 9 : u > .85 ? 4 : u > .7 ? 1 : 0;
    const qs = queue.selectAll('rect').data(d3.range(qn));
    qs.join(
      e => e.append('rect').attr('x', 200).attr('y', d => 170 - d * 9).attr('width', 30).attr('height', 7).attr('rx', 2).attr('fill', C.coral).attr('opacity', 0).call(t => t.transition().duration(400).attr('opacity', .9)),
      up => up, ex => ex.transition().duration(300).attr('opacity', 0).remove()
    );
    queue.selectAll('text').data(qn ? [1] : []).join('text').attr('x', 215).attr('y', 160 - qn * 9).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.coral).style('font-weight', 700).text('fila!');
    const gU = document.getElementById('g-util');
    gU.style.width = Math.min(100, u * 100) + '%'; gU.style.background = color(u);
    document.getElementById('g-lan').style.width = '0.6%';
    document.getElementById('m-util').textContent = u < .1 ? fmt(u, 4) : fmt(u, 2);
    document.getElementById('m-delay').textContent = isFinite(delay) ? `≈ ${fmt(delay, 2)} s` : 'minutos';
    document.getElementById('m-delay').style.color = isFinite(delay) ? (delay < 1.5 ? C.teal : C.ink) : C.coral;
    document.getElementById('m-cost').textContent = ['—', '$$$$ (caro!)', '$ (barato!)'][opt];
    const calc = document.getElementById('m-calc');
    if (opt === 0) calc.innerHTML = 'utilização = 1,50 / 1,54 = <b>0,97</b><br>utilização perto de 1 ⇒ atraso de fila enorme<br>atraso = 2 s + <b>minutos</b> + µs';
    if (opt === 1) calc.innerHTML = 'utilização = 1,50 / 154 = <b>0,0097</b><br>atraso = 2 s + ms + µs ≈ <b>2,01 s</b><br>funciona, mas o enlace é caro';
    if (opt === 2) calc.innerHTML = `taxa no enlace = (1 − ${fmt(h)}) × 1,50 = ${fmt(rate)} Mbps<br>utilização = ${fmt(rate)} / 1,54 = <b>${fmt(u)}</b><br>` +
      (isFinite(delay) ? `atraso = ${fmt(1 - h)}·(2,01 s${q > .05 ? ' + ' + fmt(q) + ' s de fila' : ''}) + ${fmt(h)}·(~10 ms) ≈ <b>${fmt(delay)} s</b>` : 'utilização ainda perto de 1: a fila explode');
  }
  segment('#cache-opt', b => { opt = +b.dataset.opt; update(); });
  hitIn.addEventListener('input', () => { hit = +hitIn.value; update(); });
  update();
}

/* =====================================================================
 * HOL blocking / HTTP/2 / HTTP/3
 * ===================================================================== */
function widgetHol() {
  const svg = d3.select('#hol-svg');
  const out = document.getElementById('hol-readout');
  const btn = document.getElementById('hol-play');
  let mode = 'h1', tok = 0;
  const OBJ = [{ n: 'O1', f: 8, c: C.coral }, { n: 'O2', f: 1, c: C.teal }, { n: 'O3', f: 1, c: C.gold }, { n: 'O4', f: 1, c: C.violet }];
  function order(m) {
    if (m === 'h1') return [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3];
    return [0, 1, 2, 3, 0, 0, 0, 0, 0, 0, 0];
  }
  function scene() {
    svg.selectAll('*').interrupt().remove();
    svg.attr('viewBox', mode === 'h3' ? '0 0 900 330' : '0 75 900 310');
    if (mode === 'h3') return sceneQuic();
    const sv = node(svg, 70, 150, 'server', C.ink, 'servidor');
    const cl = node(svg, 820, 150, 'laptop', C.ink, 'cliente');
    svg.append('rect').attr('x', 230).attr('y', 128).attr('width', 470).attr('height', 44).attr('rx', 22).attr('fill', '#f1ede4');
    svg.append('text').attr('x', 465).attr('y', 116).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(mode === 'h1' ? 'uma conexão TCP · objetos em ordem (FCFS)' : 'uma conexão TCP · quadros intercalados');
    // filas no servidor
    const q = svg.append('g').attr('class', 'srvq');
    order(mode).forEach((o, i) => {
      q.append('rect').attr('class', 'fr fr' + i).attr('height', 22).attr('rx', 3).attr('fill', OBJ[o].c);
    });
    // posição inicial: empilha em linhas por objeto
    const counters = [0, 0, 0, 0];
    order(mode).forEach((o, i) => {
      const idx = counters[o]++;
      svg.select('.fr' + i).attr('x', 120 + idx * 12).attr('y', 205 + o * 30).attr('width', 10);
    });
    OBJ.forEach((o, i) => svg.append('text').attr('x', 112).attr('y', 221 + i * 30).attr('text-anchor', 'end').attr('class', 'mono').style('font-size', '12px').style('fill', o.c).style('font-weight', 600).text(o.n));
    // slots no cliente
    OBJ.forEach((o, i) => {
      svg.append('text').attr('x', 735).attr('y', 221 + i * 30).attr('text-anchor', 'end').attr('class', 'mono').style('font-size', '12px').style('fill', o.c).style('font-weight', 600).text(o.n);
      d3.range(o.f).forEach(j => svg.append('rect').attr('x', 742 + j * 13).attr('y', 205 + i * 30).attr('width', 10).attr('height', 22).attr('rx', 2).attr('fill', 'none').attr('stroke', C.line));
    });
    svg.append('text').attr('x', 465).attr('y', 330).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('tempo (em quadros) até cada objeto ficar completo no cliente');
    svg.append('line').attr('x1', 260).attr('x2', 680).attr('y1', 355).attr('y2', 355).attr('stroke', C.line);
    d3.range(0, 12).forEach(t => svg.append('text').attr('x', 260 + t * 38).attr('y', 372).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('fill', C.muted).text(t));
    out.textContent = 'Pressione “Transmitir”.';
  }
  function sceneQuic() {
    const sc = 58;
    const sides = [{ x0: 70, x1: 340, t: 'TCP + TLS (HTTP/1.1 e HTTP/2)', setup: [['SYN', 'SYN-ACK', C.muted], ['TLS ClientHello', 'ServerHello, cert.', C.violet]] },
      { x0: 530, x1: 800, t: 'QUIC (HTTP/3)', setup: [['Initial: conexão + chaves', 'Handshake', C.violet]] }];
    sides.forEach(s => {
      svg.append('text').attr('x', (s.x0 + s.x1) / 2).attr('y', 26).attr('text-anchor', 'middle').style('font-weight', 700).text(s.t);
      timelineAxes(svg, s.x0, s.x1, 60, 60 + 4.2 * sc, 'cliente', 'servidor');
    });
    out.innerHTML = 'Pressione “Transmitir” para comparar o estabelecimento de conexão.';
  }
  async function play() {
    const my = ++tok;
    scene();
    btn.disabled = true;
    if (mode === 'h3') {
      const sc = 58, y0 = 70;
      const sides = [{ x0: 70, x1: 340, setup: [['SYN', 'SYN-ACK', C.muted], ['ClientHello', 'ServerHello', C.violet]] }, { x0: 530, x1: 800, setup: [['Initial (TLS 1.3)', 'Handshake', C.violet]] }];
      for (const s of sides) {
        let t = 0;
        for (const [a, b, c] of s.setup) {
          drawArrow(svg, `M${s.x0},${y0 + t * sc} L${s.x1},${y0 + (t + .5) * sc}`, c, { label: a, lx: (s.x0 + s.x1) / 2, ly: y0 + (t + .25) * sc - 8, dur: 450 }); await sleep(480);
          drawArrow(svg, `M${s.x1},${y0 + (t + .5) * sc} L${s.x0},${y0 + (t + 1) * sc}`, c, { label: b, lx: (s.x0 + s.x1) / 2, ly: y0 + (t + .75) * sc - 8, dur: 450 }); await sleep(480);
          t++;
          if (my !== tok) return;
        }
        drawArrow(svg, `M${s.x0},${y0 + t * sc} L${s.x1},${y0 + (t + .5) * sc}`, C.coral, { label: 'GET', lx: (s.x0 + s.x1) / 2, ly: y0 + (t + .25) * sc - 8, dur: 450 }); await sleep(480);
        drawArrow(svg, `M${s.x1},${y0 + (t + .5) * sc} L${s.x0},${y0 + (t + 1) * sc}`, C.teal, { label: 'dados', lx: (s.x0 + s.x1) / 2, ly: y0 + (t + .75) * sc - 8, dur: 450 }); await sleep(480);
        t++;
        bracket(svg, s.x0 - 12, y0, y0 + t * sc, `${t} RTT`, C.ink);
        if (my !== tok) return;
      }
      out.innerHTML = 'TCP + TLS: <b>3 RTT</b> até chegar a resposta. QUIC: <b>2 RTT</b>, e com retomada de sessão (<em>0-RTT</em>) a requisição já vai junto com o primeiro pacote. Além disso, cada <em>stream</em> QUIC é recuperado de forma independente: uma perda não trava os outros objetos.';
      btn.disabled = false;
      return;
    }
    const ord = order(mode);
    const filled = [0, 0, 0, 0], need = OBJ.map(o => o.f), doneAt = [];
    for (let i = 0; i < ord.length; i++) {
      if (my !== tok) return;
      const o = ord[i];
      const fr = svg.select('.fr' + i);
      const slot = filled[o]++;
      const tx = 742 + slot * 13, ty = 205 + o * 30;
      fr.raise().transition().duration(250).attr('x', 225).attr('y', 139).attr('width', 16)
        .transition().duration(800).ease(d3.easeLinear).attr('x', 690)
        .transition().duration(250).attr('x', tx).attr('y', ty).attr('width', 10)
        .on('end', () => {
          if (my !== tok) return;
          if (filled[o] === need[o] && slot === need[o] - 1) {
            const t = i + 1; doneAt[o] = t;
            svg.append('text').attr('x', 742 + need[o] * 13 + 6).attr('y', ty + 16).attr('class', 'mono').style('font-size', '11px').style('fill', OBJ[o].c).style('font-weight', 700).text(`✓ t=${t}`);
            svg.append('rect').attr('x', 260).attr('y', 337 + o * 4.5).attr('height', 4).attr('fill', OBJ[o].c).attr('width', 0)
              .transition().duration(400).attr('width', t * 38);
          }
        });
      await sleep(300);
    }
    await sleep(1400);
    if (my !== tok) return;
    const small = (doneAt[1] + doneAt[2] + doneAt[3]) / 3;
    out.innerHTML = mode === 'h1'
      ? `Os objetos pequenos esperam atrás de O1: O2, O3 e O4 ficam prontos em t = ${doneAt[1]}, ${doneAt[2]}, ${doneAt[3]} (média <b>${fmt(small, 1)}</b>). Isso é o <b>bloqueio de cabeça de fila</b>.`
      : `Com quadros intercalados, O2, O3 e O4 ficam prontos em t = ${doneAt[1]}, ${doneAt[2]}, ${doneAt[3]} (média <b>${fmt(small, 1)}</b>). O1 atrasa só um pouco (t = ${doneAt[0]}).`;
    btn.disabled = false;
  }
  segment('#hol-mode', b => { mode = b.dataset.mode; tok++; btn.disabled = false; scene(); });
  btn.addEventListener('click', play);
  scene();
}

/* =====================================================================
 * E-mail
 * ===================================================================== */
function widgetMail() {
  const svg = d3.select('#mail-svg');
  const cap = document.getElementById('mail-caption');
  const tr = document.getElementById('mail-transcript');
  const btn = document.getElementById('mail-play');
  const P = { a: { x: 90, y: 140 }, sa: { x: 330, y: 140 }, sb: { x: 590, y: 140 }, b: { x: 820, y: 140 } };
  node(svg, P.a.x, P.a.y, 'laptop', C.ink, 'agente de Alice', 'alice@crepes.fr');
  node(svg, P.sa.x, P.sa.y, 'server', C.coral, 'servidor de Alice', 'crepes.fr');
  node(svg, P.sb.x, P.sb.y, 'server', C.violet, 'servidor de Bob', 'hamburger.edu');
  node(svg, P.b.x, P.b.y, 'laptop', C.ink, 'agente de Bob', 'bob@hamburger.edu');
  const links = [['a', 'sa', 'SMTP'], ['sa', 'sb', 'SMTP · TCP porta 25'], ['sb', 'b', 'IMAP ou HTTP']];
  const paths = {};
  links.forEach(([a, b, l]) => {
    paths[a + b] = svg.append('path').attr('d', `M${P[a].x + 34},${P[a].y} L${P[b].x - 34},${P[b].y}`).attr('stroke', C.line).attr('stroke-width', 3).attr('fill', 'none');
    svg.append('text').attr('x', (P[a].x + P[b].x) / 2).attr('y', P[a].y - 18).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px').style('font-weight', 600).style('fill', C.ink2).text(l);
  });
  // fila e caixa postal
  svg.append('text').attr('x', P.sa.x).attr('y', 232).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('fila de saída');
  svg.append('rect').attr('x', P.sa.x - 40).attr('y', 240).attr('width', 80).attr('height', 26).attr('rx', 4).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-dasharray', '3 3');
  svg.append('text').attr('x', P.sb.x).attr('y', 232).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('caixa postal de Bob');
  svg.append('rect').attr('x', P.sb.x - 40).attr('y', 240).attr('width', 80).attr('height', 26).attr('rx', 4).attr('fill', 'none').attr('stroke', C.violet).attr('stroke-dasharray', '3 3');
  const lines = [
    ['s', '220 hamburger.edu'], ['c', 'HELO crepes.fr'], ['s', '250 Hello crepes.fr, pleased to meet you'],
    ['c', 'MAIL FROM: <alice@crepes.fr>'], ['s', '250 alice@crepes.fr... Sender ok'],
    ['c', 'RCPT TO: <bob@hamburger.edu>'], ['s', '250 bob@hamburger.edu ... Recipient ok'],
    ['c', 'DATA'], ['s', '354 Enter mail, end with "." on a line by itself'],
    ['c', 'Do you like ketchup?'], ['c', 'How about pickles?'], ['c', '.'], ['s', '250 Message accepted for delivery'],
    ['c', 'QUIT'], ['s', '221 hamburger.edu closing connection']
  ];
  let tok = 0;
  async function type(from, to, my) {
    for (let i = from; i < to; i++) {
      if (my !== tok) return;
      const [w, t] = lines[i];
      tr.insertAdjacentHTML('beforeend', `<span class="${w}">${w.toUpperCase()}: ${esc(t)}</span>\n`);
      tr.scrollTop = tr.scrollHeight;
      await sleep(330);
    }
  }
  async function play() {
    const my = ++tok;
    btn.disabled = true;
    svg.selectAll('.anim').interrupt().remove();
    tr.innerHTML = '';
    const env = envelope(svg, C.coral).attr('transform', `translate(${P.a.x},${P.a.y - 50})`).attr('opacity', 0);
    const ok = () => my === tok;
    cap.innerHTML = '<b>1.</b> Alice usa seu agente de usuário para compor a mensagem para bob@hamburger.edu.';
    await end(env.transition().duration(500).attr('opacity', 1));
    await sleep(900); if (!ok()) return;
    cap.innerHTML = '<b>2.</b> O agente envia a mensagem ao servidor de Alice via SMTP; ela entra na fila de saída.';
    await end(env.transition().duration(1100).attr('transform', `translate(${P.sa.x},${P.sa.y - 50})`));
    await end(env.transition().duration(500).attr('transform', `translate(${P.sa.x},253)`));
    if (!ok()) return;
    cap.innerHTML = '<b>3.</b> O lado cliente do SMTP no servidor de Alice abre uma conexão TCP com o servidor de Bob (handshake + saudação).';
    const tcp = svg.append('path').attr('class', 'anim flow').attr('d', `M${P.sa.x + 34},${P.sa.y + 14} L${P.sb.x - 34},${P.sb.y + 14}`).attr('stroke', C.teal).attr('stroke-width', 3).attr('fill', 'none').attr('opacity', 0);
    tcp.transition().duration(400).attr('opacity', 1);
    await type(0, 3, my); if (!ok()) return;
    cap.innerHTML = '<b>4.</b> O cliente SMTP envia a mensagem de Alice pela conexão TCP: comandos em ASCII, cada um com uma resposta numérica.';
    const t4 = type(3, 13, my);
    await end(env.transition().duration(400).attr('transform', `translate(${P.sa.x + 50},${P.sa.y + 14})`));
    await end(env.transition().duration(3000).ease(d3.easeLinear).attr('transform', `translate(${P.sb.x - 50},${P.sb.y + 14})`));
    await t4; if (!ok()) return;
    cap.innerHTML = '<b>5.</b> O servidor de Bob coloca a mensagem na caixa postal dele. A conexão é encerrada.';
    await end(env.transition().duration(600).attr('transform', `translate(${P.sb.x},253)`));
    await type(13, 15, my);
    tcp.transition().duration(400).attr('opacity', 0);
    await sleep(500); if (!ok()) return;
    cap.innerHTML = '<b>6.</b> Bob usa seu agente para <em>puxar</em> e ler a mensagem com IMAP (ou pela interface web, via HTTP).';
    const pull = svg.append('path').attr('class', 'anim').attr('d', `M${P.b.x - 40},${P.b.y + 72} L${P.sb.x + 70},${P.sb.y + 72}`).attr('fill', 'none');
    drawArrow(svg.append('g').attr('class', 'anim'), pull.attr('d'), C.violet, { label: 'FETCH (pull)', lx: (P.b.x + P.sb.x) / 2 + 15, ly: P.b.y + 92, dur: 500 });
    await sleep(700);
    await end(env.transition().duration(500).attr('transform', `translate(${P.sb.x + 50},${P.sb.y - 50})`));
    await end(env.transition().duration(1000).attr('transform', `translate(${P.b.x},${P.b.y - 50})`));
    if (!ok()) return;
    cap.innerHTML = '✓ Entregue! SMTP <b>empurra</b> (push) até o servidor de Bob; IMAP/HTTP <b>puxa</b> (pull) até o agente dele.';
    btn.disabled = false; btn.textContent = '↺ Enviar de novo';
  }
  btn.addEventListener('click', play);
}

/* =====================================================================
 * DNS
 * ===================================================================== */
const DNS_POS = {
  root: { x: 400, y: 70, l: 'raiz', lv: 0 },
  com: { x: 165, y: 200, l: '.com', lv: 1 }, org: { x: 335, y: 200, l: '.org', lv: 1 }, edu: { x: 495, y: 200, l: '.edu', lv: 1 }, br: { x: 660, y: 200, l: '.br', lv: 1 },
  yahoo: { x: 85, y: 330, l: 'yahoo.com', lv: 2, p: 'com' }, amazon: { x: 225, y: 330, l: 'amazon.com', lv: 2, p: 'com' },
  pbs: { x: 345, y: 330, l: 'pbs.org', lv: 2, p: 'org' }, umass: { x: 495, y: 330, l: 'umass.edu', lv: 2, p: 'edu' },
  nyu: { x: 610, y: 330, l: 'nyu.edu', lv: 2, p: 'edu' }, ufpe: { x: 725, y: 330, l: 'ufpe.br', lv: 2, p: 'br' },
  local: { x: 330, y: 495, l: 'DNS local', lv: 3 }, host: { x: 100, y: 495, l: 'host', lv: 4 }
};
const LV_COL = [C.gold, C.teal, C.coral, C.violet, C.ink];
function dnsTree(svg) {
  const gLinks = svg.append('g'), gLocal = svg.append('g'), gArr = svg.append('g'), gNodes = svg.append('g'), gTop = svg.append('g');
  const keys = Object.keys(DNS_POS);
  const linkData = keys.filter(k => DNS_POS[k].lv === 1).map(k => ['root', k]).concat(keys.filter(k => DNS_POS[k].p).map(k => [DNS_POS[k].p, k]));
  const links = gLinks.selectAll('line').data(linkData).join('line')
    .attr('x1', d => DNS_POS[d[0]].x).attr('y1', d => DNS_POS[d[0]].y).attr('x2', d => DNS_POS[d[1]].x).attr('y2', d => DNS_POS[d[1]].y)
    .attr('stroke', '#d3ccbd').attr('stroke-width', 2.5);
  const nodes = {};
  keys.forEach(k => {
    const p = DNS_POS[k];
    const g = gNodes.append('g').attr('transform', `translate(${p.x},${p.y})`).attr('class', 'dn lv' + p.lv);
    const w = p.lv === 4 ? 0 : Math.max(64, p.l.length * 8.5 + 24);
    if (p.lv === 4) { g.append('circle').attr('r', 30).attr('fill', C.paper); icon(g, 'laptop', C.ink); g.append('text').attr('y', 38).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('engineering.nyu.edu'); }
    else {
      g.append('rect').attr('class', 'body').attr('x', -w / 2).attr('y', -17).attr('width', w).attr('height', 34).attr('rx', 17).attr('fill', LV_COL[p.lv]);
      g.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '13px').style('fill', '#fff').text(p.l);
      if (k === 'local') g.append('text').attr('y', 34).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text('dns.nyu.edu');
    }
    nodes[k] = g;
  });
  gLocal.append('line').attr('x1', DNS_POS.host.x + 32).attr('x2', DNS_POS.local.x - 50).attr('y1', 495).attr('y2', 495).attr('stroke', '#d3ccbd').attr('stroke-width', 2.5).attr('stroke-dasharray', '5 5');
  const levelLbls = gTop.append('g');
  [['servidores raiz', 70, C.gold], ['servidores TLD', 200, C.teal], ['servidores autoritativos', 330, C.coral]].forEach(([t, y, c]) =>
    levelLbls.append('text').attr('x', 790).attr('y', y - 26).attr('text-anchor', 'end').attr('class', 'lbl-sm').style('fill', c).style('font-weight', 700).style('letter-spacing', '.06em').text(t.toUpperCase()));
  return {
    links, nodes, gArr, gTop, gLocal, levelLbls,
    grow(dur = 500) {
      keys.forEach(k => nodes[k].attr('opacity', 0));
      ['root', 'com', 'org', 'edu', 'br', 'yahoo', 'amazon', 'pbs', 'umass', 'nyu', 'ufpe'].forEach(k => {
        const lv = DNS_POS[k].lv;
        nodes[k].attr('opacity', 0).transition().delay(lv * dur).duration(dur * .8).attr('opacity', 1);
      });
      links.each(function (d) {
        const lv = DNS_POS[d[1]].lv;
        const L = Math.hypot(DNS_POS[d[1]].x - DNS_POS[d[0]].x, DNS_POS[d[1]].y - DNS_POS[d[0]].y);
        d3.select(this).attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L).transition().delay((lv - .6) * dur).duration(dur * .7).attr('stroke-dashoffset', 0);
      });
    },
    showAll() { keys.forEach(k => nodes[k].interrupt().attr('opacity', 1)); links.interrupt().attr('stroke-dasharray', null).attr('stroke-dashoffset', null); },
    focus(lv) {
      keys.forEach(k => nodes[k].interrupt().transition().duration(400).attr('opacity', lv === null || DNS_POS[k].lv === lv ? 1 : .2));
      links.interrupt().transition().duration(400).attr('opacity', lv === null ? 1 : .3);
    },
    showLocal(on) { ['local', 'host'].forEach(k => nodes[k].interrupt().transition().duration(400).attr('opacity', on ? 1 : 0)); gLocal.transition().duration(400).attr('opacity', on ? 1 : 0); },
    async hop(a, b, i, label, color, alive, dur = 750) {
      const pa = DNS_POS[a], pb = DNS_POS[b];
      const [s, e] = shrink(pa, pb, 26, 30);
      const d = curve(s, e, .14);
      const path = gArr.append('path').attr('d', d).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2.2).attr('opacity', 0);
      const dot = gArr.append('circle').attr('r', 7).attr('fill', color).attr('class', 'anim');
      await moveAlong(dot, path.node(), dur);
      dot.remove();
      if (!alive()) return;
      path.attr('opacity', .85).attr('marker-end', mk(color));
      const m = path.node().getPointAtLength(path.node().getTotalLength() / 2);
      const bg = gArr.append('g').attr('transform', `translate(${m.x},${m.y})`);
      bg.append('circle').attr('r', 11).attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 2);
      bg.append('text').attr('y', 4).attr('text-anchor', 'middle').style('font-size', '11px').style('font-weight', 700).style('fill', color).text(i);
      if (label) mtext(gArr, m.x + 14, m.y - 10, label, 'lbl-sm', 'start').style('fill', color).style('font-weight', 600);
    },
    clear() { gArr.selectAll('*').interrupt().remove(); }
  };
}
const DNS_TARGET = {
  'gaia.cs.umass.edu': { tld: 'edu', auth: 'umass', ip: '128.119.245.12' },
  'www.amazon.com': { tld: 'com', auth: 'amazon', ip: '52.94.236.248' },
  'www.ufpe.br': { tld: 'br', auth: 'ufpe', ip: '150.161.2.1' },
  'www.pbs.org': { tld: 'org', auth: 'pbs', ip: '54.225.198.196' }
};
const DNS_DELAY = { 'host-local': 2, 'local-root': 45, 'local-tld': 30, 'local-auth': 25, 'root-tld': 35, 'tld-auth': 30 };
function dnsHops(name, mode, cache) {
  const T = DNS_TARGET[name];
  const H = [];
  const q = (a, b, lbl, isResp) => H.push({ a, b, lbl, c: isResp ? C.teal : C.violet });
  q('host', 'local', `${name}?`);
  if (cache === 'full') { q('local', 'host', T.ip, true); return H; }
  if (mode === 'it') {
    if (cache !== 'tld') { q('local', 'root', `${name}?`); q('root', 'local', `pergunte a .${T.tld}`, true); }
    q('local', T.tld, `${name}?`); q(T.tld, 'local', `pergunte a ${DNS_POS[T.auth].l}`, true);
    q('local', T.auth, `${name}?`); q(T.auth, 'local', T.ip, true);
  } else {
    if (cache !== 'tld') { q('local', 'root', `${name}?`); q('root', T.tld, `${name}?`); q(T.tld, T.auth, `${name}?`); q(T.auth, T.tld, T.ip, true); q(T.tld, 'root', T.ip, true); q('root', 'local', T.ip, true); }
    else { q('local', T.tld, `${name}?`); q(T.tld, T.auth, `${name}?`); q(T.auth, T.tld, T.ip, true); q(T.tld, 'local', T.ip, true); }
  }
  q('local', 'host', T.ip, true);
  return H;
}
function hopDelay(a, b) {
  const kind = k => k === 'host' ? 'host' : k === 'local' ? 'local' : k === 'root' ? 'root' : DNS_POS[k].lv === 1 ? 'tld' : 'auth';
  const ka = kind(a), kb = kind(b);
  return DNS_DELAY[`${ka}-${kb}`] ?? DNS_DELAY[`${kb}-${ka}`] ?? 30;
}
function vizDns() {
  const svg = d3.select('#viz-dns');
  const run = runner();
  const gC = svg.append('g').attr('opacity', 0);
  const T = dnsTree(svg);
  const gCache = svg.append('g').attr('opacity', 0);
  const gList = svg.append('g');
  // cenário centralizado
  const rnd = d3.randomLcg(3);
  d3.range(46).forEach(i => {
    const a = (i / 46) * Math.PI * 2, r = 200 + rnd() * 70;
    const x = 400 + Math.cos(a) * r, y = 300 + Math.sin(a) * r * .9;
    gC.append('line').attr('x1', x).attr('y1', y).attr('x2', 400).attr('y2', 300).attr('stroke', C.coral).attr('stroke-width', 1).attr('opacity', .35).attr('class', 'flow');
    gC.append('circle').attr('cx', x).attr('cy', y).attr('r', 5).attr('fill', C.ink2);
  });
  gC.append('circle').attr('cx', 400).attr('cy', 300).attr('r', 56).attr('fill', '#fde4e1').attr('class', 'pulse');
  const cs = gC.append('g').attr('transform', 'translate(400,300) scale(1.5)'); icon(cs, 'server', C.coral);
  const probs = ['ponto único de falha', 'volume de tráfego', 'banco distante', 'manutenção'];
  probs.forEach((p, i) => {
    const g = gC.append('g').attr('transform', `translate(${[150, 650, 150, 650][i]},${[110, 110, 500, 500][i]})`);
    g.append('rect').attr('x', -90).attr('y', -16).attr('width', 180).attr('height', 32).attr('rx', 16).attr('fill', '#fff').attr('stroke', C.coral).attr('stroke-width', 2);
    g.append('text').attr('y', 5).attr('text-anchor', 'middle').style('font-weight', 600).style('font-size', '13px').style('fill', C.coral).text('✗ ' + p);
  });
  // cache
  gCache.append('rect').attr('x', 450).attr('y', 430).attr('width', 340).attr('height', 150).attr('rx', 10).attr('fill', '#fff').attr('stroke', C.violet).attr('stroke-width', 2);
  gCache.append('text').attr('x', 466).attr('y', 454).attr('class', 'lbl-sm').style('font-weight', 700).style('fill', C.violet).text('CACHE DO DNS LOCAL');
  const entries = [['edu', 'NS a.edu-servers.net', 172800], ['umass.edu', 'NS dns.umass.edu', 3600], ['gaia.cs.umass.edu', 'A 128.119.245.12', 300]];
  const ttlT = entries.map((e, i) => {
    gCache.append('text').attr('x', 466).attr('y', 482 + i * 30).attr('class', 'mono').style('font-size', '11.5px').text(`${e[0]} → ${e[1]}`);
    return gCache.append('text').attr('x', 776).attr('y', 482 + i * 30).attr('text-anchor', 'end').attr('class', 'mono').style('font-size', '11px').style('fill', C.muted);
  });
  async function query(tk, name, mode, cache) {
    T.clear();
    const hops = cache === 'umass'
      ? [{ a: 'host', b: 'local', lbl: 'www.umass.edu?', c: C.violet }, { a: 'local', b: 'umass', lbl: 'www.umass.edu?', c: C.violet }, { a: 'umass', b: 'local', lbl: '128.119.103.148', c: C.teal }, { a: 'local', b: 'host', lbl: '128.119.103.148', c: C.teal }]
      : dnsHops(name, mode, cache);
    gList.selectAll('*').remove();
    const nm = k => k === 'host' ? 'host' : k === 'local' ? 'DNS local' : k === 'root' ? 'raiz' : DNS_POS[k].l;
    for (let i = 0; i < hops.length; i++) {
      if (!run.alive(tk)) return;
      const h = hops[i];
      if (cache !== 'umass') gList.append('text').attr('x', 470).attr('y', 425 + i * 20).attr('class', 'mono').style('font-size', '11.5px').style('fill', h.c)
        .text(`${i + 1}. ${nm(h.a)} → ${nm(h.b)}: ${h.lbl}`).attr('opacity', 0).transition().duration(300).attr('opacity', 1);
      await T.hop(h.a, h.b, i + 1, null, h.c, () => run.alive(tk));
      await sleep(120);
    }
    await sleep(2200);
    if (run.alive(tk)) query(tk, name, mode, cache);
  }
  return {
    step(i) {
      const tk = run.next();
      T.clear(); gList.selectAll('*').remove();
      fadeTo(gC, i === 0 ? 1 : 0);
      fadeTo(gCache, i === 8 ? 1 : 0);
      const treeOn = i >= 1;
      T.links.interrupt().transition().duration(400).attr('opacity', treeOn ? 1 : 0);
      T.levelLbls.transition().duration(400).attr('opacity', treeOn ? 1 : 0);
      if (i === 0) { Object.values(T.nodes).forEach(n => n.interrupt().transition().duration(300).attr('opacity', 0)); T.gLocal.attr('opacity', 0); return; }
      if (i === 1) { T.links.attr('opacity', 1); T.grow(550); T.showLocal(false); return; }
      T.showAll();
      if (i >= 2 && i <= 4) { T.focus(i - 2); T.showLocal(false); return; }
      T.focus(null);
      T.showLocal(true);
      if (i === 6) query(tk, 'gaia.cs.umass.edu', 'it', 'cold');
      if (i === 7) query(tk, 'gaia.cs.umass.edu', 'rec', 'cold');
      if (i === 8) {
        query(tk, '', '', 'umass');
        const start = Date.now();
        run.add(d3.interval(() => {
          const s = Math.floor((Date.now() - start) / 1000);
          ttlT.forEach((t, k) => t.text(`TTL ${entries[k][2] - s}s`));
        }, 250));
        ttlT.forEach((t, k) => t.text(`TTL ${entries[k][2]}s`));
      }
    }
  };
}
function widgetDns() {
  const svg = d3.select('#dns-svg');
  const T = dnsTree(svg);
  const log = document.getElementById('dns-log');
  const btn = document.getElementById('dns-play');
  let mode = 'it', cache = 'cold', tok = 0;
  const nm = k => k === 'host' ? 'host' : k === 'local' ? 'DNS local' : k === 'root' ? 'raiz' : DNS_POS[k].l;
  async function play() {
    const my = ++tok;
    T.clear(); log.innerHTML = '';
    btn.disabled = true;
    const name = document.getElementById('dns-name').value;
    const hops = dnsHops(name, mode, cache);
    let total = 0;
    for (let i = 0; i < hops.length; i++) {
      if (my !== tok) return;
      const h = hops[i];
      const dl = hopDelay(h.a, h.b);
      total += dl;
      log.insertAdjacentHTML('beforeend', `<li><b>${nm(h.a)} → ${nm(h.b)}</b>: ${esc(h.lbl)} <span style="color:${C.muted}">(${dl} ms)</span></li>`);
      await T.hop(h.a, h.b, i + 1, null, h.c, () => my === tok, 380 + dl * 9);
    }
    if (my !== tok) return;
    log.insertAdjacentHTML('beforeend', `<li class="total">${hops.length} mensagens · ≈ ${total} ms para resolver ${esc(name)}</li>`);
    btn.disabled = false;
  }
  segment('#dns-mode', b => { mode = b.dataset.mode; tok++; btn.disabled = false; T.clear(); });
  segment('#dns-cache', b => { cache = b.dataset.c; tok++; btn.disabled = false; T.clear(); });
  document.getElementById('dns-name').addEventListener('change', () => { tok++; btn.disabled = false; T.clear(); });
  btn.addEventListener('click', play);
}
function rrCards() {
  const rr = [
    { t: 'A', c: C.teal, d: '<b>nome</b> é o nome do host; <b>valor</b> é o endereço IP.', ex: '(relay1.bar.foo.com, 145.37.93.126, A)' },
    { t: 'NS', c: C.gold, d: '<b>nome</b> é um domínio; <b>valor</b> é o nome do servidor autoritativo desse domínio.', ex: '(foo.com, dns.foo.com, NS)' },
    { t: 'CNAME', c: C.violet, d: '<b>nome</b> é um alias; <b>valor</b> é o nome canônico (real).', ex: '(www.ibm.com, servereast.backup2.ibm.com, CNAME)' },
    { t: 'MX', c: C.coral, d: '<b>valor</b> é o nome do servidor de e-mail associado ao <b>nome</b>.', ex: '(foo.com, mail.bar.foo.com, MX)' }
  ];
  document.getElementById('rr-grid').innerHTML = rr.map(r => `<div class="rr" style="--c:${r.c}"><div class="t">${r.t}</div><p>${r.d}</p><code>${esc(r.ex)}</code></div>`).join('');
}

/* =====================================================================
 * DASH
 * ===================================================================== */
function widgetDash() {
  const svg = d3.select('#dash-svg');
  const statsEl = document.getElementById('dash-stats');
  const btn = document.getElementById('dash-play');
  let trace = 'osc', mode = 'dash', tok = 0;
  const LADDER = [.5, 1.2, 2.5, 5];
  const TRACES = {
    osc: t => Math.max(.4, 3.3 + 2.4 * Math.sin(t / 5) + .7 * Math.sin(t * 1.3)),
    drop: t => (t < 20 ? 6.4 : t < 40 ? 1.1 : 5.6) + .3 * Math.sin(t * 2.1),
    stable: t => 4.3 + .3 * Math.sin(t * 1.1)
  };
  const DUR = 60, x = d3.scaleLinear().domain([0, DUR]).range([60, 880]);
  const y = d3.scaleLinear().domain([0, 8]).range([250, 30]);
  const yb = d3.scaleLinear().domain([0, 25]).range([400, 300]);
  function simulate() {
    const bw = TRACES[trace];
    const dt = .1, CH = 2;
    let t = 0, buf = 0, est = 2, playing = false, stalled = false, prog = 0, rate = null, dlStart = 0;
    const rateSeries = [], bufSeries = [], stalls = []; let stallStart = null, switches = 0, sumRate = 0, nChunks = 0, stallTime = 0;
    const pick = () => {
      if (mode === 'fixed') return 5;
      const f = buf < 5 ? .6 : buf > 12 ? 1 : .85;
      return [...LADDER].reverse().find(r => r <= est * f) || LADDER[0];
    };
    for (; t <= DUR + 1e-9; t += dt) {
      const b = bw(t);
      if (rate === null && buf < 25) { const r = pick(); if (rateSeries.length && r !== rateSeries[rateSeries.length - 1].r) switches++; rate = r; prog = 0; dlStart = t; }
      if (rate !== null) {
        prog += b * dt;
        if (prog >= rate * CH) { buf += CH; est = .7 * est + .3 * (rate * CH / Math.max(dt, t - dlStart + dt)); sumRate += rate; nChunks++; rateSeries.push({ t, r: rate }); rate = null; }
      }
      if (!playing && !stalled && buf >= 4) playing = true;
      if (stalled && buf >= 2) { stalled = false; playing = true; stalls.push([stallStart, t]); stallTime += t - stallStart; }
      if (playing) { buf -= dt; if (buf <= 0) { buf = 0; playing = false; stalled = true; stallStart = t; } }
      bufSeries.push({ t, b: buf });
    }
    if (stalled) { stalls.push([stallStart, DUR]); stallTime += DUR - stallStart; }
    return { rateSeries, bufSeries, stalls, switches, avg: sumRate / Math.max(1, nChunks), stallTime, bw };
  }
  function axes() {
    svg.selectAll('*').interrupt().remove();
    const ga = svg.append('g');
    ga.append('g').attr('transform', 'translate(60,0)').call(d3.axisLeft(y).ticks(4).tickFormat(d => d + ' Mbps')).call(s => s.select('.domain').remove()).call(s => s.selectAll('line').attr('x2', 820).attr('stroke', C.line)).call(s => s.selectAll('text').style('font-size', '11px').style('fill', C.muted));
    ga.append('g').attr('transform', 'translate(60,0)').call(d3.axisLeft(yb).ticks(3).tickFormat(d => d + ' s')).call(s => s.select('.domain').remove()).call(s => s.selectAll('line').attr('x2', 820).attr('stroke', C.line)).call(s => s.selectAll('text').style('font-size', '11px').style('fill', C.muted));
    ga.append('g').attr('transform', 'translate(0,410)').call(d3.axisBottom(x).ticks(6).tickFormat(d => d + ' s')).call(s => s.select('.domain').attr('stroke', C.line)).call(s => s.selectAll('text').style('font-size', '11px').style('fill', C.muted));
    ga.append('text').attr('x', 62).attr('y', 18).attr('class', 'lbl').style('font-weight', 700).text('Banda disponível vs. taxa dos blocos requisitados');
    ga.append('text').attr('x', 62).attr('y', 290).attr('class', 'lbl').style('font-weight', 700).text('Buffer do cliente (segundos de vídeo)');
    LADDER.forEach(r => ga.append('text').attr('x', 884).attr('y', y(r) + 4).attr('class', 'mono').style('font-size', '10px').style('fill', C.coral).text(r));
  }
  async function play() {
    const my = ++tok;
    btn.disabled = true;
    axes();
    const S = simulate();
    const clipId = 'dclip' + my;
    const clip = svg.append('clipPath').attr('id', clipId).append('rect').attr('x', 0).attr('y', 0).attr('height', 430).attr('width', 60);
    const g = svg.append('g').attr('clip-path', `url(#${clipId})`);
    S.stalls.forEach(([a, b]) => g.append('rect').attr('x', x(a)).attr('width', Math.max(2, x(b) - x(a))).attr('y', 300).attr('height', 100).attr('fill', C.coral).attr('opacity', .18));
    const bwPts = d3.range(0, DUR + .01, .25).map(t => [t, S.bw(t)]);
    g.append('path').attr('d', d3.area().x(d => x(d[0])).y0(250).y1(d => y(d[1])).curve(d3.curveMonotoneX)(bwPts)).attr('fill', C.teal).attr('opacity', .12);
    g.append('path').attr('d', d3.line().x(d => x(d[0])).y(d => y(d[1])).curve(d3.curveMonotoneX)(bwPts)).attr('fill', 'none').attr('stroke', C.teal).attr('stroke-width', 2);
    const rs = S.rateSeries.length ? [{ t: 0, r: S.rateSeries[0].r }, ...S.rateSeries] : [];
    g.append('path').attr('d', d3.line().x(d => x(d.t)).y(d => y(d.r)).curve(d3.curveStepBefore)(rs)).attr('fill', 'none').attr('stroke', C.coral).attr('stroke-width', 3);
    g.append('path').attr('d', d3.area().x(d => x(d.t)).y0(400).y1(d => yb(d.b))(S.bufSeries)).attr('fill', C.violet).attr('opacity', .25);
    g.append('path').attr('d', d3.line().x(d => x(d.t)).y(d => yb(d.b))(S.bufSeries)).attr('fill', 'none').attr('stroke', C.violet).attr('stroke-width', 2);
    const head = svg.append('line').attr('y1', 25).attr('y2', 405).attr('x1', 60).attr('x2', 60).attr('stroke', C.ink).attr('stroke-dasharray', '3 3');
    const leg = svg.append('g').attr('transform', 'translate(560,14)');
    [[C.teal, 'banda'], [C.coral, 'taxa do bloco'], [C.violet, 'buffer']].forEach(([c, l], i) => { leg.append('rect').attr('x', i * 105).attr('y', -6).attr('width', 16).attr('height', 5).attr('fill', c); leg.append('text').attr('x', i * 105 + 22).attr('y', 1).attr('class', 'lbl-sm').text(l); });
    const D = 7000;
    clip.transition().duration(D).ease(d3.easeLinear).attr('width', 880);
    head.transition().duration(D).ease(d3.easeLinear).attr('x1', 880).attr('x2', 880);
    await sleep(D + 100);
    if (my !== tok) return;
    head.remove();
    statsEl.innerHTML = `
      <div><span>Taxa média dos blocos</span><b>${fmt(S.avg, 1)} Mbps</b></div>
      <div><span>Travamentos</span><b style="color:${S.stalls.length ? C.coral : C.teal}">${S.stalls.length}</b></div>
      <div><span>Tempo travado</span><b>${fmt(S.stallTime, 1)} s</b></div>
      <div><span>Trocas de qualidade</span><b>${S.switches}</b></div>`;
    btn.disabled = false;
  }
  segment('#dash-trace', b => { trace = b.dataset.t; tok++; btn.disabled = false; axes(); statsEl.innerHTML = ''; });
  segment('#dash-mode', b => { mode = b.dataset.m; tok++; btn.disabled = false; axes(); statsEl.innerHTML = ''; });
  btn.addEventListener('click', play);
  axes();
  onVisible(document.getElementById('w-dash'), play);
}

/* =====================================================================
 * CDN
 * ===================================================================== */
function widgetCdn() {
  const svg = d3.select('#cdn-svg');
  const txt = document.getElementById('cdn-text');
  const rnd = d3.randomLcg(11);
  const nets = d3.range(40).map(() => ({ x: 30 + rnd() * 500, y: 30 + rnd() * 300 }));
  svg.append('rect').attr('width', 560).attr('height', 360).attr('rx', 14).attr('fill', '#f6f3ec');
  const gl = svg.append('g'), gn = svg.append('g'), gc = svg.append('g');
  gn.selectAll('circle').data(nets).join('circle').attr('cx', d => d.x).attr('cy', d => d.y).attr('r', 5).attr('fill', C.grey);
  const deep = nets.filter((d, i) => i % 2 === 0).map(d => ({ x: d.x, y: d.y, r: 9 }));
  const home = [{ x: 140, y: 100, r: 30 }, { x: 420, y: 95, r: 30 }, { x: 150, y: 265, r: 30 }, { x: 420, y: 265, r: 30 }];
  function draw(m) {
    const cl = m === 'deep' ? deep : home;
    const near = nets.map(n => { let b = cl[0], bd = 1e9; cl.forEach(c => { const d = Math.hypot(c.x - n.x, c.y - n.y); if (d < bd) { bd = d; b = c; } }); return [n, b]; });
    gl.selectAll('line').data(near).join('line').attr('stroke', C.coral).attr('stroke-width', 1.4).attr('opacity', .5)
      .attr('x1', d => d[0].x).attr('y1', d => d[0].y)
      .transition().duration(800).attr('x2', d => d[1].x).attr('y2', d => d[1].y);
    gc.selectAll('circle').data(cl).join(
      e => e.append('circle').attr('cx', 280).attr('cy', 180).attr('r', 0).attr('fill', C.coral).attr('fill-opacity', .85).attr('stroke', '#fff').attr('stroke-width', 2),
      u => u, ex => ex.transition().duration(500).attr('r', 0).remove()
    ).transition().duration(800).attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => d.r);
    txt.innerHTML = m === 'deep'
      ? '<h4>Enter deep</h4><p>Coloca clusters de servidores CDN <b>dentro</b> de muitas redes de acesso, bem perto dos usuários.</p><p>✔ baixo atraso e alta vazão<br>✘ milhares de clusters para gerenciar e manter</p><p class="hint">Usado pela Akamai: mais de 240.000 servidores em mais de 120 países (2015).</p>'
      : '<h4>Bring home</h4><p>Poucos clusters grandes (dezenas), em POPs perto das redes de acesso, geralmente em IXPs.</p><p>✔ manutenção e gerenciamento mais simples<br>✘ usuário fica mais longe: mais atraso, menos vazão</p><p class="hint">Usado pela Limelight.</p>';
  }
  segment('#cdn-mode', b => draw(b.dataset.m));
  draw('deep');
}

/* =====================================================================
 * Sockets
 * ===================================================================== */
function widgetSock() {
  const CODE = {
    udp: {
      cli: ['from socket import *', "serverName = 'hostname'", 'serverPort = 12000', 'clientSocket = socket(AF_INET, SOCK_DGRAM)', "message = input('Digite a frase em minúsculas:')", 'clientSocket.sendto(message.encode(), (serverName, serverPort))', 'modifiedMessage, serverAddress = clientSocket.recvfrom(2048)', 'print(modifiedMessage.decode())', 'clientSocket.close()'],
      srv: ['from socket import *', 'serverPort = 12000', 'serverSocket = socket(AF_INET, SOCK_DGRAM)', "serverSocket.bind(('', serverPort))", "print('O servidor está pronto para receber')", 'while True:', '    message, clientAddress = serverSocket.recvfrom(2048)', '    modifiedMessage = message.decode().upper()', '    serverSocket.sendto(modifiedMessage.encode(), clientAddress)'],
      steps: [
        { srv: [3, 4], cap: 'O servidor cria um socket UDP (<code>SOCK_DGRAM</code>) e o associa (<code>bind</code>) à porta 12000.', st: { ss: 1 } },
        { srv: [6, 7], cap: 'O servidor entra no laço e fica bloqueado em <code>recvfrom()</code>, esperando um datagrama.', st: { ss: 1, wait: 1 } },
        { cli: [4], cap: 'O cliente cria seu socket UDP. Não há conexão nem handshake: o SO escolhe uma porta de origem qualquer.', st: { ss: 1, cs: 1, wait: 1 } },
        { cli: [5], cap: 'O usuário digita a frase: “olá redes”.', st: { ss: 1, cs: 1, wait: 1, bubble: 'olá redes' } },
        { cli: [6], cap: '<code>sendto()</code> anexa <b>explicitamente</b> o endereço de destino (IP + porta 12000) a <em>cada</em> datagrama.', st: { ss: 1, cs: 1 }, anim: ['c', 's', 'olá redes', 'dest: hostname:12000'] },
        { srv: [7, 8], cap: '<code>recvfrom()</code> devolve a mensagem <em>e</em> o endereço do cliente (IP + porta de origem). O servidor converte para maiúsculas.', st: { ss: 1, cs: 1, bubbleS: 'OLÁ REDES' } },
        { srv: [9], cap: '<code>sendto()</code> responde usando o <code>clientAddress</code> recebido.', st: { ss: 1, cs: 1 }, anim: ['s', 'c', 'OLÁ REDES', 'dest: clientAddress'] },
        { cli: [7, 8], cap: 'O cliente recebe a resposta com <code>recvfrom()</code> e a imprime na tela.', st: { ss: 1, cs: 1, bubble: 'OLÁ REDES' } },
        { cli: [9], cap: 'O cliente fecha o socket. O servidor continua no laço, pronto para o próximo datagrama, de qualquer cliente.', st: { ss: 1, wait: 1 } }
      ]
    },
    tcp: {
      cli: ['from socket import *', "serverName = 'servername'", 'serverPort = 12000', 'clientSocket = socket(AF_INET, SOCK_STREAM)', 'clientSocket.connect((serverName, serverPort))', "sentence = input('Digite a frase em minúsculas:')", 'clientSocket.send(sentence.encode())', 'modifiedSentence = clientSocket.recv(1024)', "print('Do servidor:', modifiedSentence.decode())", 'clientSocket.close()'],
      srv: ['from socket import *', 'serverPort = 12000', 'serverSocket = socket(AF_INET, SOCK_STREAM)', "serverSocket.bind(('', serverPort))", 'serverSocket.listen(1)', "print('O servidor está pronto para receber')", 'while True:', '    connectionSocket, addr = serverSocket.accept()', '    sentence = connectionSocket.recv(1024).decode()', '    capitalizedSentence = sentence.upper()', '    connectionSocket.send(capitalizedSentence.encode())', '    connectionSocket.close()'],
      steps: [
        { srv: [3, 4, 5], cap: 'O servidor cria o <b>socket de boas-vindas</b>, faz <code>bind</code> na porta 12000 e <code>listen()</code>: agora ele aceita pedidos de conexão.', st: { ss: 1 } },
        { srv: [7, 8], cap: '<code>accept()</code> bloqueia, esperando algum cliente “bater na porta”.', st: { ss: 1, wait: 1 } },
        { cli: [4, 5], cap: 'O cliente cria um socket TCP e chama <code>connect()</code>: acontece o <b>handshake de três vias</b> do TCP com o socket de boas-vindas.', st: { ss: 1, cs: 1, wait: 1 }, hs: true },
        { srv: [8], cap: '<code>accept()</code> retorna um <b>novo socket</b> (<code>connectionSocket</code>) dedicado a este cliente. O de boas-vindas continua livre para outros.', st: { ss: 1, cs: 1, conn: 1, pipe: 1 } },
        { cli: [6, 7], cap: 'O cliente envia bytes pelo fluxo. Não precisa indicar destino: a conexão já sabe quem está do outro lado.', st: { ss: 1, cs: 1, conn: 1, pipe: 1, bubble: 'olá redes' }, anim: ['c', 'k', 'olá redes', 'fluxo de bytes'] },
        { srv: [9, 10, 11], cap: 'O servidor lê do <code>connectionSocket</code>, converte para maiúsculas e envia de volta.', st: { ss: 1, cs: 1, conn: 1, pipe: 1, bubbleS: 'OLÁ REDES' }, anim: ['k', 'c', 'OLÁ REDES', ''] },
        { cli: [8, 9], cap: 'O cliente recebe com <code>recv()</code> e imprime.', st: { ss: 1, cs: 1, conn: 1, pipe: 1, bubble: 'OLÁ REDES' } },
        { cli: [10], srv: [12], cap: 'Ambos fecham a conexão. O socket de boas-vindas segue escutando: para 2 clientes simultâneos, o servidor teria <b>3 sockets</b>.', st: { ss: 1, wait: 1 } }
      ]
    }
  };
  const svg = d3.select('#sock-svg');
  const cli = document.getElementById('code-cli'), srv = document.getElementById('code-srv');
  const cap = document.getElementById('sock-caption'), lbl = document.getElementById('sock-step');
  let proto = 'udp', idx = 0;
  // cena base
  svg.append('rect').attr('x', 6).attr('y', 30).attr('width', 92).attr('height', 380).attr('rx', 12).attr('fill', '#f6f3ec');
  svg.append('rect').attr('x', 202).attr('y', 30).attr('width', 92).attr('height', 380).attr('rx', 12).attr('fill', '#f6f3ec');
  svg.append('text').attr('x', 52).attr('y', 20).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '13px').text('cliente');
  svg.append('text').attr('x', 248).attr('y', 20).attr('text-anchor', 'middle').style('font-weight', 700).style('font-size', '13px').text('servidor');
  [[52, 'processo'], [248, 'processo']].forEach(([x, t]) => {
    svg.append('rect').attr('x', x - 38).attr('y', 50).attr('width', 76).attr('height', 40).attr('rx', 20).attr('fill', C.teal);
    svg.append('text').attr('x', x).attr('y', 74).attr('text-anchor', 'middle').style('fill', '#fff').style('font-size', '12px').style('font-weight', 600).text(t);
  });
  const sockEl = (x, y, label, col = C.gold) => {
    const g = svg.append('g').attr('opacity', 0);
    g.append('rect').attr('x', x - 13).attr('y', y - 20).attr('width', 26).attr('height', 40).attr('rx', 3).attr('fill', col);
    g.append('circle').attr('cx', x + (x < 150 ? 7 : -7)).attr('cy', y).attr('r', 2.5).attr('fill', '#fff');
    mtext(g, x < 150 ? x - 4 : x + 4, y + 36, label, 'lbl-sm', 'middle').style('font-size', '10px');
    return g;
  };
  const cs = sockEl(98, 170, 'socket'), ss = sockEl(202, 170, ['boas-', 'vindas']), conn = sockEl(202, 300, ['conexão'], C.coral);
  const pipe = svg.append('path').attr('d', 'M112,170 C150,170 150,300 188,300').attr('stroke', C.coral).attr('stroke-width', 10).attr('fill', 'none').attr('opacity', 0).attr('stroke-linecap', 'round');
  const waitT = svg.append('text').attr('x', 248).attr('y', 120).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.muted).text('⏳ bloqueado…').attr('opacity', 0);
  const bub = svg.append('g').attr('opacity', 0), bubS = svg.append('g').attr('opacity', 0);
  [[bub, 52], [bubS, 248]].forEach(([g, x]) => { g.append('rect').attr('x', x - 44).attr('y', 365).attr('width', 88).attr('height', 26).attr('rx', 13).attr('fill', '#fff').attr('stroke', C.ink2); g.append('text').attr('x', x).attr('y', 383).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px'); });
  const gA = svg.append('g');
  function code(pre, lines, on) {
    pre.innerHTML = lines.map((l, i) => `<span class="ln${on.includes(i + 1) ? ' on' : ''}"><i>${i + 1}</i>${esc(l)}</span>`).join('');
  }
  async function render() {
    const P = CODE[proto], s = P.steps[idx];
    code(cli, P.cli, s.cli || []); code(srv, P.srv, s.srv || []);
    cap.innerHTML = s.cap; lbl.textContent = `passo ${idx + 1} de ${P.steps.length}`;
    document.getElementById('sock-prev').disabled = idx === 0;
    document.getElementById('sock-next').disabled = idx === P.steps.length - 1;
    const st = s.st;
    fadeTo(cs, st.cs ? 1 : 0, 300); fadeTo(ss, st.ss ? 1 : 0, 300);
    fadeTo(conn, st.conn ? 1 : 0, 300); fadeTo(pipe, st.pipe ? .35 : 0, 300);
    fadeTo(waitT, st.wait ? 1 : 0, 300);
    bub.select('text').text(st.bubble || ''); fadeTo(bub, st.bubble ? 1 : 0, 300);
    bubS.select('text').text(st.bubbleS || ''); fadeTo(bubS, st.bubbleS ? 1 : 0, 300);
    gA.selectAll('*').interrupt().remove();
    const pos = { c: { x: 112, y: 170 }, s: { x: 188, y: 170 }, k: { x: 188, y: 300 } };
    if (s.hs) {
      const ys = [150, 175, 200];
      ['SYN', 'SYN-ACK', 'ACK'].forEach((t, i) => {
        const [a, b] = i === 1 ? [pos.s, pos.c] : [pos.c, pos.s];
        drawArrow(gA, `M${a.x},${ys[i]} L${b.x},${ys[i]}`, C.muted, { delay: i * 500, dur: 400, label: t, lx: 150, ly: ys[i] - 4, cls: 'lbl-sm' });
      });
    }
    if (s.anim) {
      const [a, b, t, sub] = s.anim;
      const d = a === 'c' && b === 's' ? 'M112,170 L188,170' : a === 's' ? 'M188,170 L112,170' : a === 'c' ? 'M112,170 C150,170 150,300 188,300' : 'M188,300 C150,300 150,170 112,170';
      const path = gA.append('path').attr('d', d).attr('fill', 'none');
      const pk = gA.append('g');
      pk.append('rect').attr('x', -34).attr('y', -12).attr('width', 68).attr('height', 24).attr('rx', 5).attr('fill', proto === 'udp' ? C.violet : C.coral);
      pk.append('text').attr('y', 4).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '10px').style('fill', '#fff').text(t);
      if (sub) gA.append('text').attr('x', 150).attr('y', proto === 'udp' ? 215 : 345).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('font-size', '10px').text(sub);
      await moveAlong(pk, path.node(), 1400);
    }
  }
  segment('#sock-proto', b => { proto = b.dataset.p; idx = 0; render(); });
  document.getElementById('sock-next').addEventListener('click', () => { idx = Math.min(idx + 1, CODE[proto].steps.length - 1); render(); });
  document.getElementById('sock-prev').addEventListener('click', () => { idx = Math.max(idx - 1, 0); render(); });
  render();
}

/* =====================================================================
 * Quiz
 * ===================================================================== */
function quiz() {
  const Q = [
    { q: 'Um pacote chegou ao host 189.24.29.107. O que o sistema operacional usa para decidir qual processo deve recebê-lo?', o: ['O endereço MAC', 'O número de porta', 'O nome de domínio', 'O PID do processo'], a: 1, e: 'O IP leva o pacote até o host; dentro dele, o número de porta (ex.: 443) identifica o socket e, portanto, o processo. O PID é interno ao sistema e não viaja na rede.' },
    { q: 'Na URL https://redes-aplicacao.r0b14.com/index.html#cache, qual parte NÃO é enviada ao servidor?', o: ['redes-aplicacao', '/index.html', '#cache', 'https'], a: 2, e: 'O fragmento (#cache) fica só no navegador. O caminho vai na linha de requisição (GET /index.html) e o nome vai no cabeçalho Host.' },
    { q: 'Qual frase descreve melhor a relação entre socket e API?', o: ['São a mesma coisa', 'O socket é oferecido por meio de uma API do sistema operacional (socket, connect, send, recv)', 'API só existe na Web', 'O socket é um tipo de servidor'], a: 1, e: 'A API de sockets é o conjunto de funções que o SO oferece; o socket é a “porta” criada por ela, pela qual o processo envia e recebe mensagens.' },
    { q: 'Uma página tem um HTML base e 10 imagens pequenas. Usando HTTP não persistente, sem conexões paralelas, quantos RTTs são necessários (ignorando transmissão)?', o: ['3', '11', '22', '12'], a: 2, e: 'Cada um dos 11 objetos (HTML + 10 imagens) precisa de 2 RTT (abrir TCP + requisição/resposta): 11 × 2 = 22 RTT.' },
    { q: 'No exemplo do cache com taxa de acerto de 0,4, qual é a utilização do enlace de acesso de 1,54 Mbps?', o: ['0,97', '0,58', '0,40', '0,0097'], a: 1, e: 'Só 60% do tráfego passa pelo enlace: 0,6 × 1,50 = 0,9 Mbps; 0,9 / 1,54 ≈ 0,58. Isso dá atraso de fila baixo e atraso médio ≈ 1,2 s.' },
    { q: 'Em uma consulta DNS iterativa, quem contata sucessivamente a raiz, o TLD e o servidor autoritativo?', o: ['O host solicitante', 'O servidor raiz', 'O servidor DNS local', 'O servidor TLD'], a: 2, e: 'Na iterativa, cada servidor responde “pergunte a fulano”, e é o DNS local quem faz cada nova consulta. Na recursiva a responsabilidade é repassada adiante.' },
    { q: 'Qual problema o HTTP/2 ataca ao dividir objetos em quadros e intercalá-los?', o: ['Falta de criptografia', 'Bloqueio de cabeça de fila (HOL) no nível do HTTP', 'Perda de pacotes no TCP', 'Ausência de estado'], a: 1, e: 'Com FCFS, objetos pequenos esperam atrás de objetos grandes. Intercalar quadros reduz esse atraso. A perda no TCP ainda bloqueia tudo, e é isso que o HTTP/3 + QUIC resolve.' },
    { q: 'Comparando SMTP e HTTP, qual afirmação está correta?', o: ['Ambos são protocolos pull', 'SMTP é push e HTTP é pull', 'SMTP é pull e HTTP é push', 'SMTP usa UDP'], a: 1, e: 'O cliente SMTP empurra a mensagem até o servidor; no HTTP o cliente puxa os objetos. O SMTP usa TCP na porta 25.' },
    { q: 'Um servidor TCP em Python atende 2 clientes ao mesmo tempo. Quantos sockets ele tem abertos?', o: ['1', '2', '3', '4'], a: 2, e: '1 socket de boas-vindas (listen/accept) + 1 connectionSocket por cliente = 3.' },
    { q: 'Que tipo de registro DNS mapeia um domínio para o nome do seu servidor de e-mail?', o: ['A', 'NS', 'CNAME', 'MX'], a: 3, e: 'MX: o valor é o nome do servidor de e-mail associado ao nome. Ex.: (foo.com, mail.bar.foo.com, MX).' },
    { q: 'No DASH, quem decide qual taxa de codificação pedir para cada bloco?', o: ['O servidor de vídeo', 'O cliente', 'O servidor DNS', 'O roteador de borda'], a: 1, e: 'A inteligência fica no cliente: ele estima a banda e escolhe quando, em que taxa e de qual servidor buscar cada bloco, consultando o manifesto.' }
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
function progress() {
  const bar = document.getElementById('progress');
  const f = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; };
  window.addEventListener('scroll', f, { passive: true }); f();
}
function init() {
  // cada parte isolada: um erro numa visualização não derruba as outras
  const safe = (name, fn) => { try { return fn(); } catch (e) { console.error('[' + name + ']', e); } };
  safe('progress', progress);
  safe('hero', hero);
  const makers = { fundamentos: vizFundamentos, principios: vizPrincipios, http: vizHttp, cookies: vizCookies, dns: vizDns };
  document.querySelectorAll('.scrolly').forEach(s => {
    const viz = safe('viz-' + s.dataset.viz, () => makers[s.dataset.viz] && makers[s.dataset.viz]());
    if (viz) safe('scrolly-' + s.dataset.viz, () => setupScrolly(s, viz));
  });
  [widgetUrl, glossary, reveal, widgetRtt, widgetMsg, widgetCache, widgetHol, widgetMail,
   widgetDns, rrCards, widgetDash, widgetCdn, widgetSock, quiz].forEach(f => safe(f.name, f));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
