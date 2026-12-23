/* Domingos Roza Advogados */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '5521998404500',
    mensagem: 'Olá! Conheci a Domingos Roza Advogados através do site e gostaria de obter informações sobre o atendimento jurídico.',
    recesso: { de: '2026-12-17', ate: '2027-01-03' },
    mapa: 'https://www.google.com/maps?q=' + encodeURIComponent('Av. Governador Roberto Silveira, 470, Centro, Nova Iguaçu - RJ') + '&output=embed'
  };

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var animate = root.classList.contains('anim') && !!window.gsap && !!window.ScrollTrigger;
  if (!animate) root.classList.remove('anim');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var wide = matchMedia('(min-width: 900px)');

  /* WhatsApp */
  $$('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.mensagem);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Recesso: some sozinho depois da data final */
  var hoje = new Date();
  if (hoje >= new Date(CONFIG.recesso.de + 'T00:00:00') && hoje <= new Date(CONFIG.recesso.ate + 'T23:59:59')) $('#recesso').hidden = false;
  $('#ano').textContent = hoje.getFullYear();

  /* Rolagem suave */
  var lenis = null;
  if (animate && fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function goTo(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: animate ? 'smooth' : 'auto' });
  }

  /* Menu */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.sr', burger).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) lenis[open ? 'stop' : 'start']();
  }
  burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });

  /* Âncoras */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var el = $(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault();
      setMenu(false);
      goTo(el.id === 'inicio' ? 0 : Math.round(el.getBoundingClientRect().top + window.scrollY));
      history.replaceState(null, '', a.getAttribute('href'));
      if (a.classList.contains('skip')) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
    });
  });

  /* Cabeçalho e botão flutuante */
  var top = $('.top'), wa = $('.wa'), panel = $('.contato__panel'), aviso = $('.penha__aviso'), lastY = 0;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    top.classList.toggle('is-solid', y > vh * 0.7);
    if (Math.abs(y - lastY) > 6) {
      top.classList.toggle('is-hidden', y > lastY && y > vh * 0.5 && !root.classList.contains('menu-open') && !top.contains(document.activeElement));
      lastY = y;
    }
    var end = panel.getBoundingClientRect().top < vh - 40;
    /* nunca cobre os telefones 190 e 180 */
    var av = aviso.getBoundingClientRect(), sos = av.top < vh - 10 && av.bottom > vh - 96;
    wa.classList.toggle('is-off', y < vh * 0.8 || end || sos);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = $$('.nav a');
  new Set(navLinks.map(function (a) { return a.hash; })).forEach(function (h) {
    var sec = $(h);
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) navLinks.forEach(function (a) { a.hash === h ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -54% 0px' }).observe(sec);
  });

  /* Mapa só carrega por clique (privacidade) */
  $('#abrir-mapa').addEventListener('click', function () {
    var box = $('#mapa');
    if (!box.firstChild) {
      var f = document.createElement('iframe');
      f.src = CONFIG.mapa;
      f.title = 'Mapa com a localização do escritório em Nova Iguaçu';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(f);
    }
    box.hidden = !box.hidden;
    $('span', this).textContent = box.hidden ? 'Mostrar mapa' : 'Ocultar mapa';
    if (animate) ScrollTrigger.refresh();
  });

  /* Áreas: a rolagem percorre a lista; clicar também leva ao item */
  var areas = $('.areas'), items = $$('.area'), current = 0;
  function setArea(i) {
    if (i === current) return;
    items.forEach(function (el, k) {
      el.classList.toggle('was-on', k === current);
      el.classList.toggle('is-on', k === i);
    });
    current = i;
  }
  function areaScroll() {
    if (!wide.matches) return;
    var r = areas.getBoundingClientRect(), len = r.height - window.innerHeight;
    var p = Math.min(0.999, Math.max(0, -r.top / len));
    setArea(Math.floor(p * items.length));
  }
  window.addEventListener('scroll', areaScroll, { passive: true });
  areaScroll();
  items.forEach(function (el, i) {
    $('button', el).addEventListener('click', function () {
      if (!wide.matches) return;
      var len = areas.offsetHeight - window.innerHeight;
      goTo(areas.getBoundingClientRect().top + window.scrollY + len * (i + 0.5) / items.length);
    });
  });

  if (!animate) return;

  /* ---------- Movimento ---------- */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var mm = gsap.matchMedia();

  /* Abertura: as três fitas do monograma se erguem, a figura entra na frente */
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .fromTo('.band--1', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2 }, 0.05)
    .fromTo('.band--2', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5 }, 0.2)
    .fromTo('.band--3', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.7 }, 0.32)
    .fromTo('.hero__figure img', { yPercent: 7, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.5 }, 0.3)
    .fromTo('.hero .ln > span', { yPercent: 112 }, { yPercent: 0, duration: 1.2, stagger: 0.09 }, 0.5)
    .fromTo('.hero__sub, .hero__act', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.95);

  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }, defaults: { ease: 'none' } })
    .to('.hero__mono', { yPercent: 10, scale: 1.16, transformOrigin: '50% 40%' }, 0)
    .to('.hero__figure', { yPercent: 9 }, 0)
    .to('.hero__copy', { yPercent: -14 }, 0);

  /* Portal: a foto aparece dentro do monograma e a câmera atravessa a haste */
  (function () {
    var cv = $('.portal__mask'), ctx = cv.getContext('2d');
    var path = new Path2D();
    $$('#mono path').forEach(function (p) { path.addPath(new Path2D(p.getAttribute('d'))); });
    var paper = getComputedStyle(root).getPropertyValue('--paper').trim();
    var W, H, dpr, s0, s1, x0, y0, P = { x: 22.5, y: 262 }, state = { p: 0 };

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var small = W < 900;
      s0 = small ? Math.min(W * 0.78 / 448, H * 0.42 / 434) : Math.min(H * 0.7 / 434, W * 0.4 / 448);
      var left = small ? (W - 448 * s0) / 2 : W * 0.755 - 224 * s0;
      var topY = small ? H * 0.12 : (H - 434 * s0) / 2 + H * 0.02;
      x0 = left + P.x * s0; y0 = topY + P.y * s0;
      s1 = Math.max(W / 38, H / 260) * 1.15;
      draw();
    }
    function draw() {
      var p = state.p;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (p >= 1) return;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, cv.width, cv.height);
      var s = s0 * Math.pow(s1 / s0, p), k = p * p * (3 - 2 * p);
      var cx = x0 + (W / 2 - x0) * k, cy = y0 + (H / 2 - y0) * k;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.setTransform(s * dpr, 0, 0, s * dpr, (cx - P.x * s) * dpr, (cy - P.y * s) * dpr);
      ctx.fill(path);
      /* fecha a emenda de 1px entre as fitas do monograma */
      ctx.lineWidth = 0.9; ctx.stroke(path);
    }
    size();
    var rw = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== rw || fine) { rw = window.innerWidth; size(); } });

    var q = $('.portal__quote blockquote');
    q.innerHTML = q.textContent.split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');

    gsap.timeline({ scrollTrigger: { trigger: '.portal', start: 'top top', end: 'bottom bottom', scrub: 0.5 }, defaults: { ease: 'none' } })
      .to('.portal__intro', { opacity: 0, y: -50, duration: 0.14 }, 0.08)
      .set('.portal__intro', { visibility: 'hidden' }, 0.23)
      .to(state, { p: 1, duration: 0.48, ease: 'power1.inOut', onUpdate: draw }, 0.08)
      .fromTo('.portal__photo', { scale: 1.12 }, { scale: 1, duration: 0.7 }, 0)
      .set('.portal__quote', { visibility: 'visible' }, 0.5)
      .fromTo('.portal__quote .w', { opacity: 0 }, { opacity: 1, duration: 0.07, stagger: 0.028 }, 0.52)
      .fromTo('.portal__quote figcaption', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.84)
      .to({}, { duration: 0.08 });

    gsap.from('.portal__intro > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.portal', start: 'top 45%' } });
  })();

  /* Texto que sobe por linhas */
  function splitLines(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w" style="display:inline-block">' + w + '</span>'; }).join(' ');
    var lines = [], y = null;
    $$('.w', el).forEach(function (w) {
      if (y === null || Math.abs(w.offsetTop - y) > 4) { lines.push([]); y = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    var txt = words.join(' ');
    el.innerHTML = lines.map(function (l) { return '<span class="ln"><span>' + l.join(' ') + '</span></span>'; }).join(' ');
    return function () { el.textContent = txt; };
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    $$('[data-reveal-lines]').forEach(function (el) {
      var undo = splitLines(el);
      gsap.from($$('.ln > span', el), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 82%', once: true }, onComplete: undo });
    });
    ScrollTrigger.refresh();
  });

  /* Imagens que se abrem por máscara, com deriva interna */
  $$('[data-mask]').forEach(function (el, i) {
    gsap.fromTo(el, { clipPath: i % 2 ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 78%', once: true } });
  });
  $$('[data-drift]').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Como trabalhamos: os itens sobem em sequência */
  gsap.from('.casa__como h3, .casa__como li', { y: 26, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.casa__como ul', start: 'top 86%', once: true } });

  /* Lei Maria da Penha: o nome se ergue, as fitas do monograma derivam atrás */
  gsap.from('.penha__nome .ln > span', { yPercent: 108, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.penha__nome', start: 'top 84%', once: true } });
  gsap.fromTo('.penha__mono', { yPercent: -10 }, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.penha__crime', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.penha__quando li', { y: 22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.penha__quando', start: 'top 80%', once: true } });

  mm.add('(min-width: 900px)', function () {
    /* Abordagem: percurso horizontal */
    var sec = $('.modo'), track = $('.modo__track');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var setH = function () { sec.style.height = (dist() + window.innerHeight) + 'px'; };
    setH();
    ScrollTrigger.addEventListener('refreshInit', setH);
    var move = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } });
    gsap.to('.modo__mono', { rotation: 0, xPercent: 24, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: '+=1400', scrub: true } });
    $$('.modo__pic img').forEach(function (img) {
      gsap.fromTo(img, { xPercent: -19 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentNode, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
    });

    /* Atendimento: a curva do D se preenche */
    gsap.to('.passos__arc--on', { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: '.passos__wrap', start: 'top 72%', end: 'bottom 62%', scrub: true } });
    gsap.set('.passos__list li', { opacity: 0.32 });
    $$('.passos__list li').forEach(function (li) {
      gsap.to(li, { opacity: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 72%', end: 'center 64%', scrub: true } });
    });
    return function () { sec.style.height = ''; ScrollTrigger.removeEventListener('refreshInit', setH); };
  });

  mm.add('(max-width: 899px)', function () {
    /* No celular o rosto começa dentro do monograma e desce para o lugar */
    gsap.fromTo('.portal__photo img', { yPercent: -24 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.portal', start: 'top top', end: '+=70%', scrub: true } });
    $$('.area img, .modo__pic').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('.passos__list li').forEach(function (li) {
      gsap.to(li, { borderLeftColor: '#ffffff', ease: 'none', scrollTrigger: { trigger: li, start: 'top 75%', end: 'top 50%', scrub: true } });
    });
  });

  /* Contato: a cidade desliza devagar */
  gsap.fromTo('.contato__city img', { xPercent: 0 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.contato__city', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.rodape__word', { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: true } });
})();
