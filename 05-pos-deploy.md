# 🎯 Etapa 4 — Pós-deploy: virar admin e personalizar

Site no ar. Agora vamos te transformar em administrador e configurar tudo.

⏱️ **Tempo:** ~5-15 minutos (depende de quantos textos você quer preencher)

---

## 4.1 — Crie sua conta no site

1. Abra `https://seu-projeto.vercel.app`
2. Clique em **Entrar**
3. Aba **Criar Conta**
4. Preencha como **Cidadão** (mais simples; depois você ganha poderes de admin)
5. Use seu e-mail real (vai precisar para confirmação)
6. Confirme o e-mail (se você desativou a confirmação no Supabase, pula essa parte)

✅ Pronto, você tem uma conta normal.

---

## 4.2 — Te promover a Administrador

1. Volte ao Supabase → **SQL Editor**
2. Descubra seu UUID:
   ```sql
   SELECT id, email FROM auth.users WHERE email = 'SEU_EMAIL@aqui.com';
   ```
3. Copie o UUID (algo como `1f3b2e8a-...`)
4. Rode:
   ```sql
   INSERT INTO admins (user_id, role) VALUES ('COLE_SEU_UUID_AQUI', 'master');
   ```
5. **Faça logout no site** e **entre de novo**

Agora ao entrar você é redirecionado automaticamente para `/admin.html`. No menu do avatar você vê **👑 Painel Admin**.

---

## 4.3 — Configurar o site

Tudo é editável pelo painel admin — você não precisa abrir o Supabase nunca mais.

### 4.3.1 — Hero (cabeçalho da home)
**Admin → Site → Configurações do site → Hero**

Preencha:
- **Tag:** `Plataforma Oficial` (badge amarelo)
- **Título principal:** ex: `O que você está <em>procurando</em> hoje?` (o `<em>texto</em>` deixa em amarelo)
- **Subtítulo:** ex: `Encontre prestadores, vagas e cursos em Viana e região.`

Clique em **Salvar**. Volte ao site (em outra aba), recarregue. ✨

### 4.3.2 — Estatísticas (barra escura)
**Admin → Site → Configurações → Estatísticas**

Marque "Mostrar bloco" e preencha 1-4 estatísticas reais. Exemplos:
- Valor: `400+` · Rótulo: `Cidadãos cadastrados`
- Valor: `100%` · Rótulo: `Gratuito`
- Valor: `24h` · Rótulo: `Disponível`

Deixe campos vazios se não quiser usar todos os 4 slots.

### 4.3.3 — Apoio institucional
**Admin → Site → Apoio institucional**

Preencha:
- **Prefeitura:** nome, site oficial, descrição, URL do brasão
- **Prefeito:** nome, cargo, foto (URL), citação opcional
- **Vereador:** mesma estrutura

Marque "Mostrar bloco" — só aparece se você preencher pelo menos um dos 3.

### 4.3.4 — Contato e redes sociais
**Admin → Site → Contato & redes**

Os ícones do rodapé (WhatsApp, e-mail, Instagram, Facebook, telefone) aparecem **só quando você preenche os respectivos campos**. Vazios → ícone some.

- **WhatsApp:** formato `5598999999999` (DDI + DDD + número, só dígitos)
- **Instagram:** só o handle, sem `@`. Ex: `conectaviana`
- **Facebook:** URL completa, ex: `facebook.com/conectaviana`

### 4.3.5 — Assistente / FAQ
**Admin → Site → Assistente / FAQ**

O assistente automático já vem com **6 perguntas iniciais**. Você pode:
- Editar cada uma
- Adicionar novas
- Desabilitar (toggle "Ativo")
- Esconder o assistente totalmente (toggle "Mostrar assistente")

Cada FAQ tem **palavras-chave**: o assistente usa elas para casar com o que o usuário digita.

---

## 4.4 — Criar conteúdo

### 4.4.1 — Artigos
**Admin → Conteúdo → Artigos**

Crie artigos com:
- Título
- Slug (URL — gerado automaticamente do título, mas você pode editar)
- Categoria: `Dicas` / `Notícias` / `Oportunidades`
- Imagem de capa (URL)
- Resumo (aparece na lista)
- Conteúdo completo (parágrafos separados por linha em branco)

Quando "Publicar agora" estiver marcado, o artigo já aparece em `/artigos.html` e no bloco da home.

### 4.4.2 — Parceiros (estabelecimentos)
**Admin → Conteúdo → Parceiros**

Cadastre estabelecimentos comerciais que aceitam vouchers da Conecta. Quando aprovado, aparecem na home (se houver 1+) e na carteirinha.

### 4.4.3 — Cursos
**Admin → Conteúdo → Cursos**

Cadastre cursos para a página `/capacitacao.html`. Pode marcar como gratuito ou pago.

### 4.4.4 — Vouchers
**Admin → Conteúdo → Vouchers**

Após cadastrar parceiros, crie vouchers (códigos de desconto) vinculados a eles.

---

## 4.5 — Gerenciamento dia-a-dia

### Aprovações
Sempre que um usuário/empresa publicar algo, fica pendente. Você aprova em:

- **Admin → Aprovações → Vagas** — vagas de empresas
- **Admin → Aprovações → Serviços** — serviços de prestadores
- **Admin → Aprovações → Parceiros** — cadastros de estabelecimentos
- **Admin → Aprovações → Comentários** — comentários em perfis públicos

### Chamados
**Admin → Aprovações → Chamados**

Quando um cidadão abre um chamado, ele aparece como "Aberto". Use o botão **⚡ Atribuir** para escolher um prestador disponível. O sistema **prioriza prestadores da mesma categoria**.

O prestador atribuído recebe notificação automática.

### Reclamações
**Admin → Aprovações → Reclamações**

Ouvidoria interna. Marque como resolvida após atender.

### Usuários
**Admin → Gestão → Usuários**

- Filtra por tipo (Cidadão / Autônomo / Empresa)
- Edita qualquer campo
- **Bloqueia** quem desrespeita os termos
- Vê o perfil público clicando em 👁️

---

## 4.6 — Testar tudo

Faça um tour completo:

1. **Crie uma 2ª conta de teste** (e-mail diferente) como Autônomo
2. **Publique um serviço** com ela
3. Volte ao admin (sua conta principal) e **aprove**
4. **Abra um chamado** com qualquer conta
5. No admin, use **⚡ Atribuir** para mandar para o autônomo de teste
6. Confira que aparece no painel do autônomo

Se tudo funcionou, ✅ você está pronto pra divulgar a plataforma.

---

## 🔄 Atualizando o site depois do lançamento

Você quer mudar uma palavra no termos.html, por exemplo:

### Opção 1: pelo GitHub web
1. Acesse `github.com/SEU_USER/conecta-viana/blob/main/app/termos.html`
2. Clique no ícone de **lápis** (editar)
3. Faça a alteração
4. Embaixo: **Commit changes**

✨ Vercel detecta em ~30s e republica.

### Opção 2: localmente
Edite o arquivo, depois:
```bash
git add .
git commit -m "Atualizei termos"
git push
```

---

## 🆘 Problemas comuns

### Os textos que eu salvei no admin não aparecem no site
→ Você atualizou a página onde aparecem? Use Ctrl+F5 (refresh forçado).

### Login admin me joga pro painel normal, não pro admin
→ Você esqueceu de executar o `INSERT INTO admins...` no Supabase. Veja a etapa 4.2.

### O assistente FAQ não aparece
→ Verifique no Admin → Site → Assistente: o toggle "Mostrar assistente" precisa estar ligado.

### A página `/usuario.html?id=...` mostra "Acesso restrito"
→ Comportamento esperado: perfis públicos só são visíveis para quem está logado. Era um requisito.

### Quero apagar uma conta de teste
→ Admin → Gestão → Usuários → encontre, edite. Para apagar definitivamente, use o Supabase: `Authentication → Users → ... → Delete user`.

### Esqueci minha senha de admin
→ Use "Esqueci minha senha" no login. Você recebe um e-mail de reset.

---

✅ **Lançamento completo!**

Quando quiser, divulgue o link. A plataforma está pronta pra receber dados 100% reais.

🟢 **Conecta Viana** · MVP v1.1 · pronto pra produção.
