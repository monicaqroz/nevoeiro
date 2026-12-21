// No celular, a lista de páginas da seção rola de lado: centraliza a página atual.
(function () {
  var atual = document.querySelector('.menu-secao a.active');
  if (!atual || !window.matchMedia('(max-width: 720px)').matches) return;
  var lista = atual.parentElement;
  lista.scrollLeft = atual.offsetLeft - (lista.clientWidth - atual.offsetWidth) / 2;
})();
