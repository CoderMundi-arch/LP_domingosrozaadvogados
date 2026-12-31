/* Domingos Roza Advogados */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '5521994391218',
    mensagem: 'Olá! Conheci a Domingos Roza Advogados através do site e gostaria de obter informações sobre o atendimento jurídico.',
    recesso: { de: '2026-12-17', ate: '2027-01-03' }
  };

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var compacto = matchMedia('(max-width: 1100px)');

  /* WhatsApp: a mensagem leva o assunto da página */
  $$('[data-wa]').forEach(function (a) {
    var m = CONFIG.mensagem + (a.dataset.assunto ? ' Assunto: ' + a.dataset.assunto + '.' : '');
    a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(m);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Recesso: some sozinho depois da data final */
  var hoje = new Date();
  if (hoje >= new Date(CONFIG.recesso.de + 'T00:00:00') && hoje <= new Date(CONFIG.recesso.ate + 'T23:59:59')) $('#recesso').hidden = false;
  $('#ano').textContent = hoje.getFullYear();

  /* Menu do celular */
  var burger = $('.burger'), top = $('.top');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.sr', burger).textContent = open ? 'Fechar menu' : 'Abrir menu';
    if (open) root.style.setProperty('--topo', Math.round(top.getBoundingClientRect().bottom) + 'px');
  }
  burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });

  /* Submenu das áreas: ponteiro no computador, botão no teclado e no celular */
  var item = $('.tem-sub'), abre = $('.abre-sub');
  function setSub(open) {
    item.classList.toggle('is-open', open);
    abre.setAttribute('aria-expanded', open);
    $('.sr', abre).textContent = open ? 'Ocultar as áreas' : 'Mostrar as áreas';
  }
  abre.addEventListener('click', function () { setSub(abre.getAttribute('aria-expanded') !== 'true'); });
  item.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !compacto.matches) setSub(true); });
  item.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !compacto.matches) setSub(false); });
  item.addEventListener('focusout', function (e) { if (!compacto.matches && !item.contains(e.relatedTarget)) setSub(false); });
  document.addEventListener('click', function (e) { if (!item.contains(e.target)) setSub(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (item.classList.contains('is-open')) { var f = item.contains(document.activeElement); setSub(false); if (f) abre.focus(); }
    else if (root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });
  compacto.addEventListener('change', function () { setMenu(false); setSub(false); });

  /* Lista de áreas do Início: a foto acompanha a linha apontada */
  var fotos = $$('.vitrine__fotos img'), vez = 0;
  $$('.linhas--areas li').forEach(function (li, i) {
    function mostra() {
      var alvo = fotos[i];
      if (!alvo) return;
      vez = i;
      alvo.loading = 'eager';
      function troca() { if (vez === i) fotos.forEach(function (f) { f.classList.toggle('on', f === alvo); }); }
      if (alvo.complete) troca(); else alvo.addEventListener('load', troca, { once: true });
    }
    li.addEventListener('pointerenter', mostra);
    li.addEventListener('focusin', mostra);
  });

  /* Vídeo do escritório: capa com botão; os controles entram ao tocar */
  $$('[data-video]').forEach(function (box) {
    var v = $('video', box), b = $('.video__play', box);
    v.controls = false; b.hidden = false;
    b.addEventListener('click', function () { b.hidden = true; v.controls = true; v.play(); v.focus(); });
    v.addEventListener('ended', function () { v.controls = false; v.load(); b.hidden = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) v.pause(); }).observe(v);
  });

  /* Saída rápida da página da Lei Maria da Penha: não deixa a página no botão Voltar */
  var sair = $('#sair');
  if (sair) sair.addEventListener('click', function (e) { e.preventDefault(); location.replace(sair.href); });

  /* Botão flutuante: aparece depois da abertura e nunca cobre telefones ou botões do fim da página */
  var wa = $('.wa'), evita = $$('.video, .sos, .fale, .rodape, .onde__dados, .canal');
  function onScroll() {
    var vh = innerHeight, y = scrollY;
    top.classList.toggle('is-stuck', top.getBoundingClientRect().top <= 0 && y > 4);
    wa.classList.toggle('is-off', y < vh * 0.7 || evita.some(function (el) {
      var r = el.getBoundingClientRect();
      return r.top < vh - 10 && r.bottom > vh - 90;
    }));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Fotos que se abrem ao entrar na tela */
  if (root.classList.contains('anim') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('[data-mask]').forEach(function (el) { el.classList.add('is-wait'); io.observe(el); });
  }
})();
