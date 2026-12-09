/* Extras do cartão digital (teste):
   1) Banner de promoção, lido de banner.json (com data de início e fim).
   2) Botão "Salvar na tela inicial" (Android instala direto; iPhone mostra o passo a passo). */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* --- cabeçalho do mini-app (ícone, nome, cor) --- */
  const head = document.head;
  const add = (tag, attrs) => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); head.appendChild(e); };
  add('link', { rel: 'manifest', href: 'manifest.json' });
  add('link', { rel: 'apple-touch-icon', href: 'icon-192.png' });
  add('meta', { name: 'theme-color', content: '#16303a' });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'Espectro' });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  /* --- estilos --- */
  const css = `
  .ac{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%;box-sizing:border-box;align-self:stretch}
  .ac .chip{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:5px;border-radius:14px!important;padding:10px 6px!important;min-height:64px;line-height:1.2;text-align:center;white-space:normal;font-size:12.5px;box-sizing:border-box;width:100%}
  .ac .chip svg{width:18px;height:18px;flex:none}
  .ac .chip .lb{display:block}
  .xc{width:100%;box-sizing:border-box;align-self:stretch;margin:14px 0 4px;font-family:"DM Sans",system-ui,sans-serif;animation:xbIn .5s ease both}
  .xc .trk{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:18px;gap:0}
  .xc .trk::-webkit-scrollbar{display:none}
  .xb{flex:0 0 100%;min-width:0;scroll-snap-align:center;box-sizing:border-box;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,rgba(77,208,225,.30),rgba(77,208,225,.10));border:1px solid rgba(77,208,225,.45);color:#e0f7fa;text-decoration:none;display:block;text-align:left}
  .xb img{display:block;width:100%;aspect-ratio:2/1;object-fit:cover;background:#0f2a31}
  .xb .in{padding:10px 12px 12px}
  .xb .tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;padding:3px 9px;border-radius:999px;background:#4dd0e1;color:#0f2a31;margin-bottom:6px}
  .xb h3{margin:0 0 2px;font-size:15.5px;line-height:1.25}
  .xb p{margin:0;font-size:12.5px;opacity:.85;line-height:1.35}
  .xb .go{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;padding:9px;border-radius:11px;background:#4dd0e1;color:#0f2a31;font-weight:700;font-size:14px}
  .xc .dots{display:flex;justify-content:center;gap:7px;margin-top:9px}
  .xc .dots button{width:8px;height:8px;padding:0;border:0;border-radius:99px;background:rgba(224,247,250,.35);transition:width .25s}
  .xc .dots button.on{width:22px;background:#4dd0e1}
  @keyframes xbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  .xi{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:99}
  .xi>div{background:#16303a;color:#e0f7fa;border-radius:22px 22px 0 0;padding:22px 22px 30px;max-width:520px;width:100%;font-family:"DM Sans",system-ui,sans-serif;border:1px solid rgba(77,208,225,.35)}
  .xi h3{margin:0 0 12px;font-size:18px}.xi ol{margin:0;padding-left:20px;line-height:1.9;font-size:15px}
  .xi b.ic{display:inline-block;padding:0 6px;border-radius:6px;background:rgba(255,255,255,.12)}
  .xi button{margin-top:16px;width:100%;padding:12px;border:0;border-radius:12px;background:#4dd0e1;color:#0f2a31;font-weight:700;font-size:15px}
  @media (prefers-reduced-motion:reduce){.xb{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; head.appendChild(st);

  /* --- banner --- */
  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dm = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
  const WA = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.1-4.7-4-4.9-4.2-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.1.3.7 1.1 1.4 1.8 1 .9 1.8 1.2 2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 .9c.3.2.5.2.5.4.1.1.1.7-.1 1.4Z"/></svg>';
  fetch('banner.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(cfg => {
    if (!cfg || cfg.ativo === false) return;
    const h = hoje();
    const lista = (Array.isArray(cfg.banners) ? cfg.banners : [cfg]).filter(b => b && b.ativo !== false && !(b.inicio && h < b.inicio) && !(b.fim && h > b.fim));
    if (!lista.length) return;
    const zap = String(cfg.whatsapp || '').replace(/\D/g, '');
    const linkDe = b => {
      if (b.link && /^https?:/i.test(b.link)) return b.link;
      if (zap) return 'https://wa.me/' + zap + '?text=' + encodeURIComponent(b.mensagem || ('Olá! Vi no seu cartão: ' + (b.titulo || '') + '. Quero saber mais.'));
      return '';
    };
    const box = document.createElement('div'); box.className = 'xc'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Novidades');
    box.innerHTML = '<div class="trk">' + lista.map((b, i) => {
      const href = linkDe(b), tag = href ? 'a' : 'div';
      return `<${tag} class="xb"${href ? ` href="${esc(href)}" target="_blank" rel="noopener"` : ''} aria-label="${esc(b.titulo || 'Novidade')} (${i + 1} de ${lista.length})">`
        + (b.imagem ? `<img src="${esc(b.imagem)}" alt="" loading="${i ? 'lazy' : 'eager'}">` : '')
        + `<div class="in">${b.selo ? `<span class="tag">${esc(b.selo)}</span>` : ''}${b.titulo ? `<h3>${esc(b.titulo)}</h3>` : ''}${b.texto ? `<p>${esc(b.texto)}</p>` : ''}`
        + (href ? `<span class="go">${/wa\.me/.test(href) ? WA : ''}${esc(b.botao || 'Quero saber mais')}</span>` : '') + `</div></${tag}>`;
    }).join('') + '</div>' + (lista.length > 1 ? '<div class="dots">' + lista.map((_, i) => `<button type="button" aria-label="Ver ${i + 1}"${i ? '' : ' class="on"'}></button>`).join('') + '</div>' : '');
    const ls = $('.ls'), ac = $('.ac'), card = $('.card'), ref = ls || ac;
    if (ref && ref.parentNode) ref.parentNode.insertBefore(box, ref.nextSibling); else if (card) card.appendChild(box);
    if (lista.length < 2) return;
    const trk = box.querySelector('.trk'), dots = [...box.querySelectorAll('.dots button')];
    let at = 0, parado = false;
    const ir = i => { at = (i + lista.length) % lista.length; trk.scrollTo({ left: trk.clientWidth * at, behavior: 'smooth' }); };
    trk.addEventListener('scroll', () => { const i = Math.round(trk.scrollLeft / trk.clientWidth); if (i !== at) at = i; dots.forEach((d, k) => d.classList.toggle('on', k === at)); }, { passive: true });
    dots.forEach((d, k) => d.addEventListener('click', () => ir(k)));
    ['touchstart', 'mouseenter'].forEach(ev => trk.addEventListener(ev, () => { parado = true; }, { passive: true }));
    ['touchend', 'mouseleave'].forEach(ev => trk.addEventListener(ev, () => { setTimeout(() => parado = false, 4000); }, { passive: true }));
    const seg = Math.max(3, +cfg.intervalo || 5) * 1000;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!parado && !document.hidden) ir(at + 1); }, seg);
  }).catch(() => {});

  /* textos dos botões em duas linhas */
  const rotulos = ac => { if (!ac) return; [...ac.querySelectorAll('.chip')].forEach(ch => {
    const t = ch.textContent.trim().replace(/\s+/g, ' ');
    const lb = { 'Salvar contato': 'Salvar<br>contato', 'Salvar como app': 'Salvar<br>como app', 'Compartilhar': 'Compartilhar' }[t];
    if (!lb || ch.querySelector('.lb')) return;
    const icons = [...ch.querySelectorAll('svg, img')].filter(x => !x.parentElement.closest('svg'));
    ch.textContent = ''; icons.forEach(x => ch.appendChild(x));
    const s = document.createElement('span'); s.className = 'lb'; s.innerHTML = lb; ch.appendChild(s);
  });
    ac.style.gridTemplateColumns = 'repeat(' + ac.querySelectorAll('.chip').length + ',minmax(0,1fr))';
  };
  /* --- salvar na tela inicial --- */
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalado) { rotulos($('.ac')); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pedido = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  const ac = $('.ac'); if (!ac) return;
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'chip'; bt.id = 'salvarHome';
  bt.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> Salvar como app';
  ac.appendChild(bt);
  rotulos(ac);

  const ajuda = () => {
    const m = document.createElement('div'); m.className = 'xi';
    m.innerHTML = ios
      ? `<div><h3>Salvar este cartão no iPhone</h3><ol><li>Toque em <b class="ic">Compartilhar</b> (quadrado com seta, embaixo ou no topo do Safari)</li><li>Role e toque em <b class="ic">Adicionar à Tela de Início</b></li><li>Toque em <b class="ic">Adicionar</b></li></ol><button type="button">Entendi</button></div>`
      : `<div><h3>Salvar este cartão</h3><ol><li>Abra o menu do navegador <b class="ic">⋮</b></li><li>Toque em <b class="ic">Adicionar à tela inicial</b> ou <b class="ic">Instalar app</b></li></ol><button type="button">Entendi</button></div>`;
    m.addEventListener('click', e => { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); });
    document.body.appendChild(m);
  };
  bt.addEventListener('click', async () => {
    if (pedido) { pedido.prompt(); const r = await pedido.userChoice.catch(() => null); pedido = null; if (r && r.outcome === 'accepted') bt.remove(); }
    else ajuda();
  });
  window.addEventListener('appinstalled', () => bt.remove());
})();
