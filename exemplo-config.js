/* ═══════════════════════════════════════════════════════════════
   EXEMPLO PREENCHIDO de config.js
   Use como REFERÊNCIA. NÃO comite credenciais reais aqui!
   ═══════════════════════════════════════════════════════════════ */

window.CONECTA_SUPABASE_URL = 'https://abcdefghijklmnop.supabase.co';

window.CONECTA_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDAwMDAwMDAwfQ.exemplo-fake-key-substitua-pela-sua-real';

window.CONECTA_CONFIG = {
    cidade_principal: 'Viana',
    estado: 'MA',
    cidades_atendidas: ['Viana', 'Matinha', 'Vitória do Mearim', 'Cajari', 'Penalva'],
    nome_plataforma: 'Conecta',
    prefeito: 'Carlos A. "Carrinho Cidreira"',
    vereador: 'César Azevedo',
    versao: '1.1.0'
};

window.criarSupabaseClient = function () {
    if (!window.supabase) {
        console.error('Supabase SDK não carregado.');
        return null;
    }
    return window.supabase.createClient(window.CONECTA_SUPABASE_URL, window.CONECTA_SUPABASE_KEY);
};
