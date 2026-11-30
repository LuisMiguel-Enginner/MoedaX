# MoedaX Angular

<<<<<<< HEAD
Frontend Angular do MoedaX, criado com Angular CLI 22.3.0. O projeto usa NgModules
e componentes `standalone: false`, Angular Router, Angular Material e compilação de
navegador sem SSR/SSG.

## Funcionalidades e modelo de negócio

- Perfil/conta: identifica os dados locais de cada usuário.
- Ativo: cotações carregadas da API Cloudflare.
- Favorito: relaciona a conta do usuário a um ativo.
- Investimento: posição da carteira relacionada à conta e ao ativo; pode ser criada
  no Mercado e consultada, editada ou excluída na Carteira.
- Movimentação: registra depósitos virtuais e compras de demonstração no Histórico.
- Alerta de preço: relaciona a conta a um ativo e a uma condição/preço-alvo; permite
  cadastrar, consultar, editar e excluir.

O dashboard exibe saldo estimado, quantidade de ativos favoritos e variação diária.
O fluxo demonstrativo é: adicionar saldo virtual, comprar um ativo, acompanhar os
indicadores/carteira e configurar um alerta.

**Limite da demonstração:** saldo, investimentos, movimentações, favoritos e alertas
ficam no `localStorage` deste navegador. Não são gravados no D1 compartilhado nem
sincronizados entre dispositivos. As cotações e a autenticação continuam usando a API
Cloudflare configurada pelo proxy. Os alertas não executam notificações em segundo plano.

Rotas: `/`, `/login`, `/cadastro`, `/mercado`, `/carteira`, `/alertas` e `/historico`.

## Executar

Na raiz do repositório, inicie o servidor Angular:
=======
Frontend Angular do MoedaX, criado com Angular CLI 22.3.0. O dashboard, login e
cadastro foram migrados para Angular; as telas de Mercado, Alertas e Histórico
continuam sendo telas iniciais. A autenticação usa Supabase e os endpoints atuais
do backend, sem alteração do servidor.

## Executar

Na raiz do repositório, inicie o backend em um terminal:

```text
npm start
```

Em outro terminal, inicie o Angular:
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534

```text
npm run start:angular
```

<<<<<<< HEAD
Abra `http://localhost:4200/`. O proxy em `proxy.conf.json` encaminha a API,
CSS e imagens ao Worker Cloudflare; não é necessário iniciar o backend Node.
=======
Abra `http://localhost:4200/`. O proxy em `proxy.conf.json` encaminha `/api` para
o backend em `http://localhost:3000`.
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534

## Validar

```text
npm run build
npm test -- --watch=false
```
<<<<<<< HEAD

Para publicar como SPA estática, configure o provedor para servir `index.html` nas
rotas do Angular. Os links do repositório e da aplicação publicada devem ser incluídos
na entrega do AVA.
=======
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534
