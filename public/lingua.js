// Raiz "/": escolhe /pt/ ou /en/ pelas línguas do browser (o GitHub Pages ignora o .htaccess).
// Mesma regra do .htaccess: /pt/ se o browser pede pt antes de en; senão /en/.
(function () {
  var ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  var destino = '/en/';
  for (var i = 0; i < ls.length; i++) {
    var l = String(ls[i]).toLowerCase();
    if (/^en(-|$)/.test(l)) break;
    if (/^pt(-|$)/.test(l)) { destino = '/pt/'; break; }
  }
  location.replace(destino + location.search + location.hash);
})();
