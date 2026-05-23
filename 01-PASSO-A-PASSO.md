# 🚀 PASSO A PASSO — Do Zero ao Site no Ar

⏱️ **Tempo total:** ~30 minutos
💰 **Custo:** R$ 0 (tudo nos planos gratuitos)

---

## 📋 Visão Geral

```
┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  SUPABASE   │ → │   CONFIG    │ → │   GITHUB    │ → │   VERCEL    │
│  banco+auth │   │  config.js  │   │ versionar   │   │  publicar   │
└─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘
       ↓                ↓                  ↓                 ↓
   02-supabase.md       │           03-github.md       04-vercel.md
                        ↓                                    ↓
               app/config.js                        05-pos-deploy.md
```

---

## ✅ Checklist completo

### Preparação (3 min)
- [ ] Criar conta no [Supabase](https://supabase.com) (login com Google)
- [ ] Criar conta no [GitHub](https://github.com)
- [ ] Criar conta no [Vercel](https://vercel.com) (login com GitHub)

### Etapa 1 — Supabase → `02-supabase.md` (10 min)
- [ ] Criar projeto novo no Supabase
- [ ] Copiar **Project URL** e **anon key**
- [ ] Habilitar autenticação por e-mail
- [ ] Colar SQL do `docs/setup-supabase.sql` no SQL Editor
- [ ] Verificar que todas as tabelas foram criadas
- [ ] Habilitar Realtime para `mensagens`, `notificacoes`, `chamados`

### Etapa 2 — Configurar local (1 min)
- [ ] Abrir `app/config.js`
- [ ] Colar Project URL em `CONECTA_SUPABASE_URL`
- [ ] Colar anon key em `CONECTA_SUPABASE_KEY`
- [ ] Salvar

### Etapa 3 — GitHub → `03-github.md` (5 min)
- [ ] Criar repositório `conecta-viana`
- [ ] Subir o conteúdo de `conecta-launch/`

### Etapa 4 — Vercel → `04-vercel.md` (3 min)
- [ ] Importar repositório `conecta-viana`
- [ ] Configurar Root Directory como `app`
- [ ] Clicar **Deploy**
- [ ] Aguardar ~30s

### Etapa 5 — Virar admin e configurar → `05-pos-deploy.md` (5-15 min)
- [ ] Criar sua conta no site (pelo "Entrar")
- [ ] Pegar seu UUID no Supabase
- [ ] Rodar `INSERT INTO admins (user_id) VALUES ('seu-uuid');`
- [ ] Acessar `/admin.html`
- [ ] Configurar Hero, contatos, FAQ, etc.

---

## 🎯 Ordem de leitura

1. **`02-supabase.md`** ← primeiro (banco precisa estar pronto)
2. **`03-github.md`** ← depois
3. **`04-vercel.md`** ← logo depois
4. **`05-pos-deploy.md`** ← finalização

---

## 💡 Filosofia do projeto

A plataforma foi feita para que **você nunca precise abrir o Supabase depois do setup inicial**. Tudo (textos, prefeito, vereador, contatos, FAQ, artigos, parceiros, cursos, usuários, chamados) é gerenciado pelo **painel admin** em `/admin.html`.

### O que NÃO está hardcoded:
- ❌ Hero da home (título, subtítulo, tag)
- ❌ Estatísticas (números mostrados na barra escura)
- ❌ Apoio institucional (prefeitura, prefeito, vereador)
- ❌ Botões sociais (WhatsApp, e-mail, Instagram, Facebook)
- ❌ Texto do rodapé
- ❌ Perguntas do assistente
- ❌ Artigos, parceiros, cursos, vouchers

Tudo isso fica VAZIO até você preencher no painel admin.

### O que está hardcoded:
- ✅ Estrutura visual (cores, layouts, fontes)
- ✅ Funcionalidades (cadastro, login, chamados, etc.)
- ✅ Categorias fixas de serviços (Hidráulica, Elétrica, etc.)

---

## 🆘 Travou em algum passo?

Cada doc tem uma seção **"Problemas comuns"** no final.

➡️ **Próximo:** `02-supabase.md`
