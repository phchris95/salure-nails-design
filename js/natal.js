/* Tema de Natal da Salure: varal de luzes, neve suave e o selo "Boas Festas" na abertura.
   Fica por cima do design: não muda nada do site. Liga sozinho de 1º de dezembro a 6 de janeiro.
   Para ver fora da época: ?natal=1 no endereço. Para desligar na hora: ?natal=0. */
(function () {
  'use strict';
  var agora = new Date();
  var mes = agora.getMonth(), dia = agora.getDate();
  var naEpoca = mes === 11 || (mes === 0 && dia <= 6);
  var pedido = new URLSearchParams(location.search).get('natal');
  if (pedido === '0' || (!naEpoca && pedido !== '1')) return;

  var SVG = 'http://www.w3.org/2000/svg';
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, attrs, pai) {
    var e = document.createElementNS(SVG, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }

  function iniciar() {
    var hero = document.getElementById('hero');
    if (!hero) return;
    document.documentElement.classList.add('tema-natal');
    var midia = hero.querySelector('.hero-media') || hero;

    // ---------- Varal de luzes: na abertura e no alto das outras páginas ----------
    var varais = [];
    function criarVaral(caixa, claro) {
      var v = document.createElement('div');
      v.className = 'natal-varal' + (claro ? ' natal-varal--claro' : '');
      v.setAttribute('aria-hidden', 'true');
      caixa.appendChild(v);
      varais.push(v);
    }
    criarVaral(hero, false);
    Array.prototype.forEach.call(document.querySelectorAll('.page-hero'), function (p) { criarVaral(p, true); });
    function desenharVarais() { varais.forEach(desenharVaral); }
    function desenharVaral(varal) {
      var W = varal.clientWidth || hero.clientWidth, H = varal.clientHeight || 78;
      if (!W) return;
      var celular = W < 760;
      var arcos = W > 1100 ? 5 : W > 700 ? 4 : 3, porArco = celular ? 5 : 7, queda = H * 0.42;
      var svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('preserveAspectRatio', 'none');
      var passo = W / arcos, n = 0;
      for (var a = 0; a < arcos; a++) {
        var x0 = a * passo, x1 = x0 + passo, cx = (x0 + x1) / 2, y0 = 4, cy = y0 + 2 * queda;
        el('path', { 'class': 'fio', d: 'M' + x0 + ',' + y0 + ' Q' + cx + ',' + cy + ' ' + x1 + ',' + y0 }, svg);
        for (var i = 0; i < porArco; i++) {
          var t = (i + 0.5) / porArco, u = 1 - t;
          var x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y0;
          el('rect', { 'class': 'bocal', x: x - 2, y: y - 1, width: 4, height: 4, rx: 1 }, svg);
          var l = el('ellipse', { 'class': 'lampada l' + (n % 4 + 1), cx: x, cy: y + 8.5, rx: celular ? 3.4 : 4.3, ry: celular ? 5.2 : 6.6 }, svg);
          l.style.animationDelay = (-(n * 0.73) % 3.2).toFixed(2) + 's';
          n++;
        }
      }
      varal.replaceChildren(svg);
    }
    desenharVarais();
    // As outras páginas ficam escondidas até abrir: desenha o varal delas quando aparecem.
    window.addEventListener('hashchange', function () { setTimeout(desenharVarais, 60); });

    // ---------- Selo "Boas Festas" ----------
    var selo = document.createElement('div');
    selo.className = 'natal-selo';
    selo.setAttribute('aria-hidden', 'true');
    selo.innerHTML = '<span class="disco"></span>';
    var s = el('svg', { viewBox: '0 0 136 136' }, selo);
    var defs = el('defs', {}, s);
    el('path', { id: 'natal-circulo', d: 'M68,68 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0' }, defs);
    var giro = el('g', { 'class': 'giro' }, s);
    var txt = el('text', {}, giro);
    var tp = el('textPath', { href: '#natal-circulo', textLength: '306', lengthAdjust: 'spacing' }, txt);
    tp.textContent = 'Boas Festas ✦ Salure Nails Design ✦';
    // No meio: um raminho com duas bagas e a estrela
    el('path', { 'class': 'ramo', d: 'M52,82 C60,76 66,76 68,70 M84,82 C76,76 70,76 68,70 M58,86 C63,80 66,80 68,74 M78,86 C73,80 70,80 68,74' }, s);
    el('circle', { 'class': 'baga', cx: 63, cy: 84, r: 2.6 }, s);
    el('circle', { 'class': 'baga', cx: 72, cy: 85, r: 2.6 }, s);
    var pts = [];
    for (var k = 0; k < 16; k++) {
      var ang = -Math.PI / 2 + k * Math.PI / 8, raio = k % 2 === 0 ? (k % 4 === 0 ? 15 : 9) : 4;
      pts.push((68 + raio * Math.cos(ang)).toFixed(2) + ',' + (58 + raio * Math.sin(ang)).toFixed(2));
    }
    el('polygon', { 'class': 'estrela', points: pts.join(' ') }, s);
    hero.appendChild(selo);

    // ---------- Neve suave ----------
    var tela = document.createElement('canvas');
    tela.className = 'natal-neve';
    tela.setAttribute('aria-hidden', 'true');
    midia.appendChild(tela);
    var ctx = tela.getContext('2d'), flocos = [], W = 0, H = 0, dpr = 1;
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var quantos = Math.round(Math.min(90, Math.max(24, (W * H) / 20000)));
      flocos = [];
      for (var i = 0; i < quantos; i++) flocos.push(novo(true));
    }
    function novo(qualquerAltura) {
      return { x: Math.random() * W, y: qualquerAltura ? Math.random() * H : -6, r: 0.8 + Math.random() * 1.8,
        v: 14 + Math.random() * 26, fase: Math.random() * 6.28, amp: 6 + Math.random() * 14, a: 0.35 + Math.random() * 0.5 };
    }
    function pintar(dt, tempo) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flocos.length; i++) {
        var f = flocos[i];
        f.y += f.v * dt;
        if (f.y > H + 6) { flocos[i] = f = novo(false); }
        var x = f.x + Math.sin(tempo * 0.0006 + f.fase) * f.amp;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,250,244,' + f.a + ')';
        ctx.fill();
      }
    }
    medir();
    if (calmo) { pintar(0, 0); }
    else {
      var rodando = false, ultimo = 0, quadro = 0;
      var laco = function (t) {
        if (!rodando) return;
        var dt = ultimo ? Math.min(0.05, (t - ultimo) / 1000) : 0;
        ultimo = t; pintar(dt, t);
        quadro = requestAnimationFrame(laco);
      };
      var ligar = function (sim) {
        if (sim && !rodando) { rodando = true; ultimo = 0; quadro = requestAnimationFrame(laco); }
        if (!sim && rodando) { rodando = false; cancelAnimationFrame(quadro); }
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { ligar(es[0].isIntersecting); }).observe(hero);
      } else ligar(true);
    }

    var espera;
    window.addEventListener('resize', function () {
      clearTimeout(espera);
      espera = setTimeout(function () { desenharVarais(); medir(); if (calmo) pintar(0, 0); }, 200);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
