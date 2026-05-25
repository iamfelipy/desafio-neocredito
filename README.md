# desafio neo credito 2026

### o que foi feito?
- modelei o domnio e implementei as intenções em /usecases
- criei testes de unidade e integração

![Imagem do Projeto](docs/project-image.png)


### o que não foi feito?
**observação**: coloquei alguns links com exemplos de implementações que fiz em outros projetos
- rest api
  - [Autenticação](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/5-nestjs-fast-feet-api/src/infra/http/controllers/authenticate.controller.ts)
  - [Autorização](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/5-nestjs-fast-feet-api/src/infra/http/controllers/delete-shipment.controller.ts)
  - [Tratamento de erros e respostas HTTP semânticas](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/3-implementando-o-solid/projeto-construido-em-aula-api-gym-pass/src/app.ts)
  - [Validação](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/4-nestjs-nodejs/src/infra/http/pipes/zod-validation-pipe.ts)
  - testes 
    - [e2e](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/5-nestjs-fast-feet-api/src/infra/http/controllers/authenticate.controller.e2e-spec.ts)
- banco de dados 
  - [modelos de persistencia](https://github.com/iamfelipy/2024-rocketseat-nodejs/blob/main/5-nestjs-fast-feet-api/prisma/schema.prisma)
  - [migrations](https://github.com/iamfelipy/fc3-sistema-monolitico-modular/blob/main/src/modules/%40shared/infrastructure/repository/sequelize/migrations/2026.01.25T20.54.22.product-migration.ts)
  - Seed de dados
- configuração do ambiente
  - [variaveis de ambiente](https://github.com/iamfelipy/fc3-codeflix-backend-admin-catalogo-de-videos/blob/main/src/config/config.module.ts)


### linguagem ubíqua
- proponente: é quem pede/cria a proposta para obter crédito,
- corban: agente que intermedia ou auxilia o proponente no processo de solicitação de crédito. Pode iniciar propostas em nome dos seus clientes e possui regras de atuação específicas.
- proposta: representa o pedido de crédito realizado pelo proponente.

### decisões
- manter o estado da entidade sempre valido
- limites arquiteturais claros
- decisões com intenção para sustentabilidade
- screaming archtecture
- baixo acoplamento e alta coesão
- isolar regras de negocios puras e manter orquestrador com menos responsabilidades
- garantir invariancia no dominio


### como rodar o projeto

- pré-requisitos
  - docker
  - extensão devcontainer vscode

- comandos
  - após instalar a extensão, pressione Ctrl + Shift + P, digite "Reopen in Container" e selecione a opção sugerida para abrir o projeto no ambiente de desenvolvimento.
  - executar npm run test

### sobre o teste
- acessar docs/teste-documentation.pdf