# MoedaX

Plataforma de comparação e monitoramento de moedas e criptomoedas.

<<<<<<< HEAD
## Executar sem iniciar o backend Node

A autenticação e as cotações usam a API do Worker Cloudflare do projeto MoedaX do Sergio,
conectada ao banco D1 compartilhado. O endereço da API está em
`frontend/cloudflare-config.json`.

1. Inicie o **Apache** pelo XAMPP.
2. Abra `http://localhost/MoedaX/frontend/login.html`.
3. Crie uma conta ou entre com uma conta já registrada no D1.

O Node não é necessário para esse fluxo. Não abra as páginas por `file://`; os módulos
JavaScript precisam ser servidos por HTTP. O backend local permanece disponível
opcionalmente com `npm install` e `npm start`.

## Aplicação Angular

A aplicação Angular está em `frontend-angular/`, separada do site legado. Ela usa
NgModules, componentes `standalone: false`, roteamento e Angular Material; SSR/SSG
está desabilitado. Login, cadastro e cotações usam a API Cloudflare por meio do proxy
em `frontend-angular/proxy.conf.json`.

As rotas `/`, `/login`, `/cadastro`, `/mercado`, `/carteira`, `/alertas` e
`/historico` estão habilitadas. O fluxo demo permite adicionar saldo virtual,
registrar compras a partir das cotações, revisar/editar/excluir posições da carteira,
manter favoritos e cadastrar/editar/excluir alertas de preço. O dashboard calcula
saldo estimado, ativos favoritos e variação do dia a partir dos dados disponíveis.

As cotações são consultadas no Worker Cloudflare. Para esta demonstração, saldo,
posições, movimentações, favoritos e alertas ficam no `localStorage` do navegador,
separados pelo ID do usuário demo/autenticado; esses registros de negócio não são
persistidos no D1 nem sincronizados entre navegadores. Alertas não enviam notificações
em segundo plano.

Para executar a interface Angular, abra um terminal na raiz do projeto:

1. Execute `npm run start:angular` (servidor Angular na porta 4200).
2. Abra `http://localhost:4200/`.

O login Angular fica em `/login` e o cadastro em `/cadastro`. Para compilar, execute
`npm run build:angular` na raiz.

## Persistência e autenticação

Cadastro, login e sessão são processados pela API Cloudflare Worker e persistidos no D1
compartilhado do projeto Sergio. O frontend usa o token retornado pelo Worker e não acessa
credenciais administrativas do banco.

`supabase/schema.sql` e a configuração Supabase antiga não são usados pelo fluxo atual.

Para a entrega, publique a aplicação Angular e disponibilize os links do repositório e
da aplicação no AVA. Como o Angular usa rotas no cliente, configure o host estático para
redirecionar caminhos não encontrados para `index.html`. Inclua no AVA as credenciais de
teste que o grupo decidir fornecer; não publique senhas pessoais.
=======
## Estrutura

- `frontend/` — HTML, CSS e JavaScript (dashboard, login e cadastro).
- `backend/` — servidor Node.js que serve o frontend e expõe APIs auxiliares.
- `supabase/` — SQL para tabela de perfis vinculada ao Auth do Supabase.

## Executar localmente

1. Instale o Node.js 18 ou superior.
2. Na raiz do projeto: `npm install`
3. Copie `.env.example` para `.env` e preencha as credenciais do Supabase.
4. Execute `npm start`
5. Abra:
   - Login: `http://localhost:3000/login.html`
   - Cadastro: `http://localhost:3000/cadastro.html`
   - Dashboard (após login): `http://localhost:3000/`

## Aplicação Angular

A aplicação Angular inicial está em `frontend-angular/`, separada do site atual para
preservar o backend e as páginas ainda não migradas. Dashboard, login e cadastro
estão em Angular com NgModules, componentes `standalone: false` e Angular Material.
Login e cadastro reutilizam a logo, as imagens e o CSS original em `frontend/` para
manter a identidade visual anterior.
O roteamento também contém páginas iniciais para Mercado, Alertas e Histórico, que
continuam sendo telas demonstrativas. A aplicação usa as APIs e a configuração do
Supabase existentes, por meio do proxy de desenvolvimento Angular; o backend não foi
alterado. Foi criada sem SSR/SSG (`--ssr=false`).

Para executar a interface Angular e manter as APIs atuais disponíveis, abra dois
terminais na raiz do projeto:

1. Terminal 1: `npm start` (backend atual na porta 3000).
2. Terminal 2: `npm run start:angular` (Angular na porta 4200).
3. Abra `http://localhost:4200/`.

O login Angular fica em `/login` e o cadastro em `/cadastro`. O site legado continua
disponível em `http://localhost:3000/login.html`; nenhuma tela antiga foi removida.
Para compilar, execute `npm run build:angular` na raiz.

## Configurar Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Project Settings → API**, copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `SUPABASE_ANON_KEY`
3. Cole no arquivo `.env` na raiz do projeto.
4. No **SQL Editor** do Supabase, execute o conteúdo de `supabase/schema.sql` (cria a tabela `profiles` e o trigger ao cadastrar usuário).
5. Em **Authentication → Providers**, mantenha **Email** habilitado.
   - Para desenvolvimento rápido, você pode desativar **Confirm email** em Authentication → Settings.
6. (Opcional) **Google**: habilite o provider Google e adicione `http://localhost:3000` em **Redirect URLs** (Authentication → URL Configuration).
7. Em **Authentication → URL Configuration → Redirect URLs**, adicione a URL correspondente ao modo usado:
   - Node: `http://localhost:3000/login.html`
   - XAMPP: `http://localhost/MoedaX/login.html`

### Campos no cadastro

O formulário envia para o Auth do Supabase:

- `full_name` e `account_type` (`investidor` ou `administrador`) em `user_metadata`
- O trigger `handle_new_user` grava esses dados em `public.profiles`

## Telas de autenticação

Login e cadastro seguem a identidade visual MoedaX (bege `#F7F0E8`, azul `#1B3A6B`, turquesa `#1AC0A3`, botões `#0E7C5A`):

- Recuperação de senha pelo link “Esqueceu sua senha?”
- Login com Google (requer provider configurado no Supabase)
- Após login bem-sucedido, redirecionamento para o dashboard (`index.html`)
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534
