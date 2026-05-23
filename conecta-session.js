/* ═══ conecta-session.js — Sessão Universal ═══
   Detecta sessão Supabase + se é admin, e injeta menu no .nav-actions de qualquer página.
*/
(function() {
    function injectCSS() {
        if (document.getElementById('conecta-session-css')) return;
        const css = document.createElement('style');
        css.id = 'conecta-session-css';
        css.textContent = `
        .cs-loggedin { position: relative; display: flex; align-items: center; gap: .5rem; }
        .cs-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #0F5132, #1F8A56); color: #fff; font-family: 'Sora',sans-serif; font-weight: 700; font-size: .9rem; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(11,31,26,.18); overflow: hidden; }
        .cs-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .cs-nome-mini { display: none; font-size: .85rem; font-weight: 600; color: #0B1F1A; }
        @media(min-width:768px) { .cs-nome-mini { display: block; } }
        .cs-dropdown { position: absolute; top: 48px; right: 0; background: #fff; border: 1px solid #E3DFD3; border-radius: 12px; box-shadow: 0 16px 40px rgba(11,31,26,.18); min-width: 240px; padding: .5rem; z-index: 200; display: none; }
        .cs-dropdown.show { display: block; }
        .cs-userinfo { padding: 1rem; border-bottom: 1px solid #E3DFD3; margin-bottom: .4rem; }
        .cs-userinfo .cs-uname { font-weight: 700; color: #0B1F1A; font-size: .95rem; margin-bottom: 2px; }
        .cs-userinfo .cs-utype { font-size: .7rem; color: #6B7280; text-transform: uppercase; letter-spacing: .08em; font-weight: 600; }
        .cs-userinfo .cs-utype.admin { color: #A0282E; }
        .cs-link { display: flex; align-items: center; gap: .65rem; padding: .65rem .85rem; color: #0B1F1A; text-decoration: none; font-size: .87rem; border-radius: 8px; transition: .15s; }
        .cs-link:hover { background: #F8F5EE; color: #0F5132; }
        .cs-link.admin-link { color: #A0282E; font-weight: 700; }
        .cs-link.admin-link:hover { background: #FEE2E2; }
        .cs-link.danger { color: #A0282E; }
        .cs-link.danger:hover { background: #FEE8E9; }
        .cs-divider { height: 1px; background: #E3DFD3; margin: .3rem 0; }
        `;
        document.head.appendChild(css);
    }

    function avatarLetra(nome) {
        if (!nome) return '?';
        const parts = nome.trim().split(/\s+/);
        if (parts.length === 1) return parts[0][0].toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    function tipoLabel(t) {
        return ({ autonomo: 'Autônomo', empresa: 'Empresa', pessoa_fisica: 'Cidadão', parceiro: 'Parceiro' })[t] || 'Usuário';
    }

    function painelLink(tipo) {
        if (tipo === 'parceiro') return 'painel-parceiro.html';
        return 'painel.html';
    }

    function renderLogged(nome, tipo, userId, isAdmin, fotoUrl) {
        injectCSS();
        const placeholders = document.querySelectorAll('.nav-actions, [data-nav-actions]');
        if (!placeholders.length) {
            // Tenta de novo após o shared.js renderizar
            return setTimeout(() => renderLogged(nome, tipo, userId, isAdmin, fotoUrl), 200);
        }
        placeholders.forEach(el => {
            const avatarInner = fotoUrl ? `<img src="${fotoUrl}" alt="${nome}">` : avatarLetra(nome);
            el.innerHTML = `
                <div class="cs-loggedin">
                    <span class="cs-nome-mini">Olá, ${nome.split(' ')[0]}</span>
                    <div class="cs-avatar" onclick="(window.toggleConectaMenu||function(){})(event)">${avatarInner}</div>
                    <div class="cs-dropdown">
                        <div class="cs-userinfo">
                            <div class="cs-uname">${nome}</div>
                            <div class="cs-utype ${isAdmin ? 'admin' : ''}">${isAdmin ? '👑 Administrador' : tipoLabel(tipo)}</div>
                        </div>
                        ${isAdmin ? `<a class="cs-link admin-link" href="admin.html">⚡ Painel Admin</a><div class="cs-divider"></div>` : ''}
                        <a class="cs-link" href="${painelLink(tipo)}">📊 Meu Painel</a>
                        <a class="cs-link" href="${painelLink(tipo)}#perfil">⚙️ Editar Perfil</a>
                        <a class="cs-link" href="usuario.html?id=${userId}">👤 Ver meu perfil público</a>
                        <div class="cs-divider"></div>
                        <a class="cs-link" href="abrir-chamado.html">🛎️ Abrir Chamado</a>
                        <a class="cs-link" href="reclamacao.html">📋 Reclamações</a>
                        <div class="cs-divider"></div>
                        <a class="cs-link danger" href="#" onclick="(window.logoutConecta||function(e){e.preventDefault()})(event)">🚪 Sair</a>
                    </div>
                </div>`;
        });

        window.toggleConectaMenu = function(e) {
            e.stopPropagation();
            document.querySelectorAll('.cs-dropdown').forEach(d => d.classList.toggle('show'));
        };
        window.logoutConecta = async function(e) {
            e.preventDefault();
            try {
                const db = window.criarSupabaseClient();
                await db.auth.signOut();
            } catch(_) {}
            localStorage.removeItem('conecta_user_nome');
            localStorage.removeItem('conecta_user_tipo');
            window.location.href = 'index.html';
        };
        document.addEventListener('click', e => {
            if (!e.target.closest('.cs-loggedin')) {
                document.querySelectorAll('.cs-dropdown').forEach(d => d.classList.remove('show'));
            }
        });
    }

    async function init() {
        if (!window.criarSupabaseClient) return setTimeout(init, 200);
        const db = window.criarSupabaseClient();
        if (!db) return;

        let nome = null, tipo = null, userId = null, isAdmin = false, fotoUrl = null;
        try {
            const { data: { session } } = await db.auth.getSession();
            if (session) {
                userId = session.user.id;
                try {
                    const { data: perfil } = await db.from('perfis').select('nome, tipo_perfil, foto_url').eq('id', userId).single();
                    if (perfil) {
                        nome = perfil.nome;
                        tipo = perfil.tipo_perfil;
                        fotoUrl = perfil.foto_url;
                        localStorage.setItem('conecta_user_nome', nome);
                        localStorage.setItem('conecta_user_tipo', tipo);
                    }
                } catch(_) {}
                if (!nome) {
                    nome = session.user.user_metadata?.nome || session.user.email?.split('@')[0] || 'Usuário';
                    tipo = session.user.user_metadata?.tipo_perfil || 'pessoa_fisica';
                }
                // Detecta se é admin
                try {
                    const { data: ad } = await db.from('admins').select('role').eq('user_id', userId).single();
                    isAdmin = !!ad;
                } catch(_) {}
            }
        } catch(_) {}

        if (nome && userId) {
            renderLogged(nome, tipo || 'pessoa_fisica', userId, isAdmin, fotoUrl);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
