(function(){
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const abiertas = new Set();
  function filas(items){
    return '<dl class="cifra-filas">' + items.map(([label,value]) =>
      `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('') + '</dl>';
  }
  function tarjeta({ titulo, valor, valorHtml, nota, filas:detalle, progreso, tendencia, href, accion, accionTexto = 'Ver detalle', alerta, clave, compacto, orden }){
    const menu = href || accion ? `<details class="cifra-menu"><summary aria-label="Opciones de ${esc(titulo)}">⋯</summary><div>${
      href ? `<a href="${esc(href)}">${esc(accionTexto)}</a>` : `<button type="button" onclick="${esc(accion)}">${esc(accionTexto)}</button>`
    }</div></details>` : '';
    const hayProgreso = Number.isFinite(progreso) && progreso >= 0;
    const id = clave || titulo;
    return `<section class="cifra-card${compacto ? ' cifra-compacta' : ''}${alerta ? ' cifra-alerta' : ''}${orden ? ' stat-card' : ''}"${orden ? ` draggable="true" data-card-key="${esc(orden)}"` : ''}>
      <header><h3>${esc(titulo)}</h3>${menu}</header>
      ${valorHtml != null || valor != null ? `<div class="cifra-valor">${valorHtml ?? esc(valor)}</div>` : ''}
      ${tendencia ? `<span class="cifra-tendencia" data-direccion="${esc(tendencia.direccion)}">${esc(tendencia.texto)}</span>` : ''}
      ${nota ? `<p class="cifra-nota">${esc(nota)}</p>` : ''}
      ${hayProgreso ? `<progress max="100" value="${Math.min(progreso,100)}" aria-label="${esc(titulo)}: ${Math.round(progreso)}%"></progress>` : ''}
      ${detalle?.length ? `<details class="cifra-detalle" data-cifra="${esc(id)}"${abiertas.has(id) ? ' open' : ''}>
        <summary><span class="cifra-ver">Ver desglose</span><span class="cifra-ocultar">Ocultar desglose</span></summary>${filas(detalle)}
      </details>` : ''}
    </section>`;
  }
  document.addEventListener('click', e => {
    document.querySelectorAll('.cifra-menu[open]').forEach(menu => {
      if (!menu.contains(e.target) || e.target.closest('a,button')) menu.open = false;
    });
    const summary = e.target.closest('.cifra-detalle > summary');
    if (summary){
      const detalle = summary.parentElement;
      if (detalle.open) abiertas.delete(detalle.dataset.cifra);
      else abiertas.add(detalle.dataset.cifra);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const menu = document.activeElement?.closest('.cifra-menu[open]');
    if (menu){ menu.open = false; menu.querySelector('summary').focus(); }
  });
  window.TarjetasCifras = { tarjeta };
})();
