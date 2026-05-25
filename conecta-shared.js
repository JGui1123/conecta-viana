/* ═══════════════════════════════════════════════════════════════
   conecta-shared.js
   Componentes compartilhados: navbar, footer, chatbot.
   Tudo é renderizado a partir do site_config (Admin edita pelo painel).
═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    const db = window.criarSupabaseClient ? window.criarSupabaseClient() : null;
    let siteConfig = {};
    let userLogado = false;

    // ═══ HELPERS ═══
    function injectCSS() {
        if (document.getElementById('conecta-shared-css')) return;
        const css = document.createElement('style');
        css.id = 'conecta-shared-css';
        css.textContent = `
        :root {
            --cn-ink:#0B1F1A; --cn-primary:#0F5132; --cn-primary-d:#0A3D24; --cn-primary-l:#E6F2EC;
            --cn-accent:#FFB81C; --cn-accent-d:#D9A018; --cn-accent-l:#FFF8E1;
            --cn-bordo:#A0282E; --cn-bone:#F8F5EE; --cn-paper:#FFFFFF; --cn-line:#E3DFD3;
            --cn-mute:#6B7280; --cn-mute-2:#9CA3AF;
            --cn-font-display:'Sora',system-ui,sans-serif; --cn-font-body:'Inter',system-ui,sans-serif;
        }
        .cn-nav { position: sticky; top: 0; z-index: 100; display: flex; justify-content: space-between; align-items: center; padding: 0 2rem; height: 68px; background: rgba(248,245,238,.98); border-bottom: 1px solid var(--cn-line); backdrop-filter: blur(8px); }
        .cn-logo-link { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .cn-logo-link svg { width: 36px; height: 36px; }
        .cn-logo-txt { font-family: var(--cn-font-display); font-size: 1.3rem; font-weight: 700; color: var(--cn-ink); letter-spacing: -.02em; }
        .cn-nav-links { display: flex; gap: 1.75rem; list-style: none; padding: 0; margin: 0; }
        .cn-nav-links a { font-size: .9rem; color: var(--cn-mute); text-decoration: none; font-weight: 500; padding: 6px 0; transition: .2s; }
        .cn-nav-links a:hover, .cn-nav-links a.active { color: var(--cn-primary); font-weight: 600; }
        .cn-btn-nav { background: var(--cn-primary); color: #fff; font-size: .85rem; font-weight: 600; padding: .55rem 1.4rem; border-radius: 8px; text-decoration: none; transition: .2s; border: none; cursor: pointer; font-family: inherit; }
        .cn-btn-nav:hover { background: var(--cn-primary-d); }

        .cn-mob-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--cn-ink); cursor: pointer; }
        @media (max-width: 900px) {
            .cn-nav-links { display: none; position: absolute; top: 68px; left: 0; right: 0; background: var(--cn-paper); flex-direction: column; padding: 1rem 2rem; border-bottom: 1px solid var(--cn-line); }
            .cn-nav-links.open { display: flex; }
            .cn-mob-toggle { display: block; }
        }

        .cn-footer { background: var(--cn-ink); color: #fff; padding: 3.5rem 2rem 1.5rem; }
        .cn-footer-inner { max-width: 1160px; margin: 0 auto; }
        .cn-footer-top { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 2rem; padding-bottom: 2.5rem; border-bottom: 1px solid rgba(255,255,255,.08); }
        .cn-footer-brand { max-width: 320px; }
        .cn-footer-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 1rem; }
        .cn-footer-logo span { font-family: var(--cn-font-display); font-weight: 700; font-size: 1.2rem; }
        .cn-footer-desc { color: rgba(255,255,255,.55); font-size: .87rem; line-height: 1.7; }
        .cn-footer-social { display: flex; gap: 8px; margin-top: 1.2rem; }
        .cn-footer-social a { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); border-radius: 50%; color: rgba(255,255,255,.7); text-decoration: none; transition: .2s; font-size: 1rem; }
        .cn-footer-social a:hover { background: var(--cn-accent); color: var(--cn-ink); border-color: var(--cn-accent); transform: translateY(-2px); }
        .cn-footer-col h4 { font-family: var(--cn-font-display); font-size: .85rem; font-weight: 600; margin: 0 0 1rem; color: rgba(255,255,255,.9); letter-spacing: .04em; text-transform: uppercase; }
        .cn-footer-col ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .6rem; }
        .cn-footer-col a { color: rgba(255,255,255,.6); font-size: .87rem; text-decoration: none; transition: .15s; }
        .cn-footer-col a:hover { color: var(--cn-accent); }
        .cn-footer-bottom { padding-top: 1.5rem; display: flex; justify-content: space-between; align-items: center; font-size: .82rem; color: rgba(255,255,255,.45); flex-wrap: wrap; gap: 1rem; }
        .cn-footer-bottom a { color: rgba(255,255,255,.6); text-decoration: none; margin-left: 1rem; }
        @media (max-width: 900px) {
            .cn-footer-top { grid-template-columns: 1fr; gap: 1.5rem; }
            .cn-footer-bottom { flex-direction: column; text-align: center; }
        }

        /* CHATBOT */
        .cn-chat-fab { position: fixed; bottom: 1.5rem; right: 1.5rem; width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, var(--cn-primary), #1F8A56); color: #fff; border: none; box-shadow: 0 12px 30px rgba(15,81,50,.4); cursor: pointer; font-size: 1.5rem; z-index: 700; display: flex; align-items: center; justify-content: center; transition: .25s; }
        .cn-chat-fab:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 16px 40px rgba(15,81,50,.5); }
        .cn-chat-fab.hidden { display: none; }
        .cn-chat-pulse { position: absolute; width: 60px; height: 60px; border-radius: 50%; background: var(--cn-accent); opacity: .5; animation: cnPulse 2s ease-out infinite; pointer-events: none; }
        @keyframes cnPulse { 0% { transform: scale(1); opacity: .5; } 100% { transform: scale(1.6); opacity: 0; } }

        .cn-faq-panel { position: fixed; bottom: 1.5rem; right: 1.5rem; width: 380px; max-width: calc(100vw - 2rem); height: 540px; max-height: 80vh; background: #fff; border-radius: 18px; box-shadow: 0 24px 60px rgba(11,31,26,.3); display: none; flex-direction: column; z-index: 800; overflow: hidden; }
        .cn-faq-panel.open { display: flex; }
        .cn-faq-head { background: linear-gradient(135deg, var(--cn-primary), #1F8A56); color: #fff; padding: 1.2rem 1.4rem; display: flex; justify-content: space-between; align-items: center; }
        .cn-faq-head-l { display: flex; gap: 10px; align-items: center; }
        .cn-faq-avatar { width: 38px; height: 38px; border-radius: 50%; background: var(--cn-accent); color: var(--cn-ink); display: flex; align-items: center; justify-content: center; font-weight: 700; font-family: var(--cn-font-display); }
        .cn-faq-head-title { font-family: var(--cn-font-display); font-weight: 700; font-size: 1rem; }
        .cn-faq-head-sub { font-size: .72rem; opacity: .85; margin-top: 2px; }
        .cn-faq-close { background: none; border: none; color: #fff; cursor: pointer; font-size: 1.3rem; padding: 6px; }
        .cn-faq-msgs { flex: 1; overflow-y: auto; padding: 1.2rem; background: var(--cn-bone); display: flex; flex-direction: column; gap: .7rem; }
        .cn-faq-msg { max-width: 85%; padding: .7rem 1rem; border-radius: 14px; font-size: .87rem; line-height: 1.5; word-wrap: break-word; }
        .cn-faq-msg.bot { background: #fff; color: var(--cn-ink); align-self: flex-start; border-bottom-left-radius: 4px; border: 1px solid var(--cn-line); }
        .cn-faq-msg.user { background: var(--cn-primary); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
        .cn-faq-suggestions { padding: 1rem; border-top: 1px solid var(--cn-line); background: #fff; display: flex; flex-wrap: wrap; gap: .4rem; max-height: 180px; overflow-y: auto; }
        .cn-faq-suggestions .label { width: 100%; font-size: .7rem; color: var(--cn-mute); font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: .08em; }
        .cn-faq-chip { background: var(--cn-bone); border: 1px solid var(--cn-line); padding: 6px 12px; border-radius: 16px; font-size: .8rem; cursor: pointer; transition: .15s; font-family: inherit; color: var(--cn-ink); text-align: left; }
        .cn-faq-chip:hover { background: var(--cn-primary-l); border-color: var(--cn-primary); color: var(--cn-primary); }
        .cn-faq-input { padding: .8rem 1rem; border-top: 1px solid var(--cn-line); background: #fff; display: flex; gap: .5rem; }
        .cn-faq-input input { flex: 1; padding: .6rem 1rem; border: 1.5px solid var(--cn-line); border-radius: 22px; outline: none; font-family: inherit; font-size: .87rem; }
        .cn-faq-input input:focus { border-color: var(--cn-primary); }
        .cn-faq-input button { background: var(--cn-primary); color: #fff; border: none; border-radius: 50%; width: 38px; height: 38px; cursor: pointer; font-size: .95rem; }
        .cn-faq-empty { text-align: center; padding: 2rem 1rem; color: var(--cn-mute); font-size: .85rem; }
        `;
        document.head.appendChild(css);
    }

    function logoSVG(size = 36) {
        return `<svg width="${size}" height="${size}" viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg" aria-label="Conecta"><circle cx="42" cy="55" r="28" fill="#0F5132"/><circle cx="68" cy="55" r="28" fill="#FFB81C" fill-opacity="0.92"/></svg>`;
    }

    async function carregarConfig() {
        if (!db) return;
        try {
            const { data: { session } } = await db.auth.getSession();
            userLogado = !!session;
        } catch (_) {}
        try {
            const { data } = await db.from('site_config').select('chave, valor');
            if (data) data.forEach(r => siteConfig[r.chave] = r.valor || '');
        } catch (_) {}
    }

    // ═══ NAVBAR ═══
    function renderNavbar() {
        const placeholder = document.querySelector('[data-conecta-nav]');
        if (!placeholder) return;

        const pageName = window.location.pathname.split('/').pop() || 'index.html';
        const isActive = p => pageName === p ? ' active' : '';

        // Links principais (Carteirinha só pra logados)
        let mainLinks = `
            <li><a href="chamados.html"${isActive('chamados.html')}>Chamados</a></li>
            <li><a href="marketplace.html"${isActive('marketplace.html')}>Serviços</a></li>
            <li><a href="vagas.html"${isActive('vagas.html')}>Vagas</a></li>
            <li><a href="capacitacao.html"${isActive('capacitacao.html')}>Capacitação</a></li>`;

        if (userLogado) {
            mainLinks += `<li><a href="carteirinha.html"${isActive('carteirinha.html')}>Carteirinha</a></li>`;
        }

        placeholder.outerHTML = `
        <nav class="cn-nav">
            <a href="index.html" class="cn-logo-link">
                ${logoSVG(36)}
                <span class="cn-logo-txt">Conecta</span>
            </a>
            <button class="cn-mob-toggle" onclick="document.querySelector('.cn-nav-links').classList.toggle('open')">☰</button>
            <ul class="cn-nav-links">${mainLinks}</ul>
            <div class="nav-actions">
                <a href="login.html" class="cn-btn-nav">Entrar ↗</a>
            </div>
        </nav>`;
    }

    // ═══ FOOTER ═══
    function renderFooter() {
        const placeholder = document.querySelector('[data-conecta-footer]');
        if (!placeholder) return;

        const ano = new Date().getFullYear();
        const desc = siteConfig.rodape_descricao || '';

        // Redes sociais e contato
        const socials = [];
        if (siteConfig.contato_whatsapp) {
            const wpp = (siteConfig.contato_whatsapp || '').replace(/\D/g, '');
            socials.push(`<a href="https://wa.me/${wpp}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">💬</a>`);
        }
        if (siteConfig.contato_email) {
            socials.push(`<a href="mailto:${siteConfig.contato_email}" title="E-mail" aria-label="E-mail">✉️</a>`);
        }
        if (siteConfig.contato_instagram) {
            const ig = (siteConfig.contato_instagram || '').replace(/^@/, '');
            socials.push(`<a href="https://instagram.com/${ig}" target="_blank" rel="noopener" title="Instagram" aria-label="Instagram">📷</a>`);
        }
        if (siteConfig.contato_facebook) {
            const fb = siteConfig.contato_facebook.startsWith('http') ? siteConfig.contato_facebook : 'https://' + siteConfig.contato_facebook;
            socials.push(`<a href="${fb}" target="_blank" rel="noopener" title="Facebook" aria-label="Facebook">📘</a>`);
        }
        if (siteConfig.contato_telefone) {
            const tel = siteConfig.contato_telefone.replace(/\D/g, '');
            socials.push(`<a href="tel:+55${tel}" title="Telefone" aria-label="Telefone">📞</a>`);
        }

        placeholder.outerHTML = `
        <footer class="cn-footer">
            <div class="cn-footer-inner">
                <div class="cn-footer-top">
                    <div class="cn-footer-brand">
                        <div class="cn-footer-logo">
                            ${logoSVG(32)}
                            <span>Conecta</span>
                        </div>
                        <p class="cn-footer-desc">${desc || 'Plataforma de inclusão produtiva em Viana, MA.'}</p>
                        ${socials.length ? `<div class="cn-footer-social">${socials.join('')}</div>` : ''}
                    </div>
                    <div class="cn-footer-col">
                        <h4>Plataforma</h4>
                        <ul>
                            <li><a href="chamados.html">Chamados</a></li>
                            <li><a href="marketplace.html">Serviços</a></li>
                            <li><a href="vagas.html">Vagas</a></li>
                            <li><a href="capacitacao.html">Capacitação</a></li>
                            <li><a href="artigos.html">Artigos</a></li>
                            ${userLogado ? '<li><a href="carteirinha.html">Carteirinha</a></li>' : ''}
                        </ul>
                    </div>
                    <div class="cn-footer-col">
                        <h4>Conecta</h4>
                        <ul>
                            <li><a href="sobre-nos.html">Sobre nós</a></li>
                            <li><a href="ajuda.html">Central de Ajuda</a></li>
                            <li><a href="reclamacao.html">Reclamações</a></li>
                        </ul>
                    </div>
                    <div class="cn-footer-col">
                        <h4>Legal</h4>
                        <ul>
                            <li><a href="termos.html">Termos de Uso</a></li>
                            <li><a href="privacidade.html">Privacidade · LGPD</a></li>
                        </ul>
                    </div>
                </div>
                <div class="cn-footer-bottom">
                    <div>© ${ano} Conecta. Plataforma de Viana, MA.</div>
                    <div>
                        <a href="termos.html">Termos</a>
                        <a href="privacidade.html">Privacidade</a>
                        <a href="ajuda.html">Ajuda</a>
                    </div>
                </div>
            </div>
        </footer>`;
    }

    // ═══ CHATBOT FAQ ═══
    let faqDB = [];

    async function renderChatbot() {
        const placeholder = document.querySelector('[data-conecta-chatbot]');
        if (!placeholder) return;
        if (siteConfig.show_chatbot === 'false') {
            placeholder.outerHTML = '';
            return;
        }

        try {
            const { data } = await db.from('faq').select('*').eq('ativo', true).order('ordem');
            faqDB = data || [];
        } catch (_) {}

        const saudacao = siteConfig.chatbot_saudacao || 'Olá! Como posso ajudar?';

        placeholder.outerHTML = `
        <button class="cn-chat-fab" id="cnChatFab" onclick="window.conectaToggleFaq()" aria-label="Abrir assistente">
            <span class="cn-chat-pulse"></span>
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Antena com bolinha -->
                <circle cx="32" cy="6" r="3" fill="currentColor"/>
                <rect x="30.5" y="8" width="3" height="6" fill="currentColor"/>
                <!-- Cabeça -->
                <rect x="12" y="14" width="40" height="34" rx="8" fill="currentColor"/>
                <!-- Visor (olhos em recorte branco) -->
                <rect x="18" y="22" width="28" height="14" rx="4" fill="#FFFFFF"/>
                <!-- Pupilas -->
                <circle cx="25" cy="29" r="3" fill="currentColor"/>
                <circle cx="39" cy="29" r="3" fill="currentColor"/>
                <!-- Brilho nos olhos -->
                <circle cx="26" cy="28" r="0.9" fill="#FFFFFF"/>
                <circle cx="40" cy="28" r="0.9" fill="#FFFFFF"/>
                <!-- Boca / grade -->
                <rect x="24" y="40" width="16" height="4" rx="1.5" fill="#FFFFFF"/>
                <!-- Orelhinhas laterais -->
                <rect x="8" y="26" width="4" height="10" rx="1.5" fill="currentColor"/>
                <rect x="52" y="26" width="4" height="10" rx="1.5" fill="currentColor"/>
                <!-- Pescoço/corpo (só uma sugestão pra fechar embaixo) -->
                <rect x="22" y="48" width="20" height="6" rx="2" fill="currentColor"/>
            </svg>
        </button>
        <div class="cn-faq-panel" id="cnFaqPanel" role="dialog" aria-labelledby="cnFaqTitle">
            <div class="cn-faq-head">
                <div class="cn-faq-head-l">
                    <div class="cn-faq-avatar">🤖</div>
                    <div>
                        <div class="cn-faq-head-title" id="cnFaqTitle">Assistente Conecta</div>
                        <div class="cn-faq-head-sub">Tira dúvidas sobre a plataforma</div>
                    </div>
                </div>
                <button class="cn-faq-close" onclick="window.conectaToggleFaq()" aria-label="Fechar">✕</button>
            </div>
            <div class="cn-faq-msgs" id="cnFaqMsgs">
                <div class="cn-faq-msg bot">${escapeHtml(saudacao)}</div>
                ${faqDB.length === 0 ? '<div class="cn-faq-empty">Ainda não há perguntas cadastradas.</div>' : ''}
            </div>
            <div class="cn-faq-suggestions" id="cnFaqSugg">
                ${faqDB.length ? '<div class="label">Perguntas frequentes:</div>' : ''}
                ${faqDB.slice(0, 6).map(f =>
                    `<button class="cn-faq-chip" onclick="window.conectaFaqResponder(\`${f.id}\`)">${escapeHtml(f.pergunta)}</button>`
                ).join('')}
            </div>
            <form class="cn-faq-input" onsubmit="window.conectaFaqBuscar(event)">
                <input type="text" id="cnFaqInput" placeholder="Digite uma pergunta..." autocomplete="off">
                <button type="submit" aria-label="Enviar">➤</button>
            </form>
        </div>`;
    }

    window.conectaToggleFaq = function () {
        document.getElementById('cnFaqPanel').classList.toggle('open');
    };

    window.conectaFaqResponder = function (faqId) {
        const item = faqDB.find(f => f.id === faqId);
        if (!item) return;
        addMsg(item.pergunta, 'user');
        setTimeout(() => addMsg(item.resposta, 'bot'), 300);
    };

    window.conectaFaqBuscar = function (e) {
        e.preventDefault();
        const input = document.getElementById('cnFaqInput');
        const q = input.value.trim();
        if (!q) return;
        input.value = '';
        addMsg(q, 'user');

        // Procura matches por palavras-chave
        const qLower = q.toLowerCase();
        const palavras = qLower.split(/\s+/).filter(w => w.length > 2);

        const scored = faqDB.map(f => {
            const texto = (f.pergunta + ' ' + (f.palavras_chave || '')).toLowerCase();
            let score = 0;
            palavras.forEach(p => { if (texto.includes(p)) score++; });
            return { f, score };
        }).filter(s => s.score > 0).sort((a, b) => b.score - a.score);

        setTimeout(() => {
            if (scored.length === 0) {
                addMsg('Não encontrei uma resposta exata para isso. 😕 Tente reformular ou escolha uma pergunta da lista. Se for algo urgente, abra uma reclamação ou solicitação na <a href="ajuda.html">Central de Ajuda</a>.', 'bot');
            } else {
                addMsg(scored[0].f.resposta, 'bot');
                if (scored.length > 1) {
                    setTimeout(() => addMsg('Outras perguntas relacionadas que talvez ajudem:<br>' +
                        scored.slice(1, 3).map(s => `<a href="#" onclick="window.conectaFaqResponder('${s.f.id}');return false">• ${escapeHtml(s.f.pergunta)}</a>`).join('<br>'), 'bot'), 800);
                }
            }
        }, 400);
    };

    function addMsg(html, tipo) {
        const c = document.getElementById('cnFaqMsgs');
        const d = document.createElement('div');
        d.className = 'cn-faq-msg ' + tipo;
        d.innerHTML = tipo === 'bot' ? html : escapeHtml(html);
        c.appendChild(d);
        c.scrollTop = c.scrollHeight;
    }

    function escapeHtml(s) {
        return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ═══ INIT ═══
    async function init() {
        injectCSS();
        await carregarConfig();
        renderNavbar();
        renderFooter();
        if (db) renderChatbot();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
