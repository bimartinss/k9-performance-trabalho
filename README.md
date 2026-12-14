# Trabalho de Performance com k6

Neste trabalho, utilizei a API de e-commerce indicada pelo professor para desenvolver testes de performance utilizando o k6.

A ideia foi simular algumas ações comuns de uma pessoa utilizando uma loja virtual, como visualizar produtos, consultar um produto específico, fazer buscas e acessar o carrinho.

## Como executar

Primeiro, é necessário iniciar a API. Para isso, basta baixar o projeto, instalar as dependências e iniciar o servidor:

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

A API fica disponível em `http://localhost:3000`.

Em outro terminal, baixe este repositório:

```bash
git clone https://github.com/bimartinss/k9-performance-trabalho.git
cd k9-performance-trabalho
```

Para os testes, utilizei o usuário de demonstração disponibilizado pela API:

- E-mail: admin@ecommerce.local
- Senha: 123456

As configurações de URL, credenciais e carga ficam no arquivo `test/k6/config/env.js`. Também deixei um exemplo das variáveis no arquivo `.env.example`.

Para executar os testes, comecei pelo Smoke Test:

```bash
k6 run test/k6/smoke.js
```

Depois executei os modelos fechado e aberto:

```bash
k6 run test/k6/closed-model.js
k6 run test/k6/open-model.js
```

## Desenvolvimento dos testes

Separei o código em arquivos diferentes para deixar o projeto mais organizado e facilitar possíveis alterações.

Implementei dois modelos de execução. No modelo fechado, utilizei estágios para aumentar, manter e diminuir a quantidade de usuários virtuais (ramp-up e ramp-down). No modelo aberto, utilizei `constant-arrival-rate` para controlar a quantidade de iterações iniciadas por segundo.

Também incluí think time entre as ações para simular pausas durante a navegação, além de checks e thresholds para acompanhar as respostas da API e verificar se os resultados estavam dentro dos limites definidos.

Para a autenticação, utilizei a função `login()` para obter o token da API. O `setup()` disponibiliza esse token para as iterações, evitando a necessidade de fazer login novamente em cada uma delas.

Outros pontos implementados foram a geração de dados únicos para cadastro, o uso de dados externos com `SharedArray`, variáveis de ambiente e métricas customizadas para acompanhar erros de negócio, requisições bem-sucedidas e tempo de resposta.

Os arquivos ficaram separados nas pastas `config`, `data`, `lib` e `scenarios`, cada uma com suas respectivas responsabilidades.

## Resultados

Executei os três testes com a API rodando localmente. Os resultados foram:

**Smoke Test:** todos os 4 checks passaram, com 0% de falhas HTTP e tempo médio de resposta de 18,34 ms.

**Closed Model:** os 216 checks passaram, também sem falhas HTTP. O tempo médio de resposta foi de 28,33 ms.

**Open Model:** na primeira execução, tive um problema com a quantidade de usuários virtuais disponíveis, o que causou 83 iterações descartadas. Aumentei os valores de `PRE_VUS` para 20 e `MAX_VUS` para 25 e executei novamente. Dessa vez, os 601 checks passaram, não houve falhas HTTP nem iterações descartadas, e o tempo médio foi de 28,21 ms.

Também gerei dashboards HTML para os modelos fechado e aberto, além de um resumo JSON do Smoke Test. Os arquivos estão na pasta `results`.

Sobre o bônus do desafio, ainda não consegui comprovar dois endpoints com tempo médio acima de 400 ms ou taxa de erros acima de 1%. Os resultados apresentados são agregados, então ainda seria necessário analisar as métricas individualmente por endpoint.

## Estrutura do projeto

```text
k9-performance-trabalho/
├── .env.example
├── Makefile
├── README.md
├── evidence/
├── results/
└── test/
    └── k6/
        ├── closed-model.js
        ├── open-model.js
        ├── smoke.js
        ├── config/
        ├── data/
        ├── lib/
        └── scenarios/
```

