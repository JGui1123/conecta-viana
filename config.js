/* ═══════════════════════════════════════════════════════════════
   CONECTA — CONFIGURAÇÃO CENTRAL
   ═══════════════════════════════════════════════════════════════ */

window.CONECTA_SUPABASE_URL = 'https://cipadqbnbykzaiwlefok.supabase.co';
window.CONECTA_SUPABASE_KEY = 'sb_publishable_oTlSuGbp5BmlX3xGvdvW2g_PBvcHNbi';

window.CONECTA_CONFIG = {
    cidade_principal: 'Viana',
    estado: 'MA',
    cidades_atendidas: ['Viana', 'Matinha', 'Vitória do Mearim', 'Cajari', 'Penalva'],
    nome_plataforma: 'Conecta',
    versao: '1.1.0'
};

window.criarSupabaseClient = function () {
    if (!window.supabase) {
        console.error('Supabase SDK não carregado.');
        return null;
    }
    return window.supabase.createClient(window.CONECTA_SUPABASE_URL, window.CONECTA_SUPABASE_KEY);
};
