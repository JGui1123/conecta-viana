# 📦 Etapa 2 — Subir o código pro GitHub

GitHub guarda o código-fonte e permite que o Vercel faça deploy automático sempre que você atualizar algo.

⏱️ **Tempo:** ~5 minutos

---

## 2.1 — Criar conta no GitHub

1. Acesse **https://github.com**
2. Clique em **Sign up**
3. Use seu e-mail principal, escolha um username (será visível, ex: `seunome`)
4. Confirme o e-mail

---

## 2.2 — Criar o repositório

1. Logado, clique no **"+" no canto superior direito** → **New repository**
2. Preencha:
   - **Repository name:** `conecta-viana`
   - **Description:** `Plataforma de inclusão produtiva`
   - **Public** (recomendado)
   - **❌ NÃO marque** README, .gitignore nem license (já temos)
3. Clique em **Create repository**

---

## 2.3 — Subir o código

Escolha a opção que mais te agrada:

### 🟢 Opção A — Pela interface web (mais fácil)

1. Na página do repositório vazio, clique em **"uploading an existing file"** (link no meio da tela)
2. Abra a pasta `conecta-launch/` no computador
3. **Selecione TODOS os arquivos e pastas DENTRO de `conecta-launch/`**:
   - pasta `app/`
   - pasta `docs/`
   - pasta `assets/`
   - `vercel.json`
   - `.gitignore`
   - `README.md`
4. Arraste tudo para a área de upload
5. Aguarde os arquivos terminarem (pode levar 1-2 min)
6. Embaixo, em **Commit changes**: escreva "Lançamento inicial"
7. Clique em **Commit changes**

✅ Pronto. Atualize a página e você vê tudo lá.

### 🟡 Opção B — Pela linha de comando (Git)

Se você tem Git instalado:

```bash
cd conecta-launch
git init
git add .
git commit -m "Lançamento inicial"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/conecta-viana.git
git push -u origin main
```

Substitua `SEU_USUARIO` pelo seu username do GitHub.

### 🟣 Opção C — GitHub Desktop

1. Baixe https://desktop.github.com (interface gráfica)
2. **File → Add Local Repository** → escolha a pasta `conecta-launch/`
3. Como ainda não é um repo, ele oferece "Create a repository"
4. Aceite, commit, depois **Publish repository**

---

## 2.4 — Conferir

Acesse `https://github.com/SEU_USUARIO/conecta-viana`. Você deve ver:

```
📁 app/
📁 assets/
📁 docs/
📄 .gitignore
📄 README.md
📄 vercel.json
```

Se tudo está aí, ✨ pronto.

---

## 🆘 Problemas comuns

### "Repository name already exists"
→ Escolha outro nome, ex: `conecta-viana-mvp` ou `conecta-viana-2026`.

### Upload travou na metade
→ Imagens são as mais pesadas. Suba primeiro os arquivos `.html`/`.js`, depois os ícones (`icon-192.png`, `icon-512.png`) num segundo commit.

### Não consigo achar `.gitignore` no Mac/Windows
→ Por padrão arquivos começando com `.` ficam ocultos. No Finder/Explorer, ative "mostrar arquivos ocultos" antes de selecionar.

### Subir o repositório vazio sem querer
→ Sem problema. Use o botão **"uploading an existing file"** ou rode os comandos Git de novo.

---

✅ **Etapa 2 concluída!**

➡️ **Próximo:** `04-vercel.md`
