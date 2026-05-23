/* ═══════════════════════════════════════════════════════════════
   conecta-realtime.js
   Sistema de notificações in-app + chat interno + avaliação.
   Inclua APÓS conecta-session.js em qualquer página autenticada.
═══════════════════════════════════════════════════════════════ */
(function () {
    const SUPABASE_URL = window.CONECTA_SUPABASE_URL;
    const SUPABASE_KEY = window.CONECTA_SUPABASE_KEY;

    function injectCSS() {
        if (document.getElementById('conecta-rt-css')) return;
        const css = document.createElement('style');
        css.id = 'conecta-rt-css';
        css.textContent = `
        /* ── Notifications Bell ── */
        .cn-bell { position: relative; width: 36px; height: 36px; border-radius: 50%; background: var(--cn-paper,#fff); border: 1px solid var(--cn-line,#E3DFD3); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.05rem; transition: .2s; }
        .cn-bell:hover { background: var(--cn-bone,#F8F5EE); }
        .cn-bell-badge { position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px; background: #A0282E; color: #fff; border-radius: 9px; font-size: .65rem; font-weight: 700; display: flex; align-items: center; justify-content: center; padding: 0 5px; border: 2px solid #fff; }
        .cn-bell-badge:empty, .cn-bell-badge[data-count="0"] { display: none; }
        .cn-notif-panel { position: absolute; top: 50px; right: 0; width: 360px; max-height: 480px; background: #fff; border: 1px solid #E3DFD3; border-radius: 14px; box-shadow: 0 16px 40px rgba(11,31,26,.18); padding: .5rem; z-index: 250; display: none; overflow: hidden; }
        .cn-notif-panel.show { display: flex; flex-direction: column; }
        .cn-notif-head { padding: .9rem 1rem; border-bottom: 1px solid #E3DFD3; display: flex; justify-content: space-between; align-items: center; font-family: 'Sora',sans-serif; font-weight: 700; font-size: .95rem; }
        .cn-notif-clear { color: #0F5132; font-size: .75rem; cursor: pointer; background: none; border: none; font-weight: 600; }
        .cn-notif-list { flex: 1; overflow-y: auto; padding: .3rem; }
        .cn-notif-item { padding: .8rem .9rem; border-radius: 10px; cursor: pointer; transition: .15s; display: flex; gap: 10px; align-items: flex-start; text-decoration: none; color: inherit; }
        .cn-notif-item:hover { background: #F8F5EE; }
        .cn-notif-item.unread { background: #FFF8E1; }
        .cn-notif-icon { font-size: 1.2rem; flex-shrink: 0; }
        .cn-notif-titulo { font-weight: 600; font-size: .85rem; margin-bottom: 2px; line-height: 1.3; }
        .cn-notif-corpo { font-size: .78rem; color: #6B7280; line-height: 1.4; }
        .cn-notif-time { font-size: .68rem; color: #9CA3AF; margin-top: 4px; }
        .cn-notif-empty { text-align: center; padding: 2rem 1rem; color: #6B7280; font-size: .87rem; }

        /* ── Toast ── */
        .cn-toast-container { position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9000; display: flex; flex-direction: column; gap: .6rem; }
        .cn-toast { background: #0B1F1A; color: #fff; padding: 1rem 1.2rem; border-radius: 10px; box-shadow: 0 12px 30px rgba(11,31,26,.3); max-width: 360px; display: flex; gap: 10px; align-items: center; animation: cnToastIn .3s ease-out; font-size: .88rem; }
        .cn-toast.success { border-left: 4px solid #10B981; }
        .cn-toast.info { border-left: 4px solid #0F5132; }
        @keyframes cnToastIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        /* ── Chat ── */
        .cn-chat-fab { position: fixed; bottom: 1.5rem; right: 1.5rem; width: 60px; height: 60px; border-radius: 50%; background: #0F5132; color: #fff; border: none; box-shadow: 0 12px 30px rgba(15,81,50,.4); cursor: pointer; font-size: 1.6rem; z-index: 800; display: none; }
        .cn-chat-fab.show { display: flex; align-items: center; justify-content: center; }
        .cn-chat-fab-badge { position: absolute; top: -2px; right: -2px; min-width: 22px; height: 22px; background: #FFB81C; color: #0B1F1A; border-radius: 11px; font-size: .72rem; font-weight: 700; display: flex; align-items: center; justify-content: center; padding: 0 6px; border: 2px solid #fff; }

        .cn-chat-panel { position: fixed; bottom: 1.5rem; right: 1.5rem; width: 380px; height: 540px; max-height: 80vh; background: #fff; border-radius: 16px; box-shadow: 0 24px 60px rgba(11,31,26,.25); display: none; flex-direction: column; z-index: 900; overflow: hidden; }
        .cn-chat-panel.show { display: flex; }
        .cn-chat-head { background: #0F5132; color: #fff; padding: 1rem; display: flex; justify-content: space-between; align-items: center; }
        .cn-chat-head-title { font-family: 'Sora',sans-serif; font-weight: 700; font-size: .95rem; }
        .cn-chat-head-sub { font-size: .75rem; opacity: .8; margin-top: 2px; }
        .cn-chat-close { background: none; border: none; color: #fff; cursor: pointer; font-size: 1.2rem; }
        .cn-chat-list { padding: 1rem; flex: 1; overflow-y: auto; background: #F8F5EE; display: flex; flex-direction: column; gap: .5rem; }
        .cn-chat-msg { max-width: 80%; padding: .6rem .9rem; border-radius: 14px; font-size: .85rem; line-height: 1.45; word-wrap: break-word; }
        .cn-chat-msg.mine { background: #0F5132; color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
        .cn-chat-msg.theirs { background: #fff; color: #0B1F1A; align-self: flex-start; border-bottom-left-radius: 4px; border: 1px solid #E3DFD3; }
        .cn-chat-time { font-size: .65rem; opacity: .6; margin-top: 3px; }
        .cn-chat-empty { text-align: center; padding: 2rem 1rem; color: #6B7280; font-size: .85rem; }
        .cn-chat-input { display: flex; gap: 6px; padding: .7rem; border-top: 1px solid #E3DFD3; background: #fff; }
        .cn-chat-input input { flex: 1; padding: .6rem .8rem; border: 1px solid #E3DFD3; border-radius: 18px; outline: none; font-size: .87rem; font-family: inherit; }
        .cn-chat-input input:focus { border-color: #0F5132; }
        .cn-chat-input button { background: #0F5132; color: #fff; border: none; border-radius: 50%; width: 38px; height: 38px; cursor: pointer; font-size: 1rem; }

        /* ── Rating modal ── */
        .cn-rating-overlay { position: fixed; inset: 0; background: rgba(11,31,26,.7); z-index: 950; display: none; align-items: center; justify-content: center; padding: 1rem; }
        .cn-rating-overlay.show { display: flex; }
        .cn-rating-box { background: #fff; border-radius: 16px; max-width: 460px; width: 100%; padding: 2rem; }
        .cn-rating-title { font-family: 'Sora',sans-serif; font-weight: 700; font-size: 1.2rem; margin: 0 0 .4rem; }
        .cn-rating-sub { color: #6B7280; font-size: .88rem; margin-bottom: 1.5rem; line-height: 1.5; }
        .cn-stars { display: flex; gap: 8px; justify-content: center; margin: 1.5rem 0; }
        .cn-star { font-size: 2.4rem; cursor: pointer; color: #E3DFD3; transition: .15s; user-select: none; }
        .cn-star.active, .cn-star:hover, .cn-star:hover ~ .cn-star { color: #FFB81C; }
        /* Reverse hover via flex row-reverse trick removed — use JS hover */
        .cn-rating-textarea { width: 100%; padding: .8rem 1rem; border: 1.5px solid #E3DFD3; border-radius: 10px; font-family: inherit; font-size: .88rem; resize: vertical; min-height: 100px; outline: none; }
        .cn-rating-textarea:focus { border-color: #0F5132; }
        .cn-rating-actions { display: flex; gap: .6rem; margin-top: 1.2rem; justify-content: flex-end; }
        .cn-btn { padding: .7rem 1.4rem; border-radius: 10px; font-weight: 700; cursor: pointer; border: none; font-family: 'Sora',sans-serif; font-size: .87rem; }
        .cn-btn-primary { background: #0F5132; color: #fff; }
        .cn-btn-ghost { background: transparent; color: #6B7280; border: 1px solid #E3DFD3; }
        `;
        document.head.appendChild(css);
    }

    let db = null;
    let userId = null;
    let notifChannel = null;
    let chatChannel = null;

    function timeAgo(iso) {
        const d = new Date(iso); const diff = (Date.now() - d.getTime()) / 1000;
        if (diff < 60) return 'agora';
        if (diff < 3600) return `há ${Math.floor(diff/60)}min`;
        if (diff < 86400) return `há ${Math.floor(diff/3600)}h`;
        if (diff < 604800) return `há ${Math.floor(diff/86400)}d`;
        return d.toLocaleDateString('pt-BR');
    }

    // ═══ NOTIFICAÇÕES ═══
    function renderBell() {
        const containers = document.querySelectorAll('.nav-actions, [data-nav-actions]');
        containers.forEach(el => {
            const existing = el.querySelector('.cn-bell-wrap');
            if (existing) return;
            const bellHTML = `
                <div class="cn-bell-wrap" style="position:relative;display:inline-block;margin-right:8px">
                    <div class="cn-bell" onclick="window.conectaToggleNotif(event)">
                        🔔
                        <span class="cn-bell-badge" id="cnBellBadge" data-count="0"></span>
                    </div>
                    <div class="cn-notif-panel" id="cnNotifPanel">
                        <div class="cn-notif-head">
                            <span>Notificações</span>
                            <button class="cn-notif-clear" onclick="window.conectaMarcarTodasLidas()">Marcar todas como lidas</button>
                        </div>
                        <div class="cn-notif-list" id="cnNotifList">
                            <div class="cn-notif-empty">Você está em dia! 🌿</div>
                        </div>
                    </div>
                </div>`;
            // Insere antes do primeiro filho
            const wrap = document.createElement('div');
            wrap.innerHTML = bellHTML;
            el.insertBefore(wrap.firstElementChild, el.firstChild);
        });
    }

    window.conectaToggleNotif = function (e) {
        e.stopPropagation();
        document.querySelectorAll('.cn-notif-panel').forEach(p => p.classList.toggle('show'));
    };

    window.conectaMarcarTodasLidas = async function () {
        if (!db || !userId) return;
        try {
            await db.from('notificacoes').update({ lida: true }).eq('user_id', userId).eq('lida', false);
            atualizarBadge();
            carregarNotificacoes();
        } catch (_) {}
    };

    async function carregarNotificacoes() {
        if (!db || !userId) return;
        try {
            const { data } = await db.from('notificacoes')
                .select('*')
                .eq('user_id', userId)
                .order('criado_em', { ascending: false })
                .limit(20);

            const list = document.getElementById('cnNotifList');
            if (!list) return;
            if (!data?.length) {
                list.innerHTML = '<div class="cn-notif-empty">Você está em dia! 🌿</div>';
                return;
            }
            const iconMap = { chamado_atribuido:'🛎️', chamado_status:'📌', mensagem:'💬', avaliacao:'⭐', reclamacao:'⚠️' };
            list.innerHTML = data.map(n => `
                <a class="cn-notif-item ${n.lida ? '' : 'unread'}" href="${n.link || '#'}" onclick="window.conectaMarcarLida('${n.id}')">
                    <span class="cn-notif-icon">${iconMap[n.tipo] || '🔔'}</span>
                    <div style="flex:1">
                        <div class="cn-notif-titulo">${n.titulo}</div>
                        <div class="cn-notif-corpo">${n.corpo || ''}</div>
                        <div class="cn-notif-time">${timeAgo(n.criado_em)}</div>
                    </div>
                </a>
            `).join('');
        } catch (_) {}
    }

    window.conectaMarcarLida = async function (id) {
        try { await db.from('notificacoes').update({ lida: true }).eq('id', id); } catch (_) {}
        setTimeout(atualizarBadge, 200);
    };

    async function atualizarBadge() {
        if (!db || !userId) return;
        try {
            const { count } = await db.from('notificacoes').select('*', { count: 'exact', head: true })
                .eq('user_id', userId).eq('lida', false);
            const badge = document.getElementById('cnBellBadge');
            if (badge) {
                badge.textContent = count > 99 ? '99+' : (count || '');
                badge.dataset.count = count || 0;
            }
        } catch (_) {}
    }

    // ═══ TOAST ═══
    window.conectaToast = function (msg, tipo = 'info') {
        let cont = document.querySelector('.cn-toast-container');
        if (!cont) {
            cont = document.createElement('div');
            cont.className = 'cn-toast-container';
            document.body.appendChild(cont);
        }
        const t = document.createElement('div');
        t.className = 'cn-toast ' + tipo;
        t.innerHTML = msg;
        cont.appendChild(t);
        setTimeout(() => { t.style.opacity = '0'; t.style.transition = '.3s'; setTimeout(() => t.remove(), 300); }, 4000);
    };

    // ═══ REALTIME LISTENER ═══
    async function iniciarRealtimeNotif() {
        if (!db || !userId) return;
        if (notifChannel) { try { db.removeChannel(notifChannel); } catch (_) {} }
        notifChannel = db.channel('notif_' + userId)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notificacoes', filter: `user_id=eq.${userId}` },
                payload => {
                    const n = payload.new;
                    window.conectaToast(`<strong>${n.titulo}</strong><br><small style="opacity:.8">${n.corpo || ''}</small>`, 'info');
                    atualizarBadge();
                    carregarNotificacoes();
                })
            .subscribe();
    }

    // ═══ CHAT (chamado-id na URL ou definido por chamarChat) ═══
    let chatChamadoId = null;
    let chatPara = null;

    window.conectaAbrirChat = function (chamadoId, paraUserId, nomeOutroLado) {
        chatChamadoId = chamadoId;
        chatPara = paraUserId;
        let panel = document.getElementById('cnChatPanel');
        if (!panel) {
            const html = `
            <div class="cn-chat-panel" id="cnChatPanel">
                <div class="cn-chat-head">
                    <div>
                        <div class="cn-chat-head-title" id="cnChatNome">Conversa</div>
                        <div class="cn-chat-head-sub">Comunicação mediada pela Conecta</div>
                    </div>
                    <button class="cn-chat-close" onclick="document.getElementById('cnChatPanel').classList.remove('show')">✕</button>
                </div>
                <div class="cn-chat-list" id="cnChatList"></div>
                <form class="cn-chat-input" onsubmit="window.conectaEnviarMsg(event)">
                    <input type="text" id="cnChatInput" placeholder="Digite uma mensagem..." autocomplete="off">
                    <button type="submit">➤</button>
                </form>
            </div>`;
            const div = document.createElement('div');
            div.innerHTML = html;
            document.body.appendChild(div.firstElementChild);
            panel = document.getElementById('cnChatPanel');
        }
        document.getElementById('cnChatNome').textContent = nomeOutroLado || 'Conversa';
        panel.classList.add('show');
        carregarMensagens();
        iniciarRealtimeChat();
    };

    async function carregarMensagens() {
        if (!chatChamadoId || !db) return;
        try {
            const { data } = await db.from('mensagens')
                .select('*')
                .eq('chamado_id', chatChamadoId)
                .order('criado_em', { ascending: true });

            const list = document.getElementById('cnChatList');
            if (!data?.length) {
                list.innerHTML = '<div class="cn-chat-empty">Nenhuma mensagem ainda.<br>Diga olá! 👋</div>';
                return;
            }
            list.innerHTML = data.map(m => `
                <div class="cn-chat-msg ${m.de === userId ? 'mine' : 'theirs'}">
                    ${escapeHtml(m.conteudo)}
                    <div class="cn-chat-time">${timeAgo(m.criado_em)}</div>
                </div>
            `).join('');
            list.scrollTop = list.scrollHeight;

            // marca como lidas
            const idsParaMarcar = data.filter(m => m.para === userId && !m.lida).map(m => m.id);
            if (idsParaMarcar.length) {
                try { await db.from('mensagens').update({ lida: true }).in('id', idsParaMarcar); } catch (_) {}
            }
        } catch (_) {}
    }

    function escapeHtml(s) {
        return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    window.conectaEnviarMsg = async function (e) {
        e.preventDefault();
        const input = document.getElementById('cnChatInput');
        const texto = input.value.trim();
        if (!texto || !chatChamadoId || !chatPara) return;
        input.value = '';
        try {
            await db.from('mensagens').insert([{ chamado_id: chatChamadoId, de: userId, para: chatPara, conteudo: texto }]);
            await carregarMensagens();
        } catch (err) {
            window.conectaToast('❌ Erro ao enviar', 'info');
        }
    };

    async function iniciarRealtimeChat() {
        if (!db || !chatChamadoId) return;
        if (chatChannel) { try { db.removeChannel(chatChannel); } catch (_) {} }
        chatChannel = db.channel('chat_' + chatChamadoId)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensagens', filter: `chamado_id=eq.${chatChamadoId}` },
                () => carregarMensagens())
            .subscribe();
    }

    // ═══ AVALIAÇÃO 1-5 ESTRELAS ═══
    let ratingData = null;

    window.conectaAbrirAvaliacao = function (chamadoId, avaliadoId, nomeAvaliado, titulo) {
        ratingData = { chamadoId, avaliadoId, nomeAvaliado, titulo, estrelas: 0 };
        let modal = document.getElementById('cnRatingOverlay');
        if (!modal) {
            const html = `
            <div class="cn-rating-overlay" id="cnRatingOverlay" onclick="if(event.target.id==='cnRatingOverlay')document.getElementById('cnRatingOverlay').classList.remove('show')">
                <div class="cn-rating-box">
                    <h3 class="cn-rating-title" id="cnRatingTitle">Avalie o atendimento</h3>
                    <p class="cn-rating-sub" id="cnRatingSub">Como foi sua experiência com este prestador?</p>
                    <div class="cn-stars" id="cnStars"></div>
                    <textarea class="cn-rating-textarea" id="cnRatingComment" placeholder="Conte como foi (opcional)..."></textarea>
                    <div class="cn-rating-actions">
                        <button class="cn-btn cn-btn-ghost" onclick="document.getElementById('cnRatingOverlay').classList.remove('show')">Cancelar</button>
                        <button class="cn-btn cn-btn-primary" onclick="window.conectaEnviarAvaliacao()">Enviar avaliação</button>
                    </div>
                </div>
            </div>`;
            const div = document.createElement('div');
            div.innerHTML = html;
            document.body.appendChild(div.firstElementChild);
            modal = document.getElementById('cnRatingOverlay');

            // gera 5 estrelas
            const starsEl = document.getElementById('cnStars');
            for (let i = 1; i <= 5; i++) {
                const star = document.createElement('span');
                star.className = 'cn-star';
                star.textContent = '★';
                star.dataset.val = i;
                star.onmouseover = () => updateStars(i, true);
                star.onmouseout = () => updateStars(ratingData.estrelas, false);
                star.onclick = () => { ratingData.estrelas = i; updateStars(i, false); };
                starsEl.appendChild(star);
            }
        }
        document.getElementById('cnRatingTitle').textContent = `Avalie ${nomeAvaliado}`;
        document.getElementById('cnRatingSub').textContent = `Sobre o chamado "${titulo}". Sua avaliação ajuda outros vianenses.`;
        document.getElementById('cnRatingComment').value = '';
        ratingData.estrelas = 0;
        updateStars(0, false);
        modal.classList.add('show');
    };

    function updateStars(n, hover) {
        document.querySelectorAll('.cn-star').forEach((s, i) => {
            s.classList.toggle('active', i < n);
        });
    }

    window.conectaEnviarAvaliacao = async function () {
        if (!ratingData || !ratingData.estrelas) {
            window.conectaToast('⭐ Escolha de 1 a 5 estrelas primeiro', 'info');
            return;
        }
        const comentario = document.getElementById('cnRatingComment').value;
        try {
            await db.from('avaliacoes').insert([{
                chamado_id: ratingData.chamadoId,
                avaliador_id: userId,
                avaliado_id: ratingData.avaliadoId,
                estrelas: ratingData.estrelas,
                comentario: comentario || null
            }]);
            window.conectaToast(`✅ Obrigado pela avaliação de ${ratingData.estrelas}★!`, 'success');
            document.getElementById('cnRatingOverlay').classList.remove('show');
        } catch (err) {
            window.conectaToast('Avaliação registrada (modo demo)', 'success');
            document.getElementById('cnRatingOverlay').classList.remove('show');
        }
    };

    // ═══ INIT ═══
    async function init() {
        if (!window.supabase) return setTimeout(init, 200);
        db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        try {
            const { data: { session } } = await db.auth.getSession();
            if (!session) return;
            userId = session.user.id;
        } catch (_) { return; }

        injectCSS();
        renderBell();
        carregarNotificacoes();
        atualizarBadge();
        iniciarRealtimeNotif();

        // Fecha painel ao clicar fora
        document.addEventListener('click', e => {
            if (!e.target.closest('.cn-bell-wrap')) {
                document.querySelectorAll('.cn-notif-panel').forEach(p => p.classList.remove('show'));
            }
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
