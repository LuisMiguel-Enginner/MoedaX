# MoedaX

Plataforma de comparação e monitoramento de moedas e criptomoedas.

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
