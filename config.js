/* ═══════════════════════════════════════════════════════════════
   CONECTA VIANA — CONFIGURAÇÃO CENTRAL
   ─────────────────────────────────────────────────────────────
   Este é o ÚNICO lugar onde você precisa colocar suas credenciais.
   Todas as páginas leem daqui.

   COMO PREENCHER:
   1. Crie um projeto novo em https://supabase.com
   2. Em "Project Settings → API", copie:
      - Project URL  → cole em CONECTA_SUPABASE_URL
      - anon public key → cole em CONECTA_SUPABASE_KEY
   3. Salve este arquivo. Pronto!
   ═══════════════════════════════════════════════════════════════ */

window.CONECTA_SUPABASE_URL = 'COLE_SUA_URL_AQUI';
window.CONECTA_SUPABASE_KEY = 'COLE_SUA_ANON_KEY_AQUI';

// Configurações gerais (opcional editar)
window.CONECTA_CONFIG = {
    cidade_principal: 'Viana',
    estado: 'MA',
    cidades_atendidas: ['Viana', 'Matinha', 'Vitória do Mearim', 'Cajari', 'Penalva'],
    nome_plataforma: 'Conecta',
    prefeito: 'Carlos A. "Carrinho Cidreira"',
    vereador: 'César Azevedo',
    versao: '1.1.0'
};

// Helper global: cria o cliente Supabase a partir do config
window.criarSupabaseClient = function () {
    if (!window.supabase) {
        console.error('Supabase SDK não carregado. Inclua https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2 ANTES do config.js');
        return null;
    }
    return window.supabase.createClient(window.CONECTA_SUPABASE_URL, window.CONECTA_SUPABASE_KEY);
};
