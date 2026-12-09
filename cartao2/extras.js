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
  .xb{width:100%;box-sizing:border-box;align-self:stretch;text-align:center;margin:4px 0 14px;padding:16px 16px 14px;border-radius:18px;background:linear-gradient(135deg,rgba(77,208,225,.30),rgba(77,208,225,.10));border:1px solid rgba(77,208,225,.45);color:#e0f7fa;font-family:"DM Sans",system-ui,sans-serif;position:relative;overflow:hidden;animation:xbIn .5s ease both}
  .xb .tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;padding:3px 9px;border-radius:999px;background:#4dd0e1;color:#0f2a31;margin-bottom:8px}
  .xb h3{margin:0 0 4px;font-size:18px;line-height:1.25}
  .xb p{margin:0;font-size:14px;opacity:.9;line-height:1.45}
  .xb img{display:block;width:100%;border-radius:12px;margin:0 0 12px}
  .xb a.go{display:block;margin-top:12px;text-align:center;padding:12px;border-radius:12px;background:#4dd0e1;color:#0f2a31;font-weight:700;text-decoration:none;font-size:15px}
  .xb .ate{display:block;margin-top:8px;font-size:12px;opacity:.7}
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
  fetch('banner.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(b => {
    if (!b || !b.ativo) return;
    const h = hoje();
    if ((b.inicio && h < b.inicio) || (b.fim && h > b.fim)) return;
    const link = b.botao && /^(https?:|mailto:|tel:)/i.test(b.botao.link || '') ? b.botao.link : '';
    const el = document.createElement('div'); el.className = 'xb'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Promoção');
    el.innerHTML = (b.imagem ? `<img src="${esc(b.imagem)}" alt="">` : '') + `<span class="tag">NOVIDADE</span>`
      + (b.titulo ? `<h3>${esc(b.titulo)}</h3>` : '') + (b.texto ? `<p>${esc(b.texto)}</p>` : '')
      + (link ? `<a class="go" href="${esc(link)}" target="_blank" rel="noopener">${esc(b.botao.texto || 'Saiba mais')}</a>` : '')
      + (b.fim ? `<span class="ate">Válido até ${dm(b.fim)}</span>` : '');
    const ac = $('.ac'), card = $('.card');
    if (ac && ac.parentNode) ac.parentNode.insertBefore(el, ac.nextSibling); else if (card) card.prepend(el);
  }).catch(() => {});

  /* --- salvar na tela inicial --- */
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalado) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pedido = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  const ac = $('.ac'); if (!ac) return;
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'chip'; bt.id = 'salvarHome';
  bt.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> Salvar na tela inicial';
  ac.appendChild(bt);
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
