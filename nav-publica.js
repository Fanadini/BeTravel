(() => {
  const boton = document.querySelector('.nav-toggle');
  const enlaces = document.getElementById('nav-links');
  if (!boton || !enlaces) return;

  const pantallaMovil = window.matchMedia('(max-width: 768px)');
  const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';
  const cambiarEstado = abierto => {
    boton.setAttribute('aria-expanded', String(abierto));
    enlaces.classList.toggle('abierto', abierto);
  };

  boton.addEventListener('click', () => cambiarEstado(!estaAbierto()));
  pantallaMovil.addEventListener('change', () => cambiarEstado(false));
  enlaces.addEventListener('click', evento => {
    if (!evento.target.closest('a') || !estaAbierto()) return;
    cambiarEstado(false);
    boton.focus();
  });
  boton.closest('nav').addEventListener('keydown', evento => {
    if (evento.key !== 'Escape' || !estaAbierto()) return;
    cambiarEstado(false);
    boton.focus();
  });
})();
