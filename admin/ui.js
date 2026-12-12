/* Be•Travel · Componentes compartidos de la app interna (se carga después de nav.js)
 *
 *  UI.toast(texto, { deshacer: fn, tipo: 'ok'|'info', ms })   Aviso abajo a la derecha; con "Deshacer" opcional.
 *  Filtros como etiquetas: cualquier contenedor con data-chips="clave" (selects y campos de texto) se muestra como
 *    una barra con "+ Filtro", una etiqueta por filtro activo ("Saldo es con saldo ✕") y "Limpiar".
 *    Los controles con data-chip="fijo" (el buscador) quedan visibles en la barra. data-chips-antes="selector"
 *    indica delante de qué elemento va la barra (por defecto, delante del contenedor). data-label nombra el filtro.
 *  Paginación: cualquier <table data-paginar="clave"> muestra 25 filas por página con "Filas por página" y páginas.
 *  Buscador global: Ctrl+K (o la lupa del encabezado) busca reservas, grupos, pasajeros y cotizaciones.
 */
(function(){
  'use strict';
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); };
  var norm = function(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

  var CSS = [
    '.ui-toasts{position:fixed;right:20px;bottom:20px;display:flex;flex-direction:column;gap:8px;z-index:10050;max-width:calc(100vw - 40px)}',
    '.ui-toast{display:flex;gap:16px;align-items:center;background:#0F3D3E;color:#fff;border-radius:10px;padding:11px 15px;box-shadow:0 8px 24px rgba(15,61,62,.3);font:13px Inter,sans-serif;animation:uiIn .18s ease-out}',
    '.ui-toast.ok{background:#2e7d4f}.ui-toast button{font:600 13px Inter,sans-serif;color:#e6c79a;background:none;border:0;cursor:pointer;padding:0}',
    '@keyframes uiIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.ui-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px;position:relative}',
    '.ui-chips .ui-fijo{display:inline-flex}.ui-chips .ui-fijo input{min-width:240px}',
    '.ui-chip{display:inline-flex;align-items:stretch;border:1px solid #d5cec3;border-radius:8px;overflow:hidden;font:12px Inter,sans-serif;background:#fff;cursor:pointer}',
    '.ui-chip>span{padding:6px 9px;border-right:1px solid #ece7df;white-space:nowrap}.ui-chip .o{color:rgba(43,43,43,.55)}.ui-chip b{font-weight:600;color:#0F3D3E;padding:6px 9px;border-right:1px solid #ece7df;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ui-chip .x{border-right:0;color:rgba(43,43,43,.45)}.ui-chip .x:hover{color:#b3261e}',
    '.ui-cbtn{font:500 12px Inter,sans-serif;padding:6px 12px;border:1px solid #d5cec3;border-radius:8px;background:#fff;color:#0F3D3E;cursor:pointer}',
    '.ui-cbtn:hover{border-color:#0F3D3E}',
    '.ui-pop{position:absolute;z-index:10040;background:#fff;border-radius:10px;box-shadow:0 10px 30px rgba(15,61,62,.2);padding:6px;min-width:220px;max-width:320px;max-height:360px;overflow:auto;font:13px Inter,sans-serif}',
    '.ui-pop .ui-pbus{width:100%;margin:2px 0 4px}.ui-pop select,.ui-pop .tx input{font:13px Inter,sans-serif;padding:7px 8px;border:1px solid #d5cec3;border-radius:6px;background:#fff;min-width:0}.ui-pop .ops{display:flex;flex-direction:column;gap:6px;padding:4px}.ui-pop .ops .tx{display:flex;gap:6px;align-items:center;padding:0}.ui-pop .ops .tx input{flex:1;width:100%}',
    '.ui-pop button.it{display:block;width:100%;text-align:left;font:13px Inter,sans-serif;padding:8px 10px;border:0;background:none;border-radius:6px;cursor:pointer;color:#2B2B2B}',
    '.ui-pop button.it:hover,.ui-pop button.it.on{background:rgba(15,61,62,.07)}.ui-pop button.it.on{font-weight:600;color:#0F3D3E}',
    '.ui-pop .tt{font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:rgba(43,43,43,.5);padding:6px 10px 4px}',
    '.ui-pop .tx{display:flex;gap:6px;padding:4px 6px}.ui-pop .tx input{flex:1;min-width:0;font:13px Inter,sans-serif;padding:7px 9px;border:1px solid #d5cec3;border-radius:7px}',
    '.ui-pag{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 4px;font:12px Inter,sans-serif;color:rgba(43,43,43,.6)}',
    '.ui-pag select{font:12px Inter,sans-serif;padding:4px 8px;border:1px solid #d5cec3;border-radius:7px;background:#fff;margin-left:6px}',
    '.ui-pag .pg{display:flex;gap:2px}.ui-pag .pg button{min-width:28px;font:12px Inter,sans-serif;padding:4px 8px;border:0;border-radius:6px;background:none;cursor:pointer;color:rgba(43,43,43,.7)}',
    '.ui-pag .pg button.on{background:#E6E1D8;color:#0F3D3E;font-weight:600}.ui-pag .pg button:disabled{opacity:.35;cursor:default}',
    'table[data-paginar] thead th{position:sticky;top:0;z-index:2;background:#fff}',
    '.ui-pal-ov{position:fixed;inset:0;background:rgba(15,61,62,.35);display:flex;align-items:flex-start;justify-content:center;padding:90px 16px 16px;z-index:10060}',
    '.ui-pal{width:580px;max-width:100%;border-radius:14px;background:#fff;box-shadow:0 18px 50px rgba(15,61,62,.3);overflow:hidden;font:13px Inter,sans-serif;color:#2B2B2B}',
    '.ui-pal input{width:100%;border:0;border-bottom:1px solid #ece7df;padding:15px 18px;font:15px Inter,sans-serif;outline:none}',
    '.ui-pal .res{max-height:60vh;overflow:auto;padding:4px 0}.ui-pal .g{padding:8px 18px 3px;font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:rgba(43,43,43,.45)}',
    '.ui-pal a{display:flex;justify-content:space-between;gap:12px;padding:9px 18px;color:#2B2B2B;text-decoration:none}.ui-pal a small{color:rgba(43,43,43,.5);white-space:nowrap}',
    '.ui-pal a.on{background:rgba(15,61,62,.07)}.ui-pal .pie{padding:8px 18px;font-size:11px;color:rgba(43,43,43,.5);border-top:1px solid #ece7df}.ui-pal .nada{padding:14px 18px;color:rgba(43,43,43,.55)}',
    '.adm-lupa{display:inline-flex;align-items:center;gap:6px;font:500 12px Inter,sans-serif;color:rgba(255,255,255,.85);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:6px 10px;cursor:pointer}',
    '.adm-lupa:hover{background:rgba(255,255,255,.16)}.adm-lupa kbd{font:10px Inter,sans-serif;opacity:.7}',
    '@media(max-width:700px){.adm-lupa kbd,.adm-lupa .t{display:none}.ui-chips .ui-fijo{width:100%}.ui-chips .ui-fijo input{width:100%;min-width:0}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // ── Avisos ──
  var caja = null;
  function toast(texto, op){
    op = op || {};
    if (!caja || !document.body.contains(caja)){ caja = document.createElement('div'); caja.className = 'ui-toasts'; caja.setAttribute('role', 'status'); document.body.appendChild(caja); }
    var t = document.createElement('div'); t.className = 'ui-toast' + (op.tipo === 'ok' ? ' ok' : '');
    t.innerHTML = '<span>' + esc(texto) + '</span>' + (op.deshacer ? '<button type="button">Deshacer</button>' : '');
    var fin = function(){ if (t.parentNode) t.parentNode.removeChild(t); };
    if (op.deshacer) t.querySelector('button').onclick = function(){ fin(); try { op.deshacer(); } catch (e) { console.error(e); } };
    caja.appendChild(t);
    setTimeout(fin, op.ms || (op.deshacer ? 6000 : 2600));
    return t;
  }

  // ── Filtros como etiquetas ──
  var POP = null;
  function cerrarPop(){ if (POP && POP.parentNode) POP.parentNode.removeChild(POP); POP = null; }
  // Cierra el menú al tocar afuera. Si el clic fue sobre algo que ya no está en la página (el menú anterior que se
  // reemplazó por el editor del filtro), no se cierra: si no, el editor desaparecía apenas se abría.
  document.addEventListener('click', function(e){ if (POP && document.contains(e.target) && !POP.contains(e.target) && !(e.target.closest && e.target.closest('.ui-chips'))) cerrarPop(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') cerrarPop(); });

  function porDefecto(c){ if (c.tagName === 'SELECT') return c.dataset.default != null ? c.dataset.default : (c.options[0] ? c.options[0].value : ''); return ''; }
  function activo(c){ return String(c.value || '') !== String(porDefecto(c)); }
  function etiqueta(c){
    if (c.dataset.label) return c.dataset.label;
    var th = c.closest('th');
    if (th && th.parentNode && th.parentNode.classList.contains('filter-row')){ var prev = th.parentNode.previousElementSibling; var h = prev && prev.cells[th.cellIndex]; if (h) return h.textContent.replace(/[▲▼]/g, '').trim(); }
    if (c.title && !/^(clic|filtrar)/i.test(c.title)) return c.title.replace(/^Filtrar por /i, '').replace(/^./, function(x){ return x.toUpperCase(); });
    var lab = c.closest('label'); if (lab){ var t = lab.textContent.replace(c.textContent || '', '').trim(); if (t) return t; }
    if (c.tagName === 'SELECT' && c.options[0]){ var o = c.options[0].text.replace(/^(tod[oa]s( l[oa]s)?|con y sin|cualquier( tipo)?|ningun[oa])\s*/i, '').replace(/\s*\(.*\)$/, '').trim(); if (o) return o.charAt(0).toUpperCase() + o.slice(1); }
    return c.placeholder || 'Filtro';
  }
  function valorTxt(c){ return c.tagName === 'SELECT' ? (c.options[c.selectedIndex] ? c.options[c.selectedIndex].text : c.value) : c.value; }
  function disparar(c){ c.dispatchEvent(new Event(c.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }
  function poner(c, v){ c.value = v; disparar(c); }

  // ── Filtros por columna con criterios (contiene, igual, mayor, menor, entre, vacío…) ──
  var COLF = {}, QLIB = {};
  var OPS = {
    txt: [['c','contiene'],['nc','no contiene'],['eq','es igual a'],['ne','es distinto de'],['sw','empieza con'],['ew','termina con'],['v','está vacío'],['nv','no está vacío']],
    num: [['eq','='],['ne','≠'],['gt','>'],['ge','≥'],['lt','<'],['le','≤'],['bt','entre'],['v','está vacío'],['nv','no está vacío']],
    fec: [['eq','es el'],['lt','antes de'],['gt','después de'],['bt','entre'],['v','está vacía'],['nv','no está vacía']]
  };
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function aNum(t){
    t = String(t || '').trim(); if (!t) return null;
    var resto = t.replace(/(US\$|U\$S|USD|EUR|ARS|\$|€|%|[\d.,\s+-])/gi, ''); if (resto.length > 3) return null;
    var m = t.match(/-?\d[\d.]*(,\d+)?/); if (!m) return null;
    var x = m[0]; x = /,\d+$/.test(x) || /\.\d{3}(\.|$)/.test(x) ? x.replace(/\./g, '').replace(',', '.') : x.replace(',', '.');
    var n = parseFloat(x); return isNaN(n) ? null : n;
  }
  function aFec(t){
    var m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m){ var y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); }
    m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : null;
  }
  function fecTxt(iso){ return iso ? iso.split('-').reverse().join('/') : ''; }
  function tablaDe(cont){
    var sel = cont.getAttribute('data-chips-tabla'); if (sel) return document.querySelector(sel);
    return cont.closest('table') || document.querySelector('table[data-paginar="' + (cont.getAttribute('data-chips') || '') + '"]');
  }
  function filaTitulos(t){ if (!t || !t.tHead) return null; var rs = [].filter.call(t.tHead.rows, function(r){ return !r.classList.contains('filter-row'); }); return rs[rs.length - 1] || null; }
  function filasDatos(t){ var tb = t.tBodies[0]; return tb ? [].filter.call(tb.rows, function(r){ return !r.querySelector('td[colspan]') || r.cells.length > 1; }) : []; }
  function celdaTxt(r, i){ if (i < 0) return (r.innerText || r.textContent || '').trim(); var c = r.cells[i]; return c ? (c.innerText || c.textContent || '').trim() : ''; }
  function tipoCol(t, i){
    var vs = filasDatos(t).map(function(r){ return celdaTxt(r, i); }).filter(Boolean).slice(0, 60); if (!vs.length) return 'txt';
    var f = vs.filter(aFec).length, n = vs.filter(function(v){ return aNum(v) !== null; }).length;
    return f >= vs.length * 0.6 ? 'fec' : n >= vs.length * 0.6 ? 'num' : 'txt';
  }
  function columnas(t){
    var h = filaTitulos(t); if (!h) return [];
    return [].map.call(h.cells, function(c, i){ return { i: i, nombre: c.textContent.replace(/[▲▼↑↓⇅]/g, '').trim() }; })
      .filter(function(c){ return c.nombre && !/^(seleccionar|acciones|compartir)$/i.test(c.nombre); });
  }
  function opTxt(tp, op){ var o = (OPS[tp] || OPS.txt).filter(function(x){ return x[0] === op; })[0]; return o ? o[1] : op; }
  function valTxt(f){ if (f.op === 'v' || f.op === 'nv') return ''; var a = f.tipo === 'fec' ? fecTxt(f.v) : f.v, b = f.tipo === 'fec' ? fecTxt(f.v2) : f.v2; return f.op === 'bt' ? a + ' y ' + b : a; }
  function cumple(f, txt){
    if (f.op === 'v') return !txt || txt === '—' || txt === '-'; if (f.op === 'nv') return !!txt && txt !== '—' && txt !== '-';
    if (f.tipo === 'num' || f.tipo === 'fec'){
      var x = f.tipo === 'num' ? aNum(txt) : aFec(txt), a = f.tipo === 'num' ? aNum(f.v) : f.v, b = f.tipo === 'num' ? aNum(f.v2) : f.v2;
      if (x === null || a === null || a === '') return false;
      switch (f.op){ case 'eq': return x === a; case 'ne': return x !== a; case 'gt': return x > a; case 'ge': return x >= a; case 'lt': return x < a; case 'le': return x <= a;
        case 'bt': return b !== null && b !== '' && x >= (a < b ? a : b) && x <= (a < b ? b : a); }
      return true;
    }
    var t = norm(txt), v = norm(f.v);
    switch (f.op){ case 'c': return t.indexOf(v) >= 0; case 'nc': return t.indexOf(v) < 0; case 'eq': return t === v || t.split(' · ').indexOf(v) >= 0; case 'ne': return !(t === v || t.split(' · ').indexOf(v) >= 0); case 'sw': return t.indexOf(v) === 0; case 'ew': return t.slice(-v.length) === v; }
    return true;
  }
  function filtrarTabla(t, clave){
    var fs = COLF[clave] || [], cambio = false;
    filasDatos(t).forEach(function(r){
      var q = norm(QLIB[clave] || '').replace(/[.,·]/g, ' ').replace(/\s+/g, ' ').trim(), ok = fs.every(function(f){ return cumple(f, celdaTxt(r, f.i)); }) && (!q || norm(celdaTxt(r, -1)).replace(/[.,·]/g, ' ').replace(/\s+/g, ' ').indexOf(q) >= 0);
      if (r.__uiFiltrada !== !ok){ r.__uiFiltrada = !ok; cambio = true; }
      if (!t.hasAttribute('data-paginar')){ var d = ok ? '' : 'none'; if (r.style.display !== d) r.style.display = d; }
    });
    return cambio;
  }
  function setColF(clave, lista){ COLF[clave] = lista; Object.keys(PAG).forEach(function(k){ PAG[k].pag = 1; }); revisar(); }
  function abrirEditorCol(barra, clave, t, col, ancla, idx){
    cerrarPop();
    var prev = idx != null ? COLF[clave][idx] : null, tp = prev ? prev.tipo : (col.i < 0 ? 'txt' : tipoCol(t, col.i)), f = prev ? prev : { i: col.i, op: tp === 'txt' ? 'c' : tp === 'num' ? 'ge' : 'gt', v: '', v2: '', tipo: tp };
    var p = document.createElement('div'); p.className = 'ui-pop';
    var r = ancla.getBoundingClientRect(), rb = barra.getBoundingClientRect();
    p.style.left = Math.max(0, r.left - rb.left) + 'px'; p.style.top = (r.bottom - rb.top + 4) + 'px';
    var it = tp === 'fec' ? 'date' : tp === 'num' ? 'text" inputmode="decimal' : 'text';
    p.innerHTML = '<div class="tt">' + esc(col.nombre) + '</div><div class="ops"><select class="op">' + OPS[tp].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === f.op ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'
      + '<div class="tx"><input class="v1" type="' + it + '" value="' + esc(f.v) + '" placeholder="Valor"></div><div class="tx v2w"><span>y</span><input class="v2" type="' + it + '" value="' + esc(f.v2) + '" placeholder="Valor"></div>'
      + '<button type="button" class="ui-cbtn">Aplicar</button></div>';
    barra.appendChild(p); POP = p;
    p.addEventListener('click', function(e){ e.stopPropagation(); });
    var sel = p.querySelector('.op'), v1 = p.querySelector('.v1'), v2 = p.querySelector('.v2');
    var vis = function(){ var o = sel.value; p.querySelector('.v1').parentNode.style.display = o === 'v' || o === 'nv' ? 'none' : ''; p.querySelector('.v2w').style.display = o === 'bt' ? '' : 'none'; };
    sel.onchange = vis; vis();
    var ap = function(){
      var nf = { i: col.i, op: sel.value, v: v1.value.trim(), v2: v2.value.trim(), tipo: tp, nombre: col.nombre };
      if (nf.op !== 'v' && nf.op !== 'nv' && !nf.v) return v1.focus();
      if (nf.op === 'bt' && !nf.v2) return v2.focus();
      var l = (COLF[clave] || []).slice(); if (idx != null) l[idx] = nf; else l.push(nf);
      cerrarPop(); setColF(clave, l);
    };
    v1.focus(); v1.onkeydown = v2.onkeydown = function(e){ if (e.key === 'Enter') ap(); };
    p.querySelector('.ui-cbtn').onclick = ap;
  }

  function buscadorPop(p, alBuscar){
    var its = [].slice.call(p.querySelectorAll('button.it')); if (its.length < 2 && !alBuscar) return;
    var w = document.createElement('div'); w.className = 'tx'; w.innerHTML = '<input type="text" class="ui-pbus" placeholder="Buscar…">';
    var tt = p.querySelector('.tt'); p.insertBefore(w, tt ? tt.nextSibling : p.firstChild);
    var inp = w.firstChild;
    var libre = null;
    if (alBuscar){ libre = document.createElement('button'); libre.type = 'button'; libre.className = 'it ui-libre'; libre.style.display = 'none'; w.parentNode.insertBefore(libre, w.nextSibling); libre.onclick = function(e){ e.stopPropagation(); alBuscar(inp.value.trim()); }; }
    inp.oninput = function(){ var q = norm(inp.value); its.forEach(function(b){ b.style.display = !q || norm(b.textContent).indexOf(q) >= 0 ? '' : 'none'; });
      if (libre){ libre.style.display = q ? '' : 'none'; libre.textContent = 'Buscar «' + inp.value.trim() + '» en toda la tabla'; } };
    inp.onkeydown = function(e){ if (e.key === 'Enter'){ var b = its.filter(function(x){ return x.style.display !== 'none'; })[0]; if (b) b.click(); else if (libre && inp.value.trim()) libre.click(); } };
    setTimeout(function(){ inp.focus(); }, 0);
  }
  function abrirEditor(barra, c, ancla){
    cerrarPop();
    var p = document.createElement('div'); p.className = 'ui-pop';
    var r = ancla.getBoundingClientRect(), rb = barra.getBoundingClientRect();
    p.style.left = Math.max(0, r.left - rb.left) + 'px'; p.style.top = (r.bottom - rb.top + 4) + 'px';
    var h = '<div class="tt">' + esc(etiqueta(c)) + '</div>';
    if (c.tagName === 'SELECT') h += [].map.call(c.options, function(o, i){ return o.disabled || o.hidden ? '' : '<button type="button" class="it' + (c.selectedIndex === i ? ' on' : '') + '" data-i="' + i + '">' + esc(o.text) + '</button>'; }).join('');
    else h += '<div class="tx"><input type="text" value="' + esc(c.value) + '" placeholder="Contiene…"><button type="button" class="ui-cbtn">Aplicar</button></div>';
    p.innerHTML = h; barra.appendChild(p); POP = p;
    p.addEventListener('click', function(e){ e.stopPropagation(); });
    if (c.tagName === 'SELECT') buscadorPop(p);
    if (c.tagName === 'SELECT') p.onclick = function(e){ e.stopPropagation(); var b = e.target.closest('button.it'); if (!b) return; cerrarPop(); poner(c, c.options[+b.dataset.i].value); };
    else { var inp = p.querySelector('input'), ap = function(){ cerrarPop(); poner(c, inp.value.trim()); }; inp.focus(); inp.onkeydown = function(e){ if (e.key === 'Enter') ap(); }; p.querySelector('button').onclick = ap; }
  }
  function abrirMenu(barra, ctrls, ancla, cols, clave, t){
    cerrarPop(); cols = cols || [];
    var lib = ctrls.filter(function(c){ return !activo(c); });
    var p = document.createElement('div'); p.className = 'ui-pop';
    var r = ancla.getBoundingClientRect(), rb = barra.getBoundingClientRect();
    p.style.left = Math.max(0, r.left - rb.left) + 'px'; p.style.top = (r.bottom - rb.top + 4) + 'px';
    var opc = lib.map(function(c){ return { n: etiqueta(c), h: '<button type="button" class="it" data-k="' + ctrls.indexOf(c) + '">' + esc(etiqueta(c)) + '</button>' }; })
      .concat(cols.map(function(c, j){ return { n: c.nombre, h: '<button type="button" class="it" data-c="' + j + '">' + esc(c.nombre) + '</button>' }; }))
      .sort(function(a, b){ return a.n.localeCompare(b.n, 'es', { sensitivity: 'base' }); });
    p.innerHTML = '<div class="tt">Filtrar por</div>' + opc.map(function(o){ return o.h; }).join('')
      + (lib.length || cols.length ? '' : '<div class="tt" style="text-transform:none;letter-spacing:0">Ya están todos los filtros en uso.</div>');
    barra.appendChild(p); POP = p;
    buscadorPop(p);
    p.onclick = function(e){ e.stopPropagation(); var b = e.target.closest('button.it'); if (!b) return; if (b.dataset.c != null) abrirEditorCol(barra, clave, t, cols[+b.dataset.c], ancla); else abrirEditor(barra, ctrls[+b.dataset.k], ancla); };
  }
  function chips(cont){
    var clave = cont.getAttribute('data-chips') || 'f';
    var ctrls = [].slice.call(cont.querySelectorAll('select, input[type=text], input[type=search], input:not([type])')).filter(function(c){ return c.dataset.chip !== 'fijo' && c.dataset.chip !== 'no'; });
    var fijos = [].slice.call(cont.querySelectorAll('[data-chip=fijo]'));
    if (fijos.length) cont.__fijos = fijos; else fijos = cont.__fijos || [];
    var antes = cont.getAttribute('data-chips-antes'), ancla = (antes && cont.closest(antes)) || cont;
    var t = tablaDe(cont), cols = t ? columnas(t) : [];
    // Columnas que ya tienen un desplegable propio se filtran con él; las demás, con criterios
    var colSel = {}; ctrls.forEach(function(c){ var th = c.closest('th'); if (th && th.parentNode.classList.contains('filter-row')) colSel[th.cellIndex] = c; });
    ctrls = ctrls.filter(function(c){ var th = c.closest('th'); return !(c.tagName !== 'SELECT' && th && th.parentNode.classList.contains('filter-row') && !activo(c)); });
    var conPickHab = !!cont.querySelector('.hab-filtro') || fijos.some(function(f){ return f.classList && f.classList.contains('hab-filtro'); });
    cols = cols.filter(function(c){ return !(colSel[c.i] && colSel[c.i].tagName === 'SELECT') && !(conPickHab && /^hab\.?$/i.test(c.nombre)); });
    var id = 'ui-chips-' + clave, barra = document.getElementById(id);
    if (!barra || barra.nextElementSibling !== ancla){ if (barra) barra.parentNode.removeChild(barra); barra = document.createElement('div'); barra.className = 'ui-chips'; barra.id = id; ancla.parentNode.insertBefore(barra, ancla); }
    // Los controles fijos (buscador) se muestran en la barra; se mueven una sola vez por render de la página
    fijos.slice().reverse().forEach(function(f){ if (!barra.contains(f)){
      var foco = document.activeElement === f, sel = foco && f.setSelectionRange ? [f.selectionStart, f.selectionEnd] : null;
      var w = document.createElement('span'); w.className = 'ui-fijo'; barra.insertBefore(w, barra.firstChild); w.appendChild(f);
      if (foco){ f.focus(); if (sel) try { f.setSelectionRange(sel[0], sel[1]); } catch (e) {} } } });
    [].slice.call(barra.querySelectorAll('.ui-fijo:not(.ui-q)')).forEach(function(w){ if (!w.firstChild || fijos.indexOf(w.firstChild) < 0) w.parentNode.removeChild(w); });
    [].slice.call(barra.querySelectorAll('.ui-chip, .ui-cbtn.ui-add, .ui-cbtn.ui-clr')).forEach(function(x){ x.parentNode.removeChild(x); });
    var qw = barra.querySelector('.ui-q');
    if (t && !fijos.length && !qw){
      qw = document.createElement('span'); qw.className = 'ui-q ui-fijo';
      qw.innerHTML = '<input type="search" placeholder="Buscar en la tabla…">';
      var fi = barra.querySelector('.ui-fijo'); barra.insertBefore(qw, fi ? fi.nextSibling : barra.firstChild);
      var qi = qw.firstChild; qi.value = QLIB[clave] || ''; var tm = null;
      qi.oninput = function(){ clearTimeout(tm); tm = setTimeout(function(){ QLIB[clave] = qi.value.trim(); Object.keys(PAG).forEach(function(k){ PAG[k].pag = 1; }); revisar(); }, 150); };
    }
    var act = ctrls.filter(activo);
    act.forEach(function(c){
      var ch = document.createElement('span'); ch.className = 'ui-chip';
      ch.innerHTML = '<span>' + esc(etiqueta(c)) + '</span><span class="o">' + (c.tagName === 'SELECT' ? 'es' : 'contiene') + '</span><b>' + esc(valorTxt(c)) + '</b><span class="x" title="Quitar filtro">✕</span>';
      ch.onclick = function(e){ if (e.target.classList.contains('x')){ e.stopPropagation(); cerrarPop(); poner(c, porDefecto(c)); return; } abrirEditor(barra, c, ch); };
      barra.appendChild(ch);
    });
    (COLF[clave] || []).forEach(function(f, k){
      var ch = document.createElement('span'), vt = valTxt(f); ch.className = 'ui-chip';
      ch.innerHTML = '<span>' + esc(f.nombre) + '</span><span class="o">' + esc(opTxt(f.tipo, f.op)) + '</span>' + (vt ? '<b>' + esc(vt) + '</b>' : '') + '<span class="x" title="Quitar filtro">✕</span>';
      ch.onclick = function(e){ if (e.target.classList.contains('x')){ e.stopPropagation(); cerrarPop(); var l = COLF[clave].slice(); l.splice(k, 1); setColF(clave, l); return; } if (t) abrirEditorCol(barra, clave, t, { i: f.i, nombre: f.nombre }, ch, k); };
      barra.appendChild(ch);
    });
    if (ctrls.length || cols.length){ var add = document.createElement('button'); add.type = 'button'; add.className = 'ui-cbtn ui-add'; add.textContent = '+ Filtro'; add.onclick = function(e){ e.stopPropagation(); abrirMenu(barra, ctrls, add, cols, clave, t); }; barra.appendChild(add); }
    if (act.length || (COLF[clave] || []).length || QLIB[clave]){ var clr = document.createElement('button'); clr.type = 'button'; clr.className = 'ui-cbtn ui-clr'; clr.textContent = 'Limpiar'; clr.onclick = function(){ cerrarPop(); act.forEach(function(c){ if (document.body.contains(c)) poner(c, porDefecto(c)); }); if (QLIB[clave]){ QLIB[clave] = ''; var qq = barra.querySelector('.ui-q input'); if (qq) qq.value = ''; } setColF(clave, []); }; barra.appendChild(clr); }
    cont.style.display = 'none';
    if (t){ t.__uiClave = clave; filtrarTabla(t, clave); }
  }

  // ── Paginación ──
  var PAG = {};
  function paginar(t){
    var clave = t.getAttribute('data-paginar') || 't', tb = t.tBodies[0]; if (!tb) return;
    var est = PAG[clave] || (PAG[clave] = { pag: 1, tam: +(localStorage.getItem('bt_pag_' + clave) || 25) || 25 });
    var todas = [].filter.call(tb.rows, function(r){ return !r.querySelector('td[colspan]') || r.cells.length > 1; });
    todas.forEach(function(r){ if (r.__uiFiltrada && r.style.display !== 'none'){ r.style.display = 'none'; r.__uiOculta = true; } });
    var filas = todas.filter(function(r){ return !r.__uiFiltrada; });
    var n = filas.length, tam = est.tam, paginas = Math.max(1, Math.ceil(n / tam));
    if (est.pag > paginas) est.pag = paginas;
    filas.forEach(function(r, i){ var ver = i >= (est.pag - 1) * tam && i < est.pag * tam; if (r.__uiOculta !== !ver){ r.__uiOculta = !ver; r.style.display = ver ? '' : 'none'; } });
    var wrap = t.closest('.table-wrap, .table-scroll, .lista, .rcb-tabla') || t;
    var pie = wrap.nextElementSibling && wrap.nextElementSibling.classList && wrap.nextElementSibling.classList.contains('ui-pag') ? wrap.nextElementSibling : null;
    if (n <= 25 && tam === 25){ if (pie) pie.parentNode.removeChild(pie); return; }
    if (!pie){ pie = document.createElement('div'); pie.className = 'ui-pag'; wrap.parentNode.insertBefore(pie, wrap.nextSibling); }
    var desde = n ? (est.pag - 1) * tam + 1 : 0, hasta = Math.min(n, est.pag * tam);
    var nums = []; for (var i = 1; i <= paginas; i++) if (i === 1 || i === paginas || Math.abs(i - est.pag) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
    pie.innerHTML = '<span>Filas por página<select>' + [10, 25, 50, 100].map(function(x){ return '<option ' + (x === tam ? 'selected' : '') + '>' + x + '</option>'; }).join('') + '</select></span><span>' + desde + '–' + hasta + ' de ' + n + '</span><span class="pg"><button type="button" data-p="' + (est.pag - 1) + '" ' + (est.pag <= 1 ? 'disabled' : '') + '>‹</button>' + nums.map(function(x){ return x === '…' ? '<button type="button" disabled>…</button>' : '<button type="button" class="' + (x === est.pag ? 'on' : '') + '" data-p="' + x + '">' + x + '</button>'; }).join('') + '<button type="button" data-p="' + (est.pag + 1) + '" ' + (est.pag >= paginas ? 'disabled' : '') + '>›</button></span>';
    pie.querySelector('select').onchange = function(){ est.tam = +this.value; est.pag = 1; try { localStorage.setItem('bt_pag_' + clave, est.tam); } catch (e) {} paginar(t); };
    pie.querySelector('.pg').onclick = function(e){ var b = e.target.closest('button[data-p]'); if (!b || b.disabled) return; est.pag = +b.dataset.p; paginar(t); t.scrollIntoView({ block: 'nearest' }); };
  }

  // Aplica filtros y paginación a lo que aparezca o cambie en la página
  var pend = false;
  function revisar(){
    pend = false;
    [].forEach.call(document.querySelectorAll('[data-chips]'), function(c){ try { chips(c); } catch (e) { console.error(e); } });
    [].forEach.call(document.querySelectorAll('table[data-paginar]'), function(t){ try { paginar(t); } catch (e) { console.error(e); } });
  }
  var obs = new MutationObserver(function(muts){
    if (pend) return;
    var relevante = muts.some(function(m){ var n = m.target; return !(n.closest && (n.closest('.ui-chips') || n.closest('.ui-pag') || n.closest('.ui-toasts') || n.closest('.ui-pal-ov'))); });
    if (relevante){ pend = true; requestAnimationFrame(revisar); }
  });
  function iniciar(){ obs.observe(document.body, { childList: true, subtree: true }); revisar(); }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
  // Al cambiar un filtro, la paginación vuelve a la página 1
  document.addEventListener('change', function(e){ if (e.target.closest && e.target.closest('[data-chips]')) Object.keys(PAG).forEach(function(k){ PAG[k].pag = 1; }); }, true);
  document.addEventListener('input', function(e){ if (e.target.closest && (e.target.closest('[data-chips]') || e.target.closest('.ui-fijo'))) Object.keys(PAG).forEach(function(k){ PAG[k].pag = 1; }); }, true);

  // ── Buscador global (Ctrl+K) ──
  var DATOS = null, CARGANDO = null;
  function rol(){ var a = window.AdminNav || {}; return { rol: a.rol || '', grupos: !!a.grupos, email: String(a.emailEfectivo || ((window.firebase && firebase.auth && firebase.auth().currentUser) || {}).email || '').toLowerCase() }; }
  function cargar(){
    if (DATOS) return Promise.resolve(DATOS);
    if (CARGANDO) return CARGANDO;
    if (!window.firebase || !firebase.database) return Promise.resolve({ res: {}, grp: {}, cot: {} });
    var db = firebase.database(), u = rol(), D = { res: {}, grp: {}, cot: {}, err: [] };
    var cot = u.rol === 'cotizador';
    var leer = function(prom, k, nombre){ return prom.then(function(s){ D[k] = Object.assign(D[k], s.val() || {}); }, function(){ D.err.push(nombre); }); };
    var ps = [];
    ps.push(leer(cot ? db.ref('finanzas/reservas').orderByChild('creadoPor').equalTo(u.email).once('value') : db.ref('finanzas/reservas').once('value'), 'res', 'reservas'));
    ps.push(leer(cot ? db.ref('finanzas/cotizaciones').orderByChild('creadoPor').equalTo(u.email).once('value') : db.ref('finanzas/cotizaciones').once('value'), 'cot', 'cotizaciones'));
    if (!cot || u.grupos) ps.push(leer(db.ref('grupos').once('value'), 'grp', 'grupos'));
    CARGANDO = Promise.all(ps).then(function(){ DATOS = D; CARGANDO = null; return D; });
    return CARGANDO;
  }
  var OV = null, SEL = 0;
  function cerrarBuscador(){ if (OV && OV.parentNode) OV.parentNode.removeChild(OV); OV = null; }
  function abrirBuscador(){
    if (OV) return;
    OV = document.createElement('div'); OV.className = 'ui-pal-ov';
    OV.innerHTML = '<div class="ui-pal" role="dialog" aria-label="Buscar"><input type="search" placeholder="Buscar reservas, grupos, pasajeros o cotizaciones…" aria-label="Buscar"><div class="res"><div class="nada">Escriba para buscar.</div></div><div class="pie">Ctrl K desde cualquier página · ↑↓ para moverse · Enter para abrir · Esc para cerrar</div></div>';
    document.body.appendChild(OV);
    var inp = OV.querySelector('input'), res = OV.querySelector('.res');
    OV.addEventListener('mousedown', function(e){ if (e.target === OV) cerrarBuscador(); });
    var pintar = function(){
      var q = norm(inp.value).trim(), toks = q.split(/\s+/).filter(Boolean), u = rol(), cot = u.rol === 'cotizador';
      var acciones = [{ t: '+ Nueva cotización', href: 'cotizador.html#nueva' }].concat(cot ? [] : [{ t: '+ Nueva reserva', href: 'gestioninterna.html#nueva-reserva' }]);
      if (!toks.length){ res.innerHTML = '<div class="g">Acciones</div>' + acciones.map(function(a){ return '<a href="' + a.href + '"><span>' + esc(a.t) + '</span></a>'; }).join(''); SEL = 0; marcar(); return; }
      var ok = function(txt){ var n = norm(txt); return toks.every(function(t){ return n.indexOf(t) >= 0; }); };
      var D = DATOS || { res: {}, grp: {}, cot: {} }, sec = [];
      var rs = Object.keys(D.res).map(function(id){ var r = D.res[id] || {}; return ok([r.codigo, r.cliente, r.concepto, r.destino].join(' ')) ? { t: [r.codigo, r.cliente].filter(Boolean).join(' · ') || 'Reserva', s: r.concepto || r.estado || '', href: (cot ? 'mis-reservas.html' : 'gestioninterna.html') + '?reserva=' + encodeURIComponent(id) } : null; }).filter(Boolean);
      var gs = [], px = [];
      Object.keys(D.grp).forEach(function(gid){ var g = D.grp[gid] || {}, m = g.meta || {}, n = Object.keys(g.respuestas || {}).length;
        if (ok(m.nombre)) gs.push({ t: m.nombre || 'Grupo', s: n + ' pasajero' + (n === 1 ? '' : 's'), href: 'grupos.html?g=' + encodeURIComponent(gid) });
        Object.keys(g.respuestas || {}).forEach(function(rid){ var r = g.respuestas[rid] || {}; if (ok([r.nombre, r.apellido, r.pasaporte, r.email].join(' '))) px.push({ t: (r.apellido || '') + ', ' + (r.nombre || ''), s: m.nombre || '', href: 'grupos.html?g=' + encodeURIComponent(gid) + '&pasajero=' + encodeURIComponent(rid) }); }); });
      var cs = Object.keys(D.cot).map(function(id){ var c = D.cot[id] || {}; return ok([c.codigo, c.cliente, c.titulo, c.destino].join(' ')) ? { t: [c.codigo, c.cliente].filter(Boolean).join(' · ') || 'Cotización', s: c.titulo || c.destino || '', href: 'cotizador.html?c=' + encodeURIComponent(id) } : null; }).filter(Boolean);
      var as = acciones.filter(function(a){ return ok(a.t); });
      [['Pasajeros', px], ['Grupos', gs], ['Reservas', rs], ['Cotizaciones', cs], ['Acciones', as]].forEach(function(x){ if (x[1].length) sec.push('<div class="g">' + x[0] + '</div>' + x[1].slice(0, 6).map(function(i){ return '<a href="' + i.href + '"><span>' + esc(i.t) + '</span><small>' + esc(i.s || '') + '</small></a>'; }).join('')); });
      res.innerHTML = sec.join('') || (DATOS ? '<div class="nada">Sin resultados.</div>' : '<div class="nada">Buscando…</div>');
      if (DATOS && DATOS.err && DATOS.err.length) res.insertAdjacentHTML('beforeend', '<div class="nada">No se pudo consultar: ' + esc(DATOS.err.join(', ')) + '.</div>');
      SEL = 0; marcar();
    };
    var marcar = function(){ var as = res.querySelectorAll('a'); [].forEach.call(as, function(a, i){ a.classList.toggle('on', i === SEL); }); var on = as[SEL]; if (on) on.scrollIntoView({ block: 'nearest' }); };
    inp.addEventListener('input', pintar);
    inp.addEventListener('keydown', function(e){
      var as = res.querySelectorAll('a');
      if (e.key === 'ArrowDown'){ e.preventDefault(); SEL = Math.min(as.length - 1, SEL + 1); marcar(); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); SEL = Math.max(0, SEL - 1); marcar(); }
      else if (e.key === 'Enter'){ var a = as[SEL]; if (a){ e.preventDefault(); location.href = a.getAttribute('href'); cerrarBuscador(); } }
      else if (e.key === 'Escape'){ cerrarBuscador(); }
    });
    pintar(); inp.focus();
    cargar().then(function(){ if (OV) pintar(); });
  }
  document.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')){ e.preventDefault(); OV ? cerrarBuscador() : abrirBuscador(); } });

  window.UI = { toast: toast, chips: chips, paginar: paginar, abrirBuscador: abrirBuscador, revisar: revisar };
})();
