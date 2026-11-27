/* Currículo dinâmico: lê data/curriculo.json */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (n) => (Math.random() * n) | 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* título com uma fonte por letra */
  $$('[data-glyph]').forEach((el) => {
    const text = el.textContent.trim(); el.setAttribute('aria-label', text);
    const draw = () => { el.innerHTML = text.split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="g f${rnd(2)}">${esc(c)}</span>`).join('')}</span>`).join(' '); };
    draw(); el.addEventListener('mouseenter', () => { let n = 0; const t = setInterval(() => { draw(); if (++n > 8) clearInterval(t); }, 55); });
  });

  let all = [], view = 'tempo', area = '', year = 0, q = '';
  Promise.all([fetch('data/curriculo.json').then((r) => r.json()), fetch('data/site.json').then((r) => r.json()).catch(() => ({}))])
    .then(([cv, site]) => {
      all = (Array.isArray(cv) ? cv : []).filter((e) => e && e.titulo);
      $('#cvBio').textContent = site.bio_curta || '';
      if (site.lattes) $('#lattesBtn').href = site.lattes;
      stats(); years(); areas(); render();
    }).catch(() => { $('#list').textContent = 'ERRO: não consegui ler data/curriculo.json'; });

  function stats() {
    const ys = all.map((e) => Number(e.ano)).filter((y) => y > 0);
    const min = Math.min(...ys), max = Math.max(...ys);
    const prem = all.filter((e) => e.area === 'Prêmios').length;
    const areasN = new Set(all.map((e) => e.area)).size;
    const data = [['entradas', all.length], ['anos de trabalho', max - min + 1], ['prêmios e seleções', prem], ['áreas', areasN]];
    $('#stats').innerHTML = data.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd data-n="${v}">0</dd></div>`).join('');
    $$('#stats dd').forEach((dd) => {
      const n = Number(dd.dataset.n); if (reduce) { dd.textContent = n; return; }
      let i = 0; const t = setInterval(() => { i += Math.max(1, Math.ceil(n / 20)); dd.textContent = Math.min(i, n); if (i >= n) clearInterval(t); }, 40);
    });
  }
  function years() {
    const ys = all.map((e) => Number(e.ano)).filter((y) => y > 0);
    const min = Math.min(...ys), max = Math.max(...ys);
    const counts = {}; ys.forEach((y) => { counts[y] = (counts[y] || 0) + 1; });
    const top = Math.max(...Object.values(counts));
    let html = '';
    for (let y = min; y <= max; y++) {
      const c = counts[y] || 0;
      html += `<button type="button" class="yr" data-y="${y}" aria-label="${y}: ${c} atividades"><b>${c}</b><i style="height:${(c / top) * 100}%;animation-delay:${(y - min) * 30}ms"></i><span>${y}</span></button>`;
    }
    $('#years').innerHTML = html;
    $('#years').onclick = (e) => {
      const b = e.target.closest('.yr'); if (!b) return;
      year = year === Number(b.dataset.y) ? 0 : Number(b.dataset.y);
      $$('.yr').forEach((x) => x.classList.toggle('on', Number(x.dataset.y) === year));
      render();
    };
  }
  function areas() {
    const list = [...new Set(all.map((e) => e.area).filter(Boolean))];
    $('#areas').innerHTML = ['tudo', ...list].map((a, i) => `<button type="button" class="btn" aria-pressed="${i === 0}" data-a="${esc(i ? a : '')}" data-text="${esc(a)}">${esc(a)}</button>`).join('');
    $('#areas').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      area = b.dataset.a; $$('#areas button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render();
    };
  }
  const hl = (text) => {
    const s = esc(text); if (!q) return s;
    const i = norm(text).indexOf(norm(q)); if (i < 0) return s;
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  };
  function item(e, i) {
    return `<article class="cv-item" style="animation-delay:${Math.min(i, 20) * 25}ms">
      <span class="cv-y">${Number(e.ano) > 0 ? esc(e.ano) : 's/d'}</span>
      <div><div class="cv-t">${hl(e.titulo)}${e.link ? ` <a href="${esc(e.link)}" target="_blank" rel="noopener" aria-label="abrir link">↗</a>` : ''}</div>
      ${e.descricao ? `<p class="cv-d">${hl(e.descricao)}</p>` : ''}</div>
      <span class="cv-tags"><span class="tag">${esc(e.tipo || '')}</span><span class="tag">${esc(e.area || '')}</span></span>
    </article>`;
  }
  function render() {
    const nq = norm(q);
    const list = all.filter((e) => (!area || e.area === area) && (!year || Number(e.ano) === year)
      && (!nq || norm(`${e.titulo} ${e.descricao} ${e.tipo} ${e.area} ${e.ano}`).includes(nq)))
      .sort((a, b) => (Number(b.ano) || 0) - (Number(a.ano) || 0));
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'entrada' : 'entradas'}${year ? ' em ' + year : ''}${area ? ' · ' + area : ''}`;
    const groups = new Map();
    list.forEach((e) => {
      const k = view === 'area' ? (e.area || 'outros') : (Number(e.ano) > 0 ? String(e.ano) : 'sem data');
      if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e);
    });
    let n = 0;
    $('#list').innerHTML = [...groups].map(([k, es]) => `<section class="cv-group"><h2>${esc(k)}</h2>${es.map((e) => item(e, n++)).join('')}</section>`).join('')
      || '<p class="cv-count">nenhum resultado. tente outra palavra.</p>';
  }
  let qt; $('#q').addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { q = e.target.value.trim(); render(); }, 120); });
  $$('.views button').forEach((b) => b.onclick = () => { view = b.dataset.view; $$('.views button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
  $('#printBtn').onclick = () => { try { window.print(); } catch { /* bloqueado na prévia */ } };
  $('#shareBtn').onclick = () => window.SereiaShare.open({ url: location.href.split('#')[0], titulo: 'Currículo de Lucas Mariano (@sushidesereia)' });
}
