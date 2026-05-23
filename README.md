# 🟢 Conecta — Pacote de Lançamento MVP

Plataforma de inclusão produtiva digital. Cadastros completos (CPF/CNPJ, endereço), perfis públicos, chamados mediados pelo admin, área de artigos editoriais, carteirinha de benefícios, capacitação e mais.

---

## 📁 O que tem aqui

```
conecta-launch/
├── app/                       ← Site pronto (HTML/CSS/JS/imagens)
│   ├── config.js              ⚠️ EDITAR — credenciais Supabase
│   ├── index.html             ← Home
│   ├── login.html             ← Cadastro completo + login
│   ├── painel.html            ← Painel do usuário (Cidadão/Autônomo/Empresa)
│   ├── admin.html             ← Painel do Admin (edita TUDO)
│   ├── usuario.html           ← Perfil público (só logados)
│   ├── artigos.html           ← Listagem e leitura de artigos
│   ├── chamados.html          ← Lista de chamados
│   ├── abrir-chamado.html
│   ├── marketplace.html       ← Serviços
│   ├── vagas.html             ← Vagas
│   ├── publicar-vaga.html
│   ├── capacitacao.html       ← Cursos
│   ├── curso-aula.html
│   ├── carteirinha.html       ← Carteirinha (só logados)
│   ├── parceiro.html
│   ├── painel-parceiro.html
│   ├── reclamacao.html        ← Ouvidoria
│   ├── sobre-nos.html, ajuda.html, termos.html, privacidade.html
│   ├── conecta-shared.js      ← Componentes globais (nav + footer + chatbot)
│   ├── conecta-session.js     ← Sessão e identificação de admin
│   ├── conecta-realtime.js    ← Notificações, chat, avaliação
│   ├── service-worker.js      ← PWA
│   ├── manifest.webmanifest
│   └── icon-{192,512}.png
│
├── docs/                      ← Documentação e SQL
│   ├── 01-PASSO-A-PASSO.md    ⭐ COMECE POR AQUI
│   ├── 02-supabase.md
│   ├── 03-github.md
│   ├── 04-vercel.md
│   ├── 05-pos-deploy.md
│   └── setup-supabase.sql     ← Schema completo do banco
│
├── assets/
│   └── exemplo-config.js      ← Template do config preenchido
│
├── vercel.json
├── .gitignore
└── README.md
```

---

## 🚀 Como lançar (resumo)

1. **Crie projeto no Supabase**, copie URL + anon key
2. **Cole o SQL** (`docs/setup-supabase.sql`) no SQL Editor do Supabase
3. **Edite `app/config.js`** com suas credenciais
4. **Suba pro GitHub** (todo o conteúdo de `conecta-launch/`)
5. **Conecte ao Vercel** (Root Directory = `app`)
6. **Crie sua conta no site, depois rode no Supabase:**
   ```sql
   INSERT INTO admins (user_id) VALUES ('seu-uuid-aqui');
   ```
7. **Faça login no site** — você é redirecionado para `/admin.html`
8. **Configure tudo pelo painel admin** (Hero, contatos, prefeito, vereador, FAQ, artigos, etc)

Detalhes completos em `docs/01-PASSO-A-PASSO.md`.

---

## 🎯 Filosofia: tudo editável pelo Admin

A plataforma nasce **vazia**. Nada de dados falsos. Nada de textos inventados. **Você** preenche tudo pelo painel admin, sem nunca precisar abrir o banco de dados depois do setup.

**Editável pelo admin:**
- Título / subtítulo / tag do Hero
- Estatísticas da home
- Apoio institucional (prefeito, vereador, prefeitura)
- Contatos e redes sociais (botões do rodapé)
- Perguntas do assistente FAQ
- Artigos editoriais (dicas / notícias / oportunidades)
- Parceiros, cursos, vouchers
- Aprovações de vagas, serviços, comentários
- Atribuição de chamados a prestadores
- Gestão completa de usuários (editar, bloquear)

---

## ✨ Features principais

- **Cadastro completo:** CPF (cidadão/autônomo) ou CNPJ (empresa), telefone, endereço, etc.
- **Perfil público** em `/usuario.html?id=UUID` (só logados podem ver)
- **Carta de apresentação** + bio + foto + redes sociais editáveis
- **Comentários em perfis** com moderação obrigatória do admin
- **Avaliação 1-5 estrelas** após chamados concluídos
- **Sistema de chamados** mediado pelo admin (sem WhatsApp direto inicialmente)
- **Chatbot FAQ** baseado em regras (sem custo de IA)
- **Artigos** estilo blog em 3 categorias (Dicas / Notícias / Oportunidades)
- **Notificações em tempo real** via Supabase Realtime
- **PWA** (instalável no celular)
- **Multi-municipal**: Viana e cidades vizinhas (configurável)
- **LGPD-compliant**: termos e privacidade completos

---

## 🛠️ Stack técnica

- **Frontend:** HTML + CSS + JavaScript vanilla (sem framework)
- **Backend:** Supabase (PostgreSQL + Auth + Realtime + Storage)
- **Hospedagem:** Vercel (gratuito, HTTPS automático)
- **Versionamento:** GitHub
- **Custo total:** R$ 0 (todos os serviços nos planos free)

---

## 🆘 Algo errado?

- Site não carrega: confirme `app/config.js` preenchido
- Login falha: confirme SQL aplicado no Supabase (`docs/02-supabase.md`)
- Vercel não faz deploy: confirme Root Directory = `app`
- Admin não tem acesso: rodou `INSERT INTO admins`?

Cada doc em `docs/` tem seção **Problemas comuns**.

---

**Conecta** · MVP v1.1 · Maio/2026
