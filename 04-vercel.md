# 🚀 Etapa 3 — Deploy no Vercel

Vercel hospeda o site e faz redeploy automático sempre que você atualizar o GitHub. Gratuito, com HTTPS automático e domínio `seu-projeto.vercel.app`.

⏱️ **Tempo:** ~3 minutos

---

## 3.1 — Criar conta no Vercel

1. Acesse **https://vercel.com**
2. Clique em **Sign Up**
3. Escolha **Continue with GitHub** (mais fácil — usa a conta que você já tem)
4. Autorize o Vercel a acessar seus repositórios

---

## 3.2 — Importar o repositório

1. No dashboard do Vercel, clique em **Add New… → Project**
2. Lista de repositórios do GitHub aparece — procure `conecta-viana`
3. Se não aparecer, clique em **Adjust GitHub App Permissions** e libere acesso ao repositório
4. Clique em **Import** ao lado de `conecta-viana`

---

## 3.3 — Configurar o deploy

Tela de configuração — quase tudo já vem certo por causa do `vercel.json`:

- **Project Name:** `conecta-viana` (ou outro nome — esse vira a URL `conecta-viana.vercel.app`)
- **Framework Preset:** `Other` (deixe como está)
- **Root Directory:** clique em **Edit** e selecione a pasta **`app`**
   - Isso é importante! Se você esquecer, o site não vai carregar direito.
   - Alternativamente, deixe na raiz — o `vercel.json` já aponta para `app/` via `outputDirectory`.
- **Build and Output Settings:** deixe tudo padrão (já vem do `vercel.json`)
- **Environment Variables:** **não precisa** preencher nada — as credenciais já estão no `config.js`

Clique em **Deploy**.

⏳ Aguarde 30-60 segundos. O Vercel processa o repositório.

---

## 3.4 — Site no ar!

Quando terminar, você verá:
- Uma tela com confetes 🎉
- A URL: `https://conecta-viana.vercel.app` (ou similar)
- Botão **Continue to Dashboard**

Clique na URL e teste. ✨

---

## 3.5 — Deploy automático

A partir de agora, sempre que você fizer alteração no GitHub (editar um arquivo direto na interface, ou rodar `git push`), o Vercel **detecta automaticamente** e refaz o deploy. Geralmente em 30s.

---

## 3.6 — (Opcional) Domínio próprio

Se a Prefeitura quiser disponibilizar um subdomínio oficial tipo `conecta.viana.ma.gov.br`:

1. No Vercel: **Project → Settings → Domains → Add Domain**
2. Digite o domínio (`conecta.viana.ma.gov.br`)
3. Vercel mostra os DNS records que precisam ser configurados (CNAME, geralmente)
4. Peça pra TI da Prefeitura adicionar esses records no DNS do `viana.ma.gov.br`
5. Aguarde propagação (até 24h, geralmente 1-2h)

**Gratuito**, certificado HTTPS automático.

---

## 🆘 Problemas comuns

### Página em branco depois do deploy
→ Provavelmente o **Root Directory** não foi configurado como `app`. Vá em **Project → Settings → General → Root Directory** e ajuste, depois clique em **Save** e **Redeploy**.

### "Failed to deploy"
→ Veja a aba **Logs** do deploy para detalhes. Geralmente é algo no `vercel.json`. Se acontecer, copie o erro e procure.

### Aparece "404 Not Found" ao clicar em links internos
→ Confirme que o `vercel.json` está na raiz do projeto (não dentro de `app/`). O arquivo tem o `cleanUrls: true` que ajuda com isso.

### Quero que `/` mostre o `index.html`
→ Já está configurado no `vercel.json` (redirect de `/` para `/index.html`).

### Vercel diz que excedi o limite gratuito
→ Vercel Free dá 100 GB/mês de transferência. Para Viana inteira usar diariamente, dá e sobra (cada visita carrega ~500KB, então dá pra ~200 mil visitas/mês). Se realmente passar, considere migrar pra Netlify (também grátis).

---

✅ **Etapa 3 concluída!**

➡️ **Próximo:** `05-pos-deploy.md` (criar sua conta admin e configurar o site)
