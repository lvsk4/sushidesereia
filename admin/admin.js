/* Painel do portfólio: login com token do GitHub e edição dos arquivos data/*.json.
   O token fica só no navegador de quem entrou (sessão, ou "lembrar"); nunca vai para o repositório. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const KEY = 'lm-admin';
  let cfg = null;
  const files = {}; // path -> { data, sha }
  const dirty = new Set();

  /* ---------- armazenamento da sessão ---------- */
  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || 'null'); } catch { return null; } },
    set(v, remember) { try { (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } },
    clear() { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* ok */ } },
  };

  /* ---------- GitHub API ---------- */
  const b64enc = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const encText = (txt) => b64enc(new TextEncoder().encode(txt));
  const decText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
  async function gh(path, opt = {}) {
    const r = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}${path}`, {
      ...opt,
      headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {}) },
    });
    if (!r.ok) { const e = new Error(`GitHub respondeu ${r.status}`); e.status = r.status; try { e.body = await r.json(); } catch { /* ok */ } throw e; }
    return r.status === 204 ? null : r.json();
  }
  async function load(path) {
    const j = await gh(`/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`);
    files[path] = { data: JSON.parse(decText(j.content)), sha: j.sha };
    return files[path].data;
  }
  async function saveFile(path, message) {
    const f = files[path];
    const body = { message, content: encText(JSON.stringify(f.data, null, 2) + '\n'), sha: f.sha, branch: cfg.branch };
    try {
      const j = await gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify(body) });
      f.sha = j.content.sha;
    } catch (e) {
      if (e.status === 409 || e.status === 422) { // alguém mudou o arquivo: pega o sha novo e tenta de novo
        const cur = await gh(`/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`);
        body.sha = cur.sha;
        const j = await gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify(body) });
        f.sha = j.content.sha;
      } else throw e;
    }
  }
  async function uploadBinary(path, bytes, message) {
    let sha;
    try { sha = (await gh(`/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`)).sha; } catch { /* arquivo novo */ }
    await gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message, content: b64enc(bytes), branch: cfg.branch, ...(sha ? { sha } : {}) }) });
  }

  /* ---------- status ---------- */
  const status = (t, bad) => { $('#status').textContent = t; $('#status').classList.toggle('bad', !!bad); };
  const mark = (path) => { dirty.add(path); $('#dirty').hidden = false; };
  addEventListener('beforeunload', (e) => { if (dirty.size) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- login ---------- */
  function guess() {
    const h = location.hostname;
    if (h.endsWith('.github.io')) {
      const owner = h.split('.')[0];
      const seg = location.pathname.split('/').filter(Boolean)[0];
      $('#fOwner').value = owner;
      $('#fRepo').value = seg && seg !== 'admin' ? seg : h;
    }
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#loginErr').textContent = 'verificando…';
    cfg = { owner: $('#fOwner').value.trim(), repo: $('#fRepo').value.trim(), branch: $('#fBranch').value.trim() || 'main', token: $('#fToken').value.trim() };
    try {
      const info = await gh('');
      if (info.permissions && info.permissions.push === false) throw Object.assign(new Error('sem permissão'), { status: 403 });
      store.set(cfg, $('#fRemember').checked);
      start();
    } catch (err) {
      cfg = null;
      $('#loginErr').textContent = err.status === 401 ? 'ERRO 401: chave inválida ou vencida.'
        : err.status === 404 ? 'ERRO 404: repositório não encontrado, ou a chave não tem acesso a ele.'
        : err.status === 403 ? 'ERRO 403: a chave não tem permissão de escrita (Contents: Read and write).'
        : 'ERRO: não consegui falar com o GitHub. Confira a internet.';
    }
  });
  $('#logout').onclick = () => {
    if (dirty.size && !window.confirm('Há alterações não salvas. Sair mesmo assim?')) return;
    store.clear(); location.reload();
  };

  async function start() {
    $('#loginView').hidden = true; $('#appView').hidden = false;
    $('#who').textContent = `> ${cfg.owner}/${cfg.repo}`;
    status('carregando arquivos…');
    try {
      await Promise.all([load('data/trabalhos.json'), load('data/site.json'), load('data/curriculo.json').catch(() => { files['data/curriculo.json'] = { data: [], sha: undefined }; })]);
      await loadMedia();
      renderWorksTab(); renderProfile(); renderCv();
      status('pronto. as mudanças só vão para o site quando você clicar em "salvar no site".');
    } catch (err) {
      status('ERRO ao carregar os dados: ' + err.message, true);
    }
  }

  /* ---------- abas ---------- */
  $$('.tabs [data-tab]').forEach((b) => b.onclick = () => {
    $$('.tabs [data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $$('.pane').forEach((p) => { p.hidden = p.id !== 'pane-' + b.dataset.tab; });
  });

  /* ---------- salvar ---------- */
  $('#saveBtn').onclick = async () => {
    if (!dirty.size) { status('nada para salvar.'); return; }
    status('salvando…');
    try {
      for (const p of [...dirty]) { await saveFile(p, `Painel: atualiza ${p.split('/').pop()}`); dirty.delete(p); }
      $('#dirty').hidden = true;
      status('salvo ✓ o GitHub Pages leva cerca de 1 minuto para atualizar o site.');
    } catch (err) { status('ERRO ao salvar: ' + err.message + '. Nada foi perdido; tente de novo.', true); }
  };

  /* ---------- campos genéricos ---------- */
  const media = () => arr(files.__media);
  const thumbSrc = (p) => {
    if (!p) return '';
    if (/^https?:/.test(p)) return p;
    return `https://raw.githubusercontent.com/${cfg.owner}/${cfg.repo}/${cfg.branch}/${String(p).replace(/^\/+/, '')}`;
  };
  function field(f, value) {
    const id = 'f-' + f.key;
    const full = f.full ? ' full' : '';
    if (f.type === 'select') return `<label class="${full}">${esc(f.label)}<select data-k="${f.key}" id="${id}">${f.options.map(([v, l]) => `<option value="${esc(v)}"${String(value) === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    if (f.type === 'text') return `<label class="full">${esc(f.label)}<textarea data-k="${f.key}" id="${id}" rows="${f.rows || 4}">${esc(value)}</textarea></label>`;
    if (f.type === 'lines') return `<label class="full">${esc(f.label)}<textarea data-k="${f.key}" data-lines="1" id="${id}" rows="${f.rows || 4}">${esc(arr(value).join('\n'))}</textarea></label>${f.help ? `<p class="help-line">${esc(f.help)}</p>` : ''}`;
    if (f.type === 'tags') return `<label class="full">${esc(f.label)}<input data-k="${f.key}" data-tags="1" id="${id}" list="dlAreas" value="${esc(arr(value).join(', '))}"></label><p class="help-line">separe por vírgula. sugestões: ${esc(allAreas().join(', '))}</p>`;
    if (f.type === 'image') return `<label class="${full}">${esc(f.label)}<span class="img-field"><img alt="" src="${esc(thumbSrc(value))}"><input data-k="${f.key}" data-img="1" list="dlMedia" id="${id}" value="${esc(value)}" placeholder="media/arquivo.jpg"></span></label>`;
    if (f.type === 'blocks') {
      return `<div class="blocks full" data-k="${f.key}"><p class="rlab">${esc(f.label)}</p><div class="bl-list">${arr(value).map(blockRow).join('')}</div>
        <p class="bl-add">+ adicionar bloco: ${BTYPES.map(([v, l]) => `<button type="button" class="btn addb" data-t="${v}">${esc(l)}</button>`).join('')}</p>
        <p class="help-line">texto e citação: parágrafos separados por linha em branco · galeria: um caminho de imagem por linha · vídeo: link do YouTube, Vimeo ou .mp4 · 3D: arquivo .glb exportado do Blender (envie na aba imagens) · ficha: uma linha por item, no formato "Função: Nome"</p></div>`;
    }
    if (f.type === 'pairs') {
      const rows = arr(value).map((v) => `<div class="r"><input value="${esc(v[f.a] || '')}" placeholder="${esc(f.pa)}"><input value="${esc(v[f.b] || '')}" placeholder="${esc(f.pb)}"><button type="button" class="btn rm" aria-label="remover">×</button></div>`).join('');
      return `<div class="rows" data-k="${f.key}" data-a="${f.a}" data-b="${f.b}"><p class="rlab">${esc(f.label)}</p><div class="rws">${rows}</div><button type="button" class="btn add" data-pa="${esc(f.pa)}" data-pb="${esc(f.pb)}">+ adicionar</button></div>`;
    }
    return `<label class="${full}">${esc(f.label)}<input data-k="${f.key}" id="${id}" type="${f.type === 'number' ? 'number' : 'text'}" value="${esc(value ?? '')}"></label>`;
  }
  function readForm(root, target) {
    $$('[data-k]', root).forEach((el) => {
      const k = el.dataset.k;
      if (el.closest('.blocks') && !el.classList.contains('blocks')) return;
      if (el.classList.contains('blocks')) {
        target[k] = $$('.bl', el).map((b) => ({
          tipo: $('[data-b=tipo]', b).value, titulo: $('[data-b=titulo]', b).value.trim(), texto: $('[data-b=texto]', b).value,
          url: $('[data-b=url]', b).value.trim(), imagens: $('[data-b=imagens]', b).value.split('\n').map((x) => x.trim()).filter(Boolean),
        }));
      } else if (el.classList.contains('rows')) {
        target[k] = $$('.r', el).map((r) => { const [a, b] = $$('input', r); return { [el.dataset.a]: a.value.trim(), [el.dataset.b]: b.value.trim() }; }).filter((o) => o[el.dataset.a] || o[el.dataset.b]);
      } else if (el.dataset.lines) target[k] = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
      else if (el.dataset.tags) target[k] = el.value.split(',').map((s) => s.trim()).filter(Boolean);
      else if (el.type === 'number') target[k] = Number(el.value) || 0;
      else target[k] = el.value;
    });
  }
  function wireRows(root, onChange) {
    root.addEventListener('click', (e) => {
      if (e.target.closest('.rm')) { e.target.closest('.r').remove(); onChange(); }
      const add = e.target.closest('.add');
      if (add) {
        const d = document.createElement('div'); d.className = 'r';
        d.innerHTML = `<input placeholder="${esc(add.dataset.pa)}"><input placeholder="${esc(add.dataset.pb)}"><button type="button" class="btn rm" aria-label="remover">×</button>`;
        add.previousElementSibling.appendChild(d); $('input', d).focus();
      }
    });
    root.addEventListener('input', (e) => {
      if (e.target.dataset.img) { const im = e.target.previousElementSibling; im.src = thumbSrc(e.target.value); }
      onChange();
    });
  }

  /* ---------- blocos de conteúdo ---------- */
  const BTYPES = [['texto', 'texto'], ['galeria', 'galeria'], ['video', 'vídeo'], ['3d', 'objeto 3D'], ['ficha', 'ficha técnica'], ['citacao', 'citação'], ['link', 'link']];
  function blockRow(b) {
    return `<div class="bl"><div class="bl-head"><select data-b="tipo" aria-label="tipo do bloco">${BTYPES.map(([v, l]) => `<option value="${v}"${b.tipo === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <input data-b="titulo" placeholder="título do bloco (opcional)" value="${esc(b.titulo || '')}">
      <button type="button" class="btn bup" aria-label="subir bloco">↑</button><button type="button" class="btn bdown" aria-label="descer bloco">↓</button><button type="button" class="btn brm" aria-label="remover bloco">×</button></div>
      <textarea data-b="texto" rows="3" placeholder="texto / itens da ficha / citação">${esc(b.texto || '')}</textarea>
      <input data-b="url" list="dlMedia" placeholder="link: vídeo, .glb, site, ou autor da citação" value="${esc(b.url || '')}">
      <textarea data-b="imagens" rows="2" placeholder="imagens da galeria, uma por linha (media/arquivo.jpg)">${esc(arr(b.imagens).join('\n'))}</textarea></div>`;
  }
  document.addEventListener('click', (e) => {
    const box = e.target.closest('.blocks'); if (!box) return;
    const bl = e.target.closest('.bl');
    if (e.target.closest('.addb')) { $('.bl-list', box).insertAdjacentHTML('beforeend', blockRow({ tipo: e.target.closest('.addb').dataset.t })); }
    else if (e.target.closest('.brm') && bl) bl.remove();
    else if (e.target.closest('.bup') && bl && bl.previousElementSibling) bl.parentNode.insertBefore(bl, bl.previousElementSibling);
    else if (e.target.closest('.bdown') && bl && bl.nextElementSibling) bl.parentNode.insertBefore(bl.nextElementSibling, bl);
    else return;
    box.closest('form')?.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* ---------- trabalhos ---------- */
  const W_FIELDS = [
    { key: 'titulo', label: 'título', full: true },
    { key: 'artista', label: 'artista ou cliente' },
    { key: 'ano', label: 'ano (0 = sem data)', type: 'number' },
    { key: 'era', label: 'seção', type: 'select', options: [['agora', 'trabalhos (2019 para cá)'], ['origem', 'galeria de arte (origem)'], ['lab', 'laboratório']] },
    { key: 'nivel', label: 'visibilidade', type: 'select', options: [['destaque', 'destaque (bloco grande)'], ['lista', 'lista principal'], ['arquivo', 'arquivo (escondido)']] },
    { key: 'areas', label: 'áreas / categorias', type: 'tags' },
    { key: 'funcao', label: 'minha função (ficha técnica)', full: true },
    { key: 'descricao', label: 'descrição', type: 'text' },
    { key: 'premios', label: 'prêmios e seleções (um por linha)', type: 'lines', rows: 3 },
    { key: 'videos', label: 'vídeos do YouTube', type: 'pairs', a: 'titulo', b: 'url', pa: 'nome do vídeo', pb: 'https://www.youtube.com/watch?v=…' },
    { key: 'link', label: 'outro link (site, matéria, Vimeo)', full: true },
    { key: 'imagem', label: 'imagem de capa', type: 'image' },
    { key: 'imagem_hover', label: 'imagem ao passar o mouse', type: 'image' },
    { key: 'blocos', label: 'conteúdo da página do trabalho (blocos)', type: 'blocks' },
  ];
  let sel = 0;
  const works = () => files['data/trabalhos.json'].data;
  const allAreas = () => [...new Set(works().flatMap((w) => arr(w.areas)))].sort();
  function renderWorksTab() {
    $('#dlAreas').innerHTML = allAreas().map((a) => `<option value="${esc(a)}">`).join('');
    renderList(); renderWForm();
  }
  function renderList() {
    const q = $('#wq').value.toLowerCase(), era = $('#wEra').value;
    $('#wList').innerHTML = works().map((w, i) => ({ w, i }))
      .filter(({ w }) => (!era || w.era === era) && (!q || `${w.titulo} ${w.artista} ${w.ano}`.toLowerCase().includes(q)))
      .map(({ w, i }) => `<li data-i="${i}" class="${i === sel ? 'on' : ''}">${w.imagem ? `<img src="${esc(thumbSrc(w.imagem))}" alt="">` : '<span class="noimg"></span>'}
        <span><b>${esc(w.titulo)}</b><small>${esc(w.ano || 's/d')} · ${esc(w.era || '')}</small></span><span class="lvl ${esc(w.nivel)}">${esc(w.nivel || '')}</span></li>`).join('');
  }
  function renderWForm() {
    const w = works()[sel];
    if (!w) { $('#wFields').innerHTML = '<p class="hint">nenhum trabalho. clique em "+ novo".</p>'; return; }
    $('#wFormTitle').textContent = `editar: ${w.titulo}`;
    $('#wFields').innerHTML = W_FIELDS.map((f) => field(f, w[f.key])).join('') +
      `<div class="form-actions">
        <button type="button" class="btn" data-act="up" data-text="↑ subir">↑ subir</button>
        <button type="button" class="btn" data-act="down" data-text="↓ descer">↓ descer</button>
        <button type="button" class="btn" data-act="dup" data-text="duplicar">duplicar</button>
        <button type="button" class="btn danger" data-act="del" data-text="excluir">excluir</button>
      </div>`;
  }
  const syncW = () => { const w = works()[sel]; if (!w) return; readForm($('#wFields'), w); mark('data/trabalhos.json'); renderList(); $('#wFormTitle').textContent = `editar: ${w.titulo}`; };
  wireRows($('#wFields'), syncW);
  $('#wFields').addEventListener('change', syncW);
  $('#wList').addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li) return; sel = Number(li.dataset.i); renderList(); renderWForm(); });
  $('#wq').addEventListener('input', renderList);
  $('#wEra').addEventListener('change', renderList);
  $('#wNew').onclick = () => {
    works().unshift({ titulo: 'Novo trabalho', artista: '', ano: new Date().getFullYear(), era: 'agora', nivel: 'lista', areas: [], funcao: '', descricao: '', premios: [], videos: [], link: '', imagem: '', imagem_hover: '', blocos: [] });
    sel = 0; mark('data/trabalhos.json'); renderWorksTab(); $('#f-titulo')?.select();
  };
  $('#wFields').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    const list = works();
    if (act === 'up' && sel > 0) { [list[sel - 1], list[sel]] = [list[sel], list[sel - 1]]; sel--; }
    if (act === 'down' && sel < list.length - 1) { [list[sel + 1], list[sel]] = [list[sel], list[sel + 1]]; sel++; }
    if (act === 'dup') { list.splice(sel + 1, 0, JSON.parse(JSON.stringify({ ...list[sel], titulo: list[sel].titulo + ' (cópia)' }))); sel++; }
    if (act === 'del') { if (!window.confirm(`Excluir "${list[sel].titulo}"?`)) return; list.splice(sel, 1); sel = Math.max(0, sel - 1); }
    mark('data/trabalhos.json'); renderWorksTab();
  });

  /* ---------- perfil ---------- */
  const P_FIELDS = [
    { key: 'nome', label: 'nome artístico' }, { key: 'nome_completo', label: 'nome completo' },
    { key: 'codinome', label: 'codinome (abertura)' }, { key: 'telefone', label: 'telefone / WhatsApp (ex.: 91 99999-9999)' },
    { key: 'email', label: 'e-mail' }, { key: 'lattes', label: 'link do Lattes' },
    { key: 'bio_curta', label: 'bio curta', type: 'text', rows: 3 },
    { key: 'bio_longa', label: 'bio longa (parágrafos separados por linha em branco)', type: 'text', rows: 10 },
    { key: 'foto', label: 'foto da bio', type: 'image' }, { key: 'foto_hover', label: 'foto ao passar o mouse', type: 'image' },
    { key: 'credito_foto', label: 'crédito das fotos', full: true },
    { key: 'logo', label: 'logotipo (PNG transparente)', type: 'image' },
    { key: 'layout_trabalhos', label: 'layout inicial dos trabalhos', type: 'select', options: [['grade', 'grade'], ['mosaico', 'mosaico'], ['lista', 'lista'], ['terminal', 'terminal']] },
    { key: 'origem_titulo', label: 'título da galeria de arte', full: true },
    { key: 'origem_texto', label: 'texto da galeria de arte', type: 'text', rows: 5 },
    { key: 'links', label: 'redes e contatos (abertura e rodapé)', type: 'pairs', a: 'rotulo', b: 'url', pa: 'nome (ex.: instagram)', pb: 'link' },
    { key: 'tags', label: 'áreas no letreiro (uma por linha)', type: 'lines', rows: 5 },
    { key: 'carrossel', label: 'carrossel da abertura (um caminho de imagem por linha)', type: 'lines', rows: 5, help: 'use os caminhos da aba imagens, ex.: media/capa-tecnoshow.jpg' },
    { key: 'carrossel_origem', label: 'carrossel da galeria de arte', type: 'lines', rows: 4 },
    { key: 'carrossel_final', label: 'carrossel do encerramento', type: 'lines', rows: 4 },
    { key: 'erros', label: 'mensagens das janelas de erro/compartilhar (uma por linha)', type: 'lines', rows: 5 },
    { key: 'gifs', label: 'GIFs do rastro do mouse (links do GifCities, um por linha)', type: 'lines', rows: 3 },
  ];
  const site = () => files['data/site.json'].data;
  function renderProfile() { $('#pFields').innerHTML = P_FIELDS.map((f) => field(f, site()[f.key])).join(''); }
  const syncP = () => { readForm($('#pFields'), site()); mark('data/site.json'); };
  wireRows($('#pFields'), syncP);
  $('#pFields').addEventListener('change', syncP);

  /* ---------- currículo ---------- */
  const cv = () => files['data/curriculo.json'].data;
  function renderCv() {
    const q = $('#cq').value.toLowerCase();
    $('#dlAreasCv').innerHTML = [...new Set(cv().map((e) => e.area))].map((a) => `<option value="${esc(a)}">`).join('');
    $('#dlTiposCv').innerHTML = [...new Set(cv().map((e) => e.tipo))].map((a) => `<option value="${esc(a)}">`).join('');
    $('#cBody').innerHTML = cv().map((e, i) => ({ e, i }))
      .filter(({ e }) => !q || `${e.titulo} ${e.descricao} ${e.ano} ${e.area}`.toLowerCase().includes(q))
      .map(({ e, i }) => `<tr data-i="${i}">
        <td><input data-c="ano" type="number" value="${esc(e.ano)}"></td>
        <td><input data-c="titulo" value="${esc(e.titulo)}"></td>
        <td><input data-c="area" list="dlAreasCv" value="${esc(e.area)}"></td>
        <td><input data-c="tipo" list="dlTiposCv" value="${esc(e.tipo)}"></td>
        <td><textarea data-c="descricao" rows="1">${esc(e.descricao)}</textarea></td>
        <td><input data-c="link" value="${esc(e.link)}"></td>
        <td><button type="button" class="btn rmc" aria-label="excluir">×</button></td></tr>`).join('');
  }
  $('#cBody').addEventListener('input', (e) => {
    const tr = e.target.closest('tr'), k = e.target.dataset.c; if (!tr || !k) return;
    cv()[Number(tr.dataset.i)][k] = k === 'ano' ? Number(e.target.value) || 0 : e.target.value;
    mark('data/curriculo.json');
  });
  $('#cBody').addEventListener('click', (e) => {
    if (!e.target.closest('.rmc')) return;
    const i = Number(e.target.closest('tr').dataset.i);
    if (!window.confirm(`Excluir "${cv()[i].titulo}"?`)) return;
    cv().splice(i, 1); mark('data/curriculo.json'); renderCv();
  });
  $('#cq').addEventListener('input', renderCv);
  $('#cNew').onclick = () => { cv().unshift({ ano: new Date().getFullYear(), titulo: '', area: '', tipo: '', descricao: '', link: '' }); mark('data/curriculo.json'); $('#cq').value = ''; renderCv(); $('#cBody input[data-c=titulo]')?.focus(); };
  $('#cSort').onclick = () => { cv().sort((a, b) => (Number(b.ano) || 0) - (Number(a.ano) || 0)); mark('data/curriculo.json'); renderCv(); };

  /* ---------- imagens ---------- */
  async function loadMedia() {
    try {
      const list = await gh(`/contents/media?ref=${encodeURIComponent(cfg.branch)}`);
      files.__media = list.filter((f) => f.type === 'file' && /\.(jpe?g|png|gif|webp|svg|glb|gltf|mp4|webm)$/i.test(f.name)).map((f) => 'media/' + f.name);
    } catch { files.__media = []; }
    $('#dlMedia').innerHTML = media().map((m) => `<option value="${esc(m)}">`).join('');
    $('#mediaGrid').innerHTML = media().map((m) => `<figure><img src="${esc(thumbSrc(m))}" alt="" loading="lazy"><figcaption>${esc(m)}</figcaption><button type="button" class="btn cp" data-p="${esc(m)}">copiar caminho</button></figure>`).join('');
  }
  $('#mediaGrid').addEventListener('click', async (e) => {
    const b = e.target.closest('.cp'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.p); status(`copiado: ${b.dataset.p}`); } catch { status(b.dataset.p); }
  });
  function shrink(file) {
    return new Promise((res) => {
      if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) { file.arrayBuffer().then((b) => res({ bytes: new Uint8Array(b), ext: file.name.split('.').pop().toLowerCase() })); return; }
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 1800 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const png = file.type === 'image/png';
        c.toBlob((blob) => blob.arrayBuffer().then((b) => res({ bytes: new Uint8Array(b), ext: png ? 'png' : 'jpg' })), png ? 'image/png' : 'image/jpeg', 0.84);
        URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(file);
    });
  }
  $('#upBtn').onclick = async () => {
    const list = [...$('#upFiles').files]; if (!list.length) { status('escolha uma ou mais imagens.'); return; }
    try {
      for (const [n, f] of list.entries()) {
        status(`enviando ${n + 1}/${list.length}: ${f.name}…`);
        const { bytes, ext } = await shrink(f);
        const base = f.name.replace(/\.[^.]+$/, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'imagem';
        await uploadBinary(`media/${base}.${ext}`, bytes, `Painel: envia imagem ${base}.${ext}`);
      }
      $('#upFiles').value = '';
      await loadMedia();
      status('imagens enviadas ✓ use o caminho delas nos campos de imagem.');
    } catch (err) { status('ERRO ao enviar: ' + err.message, true); }
  };

  /* ---------- início ---------- */
  guess();
  const saved = store.get();
  if (saved && saved.token) { cfg = saved; start(); }
}
