(function(){
  'use strict';
  const estados = new WeakMap();
  const mesFormato = new Intl.DateTimeFormat('es-AR', { month:'long', year:'numeric' });
  const diaFormato = new Intl.DateTimeFormat('es-AR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  const tipos = { r:'Viaje', p:'Pago a proveedor', b:'Vencimiento BSP', t:'Vencimiento de tarjeta' };
  const capitalizar = t => t.charAt(0).toUpperCase() + t.slice(1);
  const fecha = iso => new Date(iso + 'T12:00:00');
  const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  function nodo(tag, clase, texto){
    const el = document.createElement(tag);
    el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  function mostrar(box, opciones){
    const estado = estados.get(box) || { dia:opciones.hoy };
    estados.set(box, estado);
    const seleccionar = (dia, selector) => {
      estado.dia = dia;
      mostrar(box, opciones);
      box.querySelector(selector)?.focus();
    };
    const boton = (texto, nombre, accion) => {
      const el = nodo('button', 'agenda-control', texto);
      el.type = 'button';
      el.setAttribute('aria-label', nombre);
      el.onclick = accion;
      return el;
    };
    const elegido = fecha(estado.dia), y = elegido.getFullYear(), m = elegido.getMonth();
    const mes = estado.dia.slice(0,7);
    const mover = (delta, control) => seleccionar(iso(new Date(y,m+delta,1)), control);
    const cab = nodo('div', 'agenda-cab');
    const anterior = boton('‹', 'Mes anterior', () => mover(-1, '.agenda-anterior'));
    anterior.classList.add('agenda-anterior');
    const siguiente = boton('›', 'Mes siguiente', () => mover(1, '.agenda-siguiente'));
    siguiente.classList.add('agenda-siguiente');
    const hoy = boton('Hoy', 'Ir a hoy', () => seleccionar(opciones.hoy, '[data-dia="' + opciones.hoy + '"]'));
    cab.append(anterior, nodo('h3', 'agenda-mes', capitalizar(mesFormato.format(elegido))), hoy, siguiente);
    // Selector Mes / Viajes (si la página pasa la lista de viajes): Viajes muestra 6 meses con una barra por viaje confirmado
    if (opciones.viajes){
      const sw = nodo('div', 'agenda-vista');
      [['mes', 'Mes'], ['viajes', 'Viajes']].forEach(([k, l]) => { const b = boton(l, 'Ver ' + l.toLowerCase(), () => { estado.vista = k; mostrar(box, opciones); }); b.setAttribute('aria-pressed', String((estado.vista || 'mes') === k)); sw.append(b); });
      cab.append(sw);
    }
    if (opciones.viajes && estado.vista === 'viajes'){ box.replaceChildren(cab, viajesGantt(y, m, opciones, dia => { estado.vista = 'mes'; estado.dia = dia; mostrar(box, opciones); })); return; }

    const grilla = nodo('div', 'agenda-mes-grid');
    ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].forEach(d => grilla.append(nodo('span','agenda-semana',d)));
    const contarDias = new Date(y,m+1,0).getDate();
    const inicio = new Date(y,m,1).getDay();
    const eventos = [];
    for (let n = 1; n <= contarDias; n++) eventos[n] = opciones.eventos(mes + '-' + String(n).padStart(2,'0'));
    for (let i = 0; i < inicio; i++) grilla.append(nodo('span','agenda-espacio'));
    for (let n = 1; n <= contarDias; n++){
      const dia = mes + '-' + String(n).padStart(2,'0');
      const lista = eventos[n], puntos = nodo('span','agenda-puntos');
      const control = boton(String(n), diaFormato.format(fecha(dia)) + (lista.length ? ', eventos: ' + lista.length : ''), () => seleccionar(dia, '[data-dia="' + dia + '"]'));
      control.classList.add('agenda-dia');
      control.dataset.dia = dia;
      control.setAttribute('aria-pressed', String(dia === estado.dia));
      if (dia === opciones.hoy) control.setAttribute('aria-current', 'date');
      puntos.setAttribute('aria-hidden','true');
      new Set(lista.map(e => e.k)).forEach(k => puntos.append(nodo('i','agenda-color-' + k)));
      control.append(puntos);
      grilla.append(control);
    }

    const pie = nodo('section','agenda-pie');
    const titulo = nodo('h3','agenda-fecha',capitalizar(diaFormato.format(elegido)));
    titulo.setAttribute('aria-live','polite');
    const lista = nodo('ul','agenda-eventos');
    eventos[elegido.getDate()].forEach(e => {
      const li = nodo('li','');
      const enlace = nodo(e.href ? 'a' : 'button','agenda-evento agenda-color-' + e.k);
      if (e.href) enlace.href = e.href;
      else { enlace.type = 'button'; enlace.onclick = e.abrir; }
      enlace.append(nodo('strong','',e.t), nodo('small','',e.detalle || tipos[e.k]));
      li.append(enlace);
      lista.append(li);
    });
    pie.append(titulo, lista.childElementCount ? lista : nodo('p','agenda-vacia','Sin eventos para este día.'));
    if (opciones.verCalendario){
      const link = nodo('a','agenda-completo','Abrir el calendario completo');
      link.href = opciones.verCalendario;
      pie.append(link);
    }
    box.replaceChildren(cab, grilla, pie);
  }
  const mesCorto = new Intl.DateTimeFormat('es-AR', { month:'short' });
  function viajesGantt(y, m, opciones, irA){
    const meses = [...Array(6)].map((_, i) => new Date(y, m + i, 1)), ini = iso(meses[0]), finD = new Date(y, m + 6, 0), fin = iso(finD);
    const total = (finD - meses[0]) / 864e5 + 1, pos = d => Math.max(0, Math.min(total, (fecha(d) - fecha(ini)) / 864e5));
    const g = nodo('div', 'agenda-gantt');
    const cab = nodo('div', 'agenda-gantt-meses');
    meses.forEach(d => cab.append(nodo('span', '', capitalizar(mesCorto.format(d).replace('.', '')) + (d.getMonth() === 0 ? ' ' + String(d.getFullYear()).slice(2) : ''))));
    g.append(cab);
    const vs = opciones.viajes.filter(v => v.desde && v.desde <= fin && (v.hasta || v.desde) >= ini).sort((a, b) => a.desde.localeCompare(b.desde));
    if (!vs.length) g.append(nodo('p', 'agenda-vacia', 'No hay viajes confirmados en estos meses.'));
    vs.forEach(v => {
      const fila = nodo('div', 'agenda-gantt-fila');
      const et = nodo('a', 'agenda-gantt-nombre', v.t); if (v.href) et.href = v.href;
      const pista = nodo('div', 'agenda-gantt-pista');
      const a = pos(v.desde), b = pos(v.hasta || v.desde) + 1, f = (x, y2) => x.slice(8) + '/' + String(+x.slice(5, 7));
      const bar = nodo('button', 'agenda-gantt-barra', f(v.desde) + ((v.hasta && v.hasta !== v.desde) ? '–' + f(v.hasta) : ''));
      bar.type = 'button'; bar.title = v.t + ' · ver en el mes';
      bar.style.left = (a / total * 100) + '%'; bar.style.width = Math.max(2.5, (b - a) / total * 100) + '%';
      bar.onclick = () => irA(v.desde);
      pista.append(bar); fila.append(et, pista); g.append(fila);
    });
    return g;
  }
  window.CalendarioAgenda = { mostrar };
})();
