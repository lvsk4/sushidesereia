/* Portfólio Lucas Mariano · @sushidesereia — v2
   Conteúdo em data/site.json e data/trabalhos.json (editáveis pelo Pages CMS). */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const media = (p) => (p ? String(p).replace(/^\/+/, '') : '');
  const rnd = (n) => (Math.random() * n) | 0;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  document.addEventListener('error', (e) => {
    const el = e.target;
    if (el && el.tagName === 'IMG' && el.closest('.media,.thumb,.r-thumb,.pk,.rgb,.hero-carousel')) el.remove();
  }, true);

  /* ---------- YouTube ---------- */
  function ytInfo(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      let id = u.searchParams.get('v');
      if (!id && u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
      if (!id && u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2];
      const list = u.searchParams.get('list');
      if (!id && !list) return null;
      return { id, list: list && !list.startsWith('RD') ? list : null };
    } catch { return null; }
  }
  const videos = (w) => arr(w.videos).map((v) => (typeof v === 'string' ? { titulo: '', url: v } : v)).filter((v) => v && ytInfo(v.url));
  const ytThumb = (w) => { const v = videos(w)[0]; const y = v && ytInfo(v.url); return y && y.id ? `https://i.ytimg.com/vi/${y.id}/hqdefault.jpg` : ''; };
  const cover = (w) => media(w.imagem) || ytThumb(w);
  const hoverImg = (w) => media(w.imagem_hover) || (w.imagem && ytThumb(w)) || '';
  const yearLabel = (w) => (Number(w.ano) > 0 ? String(w.ano) : 's/d');

  function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; }
  function posterHTML(w) {
    const h = hue(w.titulo);
    const g = `radial-gradient(circle at 30% 20%,hsl(${h} 90% 30% / .9),transparent 60%),linear-gradient(160deg,hsl(${(h + 160) % 360} 80% 10%),hsl(${(h + 260) % 360} 85% 16%))`;
    return `<div class="poster" style="--pg:${g}"><b>${esc(w.titulo)}</b></div>`;
  }
  function mediaHTML(w, withAlt) {
    const src = cover(w), alt = withAlt ? hoverImg(w) : '';
    let out = posterHTML(w);
    if (src) out += `<img src="${esc(src)}" alt="" loading="lazy">`;
    if (alt && alt !== src) out += `<img class="alt" src="${esc(alt)}" alt="" loading="lazy">`;
    return out;
  }

  /* ---------- títulos com uma fonte por letra ---------- */
  const FONTS = 2;
  function glyphify(el) {
    const text = el.dataset.final || el.textContent.trim();
    el.dataset.final = text;
    el.setAttribute('aria-label', text);
    el.classList.toggle('long', text.length > 14);
    el.innerHTML = text.split(/\s+/).map((word) => `<span class="w" aria-hidden="true">${[...word].map((ch) => `<span class="g f${rnd(FONTS)}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  }
  function shuffle(el, times = 8) {
    const gs = $$('.g', el); let n = 0;
    const tick = () => {
      gs.forEach((g) => { if (Math.random() < 0.6) g.className = `g f${rnd(FONTS)}${Math.random() < 0.25 ? ' hot' : ''}`; });
      if (++n < times) setTimeout(tick, 55); else gs.forEach((g) => g.classList.remove('hot'));
    };
    tick();
  }
  function setupGlyphs() {
    $$('[data-glyph]').forEach((el) => {
      glyphify(el);
      el.addEventListener('mouseenter', () => shuffle(el, 10));
    });
    if (reduce) return;
    setInterval(() => {
      const els = $$('[data-glyph]').filter((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      els.forEach((el) => { const gs = $$('.g', el); const g = gs[rnd(gs.length)]; if (g) g.className = `g f${rnd(FONTS)}`; });
    }, 700);
  }

  /* ---------- texto digitado ---------- */
  function typeIn(el) {
    const full = el.dataset.full || el.textContent; el.dataset.full = full;
    if (el.closest('#bioLong')) { /* digita mais rápido na bio */ }
    if (reduce) { el.textContent = full; return; }
    let i = 0; el.textContent = '';
    const step = () => { i += 2; el.textContent = full.slice(0, i); if (i < full.length) setTimeout(step, 12); };
    step();
  }
  function setupTyping() {
    const obs = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { typeIn(e.target); obs.unobserve(e.target); } }, { threshold: 0.5 });
    $$('[data-type]').forEach((el) => { el.dataset.full = el.textContent; obs.observe(el); });
  }

  /* ---------- carregar ---------- */
  const slug = (t) => 't-' + String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  Promise.all([
    fetch('data/site.json').then((r) => r.json()),
    fetch('data/trabalhos.json').then((r) => r.json()),
  ]).then(([site, works]) => {
    works = arr(works).filter((w) => w && w.titulo);
    works.sort((a, b) => (Number(b.ano) || 0) - (Number(a.ano) || 0));
    renderSite(site);
    renderWorks(works, site);
    renderGallery(works);
    renderDesk(works);
    setupGlyphs();
    setupTyping();
    startHero(site);
    const covers = works.map(cover).filter((x) => x && !/^https?:/.test(x));
    startCarousel($('#carousel'), arr(site.carrossel).map(media), covers);
    startCarousel($('[data-set=origem]'), arr(site.carrossel_origem).map(media), works.filter((w) => w.era === 'origem').map(cover).filter(Boolean));
    startCarousel($('[data-set=sig]'), works.filter((w) => w.era !== 'origem').map(cover).filter((x) => x && !/^https?:/.test(x)).reverse(), covers);
    startCarousel($('[data-set=outro]'), arr(site.carrossel_final).map(media), works.filter((w) => w.era === 'lab').map(cover));
    $$('canvas.ptext').forEach((c) => particleText(c, c.parentElement, site, { a: c.dataset.a, b: c.dataset.b, small: true, tiny: !!c.dataset.small }));
    startAbyss();
    startTrail(site);
    startErrors(site);
    setupImageFx();
    setupScrub();
    setupHgal();
    setupMesh();
    setupParallax();
    setupEggs();
    openFromHash();
    addEventListener('hashchange', openFromHash);
  }).catch((err) => {
    console.error(err);
    $('#boot').textContent = 'ERRO FATAL: não consegui ler data/*.json\nAbra pelo GitHub Pages ou por um servidor local (veja o LEIA-ME).';
  });

  /* ---------- perfil ---------- */
  function socialsHTML(s) {
    return arr(s.links).filter((l) => l && l.url).map((l) => {
      const ext = /^https?:/.test(l.url);
      return `<li><a class="btn" href="${esc(l.url)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-text="[${esc(l.rotulo)}]">[${esc(l.rotulo)}]</a></li>`;
    }).join('');
  }
  function renderSite(s) {
    if (s.bio_curta) $('#heroSub').textContent = s.bio_curta;
    $('#socials').innerHTML = socialsHTML(s);
    $('#socialsFoot').innerHTML = socialsHTML(s);
    const tagBtns = (list, tab) => list.map((a) => `<button type="button" class="mq" data-tag="${esc(a)}" data-text="${esc(a)}"${tab ? '' : ' tabindex="-1"'}>${esc(a)}</button>`).join('');
    const tg = arr(s.tags);
    $('#marquee').innerHTML = tagBtns(tg, true) + tagBtns(tg, false);
    const tg2 = [...tg].reverse();
    $('#marquee2').innerHTML = tagBtns(tg2, false) + tagBtns(tg2, false);
    const mq = $('.marquee');
    const rate = (r) => mq.querySelectorAll('.marquee-track').forEach((t) => t.getAnimations().forEach((an) => { an.updatePlaybackRate ? an.updatePlaybackRate(r) : (an.playbackRate = r); }));
    mq.addEventListener('pointerenter', () => rate(0.18));
    mq.addEventListener('pointerleave', () => rate(1));
    mq.addEventListener('focusin', () => rate(0));
    mq.addEventListener('focusout', () => rate(1));
    $('#bioImg').src = media(s.foto);
    if (s.foto_hover) $('#bioImgHover').src = media(s.foto_hover); else $('#bioImgHover').remove();
    $('#bioCredit').textContent = s.credito_foto || '';
    $('#bioShort').textContent = s.bio_curta || '';
    $('#bioLong').innerHTML = String(s.bio_longa || '').split(/\n\s*\n/).map((p) => `<p data-full="${esc(p)}">${esc(p)}</p>`).join('');
    $('#quemTags').innerHTML = arr(s.tags).slice(0, 10).map((t) => `<li><a class="tag" href="#trabalhos" data-tag="${esc(t)}">${esc(t)}</a></li>`).join('');
    $('#bioMore').addEventListener('toggle', (e) => {
      $('#bioMore summary span').textContent = e.target.open ? '− fechar' : '+ ler mais';
      if (e.target.open) $$('#bioLong p').forEach((p, i) => setTimeout(() => typeIn(p), i * 350));
    });
    if (s.foto_hover) $('#bioPhoto').dataset.fx = media(s.foto_hover);
    if (s.origem_titulo) $('#origemTitle').textContent = s.origem_titulo;
    $('#origemText').textContent = s.origem_texto || '';
    $('#origemText').setAttribute('data-type', '');
    const mail = s.email || '';
    $('#mailLink').textContent = mail; $('#mailLink').href = 'mailto:' + mail;
    if (s.telefone) {
      $('#phoneWrap').hidden = false;
      $('#phoneLink').textContent = s.telefone;
      const digits = String(s.telefone).replace(/\D/g, '');
      $('#phoneLink').href = digits.length >= 10 ? `https://wa.me/${digits.startsWith('55') ? digits : '55' + digits}` : 'tel:' + digits;
      $('#phoneLink').target = '_blank';
    }
    if (s.logo) $('#footLogo').src = media(s.logo); else $('#footLogo').remove();
    $('#year').textContent = new Date().getFullYear();
    $('#shareSite').onclick = () => window.SereiaShare.open({ url: location.href.split('#')[0], titulo: 'Lucas Mariano · @sushidesereia — portfólio' });
    try {
      const n = (Number(localStorage.getItem('lm-sinal')) || 0) + 1;
      localStorage.setItem('lm-sinal', String(n));
      $('#counter').textContent = String(n).padStart(6, '0');
    } catch { /* sem armazenamento */ }
  }

  /* ---------- trabalhos: quatro layouts ---------- */
  let current = [], layout = 'grade', filterCat = '';
  const PREM = '★ Premiados';
  const awardsHTML = (w) => arr(w.premios).map((p) => `<span class="award">★ ${esc(p)}</span>`).join('');
  const attrs = (w) => `data-i="${current.indexOf(w)}" data-areas="${esc(arr(w.areas).join('|'))}" data-prem="${arr(w.premios).length ? 1 : 0}"`;
  function rowHTML(w) {
    const star = arr(w.premios).length ? '<span class="star" title="Premiado">★</span>' : '';
    return `<li class="row" ${attrs(w)}>
      <button type="button" data-i="${current.indexOf(w)}">
        <span class="r-year">${yearLabel(w)}</span>
        <span class="r-thumb">${mediaHTML(w)}</span>
        <span class="r-title">${esc(w.titulo)}${star}<span class="r-sub">${esc(w.artista)} · ${yearLabel(w)}</span></span>
        <span class="r-tags">${arr(w.areas).slice(0, 4).map((a) => `<span class="tag">${esc(a)}</span>`).join('')}</span>
        <span class="r-go" aria-hidden="true">&gt;&gt;</span>
      </button></li>`;
  }
  /* folhear: imagens da galeria do projeto passam conforme o mouse; tracinhos mostram quantas */
  const scrubList = (w) => galleryItems(w).map((x) => x.src).filter(Boolean).slice(0, 12);
  function scrubHTML(w) {
    const n = scrubList(w).length;
    return n > 1 ? `<span class="scrub" aria-hidden="true">${'<i></i>'.repeat(n)}</span>` : '';
  }
  const LAYOUTS = {
    grade: (list) => `<div class="l-grade">${list.map((w) => `<button type="button" class="tile${w.nivel === 'destaque' ? ' big' : ''}" ${attrs(w)} data-fx="${esc(hoverImg(w))}">
        <span class="media">${mediaHTML(w, true)}${scrubHTML(w)}</span>
        <span class="awards">${awardsHTML(w)}</span>
        <span class="tile-info"><b>${esc(w.titulo)}</b><small>${esc(w.artista)} · ${yearLabel(w)} · ${esc(arr(w.areas).join(' / '))}</small></span>
      </button>`).join('')}</div>`,
    mosaico: (list) => `<div class="l-mosaico">${list.map((w, i) => `<button type="button" class="mo h${(hue(w.titulo) % 3)}" ${attrs(w)} data-fx="${esc(hoverImg(w))}" style="--d:${i * 40}ms">
        <span class="media">${mediaHTML(w, true)}${scrubHTML(w)}</span>
        <span class="mo-cap"><b>${esc(w.titulo)}</b><small>${yearLabel(w)} · ${esc(arr(w.areas)[0] || '')}</small>${arr(w.premios).length ? '<i>★</i>' : ''}</span>
      </button>`).join('')}</div>`,
    lista: (list) => `<ol class="index">${list.map(rowHTML).join('')}</ol>`,
    terminal: (list) => `<div class="win l-term"><div class="win-bar"><span>sereia@os:~/trabalhos$ busca</span><span class="win-btns">◌ ◌ ●</span></div>
      <div class="term-body">
        <label class="term-q"><span class="prompt">sereia@os:~$</span><input id="tq" type="text" autocomplete="off" spellcheck="false" placeholder="digite o que procura: clipes premiados · 3d · gaby 2023 · ajuda" aria-label="Buscar trabalhos"></label>
        <div class="term-out" id="tOut" aria-live="polite"></div>
        <p class="term-head">ANO   TÍTULO${' '.repeat(33)}ÁREA</p>
        <div id="tRows">${termRows(list)}</div>
        <p class="term-foot" id="tFoot">${list.length} arquivo(s). escreva acima ou clique numa linha.<span class="blink">█</span></p></div></div>`,
  };
  function termRows(list) {
    return list.map((w) => `<button type="button" class="term-row" ${attrs(w)}>
        <span class="t-y">${yearLabel(w).padEnd(5, ' ')}</span><span class="t-t">${esc(w.titulo)}${arr(w.premios).length ? ' <em>[★]</em>' : ''}</span><span class="t-a">${esc(arr(w.areas).join(', '))}</span></button>`).join('');
  }

  /* busca do terminal: entende palavras soltas, sinônimos e alguns comandos */
  const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const STOP = new Set('de do da dos das e em no na nos nas o a os as um uma com para pra por me mostre mostra quero ver coisas trabalhos trabalho sobre que tem algo algum alguma'.split(' '));
  const SYN = {
    clipe: ['videoclipe', 'clipe'], clipes: ['videoclipe', 'clipe'], video: ['videoclipe', 'visualizer', 'videoarte'], videos: ['videoclipe', 'visualizer', 'videoarte'],
    premiado: ['@prem'], premiados: ['@prem'], premio: ['@prem'], premios: ['@prem'], grammy: ['grammy'],
    show: ['vj', 'visuais', 'festivais', 'mapping'], shows: ['vj', 'visuais', 'festivais', 'mapping'], palco: ['vj', 'visuais', 'cenografia'], festival: ['festivais'],
    marca: ['marca'], marcas: ['marca'], publicidade: ['marca'], ativacao: ['marca'],
    exposicao: ['exposicoes'], expo: ['exposicoes'], galeria: ['exposicoes', 'arte'], arte: ['arte', 'videoarte'],
    disco: ['capa e design', 'capa'], capa: ['capa'], capas: ['capa'], album: ['capa', 'visualizer'],
    filme: ['cinema', 'direcao de arte', 'filme'], cinema: ['cinema'], longa: ['cinema', 'longa'],
    '3d': ['3d', 'imersiv', 'realidade aumentada'], imersivo: ['imersiv'], ra: ['realidade aumentada'], vr: ['imersiv'],
    projecao: ['mapping', 'vj'], videomapping: ['mapping'], performance: ['performance'], corpo: ['performance'],
  };
  function hay(w) { return norm([w.titulo, w.artista, w.ano, arr(w.areas).join(' '), w.funcao, w.descricao, arr(w.premios).join(' '), arr(w.blocos).map((b) => b.texto).join(' ')].join(' ')); }
  function searchWorks(q, pool) {
    const toks = norm(q).split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));
    if (!toks.length) return pool;
    return pool.map((w) => {
      const h = hay(w); let score = 0;
      for (const t of toks) {
        const alts = SYN[t] || [t];
        const hit = alts.some((a) => a === '@prem' ? arr(w.premios).length : h.includes(a)) || h.includes(t);
        if (!hit) return null;
        score += norm(w.titulo).includes(t) ? 3 : 1;
      }
      return { w, score: score + (w.nivel === 'destaque' ? 0.5 : 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.w);
  }
  function setupTerminal(pool) {
    const q = $('#tq'); if (!q) return;
    const out = $('#tOut');
    const say = (html) => { out.innerHTML = html; };
    const run = () => {
      const v = q.value.trim(), n = norm(v);
      if (n === 'ajuda' || n === 'help' || n === '?') {
        say(`<p>comandos: <b>ajuda</b> · <b>aleatorio</b> · <b>premiados</b> · <b>frase</b> · <b>limpar</b><br>ou escreva do seu jeito: <i>clipes premiados</i>, <i>coisas em 3d</i>, <i>gaby 2023</i>, <i>shows</i>, <i>exposições</i>, <i>marca</i>.</p>`);
        $('#tRows').innerHTML = termRows(pool); return;
      }
      if (n === 'limpar' || n === 'clear') { q.value = ''; say(''); $('#tRows').innerHTML = termRows(pool); $('#tFoot').firstChild.textContent = `${pool.length} arquivo(s). escreva acima ou clique numa linha.`; return; }
      if (n === 'aleatorio' || n === 'sorte') { const w = pool[rnd(pool.length)]; say(`<p>&gt; abrindo ${esc(w.titulo)}…</p>`); setTimeout(() => openWork(w), 350); return; }
      if (n === 'frase') { say('<p>&gt; acessando frase_defeito…</p>'); typeof openCard === 'function' && openCard(); return; }
      const res = searchWorks(v, pool);
      $('#tRows').innerHTML = termRows(res);
      $('#tFoot').firstChild.textContent = `${res.length} arquivo(s) para "${v || '*'}".`;
      say(v && !res.length ? `<p class="err">nada encontrado para "${esc(v)}". tente outra palavra ou digite <b>ajuda</b>.</p>` : '');
    };
    q.addEventListener('input', run);
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const first = $('#tRows .term-row'); if (first) openWork(current[Number(first.dataset.i)]); } });
  }

  function renderWorks(all, site) {
    current = all;
    const now = all.filter((w) => w.era !== 'origem' && w.era !== 'lab');
    const byRank = (a, b) => (b.nivel === 'destaque') - (a.nivel === 'destaque') || (Number(b.ano) || 0) - (Number(a.ano) || 0);
    const main = now.filter((w) => w.nivel !== 'arquivo').sort(byRank);
    const searchable = all.filter((w) => w.era !== 'lab').sort(byRank);
    const arq = now.filter((w) => w.nivel === 'arquivo');
    try { layout = localStorage.getItem('lm-layout') || site.layout_trabalhos || 'grade'; } catch { layout = site.layout_trabalhos || 'grade'; }
    if (!LAYOUTS[layout]) layout = 'grade';
    const listFor = () => {
      if (!filterCat) return main;
      const k = norm(filterCat);
      return searchable.filter((w) => filterCat === PREM ? arr(w.premios).length : arr(w.areas).some((a) => norm(a) === k));
    };
    const draw = () => {
      $('#works').className = `works is-${layout}`;
      const list = layout === 'terminal' && !filterCat ? searchable : listFor();
      $('#works').innerHTML = LAYOUTS[layout](list);
      $$('#layouts button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layout === layout)));
      if (layout === 'terminal') { setupTerminal(list); if (!reduce) $$('.term-row').forEach((r, i) => { r.style.animationDelay = i * 30 + 'ms'; }); }
      if ($('#arquivo')) $('#arquivo').hidden = !!filterCat;
    };
    window.__drawWorks = draw;
    draw();
    $('#layouts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-layout]'); if (!b) return;
      layout = b.dataset.layout; try { localStorage.setItem('lm-layout', layout); } catch { /* ok */ }
      glitchBurst(); draw();
    });
    $('#indexArq').innerHTML = arq.map(rowHTML).join('');
    $('#arqLabel').textContent = `[+] ABRIR ARQUIVO (${arq.length})`;
    if (!arq.length) $('#arquivo').remove();
    $('#arquivo')?.addEventListener('toggle', (e) => { $('#arqLabel').textContent = `${e.target.open ? '[-] FECHAR' : '[+] ABRIR'} ARQUIVO (${arq.length})`; });

    const counts = {};
    searchable.forEach((w) => arr(w.areas).forEach((a) => { counts[a] = (counts[a] || 0) + 1; }));
    const areas = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const hasPrem = searchable.some((w) => arr(w.premios).length);
    $('#filters').innerHTML = ['tudo', ...(hasPrem ? [PREM] : []), ...areas].map((c, i) =>
      `<button type="button" class="btn" aria-pressed="${i === 0}" data-cat="${esc(i === 0 ? '' : c)}" data-text="${esc(c)}">${esc(c)}${i ? `<sup>${c === PREM ? searchable.filter((w) => arr(w.premios).length).length : counts[c]}</sup>` : ''}</button>`).join('');
    $('#filters').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      setFilter(b.dataset.cat);
    });
    document.addEventListener('click', (e) => {
      const tag = e.target.closest('[data-tag]');
      if (tag) { e.preventDefault(); if (modal.open) modal.close(); setFilter(tag.dataset.tag, true); return; }
      const t = e.target.closest('[data-i]');
      if (t) openWork(current[Number(t.dataset.i)]);
    });
    setupPeek();
  }
  function setFilter(cat, scroll) {
    const btn = $$('#filters button').find((x) => norm(x.dataset.cat) === norm(cat));
    filterCat = btn ? btn.dataset.cat : cat;
    $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
    glitchBurst();
    window.__drawWorks && window.__drawWorks();
    if (scroll) $('#trabalhos').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  function applyFilter() { window.__drawWorks && window.__drawWorks(); }
  function glitchBurst() {
    if (reduce) return;
    document.body.classList.add('burst'); setTimeout(() => document.body.classList.remove('burst'), 300);
  }
  function setupPeek() {
    if (!finePointer) return;
    const peek = document.createElement('div');
    peek.className = 'peek';
    peek.innerHTML = '<div class="pk"></div><div class="rgb"></div>';
    document.body.appendChild(peek);
    let x = 0, y = 0, tx = 0, ty = 0, last = -1, raf = 0;
    const loop = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; peek.style.transform = `translate(${x + 24}px,${y - 90}px) rotate(${(tx - x) * 0.03}deg)`; raf = requestAnimationFrame(loop); };
    const hide = () => { peek.classList.remove('on'); cancelAnimationFrame(raf); raf = 0; last = -1; };
    $$('#works, #indexArq').forEach((list) => {
      list.addEventListener('pointermove', (e) => {
        const b = e.target.closest('.row [data-i], .term-row');
        if (!b) { hide(); return; }
        tx = e.clientX; ty = e.clientY;
        const i = Number(b.dataset.i);
        if (i !== last) {
          last = i;
          $('.pk', peek).innerHTML = mediaHTML(current[i]);
          $('.rgb', peek).innerHTML = mediaHTML(current[i]);
          peek.classList.remove('glitch'); void peek.offsetWidth; peek.classList.add('glitch');
        }
        if (!peek.classList.contains('on')) { x = tx; y = ty; peek.classList.add('on'); if (!raf) loop(); }
      });
      list.addEventListener('pointerleave', hide);
    });
  }

  /* ---------- galeria de arte: parede com etiquetas de museu ---------- */
  function renderGallery(all) {
    const past = all.filter((w) => w.era === 'origem').sort((a, b) => (Number(a.ano) || 9999) - (Number(b.ano) || 9999));
    $('#wall').innerHTML = past.map((w, k) => `<figure class="art">
        <button type="button" class="frame" data-i="${current.indexOf(w)}" data-fx="${esc(hoverImg(w))}" aria-label="Abrir ${esc(w.titulo)}">${mediaHTML(w)}</button>
        <figcaption class="plaque"><i>${String(k + 1).padStart(2, '0')}</i><b>${esc(w.titulo)}</b><span>${yearLabel(w)}${arr(w.areas)[0] ? ' · ' + esc(arr(w.areas)[0]) : ''}</span></figcaption>
      </figure>`).join('');
    if (!past.length) $('#hgal').remove();
  }

  /* galeria em tela cheia: a rolagem vertical empurra as obras na horizontal, uma por vez */
  function setupHgal() {
    const sec = $('#hgal'); if (!sec) return;
    const track = $('#wall'), figs = $$('.art', track), num = $('#hgalNum'), bar = $('#hgalBar');
    const n = figs.length; if (!n) return;
    const mq = matchMedia('(max-width: 760px), (hover: none)');
    let x = 0, tx = 0, raf = 0;
    const size = () => { sec.style.height = mq.matches ? '' : `${n * 85 + 15}vh`; track.style.transform = ''; tick(); };
    const label = (i) => { num.textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`; bar.style.width = `${((i + 1) / n) * 100}%`; };
    function tick() {
      if (mq.matches) { label(Math.round(track.scrollLeft / Math.max(1, track.clientWidth * 0.86))); return; }
      const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
      // cada obra para um instante no centro: degraus suaves em vez de linha reta
      const f = p * (n - 1), i = Math.floor(f), d = Math.max(0, Math.min(1, (f - i - 0.2) / 0.6)), ease = d < 0.5 ? 4 * d * d * d : 1 - Math.pow(-2 * d + 2, 3) / 2;
      tx = (i + (reduce ? Math.round(d) : ease)) / Math.max(1, n - 1);
      label(Math.round(f));
      if (!raf) raf = requestAnimationFrame(step);
    }
    function step() {
      raf = 0;
      const max = track.scrollWidth - innerWidth;
      x += (tx - x) * (reduce ? 1 : 0.12);
      track.style.transform = `translate3d(${-x * max}px,0,0)`;
      figs.forEach((f) => { const c = f.getBoundingClientRect(), o = (c.left + c.width / 2 - innerWidth / 2) / innerWidth; f.style.setProperty('--o', o.toFixed(3)); f.style.setProperty('--oa', Math.abs(o).toFixed(3)); });
      if (Math.abs(tx - x) > 0.0005) raf = requestAnimationFrame(step);
    }
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', size);
    track.addEventListener('scroll', tick, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (mq.matches || !/Arrow(Left|Right)/.test(e.key)) return;
      e.preventDefault();
      const r = sec.getBoundingClientRect(), span = r.height - innerHeight, cur = Math.round(Math.max(0, -r.top) / span * (n - 1));
      const to = Math.max(0, Math.min(n - 1, cur + (e.key === 'ArrowRight' ? 1 : -1)));
      scrollTo({ top: scrollY + r.top + (to / Math.max(1, n - 1)) * span + 2, behavior: reduce ? 'auto' : 'smooth' });
    });
    if (mq.addEventListener) mq.addEventListener('change', size);
    size();
  }

  /* ---------- laboratório: malha de imagens costuradas pelas bordas, que estica com o mouse ---------- */
  function renderDesk(all) {
    const lab = all.filter((w) => w.era === 'lab' && cover(w));
    if (!lab.length) { $('#lab').remove(); return; }
    const box = $('#cloud'), small = innerWidth < 760;
    const C = small ? 3 : 5, R = small ? 4 : 3;
    box.style.setProperty('--C', C); box.style.setProperty('--R', R);
    const pos = ['center', '20% 30%', '80% 70%', '50% 10%', '30% 80%', '70% 40%', '10% 60%', '90% 20%', '40% 50%', '60% 90%'];
    let html = '';
    for (let i = 0; i < C * R; i++) {
      const w = lab[i % lab.length], src = i < lab.length ? cover(w) : (galleryItems(w).map((x) => x.src).filter(Boolean)[Math.floor(i / lab.length)] || cover(w));
      html += `<button type="button" class="cl" data-i="${current.indexOf(w)}" aria-label="Abrir imagem do laboratório" style="--pos:${pos[i % pos.length]}">
        <span class="media"><img src="${esc(src)}" alt="" loading="lazy"></span></button>`;
    }
    box.innerHTML = html;
  }
  function setupMesh() {
    const box = $('#cloud'); if (!box) return;
    const C = +getComputedStyle(box).getPropertyValue('--C') || 5, R = +getComputedStyle(box).getPropertyValue('--R') || 3;
    let mx = 0.5, my = 0.5, k = 0, tk = 0, raf = 0, t = 0;
    const cx = Array(C).fill(1), cy = Array(R).fill(1);
    const w8 = (n, m, amp, sig) => Array.from({ length: n }, (_, i) => 1 + amp * Math.exp(-Math.pow((i + 0.5) / n - m, 2) / sig));
    function step() {
      raf = 0; t += 0.016;
      k += (tk - k) * 0.08;
      // sem mouse, a malha respira sozinha bem devagar
      const ax = tk ? mx : 0.5 + Math.sin(t * 0.35) * 0.35, ay = tk ? my : 0.5 + Math.cos(t * 0.27) * 0.3;
      const amp = reduce ? 0 : 0.6 + k * 2.6;
      const X = w8(C, ax, amp, 0.035), Y = w8(R, ay, amp * 0.8, 0.06);
      let moving = false;
      for (let i = 0; i < C; i++) { const d = (X[i] - cx[i]) * 0.09; cx[i] += d; if (Math.abs(d) > 0.001) moving = true; }
      for (let i = 0; i < R; i++) { const d = (Y[i] - cy[i]) * 0.09; cy[i] += d; if (Math.abs(d) > 0.001) moving = true; }
      box.style.gridTemplateColumns = cx.map((v) => v.toFixed(3) + 'fr').join(' ');
      box.style.gridTemplateRows = cy.map((v) => v.toFixed(3) + 'fr').join(' ');
      if (visible && (moving || !tk)) raf = requestAnimationFrame(step);
    }
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(step); }).observe(box);
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; tk = 1;
      if (!raf) raf = requestAnimationFrame(step);
    });
    box.addEventListener('pointerleave', () => { tk = 0; if (!raf) raf = requestAnimationFrame(step); });
  }

  /* ---------- folhear os cards ---------- */
  function setupScrub() {
    let cur = null, curW = null;
    const reset = () => {
      if (!cur) return;
      const base = cur.querySelector('.media img:not(.fx-color):not(.alt)');
      if (base && base.dataset.orig) base.src = base.dataset.orig;
      const fx = cur.querySelector('.fx-color'); if (fx && fx.dataset.orig) fx.src = fx.dataset.orig;
      cur.classList.remove('scrubbing'); $$('.scrub i', cur).forEach((d) => d.classList.remove('on'));
      cur = null;
    };
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('.tile[data-i], .mo[data-i]');
      if (el !== cur) reset();
      if (!el || !el.querySelector('.scrub')) return;
      const w = current[+el.dataset.i]; if (!w) return;
      const list = scrubList(w); if (list.length < 2) return;
      const media = el.querySelector('.media'), r = media.getBoundingClientRect();
      const idx = Math.max(0, Math.min(list.length - 1, Math.floor(((e.clientX - r.left) / r.width) * list.length)));
      const base = media.querySelector('img:not(.fx-color):not(.alt)'); if (!base) return;
      if (!base.dataset.orig) base.dataset.orig = base.getAttribute('src');
      cur = el; curW = w; el.classList.add('scrubbing');
      if (base.getAttribute('src') !== list[idx]) {
        base.src = list[idx];
        const fx = media.querySelector('.fx-color'); if (fx) { if (!fx.dataset.orig) fx.dataset.orig = fx.getAttribute('src'); fx.src = list[idx]; }
      }
      $$('.scrub i', el).forEach((d, j) => d.classList.toggle('on', j === idx));
    }, { passive: true });
    document.addEventListener('pointerleave', reset);
  }

  /* ---------- paralaxe sutil: imagens dentro dos cards e camadas de fundo ---------- */
  function setupParallax() {
    if (reduce) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = innerHeight;
      $$('.tile .media, .mo .media, .frame, .cl .media, .bio-photo').forEach((m) => {
        const r = m.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
        const o = (r.top + r.height / 2 - vh / 2) / vh;
        m.style.setProperty('--py', `${(o * -7).toFixed(2)}%`);
      });
      $$('[data-par]').forEach((l) => {
        const host = l.parentElement.getBoundingClientRect(); if (host.bottom < 0 || host.top > vh) return;
        l.style.transform = `translate3d(0,${((host.top) * -(+l.dataset.par || 0.1)).toFixed(1)}px,0) scale(1.15)`;
      });
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    run();
  }

  /* ---------- janela do trabalho ---------- */
  const modal = $('#modal');
  let openW = null;
  function embed(v, w) {
    const y = ytInfo(v.url);
    const src = y.id
      ? `https://www.youtube-nocookie.com/embed/${y.id}?autoplay=1&rel=0${y.list ? '&list=' + y.list : ''}`
      : `https://www.youtube-nocookie.com/embed/videoseries?list=${y.list}&autoplay=1`;
    $('#mMedia').innerHTML = posterHTML(w) + `<iframe src="${esc(src)}" title="${esc(v.titulo || w.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  }
  function galleryItems(w) {
    const imgs = [w.imagem, w.imagem_hover, ...arr(w.blocos).filter((b) => b.tipo === 'galeria').flatMap((b) => arr(b.imagens))].map(media).filter(Boolean);
    const items = [...new Set(imgs)].map((src) => ({ type: 'img', src }));
    videos(w).forEach((v) => { const y = ytInfo(v.url); items.push({ type: 'vid', v, src: y && y.id ? `https://i.ytimg.com/vi/${y.id}/mqdefault.jpg` : '' }); });
    if (videos(w).length) items.unshift(items.splice(items.findIndex((x) => x.type === 'vid'), 1)[0]);
    return items;
  }
  function showItem(w, it) {
    if (!it) { $('#mMedia').innerHTML = mediaHTML(w); return; }
    if (it.type === 'vid') embed(it.v, w);
    else $('#mMedia').innerHTML = `${posterHTML(w)}<img class="m-big" src="${esc(it.src)}" alt="${esc(w.titulo)}">`;
  }
  function openWork(w) {
    if (!w) return;
    openW = w;
    const items = galleryItems(w);
    showItem(w, items[0]);
    $('#mStrip').innerHTML = items.length > 1 ? items.map((it, i) => `<button type="button" class="m-th${i === 0 ? ' on' : ''}" data-g="${i}" aria-label="${it.type === 'vid' ? 'vídeo: ' + esc(it.v.titulo || '') : 'imagem ' + (i + 1)}">
        ${it.src ? `<img src="${esc(it.src)}" alt="" loading="lazy">` : posterHTML(w)}${it.type === 'vid' ? `<span class="m-play">▶ ${esc(it.v.titulo || 'vídeo')}</span>` : ''}</button>`).join('') : '';
    $('#mStrip').onclick = (e) => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      $$('#mStrip .m-th').forEach((x) => x.classList.toggle('on', x === b));
      showItem(w, items[Number(b.dataset.g)]);
    };
    $('#mBar').textContent = `sereia://${slug(w.titulo).slice(2, 34)}`;
    $('#mMeta').textContent = `${yearLabel(w)} · ${w.artista || ''}`;
    $('#mTitle').textContent = w.titulo;
    $('#mAwards').innerHTML = awardsHTML(w);
    $('#mRole').textContent = w.funcao || '';
    $('#mDesc').innerHTML = String(w.descricao || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
    $('#mTags').innerHTML = arr(w.areas).map((a) => `<a class="tag" href="#trabalhos" data-tag="${esc(a)}">${esc(a)}</a>`).join('');
    $('#mBlocks').innerHTML = blocksHTML(w);
    if ($('#mBlocks model-viewer')) loadModelViewer();
    const links = videos(w).map((v) => `<a class="btn" href="${esc(v.url)}" target="_blank" rel="noopener" data-text="${esc((v.titulo || 'vídeo') + ' ↗')}">${esc((v.titulo || 'vídeo') + ' ↗')}</a>`);
    if (w.link) links.push(`<a class="btn" href="${esc(w.link)}" target="_blank" rel="noopener" data-text="ABRIR PROJETO ↗">ABRIR PROJETO ↗</a>`);
    $('#mLinks').innerHTML = links.join('');
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    try { history.replaceState(null, '', '#' + slug(w.titulo)); } catch { /* ok */ }
  }
  function openFromHash() {
    const h = location.hash.slice(1);
    if (!h.startsWith('t-')) return;
    const w = current.find((x) => slug(x.titulo) === h);
    if (w) openWork(w);
  }
  $('#mClose').onclick = () => modal.close();
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    $('#mMedia').innerHTML = '';
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ok */ }
  });
  $('#mShare').onclick = () => {
    if (!openW) return;
    window.SereiaShare.open({ url: location.href.split('#')[0] + '#' + slug(openW.titulo), titulo: `${openW.titulo} — Lucas Mariano (@sushidesereia)` });
  };

  /* ---------- blocos de conteúdo dentro de cada trabalho ---------- */
  function videoEmbed(url) {
    const y = ytInfo(url);
    if (y) {
      const src = y.id ? `https://www.youtube-nocookie.com/embed/${y.id}?rel=0${y.list ? '&list=' + y.list : ''}` : `https://www.youtube-nocookie.com/embed/videoseries?list=${y.list}`;
      return `<div class="b-video"><iframe src="${esc(src)}" title="vídeo" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
    }
    const vm = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vm) return `<div class="b-video"><iframe src="https://player.vimeo.com/video/${vm[1]}" title="vídeo" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
    return `<div class="b-video"><video src="${esc(media(url))}" controls playsinline preload="metadata"></video></div>`;
  }
  function audioEmbed(url) {
    const u = String(url).trim();
    if (/soundcloud\.com/.test(u)) return `<iframe class="b-sc" loading="lazy" allow="autoplay" title="SoundCloud" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%23ff4fd8&auto_play=false&visual=false&show_comments=false"></iframe>`;
    const sp = u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
    if (sp) return `<iframe class="b-sp${sp[1] === 'track' || sp[1] === 'episode' ? ' one' : ''}" loading="lazy" allow="encrypted-media; clipboard-write" title="Spotify" src="https://open.spotify.com/embed/${sp[1]}/${sp[2]}?theme=0"></iframe>`;
    return `<audio controls preload="none" src="${esc(media(u))}"></audio>`;
  }
  function blocksHTML(w) {
    return arr(w.blocos).map((b) => {
      const t = b.titulo ? `<h4>${esc(b.titulo)}</h4>` : '';
      const paras = String(b.texto || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
      switch (b.tipo) {
        case 'galeria':
          if (arguments.length < 2) return '';
          return `<section class="blk b-gal">${t}<div class="b-grid">${arr(b.imagens).map((src) => `<a class="b-img fx" href="${esc(media(src))}" target="_blank" rel="noopener"><img src="${esc(media(src))}" alt="" loading="lazy"></a>`).join('')}</div></section>`;
        case 'video':
          return b.url ? `<section class="blk">${t}${videoEmbed(b.url)}${paras}</section>` : '';
        case '3d':
          return b.url ? `<section class="blk b-3d">${t}<model-viewer src="${esc(media(b.url))}" camera-controls auto-rotate shadow-intensity="1" exposure="1.1" interaction-prompt="auto" alt="${esc(b.titulo || 'objeto 3D')}"></model-viewer>${paras}<p class="b-hint">&gt; arraste para girar · role para aproximar</p></section>` : '';
        case 'ficha': {
          const rows = String(b.texto || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(':'); return i > 0 ? `<dt>${esc(l.slice(0, i))}</dt><dd>${esc(l.slice(i + 1).trim())}</dd>` : `<dd class="solo">${esc(l)}</dd>`; }).join('');
          return `<section class="blk b-ficha">${t || '<h4>Ficha técnica</h4>'}<dl>${rows}</dl></section>`;
        }
        case 'citacao':
          return `<section class="blk b-quote"><blockquote>${esc(b.texto)}</blockquote>${b.url ? `<cite>— ${esc(b.url)}</cite>` : ''}</section>`;
        case 'audio':
          return b.url ? `<section class="blk b-audio">${t}${audioEmbed(b.url)}${paras}</section>` : '';
        case 'arquivo':
          return b.url ? `<section class="blk b-file">${t}${paras}<a class="btn" href="${esc(media(b.url))}" target="_blank" rel="noopener" download data-text="baixar">⇩ ${esc(b.titulo || String(b.url).split('/').pop())}</a></section>` : '';
        case 'link':
          return b.url ? `<section class="blk"><a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener" data-text="${esc(b.titulo || b.url)}">${esc(b.titulo || b.url)} ↗</a></section>` : '';
        default:
          return `<section class="blk b-text">${t}${paras}</section>`;
      }
    }).join('');
  }
  let mvLoading = false;
  function loadModelViewer() {
    if (mvLoading || customElements.get('model-viewer')) return;
    mvLoading = true;
    const sc = document.createElement('script');
    sc.type = 'module';
    sc.src = 'https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
    document.head.appendChild(sc);
  }

  /* ---------- hover: imagem em P&B que revela cor com jitter onde o mouse passa ---------- */
  function setupImageFx() {
    if (!finePointer) return;
    const SEL = '.tile .media, .mo .media, .frame, .card .thumb, .desk-img, .bio-photo, .b-img, .r-thumb';
    let cur = null;
    document.addEventListener('pointermove', (e) => {
      const box = e.target.closest(SEL);
      if (cur && cur !== box) { cur.classList.remove('fx-on'); cur = null; }
      if (!box) return;
      const base = box.querySelector('img:not(.fx-color):not(.alt):not(.hover)');
      if (!base) return;
      let c = box.querySelector(':scope > .fx-color');
      if (!c) {
        const host = box.closest('[data-fx]');
        c = document.createElement('img');
        c.className = 'fx-color'; c.alt = ''; c.setAttribute('aria-hidden', 'true');
        c.src = (host && host.dataset.fx) || base.currentSrc || base.src;
        c.onerror = () => { c.src = base.currentSrc || base.src; };
        box.appendChild(c);
      }
      const r = box.getBoundingClientRect();
      box.style.setProperty('--mx', `${e.clientX - r.left}px`);
      box.style.setProperty('--my', `${e.clientY - r.top}px`);
      box.style.setProperty('--fr', `${Math.max(90, Math.min(r.width, r.height) * 0.42)}px`);
      box.classList.add('fx-on'); cur = box;
    }, { passive: true });
  }

  /* ---------- easter eggs ---------- */
  const EGGS = ['festa', 'sereia', 'rec', 'obra', 'sticker', 'logo', 'frase'];
  const FD = window.FRASE_DEFEITO || { frases: [], cartoes: [], texturas: [] };
  const FRASES = FD.frases.length ? FD.frases : ['sinal instável', 'memória cheia de mar', 'tente de novo'];
  let found;
  function eggFound(id) {
    if (!found.has(id)) {
      found.add(id);
      try { localStorage.setItem('lm-eggs', JSON.stringify([...found])); } catch { /* ok */ }
    }
    $('#eggsCount').textContent = `segredos encontrados: ${found.size}/${EGGS.length}`;
    if (found.size === EGGS.length) eggMsg('★ todos os segredos encontrados. o sistema agora é seu ★', 7000);
  }
  function eggMsg(text, ms = 4200) {
    const d = document.createElement('div');
    d.className = 'egg-msg';
    d.innerHTML = `<span class="prompt">sereia@os:~$</span> ${esc(text)}<span class="blink">█</span>`;
    $('#eggLayer').appendChild(d);
    setTimeout(() => d.remove(), ms);
  }
  function rain(chars, ms = 6000, cls = '') {
    const cv = document.createElement('canvas'); cv.className = 'egg-rain ' + cls; document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const cols = Math.floor(W / 18), ys = Array.from({ length: cols }, () => Math.random() * -H);
    const t0 = performance.now();
    (function loop(now) {
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, W, H);
      ctx.font = '20px VT323, monospace';
      ys.forEach((y, i) => {
        ctx.fillStyle = Math.random() < 0.1 ? '#ff4fd8' : '#3dffa2';
        ctx.fillText(chars[rnd(chars.length)], i * 18, y);
        ys[i] = y > H + Math.random() * 400 ? 0 : y + 18;
      });
      if (now - t0 < ms) requestAnimationFrame(loop); else cv.remove();
    })(t0);
  }
  /* Frase Defeito: cartão secreto com ASCII digitado linha a linha */
  function openCard(i) {
    const cs = FD.cartoes; if (!cs.length) return;
    const c = cs[i ?? rnd(cs.length)];
    $('.fd-card')?.remove();
    const d = document.createElement('div');
    d.className = 'fd-card win'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Frase Defeito: ' + c.frase);
    d.innerHTML = `<div class="win-bar"><span>sereia://frase_defeito</span><button type="button" class="x" aria-label="Fechar">×</button></div>
      <div class="win-body"><pre class="fd-art" aria-hidden="true"></pre><p class="fd-frase"></p><p class="fd-sign">Lucas Mariano · Frase Defeito · 2012–2018</p>
      <p class="fd-actions"><button type="button" class="btn fd-next" data-text="outra frase">outra frase</button></p></div>`;
    document.body.appendChild(d);
    const pre = $('.fd-art', d), lines = c.arte.split('\n');
    let li = 0;
    const step = () => { if (!d.isConnected) return; pre.textContent = lines.slice(0, ++li).join('\n'); if (li < lines.length) setTimeout(step, reduce ? 0 : 55); else typeTo($('.fd-frase', d), c.frase); };
    step();
    $('.x', d).onclick = () => d.remove();
    $('.fd-next', d).onclick = () => openCard((cs.indexOf(c) + 1) % cs.length);
    addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { d.remove(); removeEventListener('keydown', esc); } });
    eggFound('frase');
  }
  function typeTo(el, text) {
    let i = 0; const go = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(go, reduce ? 0 : 28); }; go();
  }
  function setupTextures() {
    const tx = FD.texturas; if (!tx.length) return;
    let n = 0;
    $$('main > section.band, footer.band').forEach((sec) => {
      [0, 1].forEach((k) => {
        const i = n++;
        const pre = document.createElement('pre');
        pre.className = `ascii-float${i % 3 === 0 ? ' pink' : ''}`;
        pre.textContent = tx[(i * 3 + 1) % tx.length];
        if (k) { pre.style.bottom = '-2px'; pre.style.right = `${6 + ((i * 29) % 50)}%`; }
        else { pre.style.top = '8px'; pre.style.left = `${8 + ((i * 31) % 55)}%`; }
        pre.style.setProperty('--d', `${14 + (i % 4) * 4}s`);
        pre.setAttribute('aria-hidden', 'true');
        pre.addEventListener('click', () => openCard());
        sec.appendChild(pre);
      });
    });
  }

  function setupEggs() {
    setupTextures();
    try { found = new Set(JSON.parse(localStorage.getItem('lm-eggs') || '[]')); } catch { found = new Set(); }
    $('#eggsCount').textContent = `segredos encontrados: ${found.size}/${EGGS.length}`;
    // 1. código Konami: festa de aparelhagem
    const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let k = 0, typed = '';
    addEventListener('keydown', (e) => {
      if (e.target.closest('input,textarea')) return;
      k = e.key === KON[k] || e.key.toLowerCase() === KON[k] ? k + 1 : (e.key === KON[0] ? 1 : 0);
      if (k === KON.length) {
        k = 0; document.body.classList.add('party'); eggMsg('modo festa ativado', 6000);
        rain(['♪', '♫', '★', '><>', '✦'], 7000, 'party-rain'); setTimeout(() => document.body.classList.remove('party'), 7000); eggFound('festa');
      }
      // 2. digitar "sereia"
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-6);
        if (typed.endsWith('frase')) { typed = ''; openCard(); }
        if (typed === 'sereia') {
          document.body.classList.add('giant'); window.__sereioGiant = performance.now();
          eggMsg('o sereio ouviu você chamar…', 5000); setTimeout(() => document.body.classList.remove('giant'), 5000); eggFound('sereia');
        }
      }
    });
    // 3. botão REC: sem sinal → canal aleatório
    $('[data-egg=rec]')?.addEventListener('click', () => {
      document.body.classList.add('static');
      setTimeout(() => { document.body.classList.remove('static'); eggMsg(`canal ${10 + rnd(89)}: ${FRASES[rnd(FRASES.length)]}`); }, 900);
      eggFound('rec');
    });
    // 4. "sempre em construção": frase aleatória
    const obra = $('[data-egg=obra]');
    const obraGo = () => { eggMsg(FRASES[rnd(FRASES.length)]); eggFound('obra'); };
    obra?.addEventListener('click', obraGo);
    obra?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); obraGo(); } });
    // 5. adesivos espalhados pela página
    const ST = [['★ NOVO!', 'pink'], ['⚡ QUENTE', 'warn'], ['><> peixe', 'cyan'], ['✉ deixe um oi', 'green'], ['☆ 1998 ☆', 'pink']];
    $('#stickers').innerHTML = ST.map(([t, c], i) => `<button type="button" class="sticker ${c}" style="--sx:${[3, 92, 6, 90, 4][i]}%;--sy:${[38, 62, 120, 160, 210][i]}vh;--sr:${(i % 2 ? 1 : -1) * (6 + i * 3)}deg" aria-label="adesivo secreto">${esc(t)}</button>`).join('');
    $('#stickers').setAttribute('aria-hidden', 'false');
    $('#stickers').addEventListener('click', (e) => {
      const b = e.target.closest('.sticker'); if (!b) return;
      b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 600);
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('span'); s.className = 'confetti'; s.textContent = ['★', '✦', '♥', '><>'][rnd(4)];
        s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
        s.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`); s.style.setProperty('--dy', `${-80 - Math.random() * 200}px`);
        document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
      }
      eggMsg(FRASES[rnd(FRASES.length)]); eggFound('sticker');
    });
    // 6. logotipo do rodapé clicado 5 vezes: chuva de código
    let lc = 0, lt = 0;
    $('#footLogo')?.addEventListener('click', () => {
      const now = performance.now(); lc = now - lt < 900 ? lc + 1 : 1; lt = now;
      if (lc >= 5) { lc = 0; rain('SUSHIDESEREIA01アマゾン'.split(''), 6000); eggMsg('acesso ao código-fonte da sereia liberado', 5000); eggFound('logo'); }
    });
  }

  /* ---------- sinal de rolagem e navegação ---------- */
  const bar = $('#signalBar');
  const navLinks = $$('.nav a[href^="#"]');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
    let on = null;
    for (const a of navLinks) { const s = document.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < innerHeight * 0.4) on = a; }
    navLinks.forEach((a) => a.classList.toggle('on', a === on));
  }, { passive: true });

  /* ---------- abertura ---------- */
  function startHero(site) {
    const boot = $('#boot');
    const lines = [
      ['sereia@os:~$ ./boot lucas_mariano', ''],
      ['montando memória............. ', 'ok'],
      [`carregando: ${(window.FRASE_DEFEITO && window.FRASE_DEFEITO.frases.length) ? window.FRASE_DEFEITO.frases[Math.floor(Math.random() * window.FRASE_DEFEITO.frases.length)] : 'ancestral_futurismo'}… `, 'ok'],
      ['ERRO 0x5E: sereia fora d\'água — tentando de novo', 'err'],
      ['sinal restabelecido.', 'ok'],
    ];
    if (reduce) boot.innerHTML = lines.map(([t, c]) => `<span class="${c}">${esc(t)}${c === 'ok' ? '[ok]' : ''}</span>`).join('\n');
    else {
      let li = 0, ci = 0, html = '';
      const type = () => {
        if (li >= lines.length) { setTimeout(() => { html = ''; li = 0; ci = 0; type(); }, 9000); return; }
        const [t, c] = lines[li];
        ci += 2;
        const shown = t.slice(0, ci);
        boot.innerHTML = html + `<span class="${c === 'err' ? 'err' : ''}">${esc(shown)}</span>`;
        if (ci >= t.length) {
          html += `<span class="${c === 'err' ? 'err' : ''}">${esc(t)}</span>${c === 'ok' ? '<span class="ok">[ok]</span>' : ''}\n`;
          const kept = html.split('\n'); if (kept.length > 5) html = kept.slice(-5).join('\n');
          boot.innerHTML = html; li++; ci = 0; setTimeout(type, c === 'err' ? 900 : 260);
        } else setTimeout(type, 18);
      };
      type();
    }
    const tc = $('#tc'); const t0 = performance.now();
    setInterval(() => {
      const s = (performance.now() - t0) / 1000, f = ((s % 1) * 30) | 0;
      const p = (n) => String(n | 0).padStart(2, '0');
      tc.textContent = `${p(s / 3600)}:${p((s / 60) % 60)}:${p(s % 60)}:${p(f)}`;
    }, 50);

    particleText($('#heroCanvas'), $('.hero'), site, { a: site.codinome || '@sushidesereia', b: '@logo' });
  }

  /* ---------- texto de partículas: forma A → correnteza → forma B ---------- */
  function particleText(cv, host, site, opt) {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, P = [], mode = 'a', modeT = 0, t = 0, running = false, next = 'b';
    const mouse = { x: -9999, y: -9999 };
    const logo = new Image();
    const logoReady = new Promise((res) => { logo.onload = res; logo.onerror = res; });
    logo.src = media(site.logo) || 'media/logo-lucas-mariano.png';
    function sample(draw, gap) {
      const o = document.createElement('canvas'); o.width = W; o.height = H;
      const g = o.getContext('2d'); draw(g);
      const d = g.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
      return pts;
    }
    function drawer(what, cx, cy) {
      return (g) => {
        if (what === '@logo' && logo.naturalWidth) {
          const lw = Math.min(W * (W < 600 ? 0.9 : opt.small ? 0.55 : 0.66), opt.small ? 640 : 900), lh = lw * logo.naturalHeight / logo.naturalWidth;
          g.drawImage(logo, cx - lw / 2, cy - lh / 2, lw, Math.min(lh, H * 0.8));
          return;
        }
        const txt = what === '@logo' ? 'LUCAS MARIANO' : what;
        let fs = Math.min(W / (opt.tiny ? 9 : 6), opt.tiny ? 96 : opt.small ? 150 : 180); g.font = `${fs}px VT323, monospace`;
        const mw = g.measureText(txt).width, lim = W * (opt.tiny ? 0.7 : 0.88); if (mw > lim) fs *= lim / mw;
        g.font = `${fs}px VT323, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
        g.fillText(txt, cx, cy);
      };
    }
    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = W < 600 ? 4 : W > 1700 ? 6 : 5, cx = W / 2, cy = opt.small ? H * 0.5 : H * (W < 1000 ? 0.32 : 0.38);
      const A = sample(drawer(opt.a, cx, cy), gap), B = sample(drawer(opt.b, cx, cy), gap);
      const n = Math.max(A.length, B.length, 1), old = P; P = [];
      for (let i = 0; i < n; i++) {
        const o = old[i];
        P.push({ x: o ? o.x : Math.random() * W, y: o ? o.y : Math.random() * H, vx: 0, vy: 0,
          a: A[i % Math.max(1, A.length)] || [cx, cy], b: B[i % Math.max(1, B.length)] || [cx, cy], c: Math.random() < 0.16 ? 1 : 0, s: Math.random() });
      }
    }
    const flow = (x, y, k) => Math.sin(x * 0.006 + k) * 1.4 + Math.cos(y * 0.011 - k * 0.7) * 0.9;
    function frame() {
      if (!running) return;
      t += 1 / 60; modeT += 1 / 60;
      if (mode !== 'river' && modeT > (mode === 'a' ? 2.8 : 4.6)) { next = mode === 'a' ? 'b' : 'a'; mode = 'river'; modeT = 0; }
      else if (mode === 'river' && modeT > 1.25) { mode = next; modeT = 0; }
      ctx.clearRect(0, 0, W, H);
      const band = Math.random() < (mode === 'a' ? 0.4 : 0.05) ? [Math.random() * H, 6 + Math.random() * 40, (Math.random() - 0.5) * 70] : null;
      const sz = W > 1700 ? 3 : 2;
      ctx.shadowBlur = 0;
      for (const p of P) {
        const tg = mode === 'b' ? p.b : p.a;
        if (mode === 'river') { const ang = flow(p.x, p.y, t); p.vx += Math.cos(ang) * 0.9 + 0.35; p.vy += Math.sin(ang) * 0.6; }
        else { const k = mode === 'b' ? 0.022 + p.s * 0.02 : 0.045; p.vx += (tg[0] - p.x) * k; p.vy += (tg[1] - p.y) * k; }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { const f = (9000 - d2) / 9000 * 3.2, d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        if (p.x > W + 20) p.x = -20;
        let x = p.x; if (band && p.y > band[0] && p.y < band[0] + band[1]) x += band[2];
        ctx.fillStyle = '#000'; ctx.fillRect(x + 1, p.y + 1, sz, sz);
        ctx.fillStyle = p.c ? '#ff4fd8' : (Math.random() < 0.05 ? '#ffffff' : '#3dffa2');
        ctx.fillRect(x, p.y, sz, sz);
      }
      requestAnimationFrame(frame);
    }
    let built = false;
    const ready = Promise.all([logoReady, document.fonts ? document.fonts.ready : null]);
    new IntersectionObserver(([e]) => {
      ready.then(() => {
        if (!built) { build(); built = true; if (reduce) { ctx.fillStyle = '#3dffa2'; for (const p of P) ctx.fillRect(p.b[0], p.b[1], 2, 2); } }
        if (reduce) return;
        const was = running; running = e.isIntersecting; if (running && !was) frame();
      });
    }, { rootMargin: '100px' }).observe(host);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
    host.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  }

  /* carrossel de imagens em glitch */
  function startCarousel(box, list, fallback) {
    if (!box) return;
    let srcs = list.filter(Boolean); if (!srcs.length) srcs = fallback.filter(Boolean);
    if (box.classList.contains('slices')) return startSlices(box, srcs);
    box.innerHTML = srcs.map((x) => `<img src="${esc(x)}" alt="" loading="lazy">`).join('');
    let i = -1, timer = 0;
    const show = () => {
      const l = $$('img', box); if (!l.length) return;
      l.forEach((im) => { if (im.classList.contains('on')) { im.classList.remove('on'); im.classList.add('out'); setTimeout(() => im.classList.remove('out'), 450); } });
      i = (i + 1) % l.length; l[i].classList.add('on');
    };
    show();
    if (reduce) return;
    new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(show, 2300); }).observe(box);
  }

  /* faixas horizontais que deslizam como sinal de TV mal sintonizado, trocando de imagem aos pedaços */
  function startSlices(box, srcs) {
    if (!srcs.length) return;
    const N = 9;
    box.innerHTML = Array.from({ length: N }, (_, i) => `<span class="sl" style="--i:${i};--n:${N}"><b></b><b></b></span>`).join('');
    const sl = $$('.sl', box);
    let k = 0, timer = 0;
    const set = (b, src) => { b.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`; };
    sl.forEach((s) => set(s.children[0], srcs[0]));
    const show = () => {
      k = (k + 1) % srcs.length;
      sl.forEach((s, i) => {
        const [a, b] = s.children, dir = i % 2 ? 1 : -1;
        set(b, srcs[k]);
        b.animate([{ transform: `translateX(${dir * 105}%)` }, { transform: `translateX(${dir * -2}%)`, offset: 0.85 }, { transform: 'translateX(0)' }],
          { duration: 700 + ((i * 7) % 5) * 140, delay: ((i * 3) % N) * 55, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
          .onfinish = () => { set(a, srcs[k]); b.getAnimations().forEach((x) => x.cancel()); b.style.backgroundImage = ''; };
      });
    };
    if (reduce || srcs.length < 2) return;
    new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(show, 2800); }).observe(box);
  }

  /* ---------- fundo: céu estrelado que vira rio, com igapó crescendo ---------- */
  function startAbyss() {
    const cv = $('#abyss'), ctx = cv.getContext('2d');
    let W, H, HZ; const stars = [], bubbles = [], fish = []; let shoot = null;
    let roots = [], rootCv = document.createElement('canvas'), drawnTo = -1;
    const sr = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function grow(rand, x, y, ang, len, w, depth, order, out) {
      const steps = 6 + ((rand() * 5) | 0);
      let px = x, py = y, a = ang;
      for (let i = 0; i < steps; i++) {
        a += (rand() - 0.5) * 0.5;
        const nx = px + Math.cos(a) * len / steps, ny = py + Math.sin(a) * len / steps;
        out.push({ x1: px, y1: py, x2: nx, y2: ny, w: Math.max(0.6, w * (1 - i / steps * 0.5)), o: order + i / steps, leaf: depth < 2 && rand() < 0.35 });
        px = nx; py = ny;
        if (depth > 0 && rand() < 0.28) grow(rand, px, py, a + (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.6), len * 0.55, w * 0.6, depth - 1, order + i / steps, out);
      }
    }
    function buildRoots() {
      const rand = sr(7); roots = [];
      const n = W < 600 ? 5 : 9;
      for (let i = 0; i < n; i++) {
        const side = i % 3;
        if (side === 0) grow(rand, -10, HZ + rand() * (H - HZ), -0.2 + rand() * 0.5 - 0.3, W * (0.18 + rand() * 0.2), 5, 4, rand() * 0.3, roots);
        else if (side === 1) grow(rand, W + 10, HZ + rand() * (H - HZ), Math.PI + 0.3 - rand() * 0.6, W * (0.18 + rand() * 0.2), 5, 4, rand() * 0.3, roots);
        else grow(rand, rand() * W, H + 10, -Math.PI / 2 + (rand() - 0.5) * 0.8, H * (0.25 + rand() * 0.25), 6, 4, rand() * 0.3, roots);
      }
      const max = Math.max(...roots.map((r) => r.o), 1);
      roots.forEach((r) => { r.o /= max; });
      rootCv.width = W; rootCv.height = H; drawnTo = -1;
    }
    function drawRoots(prog) {
      const q = Math.round(prog * 200) / 200;
      if (q === drawnTo) return;
      drawnTo = q;
      const g = rootCv.getContext('2d'); g.clearRect(0, 0, W, H); g.lineCap = 'round';
      for (const r of roots) {
        if (r.o > q) continue;
        g.strokeStyle = 'rgba(14,70,52,0.85)'; g.lineWidth = r.w;
        g.beginPath(); g.moveTo(r.x1, r.y1); g.lineTo(r.x2, r.y2); g.stroke();
        g.strokeStyle = 'rgba(61,255,162,0.18)'; g.lineWidth = Math.max(0.5, r.w * 0.25);
        g.beginPath(); g.moveTo(r.x1, r.y1 - r.w * 0.3); g.lineTo(r.x2, r.y2 - r.w * 0.3); g.stroke();
        if (r.leaf) { g.fillStyle = 'rgba(61,255,162,0.35)'; g.fillRect(r.x2 - 1.5, r.y2 - 1.5, 3, 3); }
      }
    }
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; HZ = H * 0.56; buildRoots(); };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 200; i++) stars.push({ x: Math.random(), y: Math.random() * 0.56, r: Math.random() < 0.1 ? 2 : 1, p: Math.random() * 6 });
    for (let i = 0; i < 24; i++) bubbles.push({ x: Math.random(), y: 0.56 + Math.random() * 0.44, r: 2 + Math.random() * 5, v: 0.0006 + Math.random() * 0.001, p: Math.random() * 6 });
    const FISH = ['..xxxx..', '.xxxxxx.x', 'xoxxxxxxxx', '.xxxxxx.x', '..xxxx..'];
    for (let i = 0; i < 5; i++) fish.push({ x: Math.random(), y: 0.62 + Math.random() * 0.33, v: (0.0004 + Math.random() * 0.0008) * (Math.random() < 0.5 ? -1 : 1), s: 2 + rnd(3), c: ['#3dffa2', '#ff4fd8', '#48e5ff', '#ffd43b'][rnd(4)], p: Math.random() * 6 });
    function drawFish(f, t) {
      const px = f.s, dir = f.v > 0 ? 1 : -1, X = f.x * W, Y = f.y * H + Math.sin(t * 2 + f.p) * 6;
      ctx.globalAlpha = 0.6;
      FISH.forEach((row, ry) => [...row].forEach((ch, rx) => {
        if (ch === '.') return;
        ctx.fillStyle = ch === 'o' ? '#03060a' : f.c;
        ctx.fillRect(dir > 0 ? X + (9 - rx) * px : X + rx * px, Y + ry * px, px, px);
      }));
    }
    let t = 0;
    const prog = () => { const h = document.documentElement; return 0.12 + 0.88 * Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); };
    (function loop() {
      t += 1 / 60;
      ctx.globalAlpha = 1;
      const sky = ctx.createLinearGradient(0, 0, 0, HZ);
      sky.addColorStop(0, '#02020a'); sky.addColorStop(0.7, '#071030'); sky.addColorStop(1, '#0d2a3a');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ);
      const sea = ctx.createLinearGradient(0, HZ, 0, H);
      sea.addColorStop(0, '#04202a'); sea.addColorStop(0.4, '#021614'); sea.addColorStop(1, '#010806');
      ctx.fillStyle = sea; ctx.fillRect(0, HZ, W, H - HZ);
      for (const s of stars) {
        const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + s.p));
        ctx.globalAlpha = a; ctx.fillStyle = s.r > 1 ? '#ffd43b' : '#e6fff1';
        ctx.fillRect(s.x * W, s.y * H, s.r, s.r);
        const ry = HZ + (HZ - s.y * H) * 0.6;
        if (ry < H) { ctx.globalAlpha = a * 0.25; ctx.fillRect(s.x * W + Math.sin(t * 2 + s.p * 3) * 4, ry, s.r * 3, s.r); }
      }
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#48e5ff';
      for (let i = 0; i < 6; i++) { const y = HZ + i * 2; ctx.globalAlpha = 0.18 - i * 0.025; ctx.fillRect(0, y + Math.sin(t + i) * 1.5, W, 1); }
      if (!reduce) {
        if (!shoot && Math.random() < 0.004) shoot = { x: Math.random() * W * 0.6, y: Math.random() * HZ * 0.6, l: 1 };
        if (shoot) {
          ctx.globalAlpha = shoot.l; ctx.strokeStyle = '#e6fff1'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - 80, shoot.y - 30); ctx.stroke();
          shoot.x += 9; shoot.y += 3.4; shoot.l -= 0.03; if (shoot.l <= 0) shoot = null;
        }
        for (const b of bubbles) {
          b.y -= b.v; if (b.y < 0.57) { b.y = 1.05; b.x = Math.random(); }
          ctx.globalAlpha = 0.35; ctx.strokeStyle = '#48e5ff'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(b.x * W + Math.sin(t * 1.5 + b.p) * 8, b.y * H, b.r, 0, 6.29); ctx.stroke();
        }
        for (const f of fish) { f.x += f.v; if (f.x > 1.1) f.x = -0.1; if (f.x < -0.1) f.x = 1.1; drawFish(f, t); }
      } else fish.forEach((f) => drawFish(f, 0));
      drawRoots(reduce ? 1 : prog());
      ctx.globalAlpha = 0.9; ctx.drawImage(rootCv, 0, 0);
      if (!reduce) requestAnimationFrame(loop);
    })();
  }

  /* ---------- erro de sistema que vira convite para compartilhar ---------- */
  function startErrors(site) {
    // o erro de compartilhar aparece uma vez só, quando a pessoa chega ao fim da página
    const msgs = arr(site.erros), foot = $('#contato');
    if (!foot || !('IntersectionObserver' in window)) return;
    try { if (sessionStorage.getItem('sereia-share')) return; } catch { /* sem storage */ }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || modal.open || $('#errs').children.length) return;
      io.disconnect();
      try { sessionStorage.setItem('sereia-share', '1'); } catch { /* ok */ }
      setTimeout(() => {
        window.SereiaShare.open({ url: location.href.split('#')[0], titulo: 'Lucas Mariano · @sushidesereia — portfólio', erro: msgs.length ? msgs[rnd(msgs.length)] : undefined });
        $$('#errs .err-box').forEach((d) => d.classList.add('mini'));
        if (!reduce) glitchBurst();
      }, 900);
    }, { threshold: 0.35 });
    io.observe(foot);
  }

  /* ---------- sereio: retrato de Lucas (casaco de pelúcia rosa, óculos brancos), nadando com calma ---------- */
  function startTrail(site) {
    if (!finePointer || reduce) return;
    const gifs = arr(site.gifs).map((g) => (typeof g === 'string' ? g : g && g.url)).filter(Boolean);
    const cv = $('#trail'), ctx = cv.getContext('2d');
    let W, H, dpr = 1; const bubbles = []; let mx = -200, my = -200, last = 0, gi = 0, seen = false;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; body.x = mx + 60; body.y = my + 40; tail.forEach((p) => { p.x = body.x; p.y = body.y; }); }
      const now = performance.now();
      if (gifs.length) {
        if (now - last > 140) {
          last = now;
          const im = document.createElement('img'); im.className = 'gif-trail'; im.src = gifs[gi++ % gifs.length]; im.alt = '';
          im.style.left = mx - 16 + 'px'; im.style.top = my - 16 + 'px';
          document.body.appendChild(im);
          im.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px) scale(.6)' }], { duration: 1200 }).onfinish = () => im.remove();
        }
      }
    });
    document.addEventListener('mouseleave', () => { seen = false; });

    const body = { x: -200, y: -200, vx: 0, vy: 0, dir: 1, tilt: 0, s: 1 };
    const tail = Array.from({ length: 14 }, () => ({ x: -200, y: -200 }));
    const SEG = 6.5, OUT = '#1a0f1a';
    let t = 0;
    function drawTail() {
      const L = [], R = [];
      for (let i = 0; i < tail.length; i++) {
        const p = tail[i], q = tail[Math.min(i + 1, tail.length - 1)], o = tail[Math.max(i - 1, 0)];
        const ang = Math.atan2(q.y - o.y, q.x - o.x) + Math.PI / 2;
        const w = (12 * (1 - i / tail.length) + 2.5) * body.s;
        L.push([p.x + Math.cos(ang) * w, p.y + Math.sin(ang) * w]); R.push([p.x - Math.cos(ang) * w, p.y - Math.sin(ang) * w]);
      }
      ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
      for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath();
      const g = ctx.createLinearGradient(tail[0].x, tail[0].y, tail[tail.length - 1].x, tail[tail.length - 1].y);
      g.addColorStop(0, '#46f0b0'); g.addColorStop(0.6, '#1fc28a'); g.addColorStop(1, '#0f8f6a');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.2;
      for (let i = 2; i < tail.length - 3; i += 2) { const p = tail[i]; ctx.beginPath(); ctx.arc(p.x, p.y, (5 * (1 - i / tail.length) + 2) * body.s, 0.3, Math.PI - 0.3); ctx.stroke(); }
      const a = tail[tail.length - 1], b = tail[tail.length - 3];
      const ang = Math.atan2(a.y - b.y, a.x - b.x), flap = Math.sin(t * 2.2) * 0.25;
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang); ctx.scale(body.s, body.s);
      ctx.fillStyle = '#ff8fd0'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -20 - flap * 18, 28, -18); ctx.quadraticCurveTo(15, -5, 11, 0); ctx.quadraticCurveTo(15, 5, 28, 18); ctx.quadraticCurveTo(14, 20 + flap * 18, 0, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    function fur(cx, cy, r, n, col) {
      ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (i % 2 ? 0.86 : 1.06); ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    function drawBody() {
      ctx.save();
      ctx.translate(body.x, body.y); ctx.rotate(body.tilt); ctx.scale(body.dir * body.s, body.s);
      ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const sway = Math.sin(t * 1.6) * 0.18;
      // braços em manga de pelúcia rosa, mãos que remam devagar
      ctx.fillStyle = '#ff9ad5';
      ctx.beginPath(); ctx.ellipse(-17, -8, 6.5, 13, 0.35 + sway, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(17, -8, 6.5, 13, -0.35 - sway, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2c1a8';
      ctx.beginPath(); ctx.arc(-20 - sway * 6, 4, 3.6, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(20 + sway * 6, 4, 3.6, 0, 6.29); ctx.fill(); ctx.stroke();
      // casaco de pelúcia rosa
      fur(0, -9, 17, 22, '#ff9ad5');
      ctx.strokeStyle = 'rgba(214,74,160,.7)'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 9; i++) { const x = -11 + (i % 3) * 11 + (i > 2 ? 4 : 0) - (i > 5 ? 8 : 0), y = -20 + Math.floor(i / 3) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y + 3); ctx.stroke(); }
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
      // gola alta e pescoço
      ctx.fillStyle = '#f2c1a8'; ctx.beginPath(); ctx.moveTo(-4, -26); ctx.lineTo(4, -26); ctx.lineTo(3, -20); ctx.lineTo(-3, -20); ctx.closePath(); ctx.fill();
      fur(0, -25, 11, 16, '#ffb3e0');
      // cabeça
      ctx.fillStyle = '#f2c1a8';
      ctx.beginPath(); ctx.ellipse(0, -42, 13.5, 15.5, 0, 0, 6.29); ctx.fill(); ctx.stroke();
      // cabelo claro, curto e volumoso, com franja de lado
      ctx.fillStyle = '#f3dc94';
      ctx.beginPath(); ctx.moveTo(-14, -42);
      ctx.bezierCurveTo(-16, -62, 4, -66, 14, -56); ctx.bezierCurveTo(17, -52, 15, -45, 13, -43);
      ctx.bezierCurveTo(8, -52, -4, -50, -9, -47); ctx.bezierCurveTo(-11, -45, -13, -43, -14, -42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,120,40,.7)'; ctx.lineWidth = 1.2;
      [[-8, -56, -2, -50], [-2, -60, 4, -52], [5, -59, 10, -51]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2, c, d); ctx.stroke(); });
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
      // óculos brancos redondos, grandes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-6.5, -41, 6.2, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(6.5, -41, 6.2, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.5, -41); ctx.lineTo(0.5, -41); ctx.stroke();
      ctx.fillStyle = '#20141f'; ctx.beginPath(); ctx.arc(-6.5, -41, 4.2, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.arc(6.5, -41, 4.2, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-9, -44, 2, 2); ctx.fillRect(4, -44, 2, 2);
      // bigode fino e sorriso leve
      ctx.strokeStyle = '#b8873a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-5.5, -32.5); ctx.quadraticCurveTo(0, -34.5, 5.5, -32.5); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -31, 3, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.restore();
    }
    (function loop() {
      t += 1 / 60;
      ctx.clearRect(0, 0, W, H);
      if (seen) {
        // segue devagar, como quem nada: mola macia, bem amortecida
        const tx = mx + 46 * body.dir * -1 + 46, ty = my + 44;
        body.vx += (tx - body.x) * 0.012; body.vy += (ty - body.y) * 0.012;
        body.vx *= 0.9; body.vy *= 0.9;
        body.x += body.vx; body.y += body.vy + Math.sin(t * 1.3) * 0.25;
        if (body.vx < -0.8) body.dir = -1; else if (body.vx > 0.8) body.dir = 1;
        body.tilt += (Math.max(-0.25, Math.min(0.25, body.vx * 0.03)) - body.tilt) * 0.06;
        tail[0].x = body.x; tail[0].y = body.y + 4 * body.s;
        for (let i = 1; i < tail.length; i++) {
          const p = tail[i], q = tail[i - 1];
          p.y += 0.7; p.x += Math.sin(t * 2.2 - i * 0.45) * 0.55;
          const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
          p.x = q.x + dx / d * SEG * body.s; p.y = q.y + dy / d * SEG * body.s;
        }
        if (Math.random() < 0.03) bubbles.push({ x: body.x + body.dir * 10, y: body.y - 50 * body.s, r: 1.5 + Math.random() * 3, l: 1 });
        const giant = window.__sereioGiant && performance.now() - window.__sereioGiant < 5000;
        body.s += ((giant ? 2.6 : 1) - body.s) * 0.05;
        drawTail();
        drawBody();
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]; b.y -= 0.6; b.x += Math.sin(t * 3 + i) * 0.3; b.l -= 0.008;
        if (b.l <= 0) { bubbles.splice(i, 1); continue; }
        ctx.globalAlpha = b.l * 0.7; ctx.strokeStyle = '#9ff3ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })();
  }
}
