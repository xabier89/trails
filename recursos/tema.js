// Se ejecuta antes de pintar la página: modo oscuro guardado e idioma del visitante.
(() => {
  const lee = k => {
    try { return localStorage.getItem(k); } catch { return null; }
  };
  if (lee('trails-tema') === 'oscuro') document.body.classList.add('dark');

  // Solo en la portada principal (inglés): si el navegador está en otro idioma que tenemos, lleva allí.
  // Si la persona ya eligió un idioma en el menú, se respeta.
  // Las páginas privacy.html y support.html nunca redirigen: la tienda de Chrome enlaza a ellas.
  const enPortada = document.documentElement.dataset.raiz === '' && !/(privacy|support)\.html$/.test(location.pathname);
  if (!enPortada) return;
  const hay = [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l => l.hreflang).filter(l => l !== 'x-default' && l !== document.documentElement.lang);
  let quiere = lee('trails-idioma') || (navigator.language || '').toLowerCase().split('-')[0];
  if (['ca', 'gl', 'eu'].includes(quiere)) quiere = 'es';
  if (hay.includes(quiere)) location.replace(quiere + '/index.html' + location.hash);
})();
