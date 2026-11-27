/* Janela de "erro de sistema" que serve para compartilhar nas redes.
   Uso: SereiaShare.open({ url, titulo, erro }) */
window.SereiaShare = (() => {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ERROS = [
    'ERRO 0x5H4RE: este conteúdo é bom demais pra ficar só aqui',
    'FALHA DE SINAL: mande este link pra alguém antes que a conexão caia',
    'ERRO 404: seus amigos ainda não viram isto',
    'AVISO: maré alta de vídeos. Compartilhe para aliviar o buffer',
  ];
  function box() {
    let b = document.getElementById('errs');
    if (!b) { b = document.createElement('div'); b.id = 'errs'; b.className = 'errs'; document.body.appendChild(b); }
    return b;
  }
  function open(opt = {}) {
    const url = opt.url || location.href.split('#')[0];
    const titulo = opt.titulo || document.title;
    const erro = opt.erro || ERROS[(Math.random() * ERROS.length) | 0];
    const u = encodeURIComponent(url), t = encodeURIComponent(titulo);
    const redes = [
      ['whatsapp', `https://wa.me/?text=${t}%20${u}`],
      ['x / twitter', `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
      ['facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
      ['telegram', `https://t.me/share/url?url=${u}&text=${t}`],
      ['linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ['e-mail', `mailto:?subject=${t}&body=${u}`],
    ];
    const b = box();
    b.querySelectorAll('.err-box.share').forEach((x) => x.remove());
    const d = document.createElement('div');
    d.className = 'err-box share';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Compartilhar');
    d.innerHTML = `
      <div class="win-bar"><span>Erro de sistema — compartilhar.exe</span><button type="button" class="x" aria-label="Fechar">×</button></div>
      <p>${esc(erro)}</p>
      <p class="share-what">» ${esc(titulo)}</p>
      <div class="share-grid">
        ${redes.map(([n, h]) => `<a class="ok" href="${esc(h)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}
        <button type="button" class="ok copy">copiar link</button>
        <button type="button" class="ok insta">instagram</button>
      </div>
      <p class="share-msg" aria-live="polite"></p>`;
    b.appendChild(d);
    const msg = d.querySelector('.share-msg');
    const copy = async (extra) => {
      try { await navigator.clipboard.writeText(url); msg.textContent = 'link copiado ✓ ' + (extra || ''); }
      catch { msg.textContent = 'copie: ' + url; }
    };
    d.querySelector('.x').onclick = () => d.remove();
    d.querySelector('.copy').onclick = () => copy();
    d.querySelector('.insta').onclick = () => copy('cole no story ou na bio do Instagram');
    d.querySelector('.x').focus();
    return d;
  }
  return { open };
})();
