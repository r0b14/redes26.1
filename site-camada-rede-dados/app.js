/* A Camada de Rede: Plano de Dados (Cap. 4) · ESTILO 2
 * Depende de base.js (kit do estilo 2) e de d3. */
(() => {
'use strict';

/* =====================================================================
 * HERO: uma faixa de rede com datagramas atravessando roteadores
 * ===================================================================== */
function hero() {
  const svg = d3.select('#hero-viz');
  const R = [[150, 95], [300, 55], [300, 140], [450, 95], [600, 55], [600, 140], [740, 95]];
  const L = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [1, 2], [4, 5]];
  const gl = svg.append('g'), gn = svg.append('g'), gp = svg.append('g');
  gl.selectAll('line').data(L).join('line').attr('x1', d => R[d[0]][0]).attr('y1', d => R[d[0]][1]).attr('x2', d => R[d[1]][0]).attr('y2', d => R[d[1]][1]).attr('stroke', C.ink).attr('stroke-width', 2).attr('opacity', .35);
  gl.append('line').attr('x1', 40).attr('y1', 95).attr('x2', 150).attr('y2', 95).attr('stroke', C.ink).attr('stroke-width', 2).attr('opacity', .35);
  gl.append('line').attr('x1', 740).attr('y1', 95).attr('x2', 830).attr('y2', 95).attr('stroke', C.ink).attr('stroke-width', 2).attr('opacity', .35);
  icon(gn.append('g').attr('transform', 'translate(28,95)'), 'host', C.blue, .9);
  icon(gn.append('g').attr('transform', 'translate(838,95)'), 'host', C.pink, .9);
  const nodes = R.map(([x, y]) => { const g = gn.append('g').attr('transform', `translate(${x},${y})`); icon(g, 'router', C.blue, .85); return g; });
  const paths = [[0, 1, 3, 4, 6], [0, 2, 3, 5, 6], [0, 1, 2, 3, 5, 6], [0, 2, 3, 4, 6]];
  async function loop() {
    let k = 0;
    while (true) {
      if (document.hidden) { await sleep(800); continue; }
      const pth = paths[k++ % paths.length];
      const pts = [[40, 95], ...pth.map(i => R[i]), [830, 95]];
      const p = gp.append('g').attr('transform', `translate(40,95)`);
      packet(p, { w: 26, h: 14, color: k % 2 ? C.pink : C.gold });
      for (let i = 1; i < pts.length; i++) {
        await travel(p, [pts[i - 1], pts[i]], 3);
        const ri = pth[i - 1];
        if (ri !== undefined && i < pts.length - 1) nodes[ri].select('ellipse:nth-of-type(2)').attr('fill', C.pink).transition().duration(500).attr('fill', C.blue);
      }
      p.remove();
      await sleep(RM ? 3000 : 250);
    }
  }
  loop();
}

/* =====================================================================
 * PARTE 1 · rede: encaminhamento, roteamento, planos de dados e controle
 * ===================================================================== */
function vizNet() {
  const svg = d3.select('#viz-net');
  const run = runner();
  const N = [
    { id: 'A', x: 50, y: 300, k: 'host' }, { id: 'B', x: 750, y: 300, k: 'host' },
    { id: 'r1', x: 170, y: 300 }, { id: 'r2', x: 290, y: 175 }, { id: 'r3', x: 310, y: 420 },
    { id: 'r4', x: 470, y: 180 }, { id: 'r5', x: 490, y: 410 }, { id: 'r6', x: 630, y: 300 }
  ];
  const byId = Object.fromEntries(N.map(n => [n.id, n]));
  N.forEach(n => { n.px = n.x; n.py = 380 + (n.y - 175) * .5; if (n.k) n.py = 410; });
  const E = [['A', 'r1'], ['r1', 'r2'], ['r1', 'r3'], ['r2', 'r4'], ['r2', 'r3'], ['r3', 'r5'], ['r4', 'r6'], ['r4', 'r5'], ['r5', 'r6'], ['r6', 'B']];
  const PATH = ['A', 'r1', 'r2', 'r4', 'r6', 'B'];
  let mode = 'flat';
  const P = n => mode === 'flat' ? [n.x, n.y] : [n.px, n.py];

  const gBand = svg.append('g').attr('opacity', 0);
  const gLinks = svg.append('g'), gRoute = svg.append('g'), gNodes = svg.append('g'), gCtl = svg.append('g'), gTop = svg.append('g'), gAnim = svg.append('g');
  const gFwd = svg.append('g').attr('opacity', 0);

  /* faixas dos planos */
  gBand.append('rect').attr('x', 10).attr('y', 30).attr('width', 780).attr('height', 230).attr('fill', C.blueL).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5');
  gBand.append('rect').attr('x', 10).attr('y', 300).attr('width', 780).attr('height', 230).attr('fill', C.pinkL).attr('stroke', C.ink).attr('stroke-width', 2);
  gBand.append('text').attr('x', 26).attr('y', 54).attr('class', 'cap').text('PLANO DE CONTROLE · software · milissegundos');
  gBand.append('text').attr('x', 26).attr('y', 324).attr('class', 'cap').text('PLANO DE DADOS · hardware · nanossegundos');
  const bandNote = mtext(gBand, 400, 140, ['aqui rodam os algoritmos de roteamento,', 'que calculam as tabelas de encaminhamento'], 'lbl').style('font-weight', 700);

  const links = gLinks.selectAll('line').data(E).join('line').attr('stroke', C.ink).attr('stroke-width', 2.4).attr('opacity', .55);
  const nodes = gNodes.selectAll('g').data(N).join('g').each(function (n) {
    const g = d3.select(this);
    if (n.k) { icon(g, 'host', n.id === 'A' ? C.blue : C.pink, 1.05); g.append('text').attr('y', 36).attr('text-anchor', 'middle').attr('class', 'lbl').text(n.id === 'A' ? 'origem' : 'destino'); }
    else icon(g, 'router', C.blue, 1.05);
  });
  function place(dur = 0) {
    nodes.transition().duration(dur).attr('transform', n => `translate(${P(n)})`);
    links.transition().duration(dur).attr('x1', e => P(byId[e[0]])[0]).attr('y1', e => P(byId[e[0]])[1]).attr('x2', e => P(byId[e[1]])[0]).attr('y2', e => P(byId[e[1]])[1]);
  }
  place();
  const routers = N.filter(n => !n.k);
  const flash = (id, c = C.pink) => nodes.filter(n => n.id === id).select('ellipse:nth-of-type(2)').interrupt().attr('fill', c).transition().duration(700).attr('fill', C.blue);

  /* passo 1: o roteador por dentro */
  const fx = 400, fy = 300;
  gFwd.append('rect').attr('x', 40).attr('y', 60).attr('width', 720).attr('height', 450).attr('fill', C.panel).attr('stroke', C.ink).attr('stroke-width', 2.5);
  gFwd.append('text').attr('x', 60).attr('y', 90).attr('class', 'cap').text('dentro de um roteador');
  gFwd.append('line').attr('x1', 80).attr('y1', fy).attr('x2', fx - 40).attr('y2', fy).attr('stroke', C.ink).attr('stroke-width', 3);
  gFwd.append('text').attr('x', 90).attr('y', fy - 12).attr('class', 'lbl-sm').text('enlace de entrada');
  const outs = [[700, 170, '1'], [700, 300, '2'], [700, 430, '3']];
  outs.forEach(([x, y, l]) => {
    gFwd.append('line').attr('x1', fx + 40).attr('y1', fy).attr('x2', x).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 3).attr('class', 'out' + l);
    const b = gFwd.append('g').attr('transform', `translate(${x + 18},${y})`);
    b.append('circle').attr('r', 15).attr('fill', C.paper).attr('stroke', C.ink).attr('stroke-width', 2).attr('class', 'oc' + l);
    b.append('text').attr('y', 5).attr('text-anchor', 'middle').attr('class', 'ttl').text(l);
  });
  icon(gFwd.append('g').attr('transform', `translate(${fx},${fy})`), 'router', C.blue, 1.8);
  const tbl = gFwd.append('g').attr('transform', 'translate(300,110)');
  tbl.append('rect').attr('width', 200).attr('height', 128).attr('fill', '#fff').attr('stroke', C.ink).attr('stroke-width', 2);
  tbl.append('text').attr('x', 100).attr('y', -8).attr('text-anchor', 'middle').attr('class', 'cap').text('tabela de encaminhamento');
  tbl.append('text').attr('x', 14).attr('y', 22).attr('class', 'cap').style('font-size', '10px').text('valor no cabeçalho');
  tbl.append('text').attr('x', 186).attr('y', 22).attr('text-anchor', 'end').attr('class', 'cap').style('font-size', '10px').text('saída');
  const rowsT = [['0100', '3'], ['0101', '2'], ['0111', '2'], ['1001', '1']];
  const rowSel = rowsT.map(([v, o], i) => {
    const r = tbl.append('g').attr('transform', `translate(0,${34 + i * 23})`);
    r.append('rect').attr('x', 3).attr('width', 194).attr('height', 21).attr('fill', 'transparent').attr('class', 'bg');
    r.append('text').attr('x', 14).attr('y', 15).attr('class', 'mono').style('font-size', '13px').text(v);
    r.append('text').attr('x', 186).attr('y', 15).attr('text-anchor', 'end').attr('class', 'mono').style('font-size', '13px').style('font-weight', 600).text(o);
    return r;
  });
  const fNote = gFwd.append('text').attr('x', 400).attr('y', 485).attr('text-anchor', 'middle').attr('class', 'lbl');
  async function fwdLoop(tk) {
    const seq = [['0111', 2], ['1001', 0], ['0100', 3], ['0111', 2]];
    let k = 0;
    while (run.alive(tk)) {
      const [hdr, ] = seq[k % seq.length]; k++;
      const ri = rowsT.findIndex(r => r[0] === hdr), out = rowsT[ri][1];
      rowSel.forEach(r => r.select('.bg').attr('fill', 'transparent'));
      fNote.text('');
      const p = gAnim.append('g').attr('transform', `translate(80,${fy})`);
      packet(p, { w: 58, h: 22, color: C.gold, label: hdr });
      await travel(p, [[80, fy], [fx - 50, fy]], 3.4);
      if (!run.alive(tk)) return;
      rowSel[ri].select('.bg').attr('fill', C.pink);
      fNote.text(`cabeçalho ${hdr} → casa com a linha ${ri + 1} → saída ${out}`);
      annotArrow(gAnim, fx - 50, fy - 20, 300, 34 + ri * 23 + 120, { color: C.pinkD, seed: k, bend: .2 }).attr('opacity', .9);
      await sleep(RM ? 300 : 1100);
      if (!run.alive(tk)) return;
      gAnim.selectAll('.rough').remove();
      const [ox, oy] = outs[+out - 1];
      await travel(p, [[fx - 50, fy], [fx + 40, fy], [ox, oy]], 2.6);
      gFwd.select('.oc' + out).attr('fill', C.pink).transition().duration(700).attr('fill', C.paper);
      p.remove();
      await sleep(500);
    }
  }

  /* passo 0 / 2: datagrama percorre o caminho */
  async function pathLoop(tk, showRoute) {
    while (run.alive(tk)) {
      const p = gAnim.append('g').attr('transform', `translate(${P(byId.A)})`);
      packet(p, { w: 28, h: 16 });
      for (let i = 1; i < PATH.length; i++) {
        await travel(p, [P(byId[PATH[i - 1]]), P(byId[PATH[i]])], 3);
        if (!run.alive(tk)) { p.remove(); return; }
        if (i < PATH.length - 1) {
          flash(PATH[i]);
          if (!showRoute) {
            const t = gAnim.append('text').attr('x', P(byId[PATH[i]])[0]).attr('y', P(byId[PATH[i]])[1] - 26).attr('text-anchor', 'middle').attr('class', 'lbl-sm halo').style('fill', C.pinkD).text('lê o cabeçalho');
            t.transition().delay(600).duration(400).attr('opacity', 0).remove();
          }
          await sleep(RM ? 0 : 280);
        }
      }
      p.remove();
      await sleep(900);
    }
  }
  function drawRoute() {
    gRoute.selectAll('*').remove();
    const line = d3.line().curve(d3.curveLinear);
    const pth = gRoute.append('path').attr('d', line(PATH.map(id => P(byId[id])))).attr('fill', 'none').attr('stroke', C.pink).attr('stroke-width', 11).attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round').attr('opacity', .55);
    drawIn(pth, 1400);
    const t = gRoute.append('g').attr('opacity', 0);
    mtext(t, 395, 70, ['ROTEAMENTO: o trajeto inteiro,', 'calculado de antemão'], 'cap').style('fill', C.pinkD);
    annotArrow(t, 420, 98, 455, 160, { color: C.pinkD, seed: 11 });
    mtext(t, 640, 500, ['ENCAMINHAMENTO: a saída', 'escolhida em cada trevo'], 'cap');
    annotArrow(t, 640, 480, 632, 330, { color: C.ink, seed: 4, bend: -.15 });
    t.transition().delay(900).duration(500).attr('opacity', 1);
  }

  /* passos 4 e 5: plano de controle */
  function perRouter() {
    gCtl.selectAll('*').remove();
    const g = gCtl.append('g').attr('opacity', 0);
    const CP = { r1: [130, 160], r2: [255, 100], r3: [350, 215], r4: [455, 100], r5: [550, 215], r6: [680, 160] };
    const pos = routers.map(n => CP[n.id]);
    const pairs = [[0, 1], [0, 2], [1, 3], [1, 2], [2, 4], [3, 5], [3, 4], [4, 5]];
    pairs.forEach(([a, b]) => g.append('line').attr('x1', pos[a][0]).attr('y1', pos[a][1]).attr('x2', pos[b][0]).attr('y2', pos[b][1]).attr('stroke', C.blueD).attr('stroke-width', 2).attr('class', 'flow'));
    routers.forEach((n, i) => {
      g.append('line').attr('x1', pos[i][0]).attr('y1', pos[i][1] + 14).attr('x2', n.px).attr('y2', n.py - 18).attr('stroke', C.ink).attr('stroke-width', 1.6).attr('stroke-dasharray', '3 3');
      box(g, pos[i][0] - 34, pos[i][1] - 14, 68, 28, { fill: C.blue, label: 'algoritmo', cls: 'lbl-sm' });
    });
    g.transition().duration(600).attr('opacity', 1);
  }
  function sdn(tk) {
    gCtl.selectAll('*').remove();
    const g = gCtl.append('g').attr('opacity', 0);
    const cx = 400, cy = 95;
    const ctl = g.append('g').attr('transform', `translate(${cx},${cy})`);
    ctl.append('rect').attr('x', -110).attr('y', -26).attr('width', 220).attr('height', 52).attr('fill', C.ink);
    ctl.append('text').attr('y', 6).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', '#fff').text('controlador remoto');
    routers.forEach(n => {
      const ay = n.py - 52;
      g.append('line').attr('x1', cx).attr('y1', cy + 26).attr('x2', n.px).attr('y2', ay - 10).attr('stroke', C.blueD).attr('stroke-width', 1.8).attr('class', 'flow');
      box(g, n.px - 17, ay - 10, 34, 22, { fill: C.blue, label: 'CA', cls: 'lbl-sm' });
    });
    g.transition().duration(600).attr('opacity', 1);
    (async () => {
      await sleep(700);
      while (run.alive(tk)) {
        for (const n of routers) {
          if (!run.alive(tk)) return;
          const t = gAnim.append('g').attr('transform', `translate(${cx},${cy + 26})`);
          t.append('rect').attr('x', -9).attr('y', -7).attr('width', 18).attr('height', 14).attr('fill', '#fff').attr('stroke', C.ink).attr('stroke-width', 1.6);
          t.append('path').attr('d', 'M-6,-2 H6 M-6,2 H6').attr('stroke', C.ink).attr('stroke-width', 1);
          await end(t.transition().duration(RM ? 0 : 650).ease(d3.easeCubicInOut).attr('transform', `translate(${n.px},${n.py - 22})`));
          t.remove(); flash(n.id, C.gold);
        }
        await sleep(1200);
      }
    })();
  }

  return {
    step(i) {
      const tk = run.next();
      gAnim.selectAll('*').interrupt().remove();
      const plane = i >= 3;
      if ((mode === 'plane') !== plane) { mode = plane ? 'plane' : 'flat'; place(700); }
      fadeTo(gBand, plane ? 1 : 0); bandNote.transition().duration(300).attr('opacity', i === 3 ? 1 : 0);
      fadeTo(gFwd, i === 1 ? 1 : 0);
      [gLinks, gNodes].forEach(g => fadeTo(g, i === 1 ? .12 : 1));
      if (i !== 2) gRoute.selectAll('*').remove();
      if (i < 4) gCtl.selectAll('*').remove();
      if (i === 0) pathLoop(tk, false);
      if (i === 1) fwdLoop(tk);
      if (i === 2) { drawRoute(); pathLoop(tk, true); }
      if (i === 3) setTimeout(() => run.alive(tk) && pathLoop(tk, true), 700);
      if (i === 4) { setTimeout(() => run.alive(tk) && perRouter(), 300); }
      if (i === 5) setTimeout(() => run.alive(tk) && sdn(tk), 300);
    }
  };
}

/* =====================================================================
 * PARTE 2 · dentro do roteador
 * ===================================================================== */
function vizRouter() {
  const svg = d3.select('#viz-router');
  const run = runner();
  const L = {};
  ['arch', 'inp', 'mem', 'bus', 'xbar', 'hol', 'outq'].forEach(k => { L[k] = svg.append('g').attr('opacity', 0); });
  const gA = svg.append('g');

  /* 0 · arquitetura */
  const A = L.arch;
  A.append('rect').attr('x', 20).attr('y', 30).attr('width', 760).attr('height', 120).attr('fill', C.blueL).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5');
  A.append('rect').attr('x', 20).attr('y', 170).attr('width', 760).attr('height', 360).attr('fill', C.pinkL).attr('stroke', C.ink).attr('stroke-width', 2);
  A.append('text').attr('x', 34).attr('y', 52).attr('class', 'cap').text('plano de controle · software · ms');
  A.append('text').attr('x', 34).attr('y', 192).attr('class', 'cap').text('plano de dados · hardware · ns');
  box(A, 300, 70, 200, 56, { fill: C.blue, label: 'processador de roteamento', sub: 'roteamento, gerência' });
  box(A, 300, 220, 200, 280, { fill: C.paper, label: 'elemento de comutação', sub: 'alta velocidade' });
  const ys = [250, 350, 450];
  ys.forEach(y => {
    box(A, 60, y - 25, 160, 50, { fill: '#fff', label: 'porta de entrada', cls: 'lbl-sm' });
    box(A, 580, y - 25, 160, 50, { fill: '#fff', label: 'porta de saída', cls: 'lbl-sm' });
    A.append('line').attr('x1', 24).attr('x2', 60).attr('y1', y).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 3);
    A.append('line').attr('x1', 740).attr('x2', 776).attr('y1', y).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 3).attr('marker-end', mk(C.ink));
  });
  A.append('path').attr('d', 'M400,126 V220').attr('stroke', C.blueD).attr('stroke-width', 2).attr('stroke-dasharray', '4 4').attr('marker-end', mk(C.blueD));
  async function archLoop(tk) {
    while (run.alive(tk)) {
      const i = Math.floor(Math.random() * 3), o = Math.floor(Math.random() * 3);
      const p = gA.append('g').attr('transform', `translate(24,${ys[i]})`);
      packet(p, { w: 24, h: 14, color: [C.pink, C.gold, C.blue][o] });
      await travel(p, [[24, ys[i]], [220, ys[i]], [300, ys[i]], [500, ys[o]], [580, ys[o]], [776, ys[o]]], 1.6);
      p.remove();
    }
  }

  /* 1 · porta de entrada */
  const I = L.inp;
  const st = [['terminação', 'de linha', 'física: recebe bits'], ['protocolo de', 'enlace', 'ex.: Ethernet'], ['consulta,', 'encaminhamento', 'tabela na porta'], ['fila', '', 'espera a comutação']];
  st.forEach(([a, b, s], k) => {
    const x = 30 + k * 160;
    const g = I.append('g').attr('transform', `translate(${x},220)`);
    g.append('rect').attr('width', 140).attr('height', 110).attr('fill', k === 2 ? C.gold : k === 3 ? '#fff' : C.paper).attr('stroke', C.ink).attr('stroke-width', 2.4);
    mtext(g, 70, 44, b ? [a, b] : [a], 'lbl').style('font-weight', 800);
    g.append('text').attr('x', 70).attr('y', 132).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(s);
    if (k < 3) I.append('line').attr('x1', x + 140).attr('x2', x + 160).attr('y1', 275).attr('y2', 275).attr('stroke', C.ink).attr('stroke-width', 2.4).attr('marker-end', mk(C.ink));
  });
  box(I, 680, 200, 100, 150, { fill: C.paper, label: 'comutação', cls: 'lbl-sm' });
  I.append('line').attr('x1', 650).attr('x2', 680).attr('y1', 275).attr('y2', 275).attr('stroke', C.ink).attr('stroke-width', 2.4).attr('marker-end', mk(C.ink));
  mtext(I, 410, 110, ['“casa e age”: consulta a porta de saída', 'na tabela guardada na própria porta'], 'lbl').style('font-weight', 700);
  annotArrow(I, 410, 130, 400, 212, { color: C.pinkD, seed: 9 });
  mtext(I, 400, 440, ['meta: processar na velocidade da linha;', 'se chega mais rápido que a comutação, forma fila'], 'lbl');
  const qCells = d3.range(5).map(k => I.append('rect').attr('x', 630 - 12 - k * 22).attr('y', 287).attr('width', 18).attr('height', 26).attr('fill', C.pink).attr('stroke', C.ink).attr('stroke-width', 1.5).attr('opacity', 0));
  async function inpLoop(tk) {
    let q = 0, t = 0;
    while (run.alive(tk)) {
      t++;
      const p = gA.append('g').attr('transform', 'translate(30,196)');
      packet(p, { w: 22, h: 12, color: C.pink });
      p.transition().duration(RM ? 0 : 1300).ease(d3.easeLinear).attr('transform', 'translate(600,196)').remove();
      await sleep(450);
      if (t % 4 !== 0 && q < 5) q++; else if (q > 0) q--;
      if (t % 2 === 0 && q > 0) q--;
      qCells.forEach((c, k) => c.attr('opacity', k < q ? 1 : 0));
    }
  }

  /* 2 · memória */
  const M = L.mem;
  M.append('line').attr('x1', 80).attr('x2', 720).attr('y1', 360).attr('y2', 360).attr('stroke', C.ink).attr('stroke-width', 6);
  M.append('text').attr('x', 400).attr('y', 385).attr('text-anchor', 'middle').attr('class', 'cap').text('barramento do sistema');
  box(M, 80, 410, 150, 60, { fill: '#fff', label: 'porta de entrada', sub: 'ex.: Ethernet' });
  box(M, 570, 410, 150, 60, { fill: '#fff', label: 'porta de saída', sub: 'ex.: Ethernet' });
  box(M, 320, 160, 160, 90, { fill: C.blue, label: 'memória', sub: 'controlada pela CPU' });
  [155, 400, 645].forEach(x => M.append('line').attr('x1', x).attr('x2', x).attr('y1', x === 400 ? 250 : 410).attr('y2', 360).attr('stroke', C.ink).attr('stroke-width', 3));
  const memCount = M.append('text').attr('x', 400).attr('y', 110).attr('text-anchor', 'middle').attr('class', 'ttl');
  async function memLoop(tk) {
    while (run.alive(tk)) {
      memCount.text('travessias do barramento: 0').style('fill', C.ink);
      const p = gA.append('g').attr('transform', 'translate(155,430)');
      packet(p, { color: C.gold });
      await travel(p, [[155, 430], [155, 360], [400, 360], [400, 205]], 2.4);
      if (!run.alive(tk)) return;
      memCount.text('travessias do barramento: 1');
      await sleep(500);
      await travel(p, [[400, 205], [400, 360], [645, 360], [645, 430]], 2.4);
      memCount.text('travessias do barramento: 2 (limite: banda da memória)').style('fill', C.pinkD);
      p.remove(); await sleep(1300);
    }
  }

  /* 3 · barramento */
  const B = L.bus;
  B.append('rect').attr('x', 385).attr('y', 100).attr('width', 30).attr('height', 380).attr('fill', C.paper).attr('stroke', C.ink).attr('stroke-width', 2.4);
  B.append('text').attr('transform', 'translate(372,290) rotate(-90)').attr('text-anchor', 'middle').attr('class', 'cap').text('barramento compartilhado');
  const by = [150, 290, 430];
  by.forEach(y => {
    box(B, 80, y - 24, 150, 48, { fill: '#fff', label: 'entrada', cls: 'lbl-sm' });
    box(B, 570, y - 24, 150, 48, { fill: '#fff', label: 'saída', cls: 'lbl-sm' });
    B.append('line').attr('x1', 230).attr('x2', 385).attr('y1', y).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 2);
    B.append('line').attr('x1', 415).attr('x2', 570).attr('y1', y).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 2);
  });
  const busNote = B.append('text').attr('x', 400).attr('y', 70).attr('text-anchor', 'middle').attr('class', 'ttl');
  async function busLoop(tk) {
    const waits = by.map((y, k) => { const p = gA.append('g').attr('transform', `translate(200,${y})`); packet(p, { color: [C.pink, C.gold, C.blue][k] }); return p; });
    let k = 0;
    while (run.alive(tk)) {
      const i = k % 3, o = (k + 1) % 3; k++;
      busNote.text(`vez da entrada ${i + 1}; as outras esperam`);
      waits.forEach((w, j) => w.select('rect').attr('stroke-width', j === i ? 2 : 2).attr('opacity', 1));
      await travel(waits[i], [[200, by[i]], [400, by[i]], [400, by[o]], [600, by[o]]], 1.8);
      if (!run.alive(tk)) return;
      waits[i].attr('transform', `translate(200,${by[i]})`);
      await sleep(300);
    }
  }

  /* 4 · barra cruzada */
  const X = L.xbar;
  const xr = [180, 280, 380], xc = [420, 520, 620];
  xr.forEach((y, i) => {
    box(X, 40, y - 22, 120, 44, { fill: '#fff', label: `entrada ${i + 1}`, cls: 'lbl-sm' });
    X.append('line').attr('x1', 160).attr('x2', 680).attr('y1', y).attr('y2', y).attr('stroke', C.ink).attr('stroke-width', 2.4);
  });
  xc.forEach((x, j) => {
    X.append('line').attr('x1', x).attr('x2', x).attr('y1', 140).attr('y2', 450).attr('stroke', C.ink).attr('stroke-width', 2.4);
    box(X, x - 50, 450, 100, 40, { fill: '#fff', label: `saída ${j + 1}`, cls: 'lbl-sm' });
  });
  const xp = [];
  xr.forEach((y, i) => xc.forEach((x, j) => { xp.push(X.append('circle').attr('cx', x).attr('cy', y).attr('r', 8).attr('fill', C.paper).attr('stroke', C.ink).attr('stroke-width', 2).datum([i, j])); }));
  mtext(X, 400, 80, ['barra cruzada 3×3: cada ponto de cruzamento', 'liga uma entrada a uma saída'], 'lbl').style('font-weight', 700);
  async function xbarLoop(tk) {
    const perms = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1]];
    let k = 0;
    while (run.alive(tk)) {
      const pm = perms[k++ % perms.length];
      xp.forEach(c => { const [i, j] = c.datum(); c.attr('fill', pm[i] === j ? C.pink : C.paper); });
      const ps = xr.map((y, i) => { const p = gA.append('g').attr('transform', `translate(160,${y})`); packet(p, { color: [C.pink, C.gold, C.blue][i], w: 26, h: 14 }); return p; });
      await Promise.all(ps.map((p, i) => travel(p, [[160, xr[i]], [xc[pm[i]], xr[i]], [xc[pm[i]], 470]], 2.2)));
      ps.forEach(p => p.remove());
      if (!run.alive(tk)) return;
      await sleep(500);
    }
  }

  /* 5 · fila na entrada, HOL */
  const H = L.hol;
  const hy = [150, 290, 430], hcol = [C.pink, C.gold, C.blue];
  hy.forEach((y, i) => {
    H.append('rect').attr('x', 60).attr('y', y - 22).attr('width', 200).attr('height', 44).attr('fill', '#fff').attr('stroke', C.ink).attr('stroke-width', 2.2);
    H.append('text').attr('x', 60).attr('y', y - 30).attr('class', 'lbl-sm').text(`fila da entrada ${i + 1}`);
    box(H, 600, y - 22, 140, 44, { fill: '#fff', label: `saída ${i + 1}`, cls: 'lbl-sm' }).select('rect').attr('stroke', hcol[i]).attr('stroke-width', 3.5);
  });
  box(H, 320, 110, 200, 360, { fill: C.paper, label: 'comutação', cls: 'lbl-sm' });
  const holNote = H.append('g');
  async function holLoop(tk) {
    while (run.alive(tk)) {
      holNote.selectAll('*').remove();
      /* filas: entrada1 [rosa], entrada3 [rosa, azul] */
      const mkP = (i, k, c) => { const p = gA.append('g').attr('transform', `translate(${236 - k * 40},${hy[i]})`); packet(p, { color: c, w: 32 }); return p; };
      const a = mkP(0, 0, C.pink), b = mkP(2, 0, C.pink), c = mkP(2, 1, C.blue), d = mkP(1, 0, C.gold);
      await sleep(900);
      if (!run.alive(tk)) return;
      holNote.append('text').attr('x', 420).attr('y', 95).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', C.pinkD).text('dois rosas querem a saída 1: só um passa');
      await Promise.all([travel(a, [[236, hy[0]], [670, hy[0]]], 1.8), travel(d, [[236, hy[1]], [670, hy[1]]], 1.8)]);
      a.remove(); d.remove();
      if (!run.alive(tk)) return;
      holNote.append('text').attr('x', 236).attr('y', hy[2] + 44).attr('text-anchor', 'middle').attr('class', 'lbl').style('fill', C.pinkD).style('font-weight', 800).text('bloqueado');
      await sleep(700);
      holNote.selectAll('text').filter((_, i) => i === 0).remove();
      holNote.append('text').attr('x', 420).attr('y', 95).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', C.blueD).text('o azul espera, embora a saída 3 esteja livre');
      annotArrow(holNote, 120, hy[2] - 60, 192, hy[2] - 14, { color: C.blueD, seed: 3, bend: -.3 });
      holNote.append('text').attr('x', 110).attr('y', hy[2] - 66).attr('text-anchor', 'middle').attr('class', 'cap').style('fill', C.blueD).text('bloqueio HOL');
      await sleep(2000);
      if (!run.alive(tk)) return;
      await travel(b, [[236, hy[2]], [400, hy[2]], [400, hy[0]], [670, hy[0]]], 1.6); b.remove();
      await travel(c, [[196, hy[2]], [670, hy[2]]], 1.6); c.remove();
      await sleep(1200);
    }
  }

  /* 6 · fila na saída */
  const O = L.outq;
  box(O, 60, 120, 160, 330, { fill: C.paper, label: 'comutação', sub: 'taxa N·R' });
  O.append('rect').attr('x', 300).attr('y', 260).attr('width', 260).attr('height', 50).attr('fill', '#fff').attr('stroke', C.ink).attr('stroke-width', 2.4);
  O.append('text').attr('x', 430).attr('y', 250).attr('text-anchor', 'middle').attr('class', 'cap').text('buffer da porta de saída');
  O.append('line').attr('x1', 560).attr('x2', 770).attr('y1', 285).attr('y2', 285).attr('stroke', C.ink).attr('stroke-width', 3).attr('marker-end', mk(C.ink));
  O.append('text').attr('x', 680).attr('y', 272).attr('text-anchor', 'middle').attr('class', 'ttl').text('R');
  O.append('line').attr('x1', 220).attr('x2', 300).attr('y1', 285).attr('y2', 285).attr('stroke', C.ink).attr('stroke-width', 3);
  const oCells = d3.range(10).map(k => O.append('rect').attr('x', 560 - 24 - k * 25).attr('y', 266).attr('width', 20).attr('height', 38).attr('fill', C.gold).attr('stroke', C.ink).attr('stroke-width', 1.4).attr('opacity', 0));
  const oNote = O.append('text').attr('x', 430).attr('y', 370).attr('text-anchor', 'middle').attr('class', 'ttl');
  const oSched = O.append('g');
  box(oSched, 330, 420, 200, 50, { fill: C.blue, label: 'escalonador', sub: 'quem sai primeiro?' });
  O.append('path').attr('d', 'M430,420 V316').attr('stroke', C.blueD).attr('stroke-width', 2).attr('stroke-dasharray', '4 4').attr('marker-end', mk(C.blueD));
  async function outLoop(tk) {
    let q = 0, t = 0;
    while (run.alive(tk)) {
      t++;
      const burst = t % 6 < 3 ? 2 : 0;
      for (let b = 0; b < burst; b++) {
        if (q >= 10) {
          const x = gA.append('text').attr('x', 300).attr('y', 250).attr('text-anchor', 'middle').style('font-weight', 900).style('font-size', '22px').style('fill', C.pinkD).text('✗');
          x.transition().duration(700).attr('y', 220).attr('opacity', 0).remove();
          oNote.text('buffer cheio: pacote descartado!').style('fill', C.pinkD);
        } else q++;
      }
      await sleep(RM ? 600 : 420);
      if (q > 0 && t % 2 === 0) {
        q--;
        const p = gA.append('g').attr('transform', 'translate(570,285)'); packet(p, { color: C.gold, w: 22, h: 14 });
        p.transition().duration(700).ease(d3.easeLinear).attr('transform', 'translate(770,285)').remove();
      }
      if (q < 10 && t % 6 === 5) oNote.text(q > 6 ? 'a fila cresce: mais atraso' : '').style('fill', C.ink);
      oCells.forEach((c, k) => c.attr('opacity', k < q ? 1 : 0));
    }
  }

  const keys = ['arch', 'inp', 'mem', 'bus', 'xbar', 'hol', 'outq'];
  const loops = [archLoop, inpLoop, memLoop, busLoop, xbarLoop, holLoop, outLoop];
  return {
    step(i) {
      const tk = run.next();
      gA.selectAll('*').interrupt().remove();
      keys.forEach((k, j) => fadeTo(L[k], j === i ? 1 : 0, 350));
      setTimeout(() => run.alive(tk) && loops[i](tk), 350);
    }
  };
}

/* =====================================================================
 * utilidades de endereço
 * ===================================================================== */
const ipToInt = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const o = m.slice(1).map(Number); if (o.some(v => v > 255)) return null; return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3]; };
const intToIp = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
const bitsOf = n => d3.range(32).map(i => (n >>> (31 - i)) & 1);
const maskOf = x => x === 0 ? 0 : ((0xffffffff << (32 - x)) >>> 0);

/* =====================================================================
 * widget: maior prefixo
 * ===================================================================== */
function widgetLpm() {
  const ROWS = [
    { p: '11001000000101110001', len: 21, iface: 0 },
    { p: '110010000001011100011000', len: 24, iface: 1 },
    { p: '110010000001011100011', len: 21, iface: 2 },
    { p: '', len: 0, iface: 3, other: true }
  ];
  ROWS[0].p = '110010000001011100010';
  const inp = $('lpm-ip'), bitsEl = $('lpm-bits'), tb = document.querySelector('#lpm-tbl tbody'), out = $('lpm-out');
  let addr = ipToInt(inp.value);
  function cellHtml(rowBits, len, dst) {
    let miss = -1;
    for (let i = 0; i < len; i++) if (+rowBits[i] !== dst[i]) { miss = i; break; }
    return { miss, html: d3.range(32).map(i => {
      const cls = i >= len ? 'x' : (miss === -1 || i < miss) ? 'm' : i === miss ? 'miss' : 'x';
      const ch = i >= len ? '*' : rowBits[i];
      return `<span class="bit ${cls}${i % 8 === 7 && i < 31 ? ' oct-end' : ''}">${ch}</span>`;
    }).join('') };
  }
  function render() {
    const dst = bitsOf(addr);
    bitsEl.innerHTML = dst.map((b, i) => `<button class="bit${i % 8 === 7 && i < 31 ? ' oct-end' : ''}" data-i="${i}" title="bit ${i}">${b}</button>`).join('');
    bitsEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { addr = (addr ^ (1 << (31 - +b.dataset.i))) >>> 0; inp.value = intToIp(addr); inp.classList.remove('bad'); render(); }));
    let best = -1, bestLen = -1;
    const res = ROWS.map((r, k) => {
      if (r.other) return { k, ok: true, len: 0 };
      const c = cellHtml(r.p, r.len, dst);
      const ok = c.miss === -1;
      if (ok && r.len > bestLen) { best = k; bestLen = r.len; }
      return { k, ok, c, len: r.len };
    });
    if (best === -1) best = 3;
    tb.innerHTML = ROWS.map((r, k) => {
      const R = res[k];
      const cls = k === best ? 'best' : R.ok && !r.other ? 'hit' : 'dim';
      const bitsCell = r.other ? '<i>caso contrário (padrão)</i>' : `<div class="bits" style="font-size:.66rem">${R.c.html}</div>`;
      const m = r.other ? 'qualquer' : R.ok ? `<b>${r.len} de ${r.len}</b> ✓` : `falha no bit ${R.c.miss}`;
      return `<tr class="${cls}"><td>${bitsCell}</td><td>${m}</td><td><b>${r.iface}</b></td></tr>`;
    }).join('');
    const hits = res.filter(r => r.ok && !ROWS[r.k].other).length;
    out.innerHTML = best === 3 ? `<b>${intToIp(addr)}</b> não casa com nenhum prefixo: vai para a interface padrão <b>3</b>.`
      : `<b>${intToIp(addr)}</b> casa com ${hits} prefixo${hits > 1 ? 's' : ''}. ${hits > 1 ? `O mais longo (${bestLen} bits) vence:` : 'Saída:'} <b class="c-pink">interface ${ROWS[best].iface}</b>.`;
  }
  inp.addEventListener('input', () => { const v = ipToInt(inp.value); inp.classList.toggle('bad', v === null); if (v !== null) { addr = v; render(); } });
  segment('#lpm-ex', b => { inp.value = b.dataset.ip; addr = ipToInt(b.dataset.ip); inp.classList.remove('bad'); render(); });
  render();
}

/* =====================================================================
 * widget: tamanho do buffer
 * ===================================================================== */
function widgetBuf() {
  const CS = [[1e8, '100 Mbps'], [1e9, '1 Gbps'], [1e10, '10 Gbps'], [4e10, '40 Gbps'], [1e11, '100 Gbps']];
  const svg = d3.select('#buf-svg');
  const fmtB = b => { const by = b / 8; return by >= 1e9 ? fmt(by / 1e9, 2) + ' GB' : by >= 1e6 ? fmt(by / 1e6, by >= 1e8 ? 0 : 1) + ' MB' : by >= 1e3 ? fmt(by / 1e3, 1) + ' kB' : fmtInt(by) + ' B'; };
  const fmtBits = b => b >= 1e9 ? fmt(b / 1e9, 2) + ' Gbit' : b >= 1e6 ? fmt(b / 1e6, 1) + ' Mbit' : fmt(b / 1e3, 1) + ' kbit';
  const g = svg.append('g');
  function upd() {
    const [c, cl] = CS[+$('buf-c').value], rtt = +$('buf-rtt').value / 1000, n = Math.round(Math.pow(10, +$('buf-n').value));
    $('buf-c-o').textContent = cl; $('buf-rtt-o').textContent = $('buf-rtt').value + ' ms'; $('buf-n-o').textContent = fmtInt(n);
    const a = rtt * c, b = a / Math.sqrt(n);
    const W = 420, sx = d3.scaleLinear().domain([0, a]).range([0, W]);
    g.selectAll('*').remove();
    [[a, 'RTT · C', C.pink, 30], [b, 'RTT · C / √N', C.blue, 92]].forEach(([v, l, col, y]) => {
      g.append('text').attr('x', 0).attr('y', y + 20).attr('class', 'lbl').style('font-weight', 800).text(l);
      g.append('rect').attr('x', 120).attr('y', y).attr('width', W).attr('height', 30).attr('fill', '#fff').attr('stroke', C.ink).attr('stroke-width', 2);
      g.append('rect').attr('x', 120).attr('y', y).attr('height', 30).attr('fill', col).attr('stroke', C.ink).attr('stroke-width', 2).attr('width', 0).transition().duration(500).attr('width', Math.max(2, sx(v)));
      g.append('text').attr('x', 120 + Math.max(sx(v), 2) + 8 > 120 + W - 90 ? 128 : 120 + Math.max(sx(v), 2) + 8).attr('y', y + 20).attr('class', 'mono').style('font-size', '12px').style('font-weight', 500).text(`${fmtBits(v)} = ${fmtB(v)}`);
    });
    $('buf-cap').innerHTML = `Pela regra clássica, um enlace de ${cl} com RTT de ${$('buf-rtt').value} ms precisa de <b>${fmtB(a)}</b> de buffer. Com ${fmtInt(n)} fluxos, a regra nova pede só <b>${fmtB(b)}</b> (${fmt(100 / Math.sqrt(n), n > 100 ? 2 : 1)}%). Buffer cheio = até ${fmt(rtt * 1000 / (n > 1 ? Math.sqrt(n) : 1), 1)} ms de atraso de fila em vez de ${fmt(rtt * 1000, 0)} ms.`;
  }
  ['buf-c', 'buf-rtt', 'buf-n'].forEach(id => $(id).addEventListener('input', upd));
  upd();
}

/* =====================================================================
 * widget: escalonador (arrastar chegadas, clicar troca classe)
 * ===================================================================== */
function widgetSched() {
  const svg = d3.select('#sch-svg');
  const COL = [C.pink, C.blue, C.gold], NAME = ['rosa', 'azul', 'amarela'];
  const BOOK = [[0.3, 0], [1.0, 1], [1.5, 0], [2.4, 1], [3.6, 0], [3.9, 2], [4.2, 2], [4.4, 0], [4.7, 1], [5.0, 2], [5.3, 0], [5.6, 1]];
  let P, pol = 'fcfs';
  const reset = () => { P = BOOK.map(([t, c], i) => ({ id: i + 1, t, c })); };
  const rand = () => { let t = 0; P = d3.range(12).map(i => { t += Math.random() * .9; return { id: i + 1, t: Math.min(11, t), c: Math.floor(Math.random() * 3) }; }); };
  reset();
  const x0 = 60, W = 800, sx = d3.scaleLinear().domain([0, 16]).range([x0, x0 + W]);
  const yA = 92, yD = 262;
  svg.append('text').attr('x', 10).attr('y', 18).attr('class', 'cap').text('chegadas (arraste · clique troca a classe)');
  svg.append('text').attr('x', 10).attr('y', yD - 34).attr('class', 'cap').text('partidas pelo enlace');
  [yA, yD].forEach(y => {
    const g = svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${y + 20})`).call(d3.axisBottom(sx).ticks(16).tickSize(4));
    g.selectAll('.tick text').attr('class', 'lbl-sm');
  });
  svg.append('text').attr('x', x0 + W).attr('y', yD + 52).attr('text-anchor', 'end').attr('class', 'cap').text('tempo (unidades de transmissão)');
  const gLinks = svg.append('g'), gDep = svg.append('g'), gArr = svg.append('g');
  function simulate() {
    const w = [0, 1, 2].map(k => +$('sch-w' + k).value);
    const pk = P.map(p => ({ ...p })).sort((a, b) => a.t - b.t);
    const done = [];
    let t = 0, rrLast = -1, V = 0; const Flast = [0, 0, 0];
    let ai = 0; const q = [];
    const admit = upTo => { while (ai < pk.length && pk[ai].t <= upTo + 1e-9) { const p = pk[ai++]; p.F = Math.max(Flast[p.c], V) + 1 / w[p.c]; Flast[p.c] = p.F; q.push(p); } };
    while (done.length < pk.length) {
      admit(t);
      if (!q.length) { t = pk[ai].t; continue; }
      let pick;
      if (pol === 'fcfs') pick = q.reduce((a, b) => b.t < a.t ? b : a);
      else if (pol === 'prio') pick = q.reduce((a, b) => (b.c < a.c || (b.c === a.c && b.t < a.t)) ? b : a);
      else if (pol === 'rr') {
        for (let k = 1; k <= 3; k++) { const c = (rrLast + k) % 3; const cand = q.filter(p => p.c === c); if (cand.length) { pick = cand.reduce((a, b) => b.t < a.t ? b : a); rrLast = c; break; } }
      } else pick = q.reduce((a, b) => (b.F < a.F - 1e-9 || (Math.abs(b.F - a.F) < 1e-9 && b.t < a.t)) ? b : a);
      q.splice(q.indexOf(pick), 1);
      pick.s = t; V = pick.F || V; t += 1;
      done.push(pick);
    }
    return done;
  }
  function draw(anim = true) {
    const done = simulate();
    const D = anim ? 450 : 0;
    const byId = Object.fromEntries(done.map(p => [p.id, p]));
    gLinks.selectAll('path').data(done, d => d.id).join('path').attr('fill', 'none').attr('stroke', d => COL[d.c]).attr('stroke-width', 1.4).attr('opacity', .7)
      .transition().duration(D).attr('d', d => `M${sx(d.t)},${yA + 14} C${sx(d.t)},${(yA + yD) / 2} ${sx(d.s + .5)},${(yA + yD) / 2} ${sx(d.s + .5)},${yD - 12}`);
    const dep = gDep.selectAll('g').data(done, d => d.id).join(en => { const g = en.append('g'); g.append('rect').attr('y', -12).attr('height', 24).attr('stroke', C.ink).attr('stroke-width', 2); g.append('text').attr('y', 5).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 800); return g; });
    dep.select('rect').attr('fill', d => COL[d.c]).attr('width', sx(1) - sx(0) - 2).attr('x', 1);
    dep.select('text').attr('x', (sx(1) - sx(0)) / 2).text(d => d.id);
    dep.transition().duration(D).attr('transform', d => `translate(${sx(d.s)},${yD})`);
    const arr = gArr.selectAll('g').data(P, d => d.id).join(en => {
      const g = en.append('g').attr('class', 'click');
      g.append('rect').attr('x', -11).attr('y', -12).attr('width', 22).attr('height', 24).attr('stroke', C.ink).attr('stroke-width', 2);
      g.append('text').attr('y', 5).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 800);
      return g;
    });
    const lane = {}; const lastX = [-99, -99, -99];
    [...P].sort((a, b) => a.t - b.t).forEach(d => { const x = sx(d.t); let l = 0; while (l < 2 && x - lastX[l] < 24) l++; lane[d.id] = l; lastX[l] = x; });
    arr.attr('transform', d => `translate(${sx(d.t)},${yA - lane[d.id] * 27})`);
    arr.select('rect').attr('fill', d => COL[d.c]);
    arr.select('text').text(d => d.id);
    arr.call(d3.drag().on('start', function (e, d) { d._m = 0; d3.select(this).raise(); }).on('drag', function (e, d) {
      d._m += Math.abs(e.dx); d.t = Math.max(0, Math.min(12, sx.invert(e.x)));
      draw(false);
    }).on('end', function (e, d) { if (d._m < 3) { d.c = (d.c + 1) % 3; } draw(true); }));
    const delay = [0, 1, 2].map(c => { const ps = done.filter(p => p.c === c); return ps.length ? d3.mean(ps, p => p.s + 1 - p.t) : null; });
    const order = done.map(p => p.id).join(' · ');
    const nm = { fcfs: 'FCFS', prio: 'Prioridade (rosa > azul > amarela)', rr: 'Round robin', wfq: 'WFQ' }[pol];
    $('sch-cap').innerHTML = `<b>${nm}</b>: ordem de saída ${order}. Atraso médio (espera + transmissão): ${[0, 1, 2].map(c => delay[c] === null ? '' : `<b style="color:${c === 2 ? '#b07c00' : COL[c] === C.pink ? C.pinkD : C.blueD}">${NAME[c]} ${fmt(delay[c], 1)}</b>`).filter(Boolean).join(' · ')}.`;
  }
  segment('#sch-pol', b => { pol = b.dataset.p; $('sch-wrow').hidden = pol !== 'wfq'; draw(); });
  [0, 1, 2].forEach(k => { const s = $('sch-w' + k); const f = () => { $('sch-w' + k + '-o').textContent = s.value; }; s.addEventListener('input', () => { f(); draw(); }); f(); });
  $('sch-rand').addEventListener('click', () => { rand(); draw(); });
  $('sch-reset').addEventListener('click', () => { reset(); draw(); });
  draw(false);
}

/* =====================================================================
 * widget genérico: cabeçalho clicável (32 colunas)
 * ===================================================================== */
function headerWidget(rootId, infoId, rows, info) {
  const root = $(rootId), side = $(infoId);
  rows.forEach(row => row.forEach(f => {
    const b = document.createElement('button');
    b.className = 'hc ' + (f.c || '') + (f.tall ? ' tall' : '');
    b.style.gridColumn = `span ${f.w}`;
    b.innerHTML = `<b>${f.l}</b>${f.v ? `<i>${f.v}</i>` : ''}`;
    b.addEventListener('click', () => {
      root.querySelectorAll('.hc').forEach(x => x.classList.toggle('on', x === b));
      const [t, d] = info[f.f];
      side.innerHTML = `<h5>${t}</h5><p>${d}</p>`;
    });
    root.appendChild(b);
  }));
}
function widgetIpHeader() {
  headerWidget('iph-hdr', 'iph-info', [
    [{ f: 'ver', l: 'versão', w: 4, v: '4' }, { f: 'hl', l: 'compr. cab.', w: 4, v: '5' }, { f: 'tos', l: 'tipo de serviço', w: 8, c: 'gold' }, { f: 'len', l: 'comprimento total', w: 16, v: '1500' }],
    [{ f: 'id', l: 'identificador (16 bits)', w: 16, v: '0x6b3a', c: 'blue' }, { f: 'flg', l: 'flags', w: 3, c: 'blue' }, { f: 'off', l: 'deslocamento', w: 13, v: '0', c: 'blue' }],
    [{ f: 'ttl', l: 'TTL', w: 8, v: '64', c: 'pink' }, { f: 'proto', l: 'protocolo', w: 8, v: '6 (TCP)' }, { f: 'ck', l: 'checksum do cabeçalho', w: 16 }],
    [{ f: 'src', l: 'endereço IP de origem (32 bits)', w: 32, v: '223.1.1.1', c: 'pink' }],
    [{ f: 'dst', l: 'endereço IP de destino (32 bits)', w: 32, v: '223.1.3.27', c: 'pink' }],
    [{ f: 'opt', l: 'opções (se houver)', w: 32 }],
    [{ f: 'data', l: 'dados (tamanho variável): em geral um segmento TCP ou UDP', w: 32, tall: true, c: 'blue' }]
  ], {
    ver: ['Versão', 'O número da versão do IP: 4 aqui. Diz ao roteador como interpretar o resto do cabeçalho.'],
    hl: ['Comprimento do cabeçalho', 'Em palavras de 32 bits. Sem opções, vale 5 (20 bytes).'],
    tos: ['Tipo de serviço', 'Os 6 primeiros bits são o <b>Diffserv</b>, para classes de tratamento; os 2 últimos são o <b>ECN</b>, a marcação de congestionamento que vimos no Capítulo 3.'],
    len: ['Comprimento total', 'Tamanho do datagrama inteiro, em bytes. Máximo de 64 KB; na prática, 1500 bytes ou menos.'],
    id: ['Identificador', 'Todos os fragmentos de um mesmo datagrama carregam o mesmo identificador, para o destino saber o que remontar junto.'],
    flg: ['Flags', 'Uma delas indica “há mais fragmentos depois deste”. O último fragmento tem a flag em 0.'],
    off: ['Deslocamento do fragmento', 'Onde este fragmento começa dentro do datagrama original, em unidades de 8 bytes.'],
    ttl: ['TTL (tempo de vida)', 'O número máximo de saltos restantes. <b>Cada roteador decrementa</b>; ao chegar a zero, o datagrama é descartado. Isso evita datagramas circulando para sempre num laço.'],
    proto: ['Protocolo da camada superior', 'Para quem entregar a carga no destino: 6 = TCP, 17 = UDP. É a demultiplexação da camada de rede.'],
    ck: ['Checksum do cabeçalho', 'Protege só o cabeçalho e precisa ser recalculado em cada roteador, porque o TTL muda. O IPv6 o eliminou.'],
    src: ['Endereço de origem', 'O endereço IP de 32 bits da interface que enviou o datagrama.'],
    dst: ['Endereço de destino', 'O endereço IP de 32 bits do destino. É o campo que o roteador consulta no encaminhamento baseado em destino.'],
    opt: ['Opções', 'Raras. Exemplos: carimbo de tempo, registrar a rota percorrida. Por causa delas o cabeçalho tem tamanho variável.'],
    data: ['Dados', 'A carga útil: normalmente um segmento TCP ou UDP, mas também mensagens ICMP. 20 bytes de TCP + 20 de IP = 40 bytes de cabeçalho por pacote.']
  });
}
function widgetV6Header() {
  headerWidget('v6-hdr', 'v6-info', [
    [{ f: 'ver', l: 'ver', w: 4, v: '6' }, { f: 'pri', l: 'prioridade', w: 8, c: 'gold' }, { f: 'flow', l: 'rótulo de fluxo', w: 20, c: 'gold' }],
    [{ f: 'plen', l: 'compr. da carga', w: 16 }, { f: 'nh', l: 'próx. cabeçalho', w: 8 }, { f: 'hop', l: 'limite de saltos', w: 8, c: 'pink' }],
    [{ f: 'src', l: 'endereço de origem (128 bits)', w: 32, tall: true, c: 'pink', v: '2001:db8::1' }],
    [{ f: 'dst', l: 'endereço de destino (128 bits)', w: 32, tall: true, c: 'pink', v: '2001:db8:a::7' }],
    [{ f: 'data', l: 'dados', w: 32, c: 'blue' }],
    [{ f: 'gck', l: 'checksum', w: 10, c: 'gone' }, { f: 'gfr', l: 'fragmentação', w: 12, c: 'gone' }, { f: 'gopt', l: 'opções', w: 10, c: 'gone' }]
  ], {
    ver: ['Versão', '6.'],
    pri: ['Prioridade (classe de tráfego)', 'Identifica a prioridade entre datagramas de um fluxo.'],
    flow: ['Rótulo de fluxo', 'Identifica datagramas do mesmo “fluxo”, para que recebam o mesmo tratamento. O próprio conceito de fluxo não é bem definido.'],
    plen: ['Comprimento da carga', 'Tamanho dos dados depois do cabeçalho fixo de 40 bytes.'],
    nh: ['Próximo cabeçalho', 'Diz o que vem depois: TCP, UDP ou um cabeçalho de extensão. É assim que as antigas opções voltam, fora do cabeçalho fixo.'],
    hop: ['Limite de saltos', 'O equivalente ao TTL: cada roteador decrementa.'],
    src: ['Endereço de origem', '<b>128 bits</b>: 2<sup>128</sup> ≈ 3,4·10<sup>38</sup> endereços. Escrito em hexadecimal, em grupos de 16 bits separados por dois-pontos.'],
    dst: ['Endereço de destino', '128 bits, como a origem.'],
    data: ['Dados', 'A carga útil.'],
    gck: ['Sem checksum', '<b>Removido</b> no IPv6, para acelerar os roteadores: o enlace e o transporte já verificam erros.'],
    gfr: ['Sem fragmentação no caminho', '<b>Removida</b>: roteadores IPv6 não fragmentam. Datagrama grande demais é descartado e a origem recebe um aviso ICMPv6 “pacote grande demais”.'],
    gopt: ['Sem opções', '<b>Removidas</b> do cabeçalho fixo: viram cabeçalhos de extensão indicados pelo “próximo cabeçalho”.']
  });
}

/* =====================================================================
 * widget: fronteira do CIDR (arrastar)
 * ===================================================================== */
function widgetCidr() {
  const svg = d3.select('#cidr-svg'), inp = $('cidr-ip');
  let addr = ipToInt('200.23.16.0'), x = 23;
  const X0 = 38, CW = 24.5, GAP = 9;
  const bx = i => X0 + i * CW + Math.floor(i / 8) * GAP;
  const yB = 70, yM = 150;
  const gOct = svg.append('g'), gBits = svg.append('g'), gMask = svg.append('g');
  svg.append('text').attr('x', 0).attr('y', yB + 21).attr('class', 'cap').style('font-size', '9.5px').text('end.');
  svg.append('text').attr('x', 0).attr('y', yM + 19).attr('class', 'cap').style('font-size', '9.5px').text('másc.');
  const cells = d3.range(32).map(i => {
    const g = gBits.append('g').attr('transform', `translate(${bx(i)},${yB})`);
    g.append('rect').attr('width', CW - 3).attr('height', 30).attr('stroke', C.ink).attr('stroke-width', 1.4);
    g.append('text').attr('x', (CW - 3) / 2).attr('y', 20).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '13px').style('font-weight', 500);
    return g;
  });
  const mcells = d3.range(32).map(i => {
    const g = gMask.append('g').attr('transform', `translate(${bx(i)},${yM})`);
    g.append('text').attr('x', (CW - 3) / 2).attr('y', 16).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '12px');
    return g;
  });
  const octT = d3.range(4).map(k => gOct.append('text').attr('x', bx(k * 8) + (8 * CW - 3) / 2).attr('y', yB - 14).attr('text-anchor', 'middle').attr('class', 'ttl'));
  const moctT = d3.range(4).map(k => gMask.append('text').attr('x', bx(k * 8) + (8 * CW - 3) / 2).attr('y', yM + 40).attr('text-anchor', 'middle').attr('class', 'lbl'));
  const lblNet = svg.append('text').attr('y', yB + 54).attr('text-anchor', 'middle').attr('class', 'cap').style('fill', C.pinkD);
  const lblHost = svg.append('text').attr('y', yB + 54).attr('text-anchor', 'middle').attr('class', 'cap').style('fill', C.blueD);
  const divX = k => k === 0 ? X0 - 5 : k === 32 ? bx(31) + CW : (k % 8 === 0 ? bx(k) - GAP / 2 - 1.5 : bx(k) - 1.5);
  const handle = svg.append('g').attr('class', 'drag');
  handle.append('rect').attr('x', -14).attr('y', 18).attr('width', 28).attr('height', 180).attr('fill', 'transparent');
  handle.append('line').attr('y1', 30).attr('y2', 190).attr('stroke', C.ink).attr('stroke-width', 4);
  const hb = handle.append('g').attr('transform', 'translate(0,16)');
  hb.append('rect').attr('x', -24).attr('y', -15).attr('width', 48).attr('height', 26).attr('fill', C.ink);
  const hbT = hb.append('text').attr('y', 3).attr('text-anchor', 'middle').style('fill', '#fff').style('font-weight', 800).style('font-size', '14px');
  handle.append('path').attr('d', 'M-20,196 l-8,0 M20,196 l8,0').attr('stroke', C.ink).attr('stroke-width', 2.4).attr('marker-end', mk(C.ink));
  function render(anim = true) {
    const bits = bitsOf(addr), m = maskOf(x);
    cells.forEach((g, i) => {
      g.select('rect').transition().duration(anim ? 200 : 0).attr('fill', i < x ? C.pinkL : C.blueL);
      g.select('text').text(bits[i]);
    });
    mcells.forEach((g, i) => g.select('text').text(i < x ? 1 : 0).style('fill', i < x ? C.pinkD : C.muted).style('font-weight', i < x ? 700 : 400));
    octT.forEach((t, k) => t.text((addr >>> (24 - 8 * k)) & 255));
    moctT.forEach((t, k) => t.text((m >>> (24 - 8 * k)) & 255));
    handle.transition().duration(anim ? 150 : 0).attr('transform', `translate(${divX(x)},0)`);
    hbT.text('/' + x);
    lblNet.attr('x', (X0 + divX(x)) / 2).text(x >= 3 ? 'parte de sub-rede' : '');
    lblHost.attr('x', (divX(x) + bx(31) + CW) / 2).text(x <= 29 ? 'parte de host' : '');
    const net = (addr & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, size = Math.pow(2, 32 - x);
    const usable = x >= 31 ? (x === 31 ? 2 : 1) : size - 2;
    $('cidr-stats').innerHTML = [
      ['notação', `${intToIp(net)}/${x}`], ['máscara', intToIp(m)], ['endereço da sub-rede', intToIp(net)], ['broadcast', intToIp(bc)],
      ['faixa de hosts', x >= 31 ? '—' : `${intToIp(net + 1)} – ${intToIp(bc - 1)}`], ['endereços no bloco', fmtInt(size)], ['hosts utilizáveis', fmtInt(usable)]
    ].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  }
  handle.call(d3.drag().on('drag', e => {
    let best = 0, bd = 1e9;
    for (let k = 0; k <= 32; k++) { const d = Math.abs(divX(k) - e.x); if (d < bd) { bd = d; best = k; } }
    if (best !== x) { x = best; inp.value = `${intToIp(addr)}/${x}`; inp.classList.remove('bad'); render(); }
  }));
  const parse = v => { const m = String(v).trim().match(/^([\d.]+)\/(\d{1,2})$/); if (!m) return null; const a = ipToInt(m[1]); const k = +m[2]; if (a === null || k > 32) return null; return [a, k]; };
  inp.addEventListener('input', () => { const r = parse(inp.value); inp.classList.toggle('bad', !r); if (r) { [addr, x] = r; render(); } });
  segment('#cidr-ex', b => { inp.value = b.dataset.v; [addr, x] = parse(b.dataset.v); inp.classList.remove('bad'); render(); });
  render(false);
}

/* =====================================================================
 * PARTE 3 · sub-redes (scrolly)
 * ===================================================================== */
function vizSub() {
  const svg = d3.select('#viz-sub');
  const run = runner();
  const S = svg.append('g'), S6 = svg.append('g').attr('opacity', 0);
  const gIsl = S.append('g'), gNet = S.append('g'), gLab = S.append('g').attr('opacity', 0);
  const R = { x: 400, y: 280 };
  const subs = [
    { pre: '223.1.1', ifc: [320, 240], ifn: '223.1.1.4', hub: [215, 200], hosts: [[95, 105, '223.1.1.1'], [80, 290, '223.1.1.2'], [240, 85, '223.1.1.3']], col: C.pink, isl: [175, 185, 175, 135] },
    { pre: '223.1.2', ifc: [480, 240], ifn: '223.1.2.9', hub: [600, 200], hosts: [[700, 100, '223.1.2.1'], [715, 290, '223.1.2.2']], col: C.blue, isl: [620, 195, 150, 135] },
    { pre: '223.1.3', ifc: [400, 350], ifn: '223.1.3.27', hub: [400, 440], hosts: [[240, 480, '223.1.3.1'], [560, 480, '223.1.3.2']], col: C.gold, isl: [400, 450, 230, 85] }
  ];
  const isl = subs.map(s => gIsl.append('ellipse').attr('cx', s.isl[0]).attr('cy', s.isl[1]).attr('rx', s.isl[2]).attr('ry', s.isl[3]).attr('fill', s.col).attr('opacity', 0).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5'));
  const rIfLinks = [];
  subs.forEach(s => {
    s.hosts.forEach(([x, y]) => gNet.append('line').attr('x1', x).attr('y1', y).attr('x2', s.hub[0]).attr('y2', s.hub[1]).attr('stroke', C.ink).attr('stroke-width', 2.2));
    gNet.append('line').attr('x1', s.hub[0]).attr('y1', s.hub[1]).attr('x2', s.ifc[0]).attr('y2', s.ifc[1]).attr('stroke', C.ink).attr('stroke-width', 2.2);
    rIfLinks.push(gNet.append('line').attr('x1', s.ifc[0]).attr('y1', s.ifc[1]).attr('x2', R.x).attr('y2', R.y).attr('stroke', C.ink).attr('stroke-width', 4));
    s.hosts.forEach(([x, y, ip]) => {
      const g = gNet.append('g').attr('transform', `translate(${x},${y})`);
      icon(g, 'host', s.col, .95);
      g.append('text').attr('y', 30).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '12px').text(ip);
    });
    gNet.append('circle').attr('cx', s.hub[0]).attr('cy', s.hub[1]).attr('r', 4).attr('fill', C.ink);
  });
  const router = gNet.append('g').attr('transform', `translate(${R.x},${R.y})`);
  icon(router, 'router', C.paper, 1.5);
  const ifcG = subs.map(s => {
    const g = gNet.append('g').attr('transform', `translate(${s.ifc})`);
    g.append('circle').attr('r', 7).attr('fill', C.ink);
    g.append('text').attr('x', s.ifc[0] < 400 ? -10 : s.ifc[0] > 400 ? 10 : 12).attr('y', s.ifc[1] > 300 ? 5 : -10).attr('text-anchor', s.ifc[0] < 400 ? 'end' : 'start').attr('class', 'mono halo').style('font-size', '12px').style('font-weight', 500).text(s.ifn);
    return g;
  });
  subs.forEach((s, k) => {
    const lx = [s.isl[0] - 60, s.isl[0] + 10, s.isl[0] + 120][k], ly = [s.isl[1] + 150, s.isl[1] + 150, s.isl[1] + 82][k];
    const t = gLab.append('text').attr('x', k === 2 ? 640 : k === 0 ? 120 : 680).attr('y', k === 2 ? 540 : 30).attr('text-anchor', 'middle').attr('class', 'ttl');
    t.append('tspan').text('sub-rede ');
    t.append('tspan').attr('class', 'mono').style('fill', k === 0 ? C.pinkD : k === 1 ? C.blueD : '#a06f00').text(s.pre + '.0/24');
  });
  gLab.append('text').attr('x', 400).attr('y', 300).attr('text-anchor', 'middle').attr('class', 'cap halo').text('máscara /24: os 24 bits altos são a sub-rede');

  /* rede com 6 sub-redes */
  const RR = [[250, 210, 'A'], [560, 210, 'B'], [405, 400, 'C']];
  const links6 = [[0, 1, '223.1.9', '223.1.9.1', '223.1.9.2'], [0, 2, '223.1.7', '223.1.7.0', '223.1.7.1'], [1, 2, '223.1.8', '223.1.8.0', '223.1.8.1']];
  const hostNets = [[0, [[90, 110, '223.1.1.1'], [80, 240, '223.1.1.3']], '223.1.1', [110, 170], C.pink], [1, [[720, 110, '223.1.2.1'], [730, 240, '223.1.2.2']], '223.1.2', [700, 170], C.blue], [2, [[250, 500, '223.1.3.1'], [560, 500, '223.1.3.27']], '223.1.3', [405, 495], C.gold]];
  const isl6 = S6.append('g');
  links6.forEach(([a, b]) => S6.append('line').attr('x1', RR[a][0]).attr('y1', RR[a][1]).attr('x2', RR[b][0]).attr('y2', RR[b][1]).attr('stroke', C.ink).attr('stroke-width', 3));
  hostNets.forEach(([r, hs, , , col]) => hs.forEach(([x, y, ip]) => {
    S6.append('line').attr('x1', x).attr('y1', y).attr('x2', RR[r][0]).attr('y2', RR[r][1]).attr('stroke', C.ink).attr('stroke-width', 2);
    const g = S6.append('g').attr('transform', `translate(${x},${y})`); icon(g, 'host', col, .9);
    g.append('text').attr('y', 30).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '11.5px').text(ip);
  }));
  RR.forEach(([x, y]) => icon(S6.append('g').attr('transform', `translate(${x},${y})`), 'router', C.paper, 1.2));
  links6.forEach(([a, b, , ia, ib]) => {
    const [xa, ya] = RR[a], [xb, yb] = RR[b];
    const pa = [xa + (xb - xa) * .22, ya + (yb - ya) * .22], pb = [xa + (xb - xa) * .78, ya + (yb - ya) * .78];
    [[pa, ia], [pb, ib]].forEach(([[x, y], t]) => { S6.append('circle').attr('cx', x).attr('cy', y).attr('r', 5).attr('fill', C.ink); S6.append('text').attr('x', x).attr('y', y - 10).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '11px').text(t); });
  });
  const islands6 = [
    ...links6.map(([a, b, pre]) => { const [xa, ya] = RR[a], [xb, yb] = RR[b]; const ang = Math.atan2(yb - ya, xb - xa) * 180 / Math.PI; return { cx: (xa + xb) / 2, cy: (ya + yb) / 2, rx: Math.hypot(xb - xa, yb - ya) * .4, ry: 24, ang, pre, col: C.green }; }),
    ...hostNets.map(([, , pre, [cx, cy], col]) => ({ cx, cy, rx: pre === '223.1.3' ? 210 : 75, ry: pre === '223.1.3' ? 42 : 100, ang: 0, pre, col }))
  ];
  async function show6(tk) {
    isl6.selectAll('*').remove();
    for (const s of islands6) {
      if (!run.alive(tk)) return;
      const g = isl6.append('g').attr('transform', `translate(${s.cx},${s.cy}) rotate(${s.ang})`);
      g.append('ellipse').attr('rx', s.rx).attr('ry', s.ry).attr('fill', s.col).attr('opacity', .28).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5');
      const lt = isl6.append('text').attr('x', s.cx + (s.col === C.green ? 0 : s.pre === '223.1.1' ? -10 : s.pre === '223.1.2' ? 10 : 230)).attr('y', s.col === C.green ? s.cy + (s.pre === '223.1.9' ? 42 : 6) : s.pre === '223.1.3' ? s.cy - 52 : s.cy - 112).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '13px').style('font-weight', 600).text(s.pre + '/24');
      if (s.pre === '223.1.7') lt.attr('x', s.cx - 70); if (s.pre === '223.1.8') lt.attr('x', s.cx + 70);
      g.attr('opacity', 0).transition().duration(400).attr('opacity', 1);
      await sleep(RM ? 0 : 380);
    }
  }
  return {
    step(i) {
      const tk = run.next();
      fadeTo(S, i < 3 ? 1 : 0); fadeTo(S6, i === 3 ? 1 : 0);
      const det = i >= 1 && i < 3;
      router.transition().duration(500).attr('opacity', det ? .18 : 1);
      rIfLinks.forEach(l => l.transition().duration(500).attr('opacity', det ? 0 : 1));
      ifcG.forEach((g, k) => g.transition().duration(500).attr('transform', `translate(${det ? [subs[k].ifc[0] + (k === 0 ? -30 : k === 1 ? 30 : 0), subs[k].ifc[1] + (k === 2 ? 30 : 0)] : subs[k].ifc})`));
      isl.forEach((e, k) => e.transition().delay(det ? 300 + k * 200 : 0).duration(500).attr('opacity', det ? .3 : 0));
      fadeTo(gLab, i === 2 ? 1 : 0);
      if (i === 3) show6(tk);
    }
  };
}

/* =====================================================================
 * widget: DHCP
 * ===================================================================== */
function widgetDhcp() {
  const svg = d3.select('#dh-svg');
  const xc = 100, xs = 460, y0 = 80, dy = 82;
  const M = [
    { n: 'DHCP discover', from: 0, say: 'Broadcast: tem algum servidor DHCP aí?', f: [['origem', '0.0.0.0, porta 68'], ['destino', '255.255.255.255, porta 67'], ['yiaddr', '0.0.0.0'], ['ID da transação', '654']], opt: true },
    { n: 'DHCP offer', from: 1, say: 'Broadcast: sou um servidor DHCP! Aqui está um endereço que você pode usar.', f: [['origem', '223.1.2.5, porta 67'], ['destino', '255.255.255.255, porta 68'], ['yiaddr', '223.1.2.4'], ['ID da transação', '654'], ['validade', '3600 s']], opt: true },
    { n: 'DHCP request', from: 0, say: 'Broadcast: certo, eu quero usar esse endereço!', f: [['origem', '0.0.0.0, porta 68'], ['destino', '255.255.255.255, porta 67'], ['yiaddr', '223.1.2.4'], ['ID da transação', '655'], ['validade', '3600 s']] },
    { n: 'DHCP ACK', from: 1, say: 'Broadcast: certo, o endereço é seu!', f: [['origem', '223.1.2.5, porta 67'], ['destino', '255.255.255.255, porta 68'], ['yiaddr', '223.1.2.4'], ['ID da transação', '655'], ['validade', '3600 s']] }
  ];
  let k = 0;
  function render(anim) {
    svg.selectAll('*').interrupt().remove();
    [[xc, 'cliente que chega', 'host'], [xs, 'servidor DHCP', 'server']].forEach(([x, l, ic]) => {
      icon(svg.append('g').attr('transform', `translate(${x},32)`), ic, ic === 'host' ? C.blue : C.pink, .9);
      svg.append('text').attr('x', x).attr('y', 66).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 800).text(l);
      svg.append('line').attr('x1', x).attr('x2', x).attr('y1', 74).attr('y2', 430).attr('stroke', C.ink).attr('stroke-width', 2.4).attr('stroke-dasharray', '2 5');
    });
    svg.append('text').attr('x', xs).attr('y', 14).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11px').text('223.1.2.5');
    for (let i = 0; i < Math.min(k, 4); i++) {
      const m = M[i];
      const ya = y0 + 14 + i * dy, yb = ya + 46;
      const [xa, xb] = m.from ? [xs, xc] : [xc, xs];
      const col = m.from ? C.pinkD : C.blueD;
      const p = svg.append('path').attr('d', `M${xa},${ya} L${xb},${yb}`).attr('stroke', col).attr('stroke-width', 2.6).attr('fill', 'none').attr('marker-end', mk(col));
      if (anim && i === k - 1) drawIn(p, 650);
      const ang = Math.atan2(yb - ya, xb - xa) * 180 / Math.PI;
      svg.append('text').attr('transform', `translate(${(xa + xb) / 2},${(ya + yb) / 2 - 8}) rotate(${ang > 90 || ang < -90 ? ang + 180 : ang})`).attr('text-anchor', 'middle').attr('class', 'lbl halo').style('font-weight', 800).style('fill', col).text(m.n + (m.opt ? ' (opcional)' : ''));
    }
    if (k === 5) {
      const g = svg.append('g').attr('transform', 'translate(200,400)');
      const L = [['quadro Ethernet · destino FF:FF:FF:FF:FF:FF', C.ink, '#fff'], ['datagrama IP · 255.255.255.255', C.pink, C.ink], ['segmento UDP · porta 67', C.blue, C.ink], ['mensagem DHCP', C.gold, C.ink]];
      L.forEach(([l, f, t], j) => {
        g.append('rect').attr('x', -10 + j * 14).attr('y', -150 + j * 30).attr('width', 260 - j * 28).attr('height', 150 - j * 30).attr('fill', f).attr('stroke', C.ink).attr('stroke-width', 2);
        g.append('text').attr('x', -2 + j * 14).attr('y', -134 + j * 30).attr('class', 'lbl-sm').style('fill', t).style('font-weight', 800).text(l);
      });
    }
    const msg = $('dh-msg'), cfg = $('dh-cfg');
    if (k === 0) msg.innerHTML = '<h5>Sem endereço</h5><p>Um laptop acaba de chegar à sub-rede 223.1.2.0/24. Ele ainda não tem IP, não sabe quem é o roteador nem o servidor DNS. Clique em “Próximo passo”.</p>';
    else if (k <= 4) {
      const m = M[k - 1];
      msg.innerHTML = `<h5>${m.n}${m.opt ? ' <span class="muted">(opcional)</span>' : ''}</h5><p><i>“${m.say}”</i></p><table class="tbl">${m.f.map(([a, b]) => `<tr><td>${a}</td><td class="mono">${b}</td></tr>`).join('')}</table>${m.opt ? '<p class="muted" style="margin-top:.5rem">Estes dois passos podem ser pulados se o cliente lembra e quer reusar um endereço já alocado (RFC 2131).</p>' : ''}`;
    } else msg.innerHTML = '<h5>Encapsulamento</h5><p>Cada mensagem DHCP vai dentro de UDP, dentro de IP, dentro de um quadro Ethernet enviado em <b>broadcast</b> (destino FF:FF:FF:FF:FF:FF). O roteador com servidor DHCP recebe e desencapsula: Ethernet → IP → UDP → DHCP.</p>';
    const ok = k >= 4;
    cfg.innerHTML = `<h5>O que o cliente sabe</h5><table class="tbl"><tr><td>endereço IP</td><td class="mono">${ok ? '<b>223.1.2.4</b>' : k >= 2 ? '223.1.2.4 (oferecido)' : '—'}</td></tr><tr><td>máscara</td><td class="mono">${ok ? '255.255.255.0' : '—'}</td></tr><tr><td>roteador do 1º salto</td><td class="mono">${ok ? '223.1.2.5' : '—'}</td></tr><tr><td>servidor DNS</td><td class="mono">${ok ? 'nome e IP do DNS' : '—'}</td></tr><tr><td>validade</td><td class="mono">${ok ? '3600 s (renovável)' : '—'}</td></tr></table>`;
    $('dh-prev').disabled = k === 0; $('dh-next').disabled = k === 5;
    $('dh-next').textContent = k === 4 ? 'Ver encapsulamento ▶' : 'Próximo passo ▶';
  }
  $('dh-next').addEventListener('click', () => { k = Math.min(5, k + 1); render(true); });
  $('dh-prev').addEventListener('click', () => { k = Math.max(0, k - 1); render(false); });
  $('dh-reset').addEventListener('click', () => { k = 0; render(false); });
  render(false);
}

/* =====================================================================
 * widget: agregação de rotas
 * ===================================================================== */
function widgetAgg() {
  const svg = d3.select('#agg-svg');
  let moved = false, dst = '0';
  const ORG = [['0', '200.23.16.0/23', 45], ['1', '200.23.18.0/23', 120], ['2', '200.23.20.0/23', 195], ['7', '200.23.30.0/23', 320]];
  const FBN = [430, 140], RUS = [430, 300], NET = [790, 220];
  const gL = svg.append('g'), gN = svg.append('g'), gAd = svg.append('g'), gA = svg.append('g');
  const orgPos = {};
  ORG.forEach(([o, pfx, y]) => {
    orgPos[o] = [120, y];
    const g = gN.append('g').attr('transform', `translate(120,${y})`);
    g.append('rect').attr('x', -95).attr('y', -22).attr('width', 190).attr('height', 44).attr('fill', o === '1' ? C.goldL : '#fff').attr('stroke', C.ink).attr('stroke-width', 2);
    g.append('text').attr('y', -4).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 800).text('Organização ' + o);
    g.append('text').attr('y', 12).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').text(pfx);
  });
  gN.append('text').attr('x', 120).attr('y', 262).attr('text-anchor', 'middle').attr('class', 'ttl').text('⋮');
  [[FBN, 'Fly-By-Night ISP', C.pink], [RUS, 'ISPs-R-Us', C.blue]].forEach(([[x, y], l, c]) => {
    const g = gN.append('g').attr('transform', `translate(${x},${y})`);
    g.append('rect').attr('x', -85).attr('y', -26).attr('width', 170).attr('height', 52).attr('fill', c).attr('stroke', C.ink).attr('stroke-width', 2.4);
    g.append('text').attr('y', 5).attr('text-anchor', 'middle').attr('class', 'ttl').text(l);
  });
  const net = gN.append('g').attr('transform', `translate(${NET})`);
  icon(net, 'cloud', C.paper, 2.3);
  net.append('text').attr('y', 6).attr('text-anchor', 'middle').attr('class', 'ttl').text('Internet');
  const orgLink = {};
  ORG.forEach(([o, , y]) => { orgLink[o] = gL.append('line').attr('x1', 215).attr('y1', y).attr('x2', FBN[0] - 85).attr('y2', FBN[1]).attr('stroke', C.ink).attr('stroke-width', 2.2); });
  gL.append('line').attr('x1', FBN[0] + 85).attr('y1', FBN[1]).attr('x2', NET[0] - 60).attr('y2', NET[1] - 10).attr('stroke', C.ink).attr('stroke-width', 3);
  gL.append('line').attr('x1', RUS[0] + 85).attr('y1', RUS[1]).attr('x2', NET[0] - 60).attr('y2', NET[1] + 10).attr('stroke', C.ink).attr('stroke-width', 3);
  const routes = () => [{ p: '200.23.16.0', x: 20, via: 'FBN', t: '200.23.16.0/20 → Fly-By-Night' }, { p: '199.31.0.0', x: 16, via: 'RUS', t: '199.31.0.0/16 → ISPs-R-Us' }, ...(moved ? [{ p: '200.23.18.0', x: 23, via: 'RUS', t: '200.23.18.0/23 → ISPs-R-Us' }] : [])];
  function bubble(x, y, lines, col) {
    const g = gAd.append('g').attr('transform', `translate(${x},${y})`);
    const w = 250, h = 16 + lines.length * 16;
    g.append('rect').attr('x', -w / 2).attr('y', -h / 2).attr('width', w).attr('height', h).attr('fill', '#fff').attr('stroke', col).attr('stroke-width', 2.2);
    mtext(g, 0, -h / 2 + 20, lines, 'lbl-sm').style('font-style', 'italic');
    return g;
  }
  function render() {
    gAd.selectAll('*').remove();
    bubble(600, 60, ['“Me mande tudo que começa', 'com 200.23.16.0/20”'], C.pinkD);
    bubble(600, 380, moved ? ['“Me mande tudo que começa com', '199.31.0.0/16 ou 200.23.18.0/23”'] : ['“Me mande tudo que começa', 'com 199.31.0.0/16”'], C.blueD);
    orgLink['1'].transition().duration(700).attr('x2', moved ? RUS[0] - 85 : FBN[0] - 85).attr('y2', moved ? RUS[1] : FBN[1]).attr('stroke', moved ? C.blueD : C.ink).attr('stroke-width', moved ? 3 : 2.2);
    const tb = gAd.append('g').attr('transform', 'translate(690,290)');
    tb.append('text').attr('x', 0).attr('y', 0).attr('class', 'cap').text('rotas na Internet');
    routes().forEach((r, i) => tb.append('text').attr('x', 0).attr('y', 18 + i * 16).attr('class', 'mono rt').style('font-size', '11px').attr('data-i', i).text(r.t));
    $('agg-move').textContent = moved ? 'Organização 1 volta para a Fly-By-Night' : 'Organização 1 muda para ISPs-R-Us';
  }
  async function send() {
    gA.selectAll('*').interrupt().remove();
    const a = dst === 'x' ? ipToInt('199.31.4.1') : ipToInt(ORG.find(o => o[0] === dst)[1].split('/')[0]) + 5;
    const rs = routes();
    let best = null;
    rs.forEach((r, i) => { const m = maskOf(r.x); if (((a & m) >>> 0) === ((ipToInt(r.p) & m) >>> 0) && (!best || r.x > best.x)) best = { ...r, i }; });
    gAd.selectAll('.rt').style('fill', C.ink).style('font-weight', 400);
    gAd.selectAll('.rt').filter(function () { return +this.dataset.i === best.i; }).style('fill', C.pinkD).style('font-weight', 700);
    const isp = best.via === 'FBN' ? FBN : RUS;
    const p = gA.append('g').attr('transform', `translate(${NET[0] - 60},${NET[1]})`);
    packet(p, { w: 26, h: 15, color: C.gold });
    await travel(p, [[NET[0] - 60, NET[1]], [isp[0] + 85, isp[1]]], 2.2);
    if (dst === 'x') { $('agg-cap').innerHTML = `<b>199.31.4.1</b> casa com 199.31.0.0/16: vai para a ISPs-R-Us, que entrega a um dos seus clientes.`; await sleep(800); p.remove(); return; }
    const orgAt = dst === '1' && moved ? RUS : FBN;
    if (orgAt !== isp) { /* não acontece com LPM, mas por segurança */ }
    await travel(p, [[isp[0] + 85, isp[1]], [isp[0] - 85, isp[1]], [215, orgPos[dst][1]]], 2.2);
    gN.selectAll('rect').filter(function () { return this.parentNode.getAttribute('transform') === `translate(120,${orgPos[dst][1]})`; }).attr('fill', C.pinkL).transition().duration(900).attr('fill', dst === '1' ? C.goldL : '#fff');
    p.remove();
    const many = rs.filter(r => { const m = maskOf(r.x); return ((a & m) >>> 0) === ((ipToInt(r.p) & m) >>> 0); }).length;
    $('agg-cap').innerHTML = `Destino na Organização ${dst}: ${many > 1 ? `casa com <b>${many}</b> rotas; a mais específica (<b>/${best.x}</b>) vence e o datagrama vai para a <b>${best.via === 'FBN' ? 'Fly-By-Night' : 'ISPs-R-Us'}</b>. É o maior prefixo em ação.` : `casa só com <b>${best.t.split(' →')[0]}</b>: um único anúncio cobre as 8 organizações.`}`;
  }
  $('agg-move').addEventListener('click', () => { moved = !moved; render(); send(); });
  segment('#agg-dst', b => { dst = b.dataset.o; send(); });
  render();
  onVisible($('w-agg'), send);
}

/* =====================================================================
 * widget: fragmentação
 * ===================================================================== */
function widgetFrag() {
  const svg = d3.select('#fr-svg');
  const g = svg.append('g');
  function upd() {
    const len = +$('fr-len').value, mtu = +$('fr-mtu').value;
    $('fr-len-o').textContent = fmtInt(len) + ' bytes'; $('fr-mtu-o').textContent = fmtInt(mtu) + ' bytes';
    const data = len - 20, maxd = Math.floor((mtu - 20) / 8) * 8;
    const fr = [];
    if (len <= mtu) fr.push({ off: 0, d: data, last: true });
    else for (let o = 0; o < data; o += maxd) fr.push({ off: o, d: Math.min(maxd, data - o), last: o + maxd >= data });
    const sx = d3.scaleLinear().domain([0, 9000]).range([0, 820]);
    g.selectAll('*').remove();
    g.append('text').attr('x', 40).attr('y', 22).attr('class', 'cap').text('datagrama original');
    g.append('rect').attr('x', 40).attr('y', 30).attr('width', sx(20)).attr('height', 34).attr('fill', C.ink);
    g.append('rect').attr('x', 40 + sx(20)).attr('y', 30).attr('width', sx(data)).attr('height', 34).attr('fill', C.blue).attr('stroke', C.ink).attr('stroke-width', 2);
    g.append('text').attr('x', 48 + sx(len)).attr('y', 52).attr('class', 'mono').style('font-size', '12px').text(`ID=x · offset=0 · flag=0 · length=${len}`);
    g.append('line').attr('x1', 40 + sx(mtu)).attr('x2', 40 + sx(mtu)).attr('y1', 20).attr('y2', 240).attr('stroke', C.pink).attr('stroke-width', 2.4).attr('stroke-dasharray', '6 4');
    g.append('text').attr('x', 44 + sx(mtu)).attr('y', 240).attr('class', 'cap').style('fill', C.pinkD).text('MTU');
    g.append('text').attr('x', 40).attr('y', 96).attr('class', 'cap').text(fr.length > 1 ? `${fr.length} fragmentos` : 'cabe no enlace: sem fragmentação');
    const rowH = Math.min(30, 130 / fr.length);
    fr.forEach((f, i) => {
      const x = 40 + sx(20 + f.off), y = 104 + i * (rowH + 2);
      const gg = g.append('g').attr('opacity', 0);
      gg.append('rect').attr('x', x - sx(20)).attr('y', y).attr('width', sx(20)).attr('height', rowH).attr('fill', C.ink);
      gg.append('rect').attr('x', x).attr('y', y).attr('width', Math.max(1, sx(f.d))).attr('height', rowH).attr('fill', i % 2 ? C.pink : C.pinkL).attr('stroke', C.ink).attr('stroke-width', 1.6);
      if (fr.length <= 8) gg.append('text').attr('x', x + sx(f.d) + 8).attr('y', y + rowH / 2 + 4).attr('class', 'mono').style('font-size', rowH < 18 ? '10px' : '12px').text(`offset=${f.off / 8} · flag=${f.last ? 0 : 1} · length=${f.d + 20}`);
      gg.transition().delay(i * 60).duration(300).attr('opacity', 1);
    });
    const ex = fr.length > 1 ? fr.slice(0, 3).map(f => `(${f.d + 20} B, offset ${f.off / 8}, flag ${f.last ? 0 : 1})`).join(', ') + (fr.length > 3 ? ', …' : '') : '';
    $('fr-cap').innerHTML = fr.length > 1
      ? `Cada fragmento carrega até <b>${maxd} bytes de dados</b> (múltiplo de 8 que cabe em ${mtu} − 20 de cabeçalho). Fragmentos: ${ex}. O deslocamento conta unidades de 8 bytes: ${maxd}/8 = ${maxd / 8}. Todos têm o mesmo ID; só o último tem flag 0.`
      : `O datagrama de ${fmtInt(len)} bytes cabe na MTU de ${fmtInt(mtu)} bytes e passa inteiro.`;
  }
  ['fr-len', 'fr-mtu'].forEach(id => $(id).addEventListener('input', upd));
  upd();
}

/* =====================================================================
 * PARTE 4 · NAT
 * ===================================================================== */
function widgetNat() {
  const svg = d3.select('#nat-svg');
  const H = [['10.0.0.1', 3345, 70], ['10.0.0.2', 1777, 190], ['10.0.0.3', 4040, 310]];
  const NR = [300, 190], SV = [540, 190];
  svg.append('rect').attr('x', 8).attr('y', 20).attr('width', 330).attr('height', 340).attr('fill', C.blueL).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5');
  svg.append('text').attr('x', 18).attr('y', 40).attr('class', 'cap').text('rede local 10.0.0/24');
  H.forEach(([ip, , y]) => {
    svg.append('line').attr('x1', 60).attr('y1', y).attr('x2', NR[0]).attr('y2', NR[1]).attr('stroke', C.ink).attr('stroke-width', 2);
    const g = svg.append('g').attr('transform', `translate(50,${y})`); icon(g, 'host', C.blue, .95);
    g.append('text').attr('y', 32).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '11.5px').text(ip);
  });
  svg.append('line').attr('x1', NR[0]).attr('y1', NR[1]).attr('x2', SV[0]).attr('y2', SV[1]).attr('stroke', C.ink).attr('stroke-width', 3);
  const r = svg.append('g').attr('transform', `translate(${NR})`); icon(r, 'router', C.pink, 1.4);
  r.append('text').attr('y', 36).attr('text-anchor', 'middle').attr('class', 'ttl').text('NAT');
  svg.append('text').attr('x', NR[0] - 24).attr('y', NR[1] - 28).attr('text-anchor', 'end').attr('class', 'mono halo').style('font-size', '11px').text('10.0.0.4');
  svg.append('text').attr('x', NR[0] + 28).attr('y', NR[1] - 28).attr('class', 'mono halo').style('font-size', '11px').style('font-weight', 600).text('138.76.29.7');
  const sv = svg.append('g').attr('transform', `translate(${SV})`); icon(sv, 'server', C.gold, 1.2);
  sv.append('text').attr('y', 36).attr('text-anchor', 'middle').attr('class', 'mono').style('font-size', '11.5px').text('128.119.40.186');
  svg.append('text').attr('x', 470).attr('y', 60).attr('text-anchor', 'middle').attr('class', 'cap').text('resto da Internet');
  const gA = svg.append('g');
  const table = new Map(); let nextPort = 5001, busy = false;
  const tb = document.querySelector('#nat-tbl tbody'), cap = $('nat-cap');
  function rows(hl) { tb.innerHTML = [...table.entries()].map(([lan, wan]) => `<tr class="${lan === hl ? 'best' : ''}"><td class="mono">138.76.29.7, ${wan}</td><td class="mono">${lan}</td></tr>`).join('') || '<tr class="dim"><td colspan="2">vazia</td></tr>'; }
  function tag(sel, s, d, col) {
    sel.selectAll('.tag').remove();
    const t = sel.append('g').attr('class', 'tag').attr('transform', 'translate(0,-40)');
    t.append('rect').attr('x', -78).attr('y', -16).attr('width', 156).attr('height', 32).attr('fill', '#fff').attr('stroke', col).attr('stroke-width', 2);
    t.append('text').attr('x', -72).attr('y', -3).attr('class', 'mono').style('font-size', '10px').text('S: ' + s);
    t.append('text').attr('x', -72).attr('y', 10).attr('class', 'mono').style('font-size', '10px').text('D: ' + d);
  }
  async function send(k) {
    if (busy) return; busy = true;
    gA.selectAll('*').remove();
    const [ip, port, y] = H[k], lan = `${ip}, ${port}`;
    const isNew = !table.has(lan);
    const p = gA.append('g').attr('transform', `translate(70,${y})`);
    packet(p, { w: 22, h: 14, color: C.gold });
    tag(p, lan, '128.119.40.186, 80', C.blueD);
    cap.innerHTML = `<b>1.</b> ${ip} envia um datagrama para 128.119.40.186, porta 80.`;
    await travel(p, [[70, y], NR], 3);
    if (isNew) table.set(lan, nextPort++);
    const wan = table.get(lan);
    rows(lan);
    tag(p, `138.76.29.7, ${wan}`, '128.119.40.186, 80', C.pinkD);
    cap.innerHTML = `<b>2.</b> O NAT troca a origem (${lan}) por <b>(138.76.29.7, ${wan})</b> ${isNew ? 'e grava o par na tabela' : '(o par já estava na tabela)'}.`;
    await sleep(RM ? 300 : 1300);
    await travel(p, [NR, SV], 3);
    tag(p, '128.119.40.186, 80', `138.76.29.7, ${wan}`, C.pinkD);
    cap.innerHTML = `<b>3.</b> A resposta chega com destino <b>(138.76.29.7, ${wan})</b>. O servidor nunca soube do endereço 10.0.0.x.`;
    await sleep(RM ? 300 : 1100);
    await travel(p, [SV, NR], 3);
    tag(p, '128.119.40.186, 80', lan, C.blueD);
    cap.innerHTML = `<b>4.</b> O NAT consulta a tabela e troca o destino de volta para <b>(${lan})</b>.`;
    await sleep(RM ? 300 : 1100);
    await travel(p, [NR, [70, y]], 3);
    p.remove(); busy = false;
  }
  [0, 1, 2].forEach(k => $('nat-h' + (k + 1)).addEventListener('click', () => send(k)));
  $('nat-reset').addEventListener('click', () => { if (busy) return; table.clear(); nextPort = 5001; rows(); cap.textContent = 'Tabela limpa.'; });
  rows();
  cap.textContent = 'Clique em um host para enviar.';
}

/* =====================================================================
 * PARTE 5 · túnel IPv6 sobre IPv4
 * ===================================================================== */
function widgetTunnel() {
  const svg = d3.select('#tun-svg');
  let view = 'phys';
  const N = [['A', 'IPv6', 70], ['B', 'IPv6/v4', 220], ['C', 'IPv4', 370], ['D', 'IPv4', 520], ['E', 'IPv6/v4', 670], ['F', 'IPv6', 820]];
  const Y = 170;
  const gB = svg.append('g'), gA = svg.append('g');
  function base() {
    gB.selectAll('*').remove(); gA.selectAll('*').remove();
    const vis = view === 'phys' ? N : N.filter(n => n[1] !== 'IPv4');
    if (view === 'log') {
      gB.append('rect').attr('x', 245).attr('y', Y - 22).attr('width', 400).attr('height', 44).attr('rx', 22).attr('fill', C.pinkL).attr('stroke', C.ink).attr('stroke-width', 2.4);
      gB.append('text').attr('x', 445).attr('y', Y + 50).attr('text-anchor', 'middle').attr('class', 'cap').text('túnel IPv4 ligando dois roteadores IPv6');
    } else {
      gB.append('rect').attr('x', 300).attr('y', 70).attr('width', 290).attr('height', 170).attr('fill', C.pinkL).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '7 5');
      gB.append('text').attr('x', 445).attr('y', 92).attr('text-anchor', 'middle').attr('class', 'cap').text('rede só IPv4');
    }
    for (let i = 0; i < vis.length - 1; i++) gB.append('line').attr('x1', vis[i][2]).attr('x2', vis[i + 1][2]).attr('y1', Y).attr('y2', Y).attr('stroke', C.ink).attr('stroke-width', 3).attr('opacity', view === 'log' && vis[i][0] === 'B' ? 0 : 1);
    vis.forEach(([n, t, x]) => {
      const g = gB.append('g').attr('transform', `translate(${x},${Y})`);
      icon(g, 'router', t === 'IPv4' ? C.pink : t === 'IPv6' ? C.blue : C.gold, 1.2);
      g.append('text').attr('y', -30).attr('text-anchor', 'middle').attr('class', 'ttl').text(n);
      g.append('text').attr('y', 40).attr('text-anchor', 'middle').attr('class', 'lbl-sm').text(t);
    });
  }
  function dgram(g, outer) {
    g.selectAll('*').remove();
    if (outer) {
      g.append('rect').attr('x', -78).attr('y', -40).attr('width', 156).attr('height', 82).attr('fill', C.pink).attr('stroke', C.ink).attr('stroke-width', 2);
      g.append('text').attr('x', -70).attr('y', -26).attr('class', 'mono').style('font-size', '10px').style('font-weight', 600).text('IPv4 · src: B · dest: E');
    }
    g.append('rect').attr('x', -66).attr('y', -16).attr('width', 132).attr('height', 50).attr('fill', C.blue).attr('stroke', C.ink).attr('stroke-width', 2);
    ['IPv6 · fluxo: X', 'src: A · dest: F', 'dados'].forEach((t, i) => g.append('text').attr('x', -60).attr('y', -3 + i * 14).attr('class', 'mono').style('font-size', '10px').text(t));
  }
  async function play() {
    base();
    const p = gA.append('g').attr('transform', `translate(70,${Y - 85})`);
    const cap = $('tun-cap');
    dgram(p, false);
    cap.innerHTML = '<b>A → B</b>: um datagrama IPv6 comum, de A para F.';
    await travel(p, [[70, Y - 85], [220, Y - 85]], 3);
    dgram(p, true);
    cap.innerHTML = '<b>B</b> coloca o datagrama IPv6 inteiro como <b>carga útil</b> de um datagrama IPv4 endereçado a <b>E</b>, a outra ponta do túnel.';
    await sleep(RM ? 300 : 1500);
    cap.innerHTML = view === 'phys' ? '<b>B → C → D → E</b>: os roteadores IPv4 encaminham um datagrama IPv4 normal; não sabem que há IPv6 dentro.' : 'Na visão lógica, B e E parecem vizinhos ligados por um único enlace: o túnel.';
    await travel(p, view === 'phys' ? [[220, Y - 85], [370, Y - 85], [520, Y - 85], [670, Y - 85]] : [[220, Y - 85], [670, Y - 85]], 3.4);
    dgram(p, false);
    cap.innerHTML = '<b>E</b> vê que a carga é IPv6, remove o envelope IPv4 e encaminha o datagrama original.';
    await sleep(RM ? 300 : 1300);
    await travel(p, [[670, Y - 85], [820, Y - 85]], 3);
    cap.innerHTML = '<b>E → F</b>: IPv6 de novo. Origem A e destino F nunca mudaram. O mesmo truque de tunelamento é muito usado em 4G/5G.';
  }
  segment('#tun-view', b => { view = b.dataset.v; base(); $('tun-cap').textContent = ''; });
  $('tun-play').addEventListener('click', play);
  base();
  onVisible($('w-tun'), play);
}

/* =====================================================================
 * PARTE 6 · OpenFlow
 * ===================================================================== */
function widgetOpenFlow() {
  const PK = [
    { n: 'web para 51.6.0.8', f: { in: '1', macS: '0A:11:22:33:44:01', macD: '22:A7:23:11:E1:02', type: 'IPv4', ipS: '10.1.0.1', ipD: '51.6.0.8', proto: 'TCP', sp: '4321', dp: '80' }, b: 1500 },
    { n: 'ssh para 128.119.40.1', f: { in: '1', macS: '0A:11:22:33:44:02', macD: '22:A7:23:11:E1:02', type: 'IPv4', ipS: '10.1.0.2', ipD: '128.119.40.1', proto: 'TCP', sp: '5555', dp: '22' }, b: 120 },
    { n: 'vindo de 128.119.1.1', f: { in: '2', macS: '0B:00:00:00:00:09', macD: '0A:11:22:33:44:01', type: 'IPv4', ipS: '128.119.1.1', ipD: '10.1.0.1', proto: 'TCP', sp: '80', dp: '4321' }, b: 900 },
    { n: '10.0.0.1:3345 → web', f: { in: '1', macS: '0A:11:22:33:44:05', macD: '22:A7:23:11:E1:02', type: 'IPv4', ipS: '10.0.0.1', ipD: '128.119.40.186', proto: 'TCP', sp: '3345', dp: '80' }, b: 600 },
    { n: 'resposta para 138.76.29.7:5001', f: { in: '2', macS: '0B:00:00:00:00:09', macD: '0C:00:00:00:00:01', type: 'IPv4', ipS: '128.119.40.186', ipD: '138.76.29.7', proto: 'TCP', sp: '80', dp: '5001' }, b: 1400 },
    { n: 'quadro de broadcast', f: { in: '3', macS: '0A:11:22:33:44:07', macD: 'FF:FF:FF:FF:FF:FF', type: 'ARP', ipS: '-', ipD: '-', proto: '-', sp: '-', dp: '-' }, b: 60 }
  ];
  const FN = { in: 'porta de entrada', macS: 'MAC orig.', macD: 'MAC dest.', type: 'Eth type', ipS: 'IP orig.', ipD: 'IP dest.', proto: 'IP proto', sp: 'porta orig.', dp: 'porta dest.' };
  const DEV = {
    router: { t: 'Roteador', d: 'casa o maior prefixo do IP de destino; age encaminhando para um enlace', r: [
      { pr: 3, m: { ipD: '51.6.0.8' }, a: 'encaminhar(6)', o: '6' }, { pr: 2, m: { ipD: '128.119.*.*' }, a: 'encaminhar(2)', o: '2' }, { pr: 1, m: { ipD: '10.*.*.*' }, a: 'encaminhar(1)', o: '1' }, { pr: 0, m: {}, a: 'enviar ao controlador', o: 'ctl' }] },
    fw: { t: 'Firewall', d: 'casa endereços IP e portas TCP/UDP; age permitindo ou negando', r: [
      { pr: 3, m: { dp: '22' }, a: 'descartar (bloqueia ssh)', o: 'drop' }, { pr: 2, m: { ipS: '128.119.1.1' }, a: 'descartar (bloqueia o host)', o: 'drop' }, { pr: 0, m: {}, a: 'encaminhar(normal)', o: '1' }] },
    sw: { t: 'Switch', d: 'casa o MAC de destino; age encaminhando ou inundando', r: [
      { pr: 2, m: { macD: '22:A7:23:11:E1:02' }, a: 'encaminhar(3)', o: '3' }, { pr: 1, m: { macD: 'FF:FF:FF:FF:FF:FF' }, a: 'inundar (todas as portas)', o: 'flood' }, { pr: 0, m: {}, a: 'inundar', o: 'flood' }] },
    nat: { t: 'NAT', d: 'casa IP e porta; age reescrevendo endereço e porta', r: [
      { pr: 2, m: { ipS: '10.0.0.1', sp: '3345' }, a: 'reescrever origem → 138.76.29.7:5001; encaminhar(WAN)', o: 'WAN', rw: 'S: 138.76.29.7:5001' }, { pr: 2, m: { ipD: '138.76.29.7', dp: '5001' }, a: 'reescrever destino → 10.0.0.1:3345; encaminhar(LAN)', o: 'LAN', rw: 'D: 10.0.0.1:3345' }, { pr: 0, m: {}, a: 'descartar', o: 'drop' }] }
  };
  let dev = 'router';
  const cnt = {};
  const svg = d3.select('#of-svg');
  const glob = s => new RegExp('^' + s.replace(/[.]/g, '\\.').replace(/\*/g, '[^.:]+') + '$');
  const matches = (rule, p) => Object.entries(rule.m).every(([k, v]) => glob(v).test(p.f[k]));
  const mtxt = m => Object.keys(m).length ? Object.entries(m).map(([k, v]) => `${FN[k]} = <b>${v}</b>`).join(', ') + ' <span class="muted">(resto *)</span>' : '<b>*</b> (qualquer pacote)';
  function table(hl) {
    const D = DEV[dev];
    document.querySelector('#of-tbl tbody').innerHTML = D.r.map((r, i) => { const c = cnt[dev + i] || [0, 0]; return `<tr class="${i === hl ? 'best' : ''}"><td>${r.pr}</td><td>${mtxt(r.m)}</td><td>${r.a}</td><td class="mono">${c[0]}</td><td class="mono">${fmtInt(c[1])}</td></tr>`; }).join('');
  }
  function scene() {
    svg.selectAll('*').interrupt().remove();
    const D = DEV[dev];
    svg.append('rect').attr('x', 360).attr('y', 50).attr('width', 180).attr('height', 90).attr('fill', C.ink);
    svg.append('text').attr('x', 450).attr('y', 92).attr('text-anchor', 'middle').attr('class', 'ttl').style('fill', '#fff').text(D.t);
    svg.append('text').attr('x', 450).attr('y', 112).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.blue).text('tabela de fluxos');
    svg.append('line').attr('x1', 20).attr('x2', 360).attr('y1', 95).attr('y2', 95).attr('stroke', C.ink).attr('stroke-width', 3);
    svg.append('rect').attr('x', 410).attr('y', 4).attr('width', 80).attr('height', 22).attr('fill', C.blue).attr('stroke', C.ink).attr('stroke-width', 2);
    svg.append('text').attr('x', 450).attr('y', 19).attr('text-anchor', 'middle').attr('class', 'lbl-sm').style('fill', C.ink).text('controlador');
    svg.append('line').attr('x1', 450).attr('x2', 450).attr('y1', 26).attr('y2', 50).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '3 3');
    $('of-cap').innerHTML = `<b>${D.t}</b>: ${D.d}. Escolha um pacote acima.`;
  }
  const outY = o => ({ '1': 60, '2': 95, '3': 130, '6': 165, WAN: 70, LAN: 150, flood: 95 })[o] ?? 95;
  async function send(p) {
    scene();
    const D = DEV[dev];
    let hit = -1, best = null;
    D.r.forEach((r, i) => { if (matches(r, p) && (!best || r.pr > best.pr)) { best = r; hit = i; } });
    const key = dev + hit; cnt[key] = cnt[key] || [0, 0]; cnt[key][0]++; cnt[key][1] += p.b;
    const g = svg.append('g').attr('transform', 'translate(20,95)');
    packet(g, { w: 30, h: 16, color: C.gold });
    await travel(g, [[20, 95], [340, 95]], 1.4);
    table(hit);
    await sleep(RM ? 100 : 500);
    if (best.o === 'drop') {
      const x = svg.append('text').attr('x', 450).attr('y', 170).attr('text-anchor', 'middle').style('font-weight', 900).style('font-size', '22px').style('fill', C.pinkD).text('✗ descartado');
      g.remove(); x.attr('opacity', 0).transition().duration(300).attr('opacity', 1);
    } else if (best.o === 'ctl') {
      await travel(g, [[340, 95], [450, 95], [450, 15]], 1.6); g.remove();
    } else if (best.o === 'flood') {
      g.remove();
      await Promise.all([40, 95, 150].map(y => { const q = svg.append('g').attr('transform', 'translate(540,95)'); packet(q, { w: 30, h: 16, color: C.gold }); return travel(q, [[540, 95], [870, y]], 1.4); }));
    } else {
      if (best.rw) g.append('text').attr('y', -14).attr('text-anchor', 'middle').attr('class', 'mono halo').style('font-size', '10px').style('fill', C.pinkD).text(best.rw);
      await travel(g, [[340, 95], [540, 95], [870, outY(best.o)]], 1.4);
      svg.append('text').attr('x', 878).attr('y', outY(best.o) + 4).attr('class', 'lbl').style('font-weight', 800).text(best.o.length < 3 ? 'porta ' + best.o : best.o);
    }
    $('of-cap').innerHTML = `Pacote “${p.n}” casou com a regra de prioridade <b>${best.pr}</b>${D.r.filter(r => matches(r, p)).length > 1 ? ' (havia outras regras que casavam, mas com prioridade menor)' : ''}: <b>${best.a}</b>.`;
  }
  const bar = $('of-pkts');
  PK.forEach(p => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = p.n; b.title = Object.entries(p.f).map(([k, v]) => `${FN[k]}: ${v}`).join('\n'); b.addEventListener('click', () => send(p)); bar.appendChild(b); });
  segment('#of-dev', b => { dev = b.dataset.d; scene(); table(-1); });
  scene(); table(-1);
}

/* =====================================================================
 * PARTE 7 · a ampulheta
 * ===================================================================== */
function widgetHourglass() {
  const svg = d3.select('#hour-svg');
  const cx = 380;
  const L = [
    { y: 30, w: 520, h: 78, p: ['HTTP', 'SMTP', 'QUIC', 'DASH', 'RTP', '…'], n: 'aplicação', d: 'Milhares de protocolos de aplicação, e novos surgem o tempo todo.', c: C.blueL },
    { y: 116, w: 300, h: 62, p: ['TCP', 'UDP'], n: 'transporte', d: 'Poucos protocolos de transporte, todos sobre IP.', c: C.paper },
    { y: 186, w: 110, h: 62, p: ['IP'], n: 'rede', d: '<b>Um só protocolo</b>: o IP, implementado em cada um dos bilhões de dispositivos conectados. É a cintura fina.', c: C.pink },
    { y: 256, w: 340, h: 62, p: ['Ethernet', 'WiFi', 'Bluetooth', 'PPP', 'PDCP', '…'], n: 'enlace', d: 'Muitas tecnologias de enlace: o IP roda sobre qualquer uma.', c: C.paper },
    { y: 326, w: 520, h: 78, p: ['cobre', 'rádio', 'fibra'], n: 'física', d: 'Qualquer meio físico.', c: C.blueL }
  ];
  const pts = [];
  L.forEach(l => { pts.push([cx - l.w / 2, l.y], [cx - l.w / 2, l.y + l.h]); });
  const right = L.map(l => [[cx + l.w / 2, l.y], [cx + l.w / 2, l.y + l.h]]).flat().reverse();
    const rows = L.map(l => {
    const g = svg.append('g').style('cursor', 'pointer');
    g.append('rect').attr('x', cx - l.w / 2).attr('y', l.y).attr('width', l.w).attr('height', l.h).attr('fill', l.c).attr('stroke', C.ink).attr('stroke-width', 2.2);
    const cw = Math.min(84, (l.w - 16) / l.p.length - 6);
    l.p.forEach((p, i) => {
      const x = cx - (l.p.length * (cw + 6) - 6) / 2 + i * (cw + 6);
      g.append('rect').attr('x', x).attr('y', l.y + l.h / 2 - 14).attr('width', cw).attr('height', 28).attr('fill', l.n === 'rede' ? C.ink : '#fff').attr('stroke', C.ink).attr('stroke-width', 1.6);
      g.append('text').attr('x', x + cw / 2).attr('y', l.y + l.h / 2 + 5).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 700).style('fill', l.n === 'rede' ? '#fff' : C.ink).style('font-size', p.length > 8 ? '10px' : '12px').text(p);
    });
    g.append('text').attr('x', cx - l.w / 2 - 10).attr('y', l.y + l.h / 2 + 4).attr('text-anchor', 'end').attr('class', 'cap').style('font-size', '10px').text(l.n);
    g.on('mouseenter', () => { $('hour-cap').innerHTML = `<b>${l.n}</b>: ${l.d}`; rows.forEach(r => r.attr('opacity', r === g ? 1 : .45)); });
    g.on('mouseleave', () => rows.forEach(r => r.attr('opacity', 1)));
    return g;
  });
  const mid = svg.append('g').attr('opacity', 0);
  [['firewalls', -1, 196], ['caches', 1, 196], ['NAT', -1, 232], ['balanceadores', 1, 232]].forEach(([t, s, y]) => {
    const w = t.length * 7.5 + 22, x = cx + s * 110 + (s < 0 ? -w : 0);
    mid.append('rect').attr('x', x).attr('y', y - 15).attr('width', w).attr('height', 26).attr('rx', 13).attr('fill', C.gold).attr('stroke', C.ink).attr('stroke-width', 2);
    mid.append('text').attr('x', x + w / 2).attr('y', y + 3).attr('text-anchor', 'middle').attr('class', 'lbl').style('font-weight', 700).text(t);
  });
  $('hour-mid').addEventListener('change', e => {
    const on = e.target.checked;
    mid.transition().duration(500).attr('opacity', on ? 1 : 0);
    $('hour-cap').innerHTML = on ? 'Na “meia-idade”, a Internet ganhou “pneuzinhos” na cintura: <b>middleboxes</b> (firewalls, caches, NAT, balanceadores) operando dentro da rede.' : 'A cintura fina: qualquer aplicação sobre qualquer enlace, desde que os dois falem IP.';
  });
}

/* =====================================================================
 * glossário e quiz
 * ===================================================================== */
const G = {
  datagrama: { t: 'Datagrama', c: 'pink', d: 'O pacote da camada de rede: cabeçalho IP + segmento de transporte.', a: 'Um envelope com o endereço completo da casa de destino.' },
  roteador: { t: 'Roteador', c: 'blue', d: 'Dispositivo da camada de rede que examina o cabeçalho de cada datagrama e o encaminha para o enlace de saída certo.', a: 'O trevo de uma estrada, com placas para cada saída.' },
  encaminhamento: { t: 'Encaminhamento', c: 'pink', d: 'Ação local do plano de dados: mover o pacote da entrada para a saída certa do roteador.', a: 'Escolher a saída num trevo.' },
  roteamento: { t: 'Roteamento', c: 'blue', d: 'Ação do plano de controle: decidir o caminho de ponta a ponta e preencher as tabelas.', a: 'Planejar a viagem inteira no mapa.' },
  tabela: { t: 'Tabela de encaminhamento', c: 'gold', d: 'Mapeia faixas de endereços (prefixos) para portas de saída. Consultada pela regra do maior prefixo.', a: 'As placas do trevo: “Recife → saída 2”.' },
  melhoresforco: { t: 'Melhor esforço', c: 'pink', d: 'O modelo de serviço da Internet: sem garantia de entrega, ordem, atraso ou banda.', a: 'O correio comum: quase sempre chega, mas ninguém promete.' },
  hol: { t: 'Bloqueio HOL', c: 'gold', d: 'Head-of-the-line: o pacote na frente da fila, bloqueado, impede os de trás de avançar.', a: 'O carro que quer virar à esquerda e trava a faixa inteira.' },
  ip: { t: 'Endereço IP', c: 'pink', d: 'Identificador de 32 bits (IPv4) de uma interface, escrito em notação decimal com pontos.', a: 'O endereço postal de uma porta da casa.' },
  interface: { t: 'Interface', c: 'blue', d: 'A conexão entre um host ou roteador e um enlace físico. Cada uma tem o seu IP.', a: 'Cada porta de uma casa com várias entradas.' },
  subrede: { t: 'Sub-rede', c: 'blue', d: 'Interfaces que se alcançam sem passar por um roteador; compartilham os bits altos do endereço.', a: 'Uma rua: todas as casas têm o mesmo nome de rua no endereço.' },
  cidr: { t: 'CIDR', c: 'pink', d: 'Classless InterDomain Routing: a fronteira entre sub-rede e host pode ficar em qualquer bit (a.b.c.d/x).', a: 'O CEP: os primeiros dígitos dizem a região; os últimos, a rua.' },
  dhcp: { t: 'DHCP', c: 'gold', d: 'Protocolo que entrega a um host, ao entrar na rede, um IP emprestado, a máscara, o roteador e o DNS.', a: 'A recepção do hotel que entrega a chave de um quarto livre.' },
  agregacao: { t: 'Agregação de rotas', c: 'blue', d: 'Anunciar um único prefixo curto que cobre muitas redes mais específicas.', a: '“Tudo para Pernambuco, mande para Recife.”' },
  nat: { t: 'NAT', c: 'pink', d: 'Tradução de endereços: muitos dispositivos com IPs privados compartilham um IP público, distinguidos pela porta.', a: 'A portaria do prédio: de fora, todos moram no mesmo número; o porteiro sabe o apartamento.' },
  mtu: { t: 'MTU', c: 'gold', d: 'Maximum transfer unit: o maior quadro que um enlace carrega. Datagramas maiores são fragmentados.', a: 'A altura máxima de um túnel rodoviário.' },
  tunel: { t: 'Tunelamento', c: 'blue', d: 'Carregar um datagrama (ex.: IPv6) inteiro como carga útil de outro (ex.: IPv4).', a: 'Uma carta lacrada dentro de outro envelope.' },
  fluxo: { t: 'Tabela de fluxos', c: 'pink', d: 'Regras “casa e age” do encaminhamento generalizado: padrão, ação, prioridade e contadores.', a: 'Uma lista de “se a carta for assim, faça assado”.' },
  middlebox: { t: 'Middlebox', c: 'gold', d: 'Qualquer caixa no caminho que faz mais do que rotear: NAT, firewall, cache, balanceador.', a: 'O pedágio, a balança e o posto fiscal na estrada.' }
};
const Q = [
  { q: 'Qual a diferença entre encaminhamento e roteamento?', o: ['são a mesma coisa', 'encaminhamento é local (entrada → saída de um roteador); roteamento decide o caminho de ponta a ponta', 'roteamento é feito em hardware; encaminhamento em software', 'encaminhamento só existe em SDN'], a: 1, e: 'Encaminhamento é o plano de dados, local e rápido (ns). Roteamento é o plano de controle, da rede inteira (ms).' },
  { q: 'Que garantias o modelo de melhor esforço da Internet oferece?', o: ['entrega garantida', 'entrega em ordem', 'banda mínima', 'nenhuma das anteriores'], a: 3, e: 'Melhor esforço não garante entrega, ordem, atraso nem banda.' },
  { q: 'Com a tabela do livro, para qual interface vai 11001000 00010111 00011000 10101010?', o: ['0', '1', '2', '3'], a: 1, e: 'Casa com o prefixo de 24 bits (interface 1) e com o de 21 bits (interface 2). O maior prefixo vence: interface 1.' },
  { q: 'Na comutação via memória, quantas vezes cada datagrama cruza o barramento do sistema?', o: ['nenhuma', 'uma', 'duas', 'N'], a: 2, e: 'Uma vez para entrar na memória e outra para sair até a porta de saída.' },
  { q: 'O que é bloqueio de cabeça de fila (HOL)?', o: ['perda por buffer de saída cheio', 'um pacote bloqueado na frente da fila de entrada impede os de trás de avançar, mesmo com a saída deles livre', 'o TTL chegar a zero', 'o roteador não encontrar rota'], a: 1, e: 'É um problema da fila de entrada: o pacote da frente disputa uma saída ocupada e trava os demais.' },
  { q: 'No escalonamento por prioridade, quando um pacote de baixa prioridade é transmitido?', o: ['sempre depois de 2 de alta', 'só quando a fila de alta prioridade está vazia', 'em round robin com a alta', 'nunca'], a: 1, e: 'O escalonador sempre serve a classe mais prioritária que tiver pacotes. A baixa só sai quando a alta está vazia (e pode sofrer inanição).' },
  { q: 'Quantos endereços há no bloco 200.23.16.0/23?', o: ['256', '512', '1024', '23'], a: 1, e: '/23 deixa 32 − 23 = 9 bits de host: 2⁹ = 512 endereços.' },
  { q: 'No DHCP, por que as mensagens são enviadas para 255.255.255.255?', o: ['é o endereço do roteador', 'o cliente ainda não tem IP nem sabe o IP do servidor, então usa broadcast', 'para criptografar', 'porque o DHCP usa TCP'], a: 1, e: 'O cliente começa com 0.0.0.0 e não conhece o servidor: tudo vai em broadcast na sub-rede.' },
  { q: 'A Organização 1 (200.23.18.0/23) muda para a ISPs-R-Us, mas a Fly-By-Night continua anunciando 200.23.16.0/20. Para onde vão os datagramas destinados à Org. 1?', o: ['para a Fly-By-Night, que anunciou primeiro', 'para a ISPs-R-Us, pelo prefixo mais específico /23', 'para as duas', 'são descartados'], a: 1, e: 'Os dois anúncios casam, mas o /23 é mais longo que o /20: o maior prefixo vence.' },
  { q: 'Um datagrama de 4000 bytes passa por um enlace com MTU de 1500 bytes. Qual o deslocamento do segundo fragmento?', o: ['1480', '1500', '185', '370'], a: 2, e: 'Cada fragmento leva 1480 bytes de dados, e o deslocamento conta em unidades de 8 bytes: 1480/8 = 185.' },
  { q: 'O que o roteador NAT guarda na tabela de tradução?', o: ['os MACs dos hosts', 'pares (IP privado, porta) ↔ (IP público, porta nova)', 'as rotas BGP', 'os nomes DNS'], a: 1, e: 'É assim que ele sabe a qual host interno entregar uma resposta que chega para (138.76.29.7, 5001).' },
  { q: 'Qual destes campos NÃO existe no cabeçalho IPv6?', o: ['limite de saltos', 'rótulo de fluxo', 'checksum do cabeçalho', 'próximo cabeçalho'], a: 2, e: 'O IPv6 removeu o checksum (além da fragmentação no caminho e das opções) para acelerar os roteadores.' },
  { q: 'No OpenFlow, para que serve a prioridade de uma regra?', o: ['define a velocidade da porta', 'desempata quando mais de um padrão casa com o pacote', 'conta os bytes', 'escolhe o controlador'], a: 1, e: 'Padrões com curingas podem se sobrepor; a regra de maior prioridade que casa é a aplicada.' }
];

boot({
  makers: { net: vizNet, router: vizRouter, sub: vizSub },
  widgets: [hero, widgetLpm, widgetBuf, widgetSched, widgetIpHeader, widgetCidr, widgetDhcp, widgetAgg, widgetFrag, widgetNat, widgetV6Header, widgetTunnel, widgetOpenFlow, widgetHourglass],
  G, Q
});
})();
