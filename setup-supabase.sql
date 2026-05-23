-- ═══════════════════════════════════════════════════════════════
--                CONECTA VIANA — SCHEMA COMPLETO
--   Cole este arquivo inteiro no SQL Editor do Supabase
--   Tudo é idempotente — pode rodar várias vezes sem quebrar
-- ═══════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ═══════════════════════════════════════════════════════════════
-- 1. PERFIS — cadastro de usuários
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS perfis (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    email TEXT,
    whatsapp TEXT,
    telefone TEXT,
    cpf TEXT,
    cnpj TEXT,
    razao_social TEXT,
    cidade TEXT DEFAULT 'Viana',
    bairro TEXT,
    endereco TEXT,
    cep TEXT,
    estado TEXT DEFAULT 'MA',
    tipo_perfil TEXT DEFAULT 'pessoa_fisica' CHECK (tipo_perfil IN ('pessoa_fisica','autonomo','empresa','parceiro')),
    area TEXT,
    foto_url TEXT,
    bio TEXT,
    carta_apresentacao TEXT,
    instagram TEXT,
    site_pessoal TEXT,
    aprovado BOOLEAN DEFAULT TRUE,
    bloqueado BOOLEAN DEFAULT FALSE,
    avaliacao_media NUMERIC(3,2) DEFAULT 0,
    avaliacoes_count INT DEFAULT 0,
    criado_em TIMESTAMPTZ DEFAULT now(),
    atualizado_em TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS bairro TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS endereco TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS cep TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS estado TEXT DEFAULT 'MA';
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS cpf TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS razao_social TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS telefone TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS foto_url TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS carta_apresentacao TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS instagram TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS site_pessoal TEXT;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS bloqueado BOOLEAN DEFAULT FALSE;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS avaliacao_media NUMERIC(3,2) DEFAULT 0;
ALTER TABLE perfis ADD COLUMN IF NOT EXISTS avaliacoes_count INT DEFAULT 0;

-- ═══════════════════════════════════════════════════════════════
-- 2. SITE_CONFIG — textos do site editáveis pelo Admin
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS site_config (
    chave TEXT PRIMARY KEY,
    valor TEXT,
    descricao TEXT,
    atualizado_em TIMESTAMPTZ DEFAULT now()
);

-- Insere chaves base (vazias por padrão — Admin preenche pelo painel)
INSERT INTO site_config (chave, valor, descricao) VALUES
    ('hero_titulo', '', 'Título principal do hero da home'),
    ('hero_subtitulo', '', 'Subtítulo do hero'),
    ('hero_tag', '', 'Etiqueta acima do título (ex: "Lançamento oficial")'),
    ('stat_1_valor', '', 'Estatística 1 — valor'),
    ('stat_1_label', '', 'Estatística 1 — descrição'),
    ('stat_2_valor', '', 'Estatística 2 — valor'),
    ('stat_2_label', '', 'Estatística 2 — descrição'),
    ('stat_3_valor', '', 'Estatística 3 — valor'),
    ('stat_3_label', '', 'Estatística 3 — descrição'),
    ('stat_4_valor', '', 'Estatística 4 — valor'),
    ('stat_4_label', '', 'Estatística 4 — descrição'),
    ('apoio_prefeito_nome', '', 'Nome do Prefeito'),
    ('apoio_prefeito_cargo', '', 'Cargo do Prefeito'),
    ('apoio_prefeito_quote', '', 'Citação oficial do Prefeito'),
    ('apoio_prefeito_foto_url', '', 'URL da foto do Prefeito'),
    ('apoio_vereador_nome', '', 'Nome do Vereador parceiro'),
    ('apoio_vereador_cargo', '', 'Cargo do Vereador'),
    ('apoio_vereador_quote', '', 'Citação do Vereador'),
    ('apoio_vereador_foto_url', '', 'URL da foto do Vereador'),
    ('apoio_prefeitura_nome', '', 'Nome do município'),
    ('apoio_prefeitura_descricao', '', 'Texto descritivo da parceria com a Prefeitura'),
    ('apoio_prefeitura_brasao_url', '', 'URL do brasão oficial'),
    ('apoio_prefeitura_site', '', 'Site oficial da prefeitura'),
    ('rodape_descricao', '', 'Texto descritivo da plataforma no rodapé'),
    ('contato_email', '', 'E-mail institucional de contato'),
    ('contato_whatsapp', '', 'WhatsApp institucional (sem DDI, ex: 98999999999)'),
    ('contato_instagram', '', 'Handle do Instagram (sem @, ex: conectaviana)'),
    ('contato_facebook', '', 'URL do Facebook'),
    ('contato_telefone', '', 'Telefone fixo institucional'),
    ('contato_endereco', '', 'Endereço físico institucional'),
    ('show_apoio_block', 'true', 'Mostrar o bloco de apoio institucional? (true/false)'),
    ('show_stats_block', 'true', 'Mostrar barra de estatísticas? (true/false)'),
    ('show_chatbot', 'true', 'Mostrar assistente de IA na home? (true/false)'),
    ('chatbot_saudacao', 'Olá! Sou o assistente da Conecta. Como posso ajudar?', 'Mensagem inicial do chatbot')
ON CONFLICT (chave) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- COMENTÁRIOS EM PERFIS PÚBLICOS (passa por aprovação do admin)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS comentarios_perfil (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    autor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    autor_nome TEXT,
    conteudo TEXT NOT NULL,
    aprovado BOOLEAN DEFAULT FALSE,
    rejeitado BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_comentarios_perfil ON comentarios_perfil(perfil_id, aprovado);
CREATE INDEX IF NOT EXISTS idx_comentarios_aprovacao ON comentarios_perfil(aprovado, rejeitado);

ALTER TABLE comentarios_perfil ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "com_select" ON comentarios_perfil;
CREATE POLICY "com_select" ON comentarios_perfil FOR SELECT
    USING (aprovado = true OR auth.uid() = autor_id OR auth.uid() = perfil_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "com_insert" ON comentarios_perfil;
CREATE POLICY "com_insert" ON comentarios_perfil FOR INSERT
    WITH CHECK (auth.uid() = autor_id AND auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "com_update" ON comentarios_perfil;
CREATE POLICY "com_update" ON comentarios_perfil FOR UPDATE USING (eh_admin(auth.uid()));
DROP POLICY IF EXISTS "com_delete" ON comentarios_perfil;
CREATE POLICY "com_delete" ON comentarios_perfil FOR DELETE
    USING (auth.uid() = autor_id OR eh_admin(auth.uid()));

-- ═══════════════════════════════════════════════════════════════
-- FAQ — perguntas/respostas do assistente (chatbot baseado em regras)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS faq (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pergunta TEXT NOT NULL,
    resposta TEXT NOT NULL,
    palavras_chave TEXT,
    categoria TEXT,
    ordem INT DEFAULT 0,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_faq_ativo ON faq(ativo, ordem);

ALTER TABLE faq ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "faq_select" ON faq;
CREATE POLICY "faq_select" ON faq FOR SELECT USING (ativo = true OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "faq_all" ON faq;
CREATE POLICY "faq_all" ON faq FOR ALL USING (eh_admin(auth.uid()));

-- Inserir 6 perguntas iniciais (Admin pode editar/remover)
INSERT INTO faq (pergunta, resposta, palavras_chave, categoria, ordem) VALUES
    ('Como abro um chamado?',
     'Clique em "Abrir Chamado" na página inicial, descreva o serviço que precisa e nossa administração atribuirá um prestador qualificado para você.',
     'chamado abrir solicitar serviço pedir', 'chamados', 1),
    ('Como me cadastro como prestador autônomo?',
     'No cadastro escolha a opção "Autônomo / Prestador". Preencha seu CPF, telefone, endereço e área de atuação. Após análise, seu perfil ficará público.',
     'cadastro autônomo prestador profissional registrar', 'cadastro', 2),
    ('Como minha empresa publica vagas?',
     'Cadastre sua empresa com CNPJ no menu "Criar conta". Depois acesse seu painel e clique em "Publicar Vaga". A administração aprovará antes de ficar visível.',
     'vaga emprego empresa publicar cnpj', 'vagas', 3),
    ('A plataforma cobra algo?',
     'Não. A Conecta é 100% gratuita para cidadãos, prestadores e empresas.',
     'preço pagar custo grátis valor mensalidade', 'geral', 4),
    ('Como entro em contato com o suporte?',
     'Você pode abrir uma reclamação ou solicitação na página "Reclamações" ou na "Central de Ajuda". Nossa equipe responde em até 48h úteis.',
     'suporte ajuda contato falar atendimento', 'suporte', 5),
    ('Esqueci minha senha. O que fazer?',
     'Na página de login clique em "Esqueci minha senha". Você receberá um link no e-mail cadastrado para criar uma nova.',
     'senha esqueci recuperar perdi acesso login', 'conta', 6)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- 3. ARTIGOS — área editorial (Dicas / Notícias / Oportunidades)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS artigos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    titulo TEXT NOT NULL,
    resumo TEXT,
    conteudo TEXT,
    categoria TEXT CHECK (categoria IN ('dicas','noticias','oportunidades')),
    imagem_url TEXT,
    autor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    autor_nome TEXT,
    publicado BOOLEAN DEFAULT FALSE,
    destaque BOOLEAN DEFAULT FALSE,
    visualizacoes INT DEFAULT 0,
    publicado_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ DEFAULT now(),
    atualizado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_artigos_categoria ON artigos(categoria);
CREATE INDEX IF NOT EXISTS idx_artigos_publicado ON artigos(publicado, publicado_em DESC);
CREATE INDEX IF NOT EXISTS idx_artigos_slug ON artigos(slug);

-- ═══════════════════════════════════════════════════════════════
-- 4. PARCEIROS — estabelecimentos comerciais (carteirinha)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS parceiros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    ramo TEXT,
    descricao TEXT,
    endereco TEXT,
    cidade TEXT DEFAULT 'Viana',
    bairro TEXT,
    imagem_url TEXT,
    galeria JSONB DEFAULT '[]'::jsonb,
    aprovado BOOLEAN DEFAULT FALSE,
    ativo BOOLEAN DEFAULT TRUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 5. VOUCHERS — descontos oferecidos pelos parceiros
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parceiro_id UUID REFERENCES parceiros(id) ON DELETE CASCADE,
    codigo TEXT NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    desconto TEXT,
    tipo TEXT DEFAULT 'Desconto',
    validade DATE,
    ativo BOOLEAN DEFAULT TRUE,
    usos INT DEFAULT 0,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 6. VAGAS — vagas publicadas por empresas
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS vagas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    descricao TEXT,
    empresa TEXT,
    cidade TEXT DEFAULT 'Viana',
    bairro TEXT,
    tipo_contrato TEXT,
    salario TEXT,
    requisitos TEXT,
    beneficios TEXT,
    aprovada BOOLEAN DEFAULT FALSE,
    ativa BOOLEAN DEFAULT TRUE,
    imagem_url TEXT,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 7. PRODUTOS/SERVIÇOS publicados por autônomos e empresas
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS produtos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    tipo TEXT DEFAULT 'Serviço' CHECK (tipo IN ('Serviço','Produto')),
    preco TEXT,
    vendedor TEXT,
    cidade TEXT DEFAULT 'Viana',
    imagem_url TEXT,
    galeria JSONB DEFAULT '[]'::jsonb,
    aprovado BOOLEAN DEFAULT FALSE,
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 8. CURSOS — capacitação
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS cursos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    gratis BOOLEAN DEFAULT TRUE,
    preco NUMERIC(10,2) DEFAULT 0,
    carga_horaria INT,
    imagens JSONB DEFAULT '[]'::jsonb,
    publicado BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 9. CANDIDATURAS — pessoas se candidatando a vagas
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS candidaturas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vaga_id UUID REFERENCES vagas(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome_candidato TEXT,
    whatsapp TEXT,
    mensagem TEXT,
    status TEXT DEFAULT 'em_analise',
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 10. MATRÍCULAS em cursos
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS matriculas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    curso_id UUID REFERENCES cursos(id) ON DELETE CASCADE,
    progresso INT DEFAULT 0,
    status TEXT DEFAULT 'ativo',
    criado_em TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, curso_id)
);

-- ═══════════════════════════════════════════════════════════════
-- 11. CHAMADOS — coração do sistema
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS chamados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    urgencia TEXT DEFAULT 'media' CHECK (urgencia IN ('alta','media','baixa')),
    cidade TEXT DEFAULT 'Viana',
    bairro TEXT,
    solicitante TEXT,
    whatsapp TEXT,
    orcamento TEXT,
    status TEXT DEFAULT 'aberto' CHECK (status IN ('aberto','em_atendimento','concluido','cancelado')),
    atribuido_a UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    atribuido_nome TEXT,
    atribuido_em TIMESTAMPTZ,
    concluido_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chamados_status ON chamados(status);
CREATE INDEX IF NOT EXISTS idx_chamados_user ON chamados(user_id);
CREATE INDEX IF NOT EXISTS idx_chamados_atribuido ON chamados(atribuido_a);

-- ═══════════════════════════════════════════════════════════════
-- 12. RECLAMAÇÕES — ouvidoria interna
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS reclamacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    referencia TEXT,
    gravidade TEXT DEFAULT 'media' CHECK (gravidade IN ('alta','media','baixa')),
    status TEXT DEFAULT 'em_analise' CHECK (status IN ('em_analise','resolvido','recusado')),
    resposta_admin TEXT,
    resolvido_em TIMESTAMPTZ,
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 13. AVALIAÇÕES (1-5 estrelas)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chamado_id UUID REFERENCES chamados(id) ON DELETE CASCADE,
    avaliador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    avaliado_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    estrelas INT NOT NULL CHECK (estrelas BETWEEN 1 AND 5),
    comentario TEXT,
    criado_em TIMESTAMPTZ DEFAULT now(),
    UNIQUE(chamado_id, avaliador_id)
);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_avaliado ON avaliacoes(avaliado_id);

CREATE OR REPLACE FUNCTION atualizar_media_avaliacoes()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE perfis SET
        avaliacao_media = (SELECT COALESCE(AVG(estrelas),0) FROM avaliacoes WHERE avaliado_id = NEW.avaliado_id),
        avaliacoes_count = (SELECT COUNT(*) FROM avaliacoes WHERE avaliado_id = NEW.avaliado_id)
    WHERE id = NEW.avaliado_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_atualizar_media ON avaliacoes;
CREATE TRIGGER trg_atualizar_media
AFTER INSERT OR UPDATE OR DELETE ON avaliacoes
FOR EACH ROW EXECUTE FUNCTION atualizar_media_avaliacoes();

-- ═══════════════════════════════════════════════════════════════
-- 14. MENSAGENS — chat interno entre cidadão e prestador
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS mensagens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chamado_id UUID REFERENCES chamados(id) ON DELETE CASCADE,
    de UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    para UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    conteudo TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_mensagens_chamado ON mensagens(chamado_id);
CREATE INDEX IF NOT EXISTS idx_mensagens_para ON mensagens(para, lida);

-- ═══════════════════════════════════════════════════════════════
-- 15. NOTIFICAÇÕES IN-APP
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS notificacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tipo TEXT,
    titulo TEXT NOT NULL,
    corpo TEXT,
    link TEXT,
    lida BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notificacoes_user ON notificacoes(user_id, lida);

CREATE OR REPLACE FUNCTION notificar_atribuicao()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.atribuido_a IS NOT NULL AND (OLD.atribuido_a IS NULL OR OLD.atribuido_a != NEW.atribuido_a) THEN
        INSERT INTO notificacoes (user_id, tipo, titulo, corpo, link) VALUES (
            NEW.atribuido_a,
            'chamado_atribuido',
            'Novo chamado atribuído a você',
            NEW.titulo || ' em ' || COALESCE(NEW.bairro,'Viana'),
            '/painel.html#chamados'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notificar_atribuicao ON chamados;
CREATE TRIGGER trg_notificar_atribuicao
AFTER UPDATE ON chamados
FOR EACH ROW EXECUTE FUNCTION notificar_atribuicao();

CREATE OR REPLACE FUNCTION notificar_mudanca_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status != OLD.status AND NEW.user_id IS NOT NULL THEN
        INSERT INTO notificacoes (user_id, tipo, titulo, corpo, link) VALUES (
            NEW.user_id,
            'chamado_status',
            CASE NEW.status
                WHEN 'em_atendimento' THEN 'Prestador atribuído ao seu chamado'
                WHEN 'concluido' THEN 'Chamado concluído'
                WHEN 'cancelado' THEN 'Chamado cancelado'
                ELSE 'Atualização no chamado'
            END,
            NEW.titulo,
            '/painel.html#chamados'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notificar_status ON chamados;
CREATE TRIGGER trg_notificar_status
AFTER UPDATE ON chamados
FOR EACH ROW EXECUTE FUNCTION notificar_mudanca_status();

-- ═══════════════════════════════════════════════════════════════
-- 16. INTERESSES EM CHAMADOS
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS interesses_chamados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chamado_id UUID REFERENCES chamados(id) ON DELETE CASCADE,
    prestador_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    mensagem TEXT,
    criado_em TIMESTAMPTZ DEFAULT now(),
    UNIQUE(chamado_id, prestador_id)
);

-- ═══════════════════════════════════════════════════════════════
-- 17. ADMINS
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS admins (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'master' CHECK (role IN ('master','moderador')),
    criado_em TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 18. RLS — segurança por linha
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION eh_admin(uid UUID) RETURNS BOOLEAN AS $$
    SELECT EXISTS(SELECT 1 FROM admins WHERE user_id = uid);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE artigos ENABLE ROW LEVEL SECURITY;
ALTER TABLE parceiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vagas ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidaturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE matriculas ENABLE ROW LEVEL SECURITY;
ALTER TABLE chamados ENABLE ROW LEVEL SECURITY;
ALTER TABLE reclamacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE avaliacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE interesses_chamados ENABLE ROW LEVEL SECURITY;

-- PERFIS
DROP POLICY IF EXISTS "perfis_select" ON perfis;
CREATE POLICY "perfis_select" ON perfis FOR SELECT USING (true);
DROP POLICY IF EXISTS "perfis_insert" ON perfis;
CREATE POLICY "perfis_insert" ON perfis FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "perfis_update" ON perfis;
CREATE POLICY "perfis_update" ON perfis FOR UPDATE USING (auth.uid() = id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "perfis_delete" ON perfis;
CREATE POLICY "perfis_delete" ON perfis FOR DELETE USING (eh_admin(auth.uid()));

-- SITE_CONFIG (leitura pública, escrita só admin)
DROP POLICY IF EXISTS "site_select" ON site_config;
CREATE POLICY "site_select" ON site_config FOR SELECT USING (true);
DROP POLICY IF EXISTS "site_update" ON site_config;
CREATE POLICY "site_update" ON site_config FOR UPDATE USING (eh_admin(auth.uid()));
DROP POLICY IF EXISTS "site_insert" ON site_config;
CREATE POLICY "site_insert" ON site_config FOR INSERT WITH CHECK (eh_admin(auth.uid()));

-- ARTIGOS (publicados são públicos; escrita só admin)
DROP POLICY IF EXISTS "art_select" ON artigos;
CREATE POLICY "art_select" ON artigos FOR SELECT USING (publicado = true OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "art_insert" ON artigos;
CREATE POLICY "art_insert" ON artigos FOR INSERT WITH CHECK (eh_admin(auth.uid()));
DROP POLICY IF EXISTS "art_update" ON artigos;
CREATE POLICY "art_update" ON artigos FOR UPDATE USING (eh_admin(auth.uid()));
DROP POLICY IF EXISTS "art_delete" ON artigos;
CREATE POLICY "art_delete" ON artigos FOR DELETE USING (eh_admin(auth.uid()));

-- PARCEIROS (aprovados visíveis a todos; escrita pelo dono ou admin)
DROP POLICY IF EXISTS "par_select" ON parceiros;
CREATE POLICY "par_select" ON parceiros FOR SELECT USING (aprovado = true OR auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "par_insert" ON parceiros;
CREATE POLICY "par_insert" ON parceiros FOR INSERT WITH CHECK (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "par_update" ON parceiros;
CREATE POLICY "par_update" ON parceiros FOR UPDATE USING (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "par_delete" ON parceiros;
CREATE POLICY "par_delete" ON parceiros FOR DELETE USING (eh_admin(auth.uid()));

-- VOUCHERS
DROP POLICY IF EXISTS "vou_select" ON vouchers;
CREATE POLICY "vou_select" ON vouchers FOR SELECT USING (ativo = true OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "vou_all" ON vouchers;
CREATE POLICY "vou_all" ON vouchers FOR ALL USING (eh_admin(auth.uid()));

-- VAGAS
DROP POLICY IF EXISTS "vag_select" ON vagas;
CREATE POLICY "vag_select" ON vagas FOR SELECT USING (aprovada = true OR auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "vag_insert" ON vagas;
CREATE POLICY "vag_insert" ON vagas FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "vag_update" ON vagas;
CREATE POLICY "vag_update" ON vagas FOR UPDATE USING (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "vag_delete" ON vagas;
CREATE POLICY "vag_delete" ON vagas FOR DELETE USING (auth.uid() = user_id OR eh_admin(auth.uid()));

-- PRODUTOS
DROP POLICY IF EXISTS "pro_select" ON produtos;
CREATE POLICY "pro_select" ON produtos FOR SELECT USING (aprovado = true OR auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "pro_insert" ON produtos;
CREATE POLICY "pro_insert" ON produtos FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "pro_update" ON produtos;
CREATE POLICY "pro_update" ON produtos FOR UPDATE USING (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "pro_delete" ON produtos;
CREATE POLICY "pro_delete" ON produtos FOR DELETE USING (auth.uid() = user_id OR eh_admin(auth.uid()));

-- CURSOS
DROP POLICY IF EXISTS "cur_select" ON cursos;
CREATE POLICY "cur_select" ON cursos FOR SELECT USING (publicado = true OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "cur_all" ON cursos;
CREATE POLICY "cur_all" ON cursos FOR ALL USING (eh_admin(auth.uid()));

-- CANDIDATURAS
DROP POLICY IF EXISTS "can_select" ON candidaturas;
CREATE POLICY "can_select" ON candidaturas FOR SELECT USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM vagas WHERE vagas.id = candidaturas.vaga_id AND vagas.user_id = auth.uid())
    OR eh_admin(auth.uid())
);
DROP POLICY IF EXISTS "can_insert" ON candidaturas;
CREATE POLICY "can_insert" ON candidaturas FOR INSERT WITH CHECK (auth.uid() = user_id);

-- MATRÍCULAS
DROP POLICY IF EXISTS "mat_select" ON matriculas;
CREATE POLICY "mat_select" ON matriculas FOR SELECT USING (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "mat_insert" ON matriculas;
CREATE POLICY "mat_insert" ON matriculas FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mat_update" ON matriculas;
CREATE POLICY "mat_update" ON matriculas FOR UPDATE USING (auth.uid() = user_id OR eh_admin(auth.uid()));

-- CHAMADOS
DROP POLICY IF EXISTS "cha_select" ON chamados;
CREATE POLICY "cha_select" ON chamados FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() = atribuido_a OR eh_admin(auth.uid()) OR status = 'aberto');
DROP POLICY IF EXISTS "cha_insert" ON chamados;
CREATE POLICY "cha_insert" ON chamados FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "cha_update" ON chamados;
CREATE POLICY "cha_update" ON chamados FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = atribuido_a OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "cha_delete" ON chamados;
CREATE POLICY "cha_delete" ON chamados FOR DELETE USING (eh_admin(auth.uid()));

-- RECLAMAÇÕES
DROP POLICY IF EXISTS "recl_select" ON reclamacoes;
CREATE POLICY "recl_select" ON reclamacoes FOR SELECT USING (auth.uid() = user_id OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "recl_insert" ON reclamacoes;
CREATE POLICY "recl_insert" ON reclamacoes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "recl_update" ON reclamacoes;
CREATE POLICY "recl_update" ON reclamacoes FOR UPDATE USING (eh_admin(auth.uid()));

-- AVALIAÇÕES
DROP POLICY IF EXISTS "av_select" ON avaliacoes;
CREATE POLICY "av_select" ON avaliacoes FOR SELECT USING (true);
DROP POLICY IF EXISTS "av_insert" ON avaliacoes;
CREATE POLICY "av_insert" ON avaliacoes FOR INSERT WITH CHECK (auth.uid() = avaliador_id);
DROP POLICY IF EXISTS "av_update" ON avaliacoes;
CREATE POLICY "av_update" ON avaliacoes FOR UPDATE USING (auth.uid() = avaliador_id);

-- MENSAGENS
DROP POLICY IF EXISTS "msg_select" ON mensagens;
CREATE POLICY "msg_select" ON mensagens FOR SELECT USING (auth.uid() = de OR auth.uid() = para OR eh_admin(auth.uid()));
DROP POLICY IF EXISTS "msg_insert" ON mensagens;
CREATE POLICY "msg_insert" ON mensagens FOR INSERT WITH CHECK (auth.uid() = de);
DROP POLICY IF EXISTS "msg_update" ON mensagens;
CREATE POLICY "msg_update" ON mensagens FOR UPDATE USING (auth.uid() = para);

-- NOTIFICAÇÕES
DROP POLICY IF EXISTS "notif_select" ON notificacoes;
CREATE POLICY "notif_select" ON notificacoes FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_update" ON notificacoes;
CREATE POLICY "notif_update" ON notificacoes FOR UPDATE USING (auth.uid() = user_id);

-- INTERESSES
DROP POLICY IF EXISTS "int_select" ON interesses_chamados;
CREATE POLICY "int_select" ON interesses_chamados FOR SELECT USING (true);
DROP POLICY IF EXISTS "int_insert" ON interesses_chamados;
CREATE POLICY "int_insert" ON interesses_chamados FOR INSERT WITH CHECK (auth.uid() = prestador_id);

-- ═══════════════════════════════════════════════════════════════
-- 19. REALTIME
-- ═══════════════════════════════════════════════════════════════
DO $$
BEGIN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE mensagens; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE chamados; EXCEPTION WHEN OTHERS THEN NULL; END;
END $$;

-- ═══════════════════════════════════════════════════════════════
-- FIM. Próximo passo: criar sua conta e se adicionar como admin:
--   INSERT INTO admins (user_id) VALUES ('<seu-uuid-aqui>');
-- ═══════════════════════════════════════════════════════════════
