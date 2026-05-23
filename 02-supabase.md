# 🗄️ Etapa 1 — Configurar o Supabase

O Supabase é onde fica o banco de dados, autenticação e armazenamento de arquivos. É gratuito até 500MB e 50.000 usuários ativos por mês (suficiente para Viana inteira).

⏱️ **Tempo:** ~10 minutos

---

## 1.1 — Criar conta e projeto

1. Acesse **https://supabase.com**
2. Clique em **"Start your project"** (canto superior direito)
3. Faça login com o **Google** (mais rápido) ou GitHub
4. Na primeira tela, clique em **"New Project"**

Preencha:
- **Name:** `conecta-viana`
- **Database Password:** clique em "Generate password" e **SALVE em local seguro** (você vai precisar para acessar o banco direto)
- **Region:** `South America (São Paulo)` — importante para velocidade no Brasil
- **Pricing Plan:** Free (já vem selecionado)

Clique em **"Create new project"**. Aguarde ~2 minutos enquanto o projeto é provisionado.

---

## 1.2 — Pegar as credenciais

Quando o projeto estiver pronto, vá em:

**⚙️ Project Settings** (canto inferior esquerdo) → **API**

Você vai ver dois valores importantes:

### Project URL
Algo como `https://abcdefghijklmnop.supabase.co`
→ Esse é o seu `CONECTA_SUPABASE_URL`

### Project API keys → anon / public
Uma chave longa começando com `eyJ...`
→ Essa é o seu `CONECTA_SUPABASE_KEY`

📋 **Copie os dois valores** e guarde — você vai usar em 2 lugares:
1. No arquivo `app/config.js` (já no próximo passo)
2. Para subir no Vercel (mais tarde)

> ⚠️ **NÃO copie a "service_role key"** que aparece abaixo. Essa é secreta e nunca deve ir pro frontend.

---

## 1.3 — Aplicar o schema (criar tabelas)

1. No menu lateral, clique em **SQL Editor** (ícone `</>`)
2. Clique em **"+ New query"**
3. Abra o arquivo `docs/setup-supabase.sql` deste pacote
4. **Copie TODO o conteúdo** (Ctrl+A, Ctrl+C)
5. Cole no editor SQL do Supabase
6. Clique em **"RUN"** (canto inferior direito, ou Ctrl+Enter)

Você vai ver várias mensagens "Success" no painel inferior. Se aparecer algum erro vermelho, leia a seção "Problemas comuns" no final deste documento.

### Verificar que deu certo

No menu lateral, clique em **Table Editor** (ícone de tabela). Você deve ver as seguintes tabelas:

- ✅ `perfis`
- ✅ `chamados`
- ✅ `reclamacoes`
- ✅ `avaliacoes`
- ✅ `mensagens`
- ✅ `notificacoes`
- ✅ `interesses_chamados`
- ✅ `admins`

Se todas estão lá, ✨ deu certo!

---

## 1.4 — Habilitar Realtime (escuta em tempo real)

Para notificações e chat funcionarem ao vivo:

1. Menu lateral → **Database** → **Replication**
2. Na seção **"Source"**, ative o toggle ao lado de `supabase_realtime`
3. Procure e habilite as tabelas:
   - ✅ `mensagens`
   - ✅ `notificacoes`
   - ✅ `chamados`

Pode levar 10s para aplicar.

> 💡 Se já apareceu como habilitado, é porque o SQL já tinha feito. Tudo certo.

---

## 1.5 — Configurar autenticação por e-mail

1. Menu lateral → **Authentication** → **Providers**
2. Clique em **Email**
3. Confirme que está habilitado (toggle verde)
4. **Confirmação de e-mail**: para desenvolvimento, deixe **desligado** (Disable email confirmations). Em produção, ligue.
5. Salve

---

## 1.6 — (Opcional) Login com Google

Se quiser que o botão "Entrar com Google" funcione no login:

1. **Authentication → Providers → Google**
2. Você precisa de credenciais OAuth do Google Cloud:
   - Vá em https://console.cloud.google.com
   - Crie um projeto
   - **APIs & Services → Credentials → Create OAuth client ID**
   - Tipo: "Web application"
   - Authorized redirect URI: cole o que aparece no Supabase (algo como `https://abcd.supabase.co/auth/v1/callback`)
3. Cole o Client ID e Client Secret no Supabase
4. Salve

Pode pular esse passo agora e voltar depois.

---

## 1.7 — Preencher o config.js

Abra `app/config.js` no editor de texto (Bloco de Notas, VS Code, etc.):

```js
window.CONECTA_SUPABASE_URL = 'COLE_SUA_URL_AQUI';      // ← cole sua Project URL
window.CONECTA_SUPABASE_KEY = 'COLE_SUA_ANON_KEY_AQUI'; // ← cole sua anon key
```

Salve. **Não vai esquecer disso, ok?** 😄

---

## 1.8 — Testar localmente (opcional, mas recomendado)

Antes de subir pro GitHub, teste se está tudo funcionando.

### Opção A: Python (já vem instalado em Mac e Linux)
```bash
cd conecta-launch/app
python3 -m http.server 8000
```
Abra `http://localhost:8000` no navegador.

### Opção B: VS Code
Instale a extensão **Live Server** → botão direito em `index.html` → "Open with Live Server".

### Opção C: Não testar local
Vá direto pro próximo passo. O Vercel faz o "site no ar" em 30 segundos.

---

## 🆘 Problemas comuns

### "permission denied for table" no SQL Editor
→ Você esqueceu de rodar como dono do projeto. Vá no menu **Settings → API → Service role key** (não use no frontend!) e confirme que está logado como dono.

### Alguma tabela não foi criada
→ Releia a mensagem de erro no painel inferior do SQL Editor. Geralmente é uma sintaxe que tropeçou. Solução: apague o que foi criado e rode o SQL completo de novo:
```sql
DROP TABLE IF EXISTS avaliacoes, mensagens, notificacoes, interesses_chamados, reclamacoes, chamados CASCADE;
```
Depois cole o `setup-supabase.sql` de novo.

### "extension uuid-ossp does not exist"
→ Algumas regiões do Supabase já trazem essa extensão. Se der erro, troque a primeira linha do SQL por:
```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```
E procure por `uuid_generate_v4()` → troque por `gen_random_uuid()`.

### Replication não mostra a tabela
→ Aguarde 1 minuto e atualize a página. Se persistir, na guia **SQL Editor** rode:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE mensagens;
ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes;
ALTER PUBLICATION supabase_realtime ADD TABLE chamados;
```

---

✅ **Etapa 1 concluída!**

➡️ **Próximo:** `03-github.md`
