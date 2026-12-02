/* Tema de Natal da Salure: guirlanda de pinheiro com bolas e luzinhas, bolas penduradas balançando,
   neve com profundidade e o selo "Boas Festas". Fica por cima do design: não muda nada do site.
   Liga sozinho de 1º de dezembro a 6 de janeiro. Fora da época: ?natal=1. Para desligar na hora: ?natal=0. */
(function () {
  'use strict';
  var agora = new Date();
  var mes = agora.getMonth(), dia = agora.getDate();
  var naEpoca = mes === 11 || (mes === 0 && dia <= 6);
  var pedido = new URLSearchParams(location.search).get('natal');
  if (pedido === '0' || (!naEpoca && pedido !== '1')) return;

  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;

  // Sorteio com semente: a guirlanda sai igual toda vez que é redesenhada.
  function sorteio(semente) {
    var a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Cores das bolas, na paleta da Salure: [clara, base, escura]
  var BOLAS = {
    ouro: ['#FFF1CF', '#CFA563', '#6E4F22'],
    vinho: ['#D0657F', '#7A1C3A', '#25060F'],
    champanhe: ['#FFFBF1', '#E6CFA2', '#9C7F52'],
    rose: ['#FBE3DF', '#D9A19C', '#7E4B48']
  };
  var ORDEM = ['ouro', 'vinho', 'champanhe', 'ouro', 'rose', 'vinho'];

  function bola(ctx, x, y, r, cor, rnd, comAlca) {
    var c = BOLAS[cor];
    ctx.save();
    // sombra
    ctx.fillStyle = 'rgba(10,4,6,.35)';
    ctx.filter = 'blur(' + Math.max(2, r * 0.35) + 'px)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.12, y + r * 0.22, r * 0.95, r * 0.9, 0, 0, TAU); ctx.fill();
    ctx.filter = 'none';
    // corpo com volume
    var g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r * 1.05);
    g.addColorStop(0, c[0]); g.addColorStop(0.42, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    // brilho de glitter nas douradas
    if (cor === 'ouro' && rnd) {
      for (var i = 0; i < r * 2.2; i++) {
        var a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.92;
        ctx.fillStyle = 'rgba(255,244,214,' + (0.25 + rnd() * 0.55) + ')';
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.9, 0.9);
      }
    }
    // reflexo principal e um reflexo suave embaixo
    var h = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, 0, x - r * 0.36, y - r * 0.4, r * 0.42);
    h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = h;
    ctx.beginPath(); ctx.ellipse(x - r * 0.36, y - r * 0.4, r * 0.34, r * 0.22, -0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0.35, 1.25); ctx.stroke();
    // tampa dourada
    if (comAlca !== false) {
      var tw = r * 0.5, th = r * 0.3, ty = y - r - th * 0.55;
      var gt = ctx.createLinearGradient(x - tw / 2, 0, x + tw / 2, 0);
      gt.addColorStop(0, '#7A5A2C'); gt.addColorStop(0.45, '#F3DDB0'); gt.addColorStop(1, '#8F6B35');
      ctx.fillStyle = gt;
      ctx.fillRect(x - tw / 2, ty, tw, th);
      ctx.strokeStyle = '#B8935A'; ctx.lineWidth = Math.max(1, r * 0.07);
      ctx.beginPath(); ctx.arc(x, ty - r * 0.07, r * 0.13, Math.PI, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function pinha(ctx, x, y, r, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var g = ctx.createLinearGradient(-r, 0, r, 0);
    g.addColorStop(0, '#3B2414'); g.addColorStop(0.5, '#8A5A33'); g.addColorStop(1, '#3B2414');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,8,.7)'; ctx.lineWidth = 0.9;
    for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(0, i * r * 0.26, r * 0.5, 0.25, Math.PI - 0.25); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.75, r * 0.3, r * 0.12, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Curva de cada arco da guirlanda (quadrática), com ponto e direção em t.
  function arcos(W, topo, queda, n) {
    var lista = [], margem = 24, passo = (W + margem * 2) / n;
    for (var i = 0; i < n; i++) {
      var x0 = -margem + i * passo, x1 = x0 + passo;
      lista.push({ x0: x0, x1: x1, cx: (x0 + x1) / 2, y: topo, cy: topo + 2 * queda });
    }
    return lista;
  }
  function ponto(a, t) {
    var u = 1 - t;
    return { x: u * u * a.x0 + 2 * u * t * a.cx + t * t * a.x1, y: u * u * a.y + 2 * u * t * a.cy + t * t * a.y,
      dx: 2 * u * (a.cx - a.x0) + 2 * t * (a.x1 - a.cx), dy: 2 * u * (a.cy - a.y) + 2 * t * (a.y - a.cy) };
  }

  // Guirlanda parada (desenhada uma vez por tamanho de tela): galhos, pinhas e bolas.
  function desenharGuirlanda(ctx, W, cfg, rnd) {
    var lista = arcos(W, cfg.topo, cfg.queda, cfg.arcos);
    // sombra de toda a guirlanda
    ctx.save();
    ctx.filter = 'blur(' + cfg.sombra + 'px)';
    ctx.strokeStyle = 'rgba(12,6,8,' + cfg.sombraA + ')';
    ctx.lineWidth = cfg.espessura * 1.1; ctx.lineCap = 'round';
    lista.forEach(function (a) { ctx.beginPath(); ctx.moveTo(a.x0, a.y + 7); ctx.quadraticCurveTo(a.cx, a.cy + 7, a.x1, a.y + 7); ctx.stroke(); });
    ctx.restore();
    // agulhas em camadas: escuras atrás, médias, pontas claras e pontas de neve
    var camadas = [
      { cores: ['#0e2015', '#122719', '#16301e'], comp: [12, 24], qtd: 6, larg: 1.7 },
      { cores: ['#1c3a25', '#21452c', '#274e33'], comp: [10, 20], qtd: 6, larg: 1.45 },
      { cores: ['#2f5a3a', '#376443', '#3f6e49'], comp: [7, 15], qtd: 4, larg: 1.25 },
      { cores: ['#557f59', '#618a62'], comp: [4, 8], qtd: 1, larg: 1.1 },
      { cores: ['rgba(246,248,244,.8)', 'rgba(235,240,236,.65)'], comp: [2, 4], qtd: 0.25, larg: 1.2 }
    ];
    camadas.forEach(function (cam) {
      lista.forEach(function (a) {
        var tam = Math.hypot(a.x1 - a.x0, a.cy - a.y), passos = Math.round(tam / cfg.densidade);
        for (var s = 0; s <= passos; s++) {
          var p = ponto(a, s / passos), base = Math.atan2(p.dy, p.dx);
          var quantas = cam.qtd < 1 ? (rnd() < cam.qtd ? 1 : 0) : Math.round(cam.qtd * cfg.escala);
          for (var k = 0; k < quantas; k++) {
            var lado = rnd() < 0.5 ? -1 : 1, ang = base + lado * (0.35 + rnd() * 1.15) + (rnd() - 0.5) * 0.3;
            var off = (rnd() - 0.5) * cfg.espessura * 0.45;
            var x = p.x - Math.sin(base) * off, y = p.y + Math.cos(base) * off;
            var L = (cam.comp[0] + rnd() * (cam.comp[1] - cam.comp[0])) * cfg.escala;
            ctx.strokeStyle = cam.cores[Math.floor(rnd() * cam.cores.length)];
            ctx.lineWidth = cam.larg; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); ctx.stroke();
          }
        }
      });
    });
    // pinhas e bolas ao longo dos arcos; um cacho de três bolas em cada ponto alto
    var n = 0;
    lista.forEach(function (a, i) {
      [0.3, 0.7].forEach(function (t) { var p = ponto(a, t); pinha(ctx, p.x + (rnd() - 0.5) * 8, p.y + 6 * cfg.escala, 7 * cfg.escala, (rnd() - 0.5) * 0.8); });
      [0.18, 0.5, 0.82].forEach(function (t) {
        var p = ponto(a, t), r = (t === 0.5 ? 11 : 8.5) * cfg.escala;
        bola(ctx, p.x + (rnd() - 0.5) * 6, p.y + r * 0.6, r, ORDEM[n++ % ORDEM.length], rnd);
      });
      if (i > 0) {
        var x = a.x0, y = a.y;
        bola(ctx, x - 10 * cfg.escala, y + 10 * cfg.escala, 9.5 * cfg.escala, 'vinho', rnd);
        bola(ctx, x + 11 * cfg.escala, y + 12 * cfg.escala, 10.5 * cfg.escala, 'ouro', rnd);
        bola(ctx, x, y + 21 * cfg.escala, 8 * cfg.escala, 'champanhe', rnd);
      }
    });
    return lista;
  }

  // Uma decoração completa (guirlanda + luzes + bolas penduradas) dentro de uma caixa.
  function criarDecoracao(caixa, opcoes) {
    var topo = document.createElement('div');
    topo.className = 'natal-topo' + (opcoes.claro ? ' natal-topo--claro' : '');
    topo.setAttribute('aria-hidden', 'true');
    var fixa = document.createElement('canvas'), viva = document.createElement('canvas');
    fixa.className = 'natal-guirlanda'; viva.className = 'natal-vivo';
    topo.appendChild(fixa); topo.appendChild(viva);
    caixa.appendChild(topo);
    var estado = { lista: [], luzes: [], penduradas: [], W: 0, H: 0, dpr: 1, cfg: null };

    function montar() {
      var W = topo.clientWidth, H = topo.clientHeight;
      if (!W || !H) return false;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), celular = W < 760;
      var cfg = celular
        ? { topo: 14, queda: 16, arcos: 2, espessura: 30, escala: 0.8, densidade: 2.2, sombra: 5, sombraA: opcoes.claro ? 0.2 : 0.45 }
        : { topo: 18, queda: 28, arcos: W > 1300 ? 4 : 3, espessura: 44, escala: 1.08, densidade: 1.9, sombra: 9, sombraA: opcoes.claro ? 0.22 : 0.5 };
      [fixa, viva].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      var ctx = fixa.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var rnd = sorteio(opcoes.semente);
      var lista = desenharGuirlanda(ctx, W, cfg, rnd);
      // luzinhas quentes entrelaçadas na guirlanda
      var luzes = [];
      lista.forEach(function (a) {
        var tam = Math.hypot(a.x1 - a.x0, a.cy - a.y), qtd = Math.round(tam / (celular ? 30 : 34));
        for (var i = 0; i < qtd; i++) {
          var p = ponto(a, (i + rnd()) / qtd);
          luzes.push({ x: p.x + (rnd() - 0.5) * 10, y: p.y + (rnd() - 0.4) * cfg.espessura * 0.5, fase: rnd() * TAU, vel: 0.6 + rnd() * 1.4, base: 0.55 + rnd() * 0.3 });
        }
      });
      // bolas penduradas em fitas, balançando
      var penduradas = (opcoes.penduradas || []).map(function (q, i) {
        var a = lista[Math.min(lista.length - 1, Math.floor(q.x * lista.length))];
        var t = (q.x * lista.length) % 1, p = ponto(a, t);
        return { x: p.x, y: p.y + 4, L: q.L * cfg.escala, r: q.r * cfg.escala, cor: q.cor, fase: i * 1.7, amp: 0.05 + 0.02 * (i % 2), per: 3.4 + i * 0.5, semente: opcoes.semente + i * 7 };
      });
      estado = { lista: lista, luzes: luzes, penduradas: penduradas, W: W, H: H, dpr: dpr, cfg: cfg };
      return true;
    }

    function quadro(tempo) {
      if (topo.clientWidth && (topo.clientWidth !== estado.W || topo.clientHeight !== estado.H)) montar();
      var ctx = viva.getContext('2d'), e = estado;
      if (!e.W) return;
      ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
      ctx.clearRect(0, 0, e.W, e.H);
      var s = tempo / 1000;
      // fitas e bolas penduradas
      e.penduradas.forEach(function (b) {
        var ang = calmo ? 0 : Math.sin(s * TAU / b.per + b.fase) * b.amp;
        var bx = b.x + Math.sin(ang) * b.L, by = b.y + Math.cos(ang) * b.L;
        ctx.strokeStyle = 'rgba(201,160,99,.9)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(bx, by - b.r * 1.15); ctx.stroke();
        bola(ctx, bx, by, b.r, b.cor, sorteio(b.semente));
      });
      // luzinhas: núcleo quente e brilho suave, piscando devagar
      ctx.globalCompositeOperation = opcoes.claro ? 'source-over' : 'lighter';
      e.luzes.forEach(function (l) {
        var k = calmo ? l.base : l.base + 0.4 * Math.sin(s * l.vel * 2 + l.fase);
        k = Math.max(0.15, Math.min(1, k));
        var g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 13);
        g.addColorStop(0, 'rgba(255,226,170,' + (0.55 * k) + ')');
        g.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, 13, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,248,228,' + (0.6 + 0.4 * k) + ')';
        ctx.beginPath(); ctx.arc(l.x, l.y, 1.7, 0, TAU); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    return { caixa: caixa, montar: montar, quadro: quadro };
  }

  function iniciar() {
    var hero = document.getElementById('hero');
    if (!hero) return;
    document.documentElement.classList.add('tema-natal');

    var decoracoes = [criarDecoracao(hero, {
      semente: 2026, claro: false,
      penduradas: hero.clientWidth < 760
        ? [{ x: 0.42, L: 46, r: 13, cor: 'ouro' }]
        : [{ x: 0.475, L: 72, r: 16, cor: 'ouro' }, { x: 0.515, L: 128, r: 13, cor: 'vinho' }, { x: 0.955, L: 52, r: 14, cor: 'champanhe' }]
    })];
    Array.prototype.forEach.call(document.querySelectorAll('.page-hero'), function (p, i) {
      decoracoes.push(criarDecoracao(p, { semente: 3100 + i, claro: true, penduradas: window.innerWidth < 760 ? [] : [{ x: 0.88, L: 64, r: 14, cor: 'vinho' }, { x: 0.93, L: 108, r: 12, cor: 'ouro' }] }));
    });

    // ---------- Selo "Boas Festas" ----------
    var selo = document.createElement('div');
    selo.className = 'natal-selo';
    selo.setAttribute('aria-hidden', 'true');
    selo.innerHTML = '<span class="disco"></span><svg viewBox="0 0 136 136"><defs><path id="natal-circulo" d="M68,68 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0"/></defs>'
      + '<g class="giro"><text><textPath href="#natal-circulo" textLength="306" lengthAdjust="spacing">Boas Festas ✦ Salure Nails Design ✦</textPath></text></g></svg>'
      + '<canvas class="selo-centro" width="160" height="160"></canvas>';
    hero.appendChild(selo);
    var cc = selo.querySelector('canvas').getContext('2d');
    (function () { // no centro: raminho de pinheiro com duas bolas
      var rnd = sorteio(77);
      cc.translate(80, 84);
      for (var i = 0; i < 70; i++) {
        var lado = i % 2 ? 1 : -1, t = rnd(), x = lado * t * 34, y = -t * 10 + 6;
        var ang = Math.atan2(-10, lado * 34) + (rnd() - 0.5) * 1.6, L = 7 + rnd() * 9;
        cc.strokeStyle = ['#1d3b27', '#2c5638', '#4b7f53'][i % 3]; cc.lineWidth = 1.4; cc.lineCap = 'round';
        cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); cc.stroke();
      }
      bola(cc, -9, 10, 11, 'vinho', rnd);
      bola(cc, 11, 12, 12, 'ouro', rnd);
    })();

    // ---------- Neve com profundidade (flocos nítidos e flocos desfocados na frente) ----------
    var midia = hero.querySelector('.hero-media') || hero;
    var tela = document.createElement('canvas');
    tela.className = 'natal-neve';
    tela.setAttribute('aria-hidden', 'true');
    midia.appendChild(tela);
    var nctx = tela.getContext('2d'), flocos = [], NW = 0, NH = 0, ndpr = 1;
    function medirNeve() {
      ndpr = Math.min(window.devicePixelRatio || 1, 2);
      NW = hero.clientWidth; NH = hero.clientHeight;
      tela.width = Math.round(NW * ndpr); tela.height = Math.round(NH * ndpr);
      var quantos = Math.round(Math.min(140, Math.max(40, (NW * NH) / 11000)));
      flocos = [];
      for (var i = 0; i < quantos; i++) flocos.push(novoFloco(true));
    }
    function novoFloco(qualquer) {
      var perto = Math.random() < 0.14;
      return { x: Math.random() * NW, y: qualquer ? Math.random() * NH : -12, perto: perto,
        r: perto ? 3.5 + Math.random() * 4 : 0.7 + Math.random() * 1.9, v: perto ? 38 + Math.random() * 30 : 16 + Math.random() * 26,
        fase: Math.random() * TAU, amp: 8 + Math.random() * 18, a: perto ? 0.16 + Math.random() * 0.14 : 0.45 + Math.random() * 0.5 };
    }
    function pintarNeve(dt, t) {
      nctx.setTransform(ndpr, 0, 0, ndpr, 0, 0);
      nctx.clearRect(0, 0, NW, NH);
      var vento = Math.sin(t * 0.00012) * 10;
      for (var i = 0; i < flocos.length; i++) {
        var f = flocos[i];
        f.y += f.v * dt; f.x += vento * dt;
        if (f.y > NH + 12 || f.x < -20 || f.x > NW + 20) { flocos[i] = f = novoFloco(false); }
        var x = f.x + Math.sin(t * 0.0006 + f.fase) * f.amp;
        if (f.perto) {
          var g = nctx.createRadialGradient(x, f.y, 0, x, f.y, f.r);
          g.addColorStop(0, 'rgba(255,252,246,' + f.a + ')'); g.addColorStop(1, 'rgba(255,252,246,0)');
          nctx.fillStyle = g;
        } else nctx.fillStyle = 'rgba(255,252,246,' + f.a + ')';
        nctx.beginPath(); nctx.arc(x, f.y, f.r, 0, TAU); nctx.fill();
      }
    }

    // ---------- Montagem e animação ----------
    function montarTudo() { decoracoes.forEach(function (d) { d.montar(); }); medirNeve(); }
    montarTudo();
    var visivel = true, ultimo = 0;
    function laco(t) {
      var dt = ultimo ? Math.min(0.05, (t - ultimo) / 1000) : 0;
      ultimo = t;
      decoracoes.forEach(function (d) { if (d.caixa.offsetParent !== null || d.caixa === hero) d.quadro(t); });
      if (visivel) pintarNeve(dt, t);
      if (!calmo) requestAnimationFrame(laco);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(hero);
    requestAnimationFrame(laco);

    // As outras páginas ficam escondidas até abrir: monta a decoração delas quando aparecem.
    window.addEventListener('hashchange', function () { setTimeout(function () { decoracoes.forEach(function (d) { d.montar(); }); if (calmo) laco(performance.now()); }, 80); });
    var espera;
    window.addEventListener('resize', function () {
      clearTimeout(espera);
      espera = setTimeout(function () { montarTudo(); if (calmo) laco(performance.now()); }, 200);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
