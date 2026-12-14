# Trabalho de Performance com k6

Neste trabalho, utilizei a API de e-commerce indicada pelo professor para desenvolver testes de performance com o k6.

A ideia foi simular algumas ações comuns de quem utiliza uma loja virtual, como visualizar a lista de produtos, consultar um produto específico, fazer uma busca e acessar o carrinho.

## Como executar

Primeiro, é necessário iniciar a API. Em um terminal, baixe o projeto, instale as dependências e inicie o servidor:

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

A API fica disponível em `http://localhost:3000`. Deixe esse terminal aberto enquanto os testes estiverem rodando.

Em outro terminal, baixe este repositório:

```bash
git clone https://github.com/bimartinss/k9-performance-trabalho.git
cd k9-performance-trabalho
```

Utilizei o usuário de demonstração disponibilizado pela API:

- E-mail: `admin@ecommerce.local`
- Senha: `123456`

As configurações de endereço da API, credenciais e carga ficam em `test/k6/config/env.js`. O arquivo `.env.example` mostra as variáveis utilizadas. O k6 não carrega arquivos `.env` automaticamente; para mudar os valores padrão, é possível exportar as variáveis no terminal ou passá-las com `-e`.

Para executar os testes, comecei pelo Smoke Test, que faz algumas requisições para verificar se a API está respondendo:

```bash
k6 run test/k6/smoke.js
```

Depois, executei os dois modelos de carga:

```bash
k6 run test/k6/closed-model.js
k6 run test/k6/open-model.js
```

Também é possível alterar os parâmetros sem editar os arquivos. Por exemplo:

```bash
k6 run -e VUS_TARGET=3 -e STAGE_HOLD=30s test/k6/closed-model.js
k6 run -e ARRIVAL_RATE=1 -e OPEN_DURATION=30s test/k6/open-model.js
```

## Desenvolvimento dos testes

Separei o código em arquivos diferentes para facilitar a leitura e evitar que toda a lógica ficasse concentrada em um único script. Abaixo explico como utilizei cada conceito do desafio e onde ele aparece no projeto.

**Ramp-up e ramp-down.** No modelo fechado, configurei etapas (*stages*) em `test/k6/config/options.js`. O ramp-up aumenta gradualmente a quantidade de usuários virtuais, a etapa de permanência mantém a carga pelo tempo definido e o ramp-down reduz os usuários até o teste terminar.

**Think time.** Em `test/k6/lib/think-time.js`, a função `thinkTime()` utiliza `sleep()` para inserir uma pausa entre as ações da jornada. Isso evita que cada usuário faça todas as requisições sem intervalo e deixa a simulação mais parecida com uma navegação normal.

**Checks.** Os checks verificam se uma resposta atende às condições esperadas, como o status HTTP. Eles aparecem no Smoke Test e nas funções de requisição e da jornada, em `test/k6/lib/http.js` e `test/k6/scenarios/shopper.js`. Assim, além de medir o tempo, consigo verificar se as chamadas estão funcionando.

**Thresholds.** Os thresholds definem limites que o teste precisa cumprir para ser considerado aprovado. Configurei referências para a duração média das requisições, a taxa de falhas HTTP e a proporção de checks aprovados. No modelo aberto, também incluí um limite para que não ocorram iterações descartadas. As configurações ficam em `test/k6/config/options.js` e nos próprios scripts de teste.

**Dados únicos para cadastro.** A função `registerUniqueUser()`, em `test/k6/lib/auth.js`, monta um e-mail diferente para cada cadastro usando informações da execução, como horário, VU, iteração e um valor aleatório. Dessa forma, os testes não tentam cadastrar repetidamente o mesmo endereço.

**Reutilização do token de autenticação.** A função `login()`, em `test/k6/lib/auth.js`, realiza o login e captura o token retornado pela API. O `setup()` executa essa preparação antes das iterações e disponibiliza o token para elas. As requisições que precisam de autenticação reutilizam esse token no cabeçalho `Authorization`, em vez de fazer login a cada ação.

**Variáveis de ambiente.** Em `test/k6/config/env.js`, deixei os valores padrão para a URL, credenciais, duração e quantidade de carga. Isso permite alterar a configuração pela linha de comando, sem precisar modificar o código dos testes. O arquivo `.env.example` serve como referência das variáveis disponíveis.

**Massa de dados externa e SharedArray.** Os arquivos `test/k6/data/products.json` e `test/k6/data/search-terms.csv` guardam dados usados nas consultas. O módulo `test/k6/lib/data.js` carrega esses dados com `SharedArray`, que permite compartilhar a massa entre os VUs sem cada usuário manter uma cópia independente completa. A jornada utiliza esses dados nas requisições.

**Função setup().** Os scripts `smoke.js`, `closed-model.js` e `open-model.js` possuem a função `setup()`. Ela é executada antes das iterações e prepara o que será compartilhado com elas, neste caso os dados de autenticação. Assim, o login não precisa ser repetido dentro de cada iteração.

**Métricas customizadas.** Em `test/k6/lib/metrics.js`, criei três métricas para acompanhar o comportamento das chamadas: `business_errors` contabiliza erros de negócio; `business_request_success` acompanha a proporção de requisições de negócio bem-sucedidas; e `endpoint_duration_ms` registra a duração das requisições em milissegundos. Elas complementam as métricas HTTP padrão do k6.

**Modelo fechado (Closed Model).** O arquivo `test/k6/closed-model.js` utiliza VUs e estágios para controlar quantos usuários virtuais ficam ativos ao longo do teste. Nesse modelo, os usuários executam as iterações no ritmo permitido pela própria jornada, incluindo o think time.

**Modelo aberto (Open Model).** O arquivo `test/k6/open-model.js` utiliza `constant-arrival-rate`. Nesse caso, o teste controla quantas iterações devem começar por unidade de tempo, em vez de manter uma quantidade fixa de usuários. Também configurei VUs pré-alocados e um limite máximo para atender à taxa definida.

**Modularização.** Organizei o projeto em pastas para separar as responsabilidades: `config` guarda as configurações, `data` contém os dados externos, `lib` reúne funções auxiliares como autenticação, HTTP, métricas e think time, e `scenarios` contém a jornada executada pelos usuários.

## Resultados

Executei os testes localmente, com a API em funcionamento. Os resultados observados foram:

- **Smoke Test:** 4 de 4 checks aprovados, 3 requisições HTTP, nenhuma falha HTTP e duração média de 18,34 ms.
- **Closed Model:** 216 de 216 checks aprovados, 170 requisições HTTP, nenhuma falha HTTP e duração média de 28,33 ms.
- **Open Model:** na primeira execução, a quantidade de VUs disponível não foi suficiente e 83 iterações foram descartadas. Aumentei `PRE_VUS` para 20 e `MAX_VUS` para 25 e executei novamente. Na nova execução, os 601 checks passaram, foram feitas 481 requisições HTTP, não houve falhas HTTP nem iterações descartadas, e a duração média foi de 28,21 ms.

Gerei os dashboards HTML dos modelos fechado e aberto e um resumo JSON do Smoke Test. Os arquivos ficam na pasta `results`: `closed-model.html`, `open-model.html` e `smoke-summary.json`. Para gerar novamente os dashboards, utilizei:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/closed-model.html k6 run test/k6/closed-model.js
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/open-model.html k6 run test/k6/open-model.js
```

Para gerar novamente o resumo do Smoke Test:

```bash
k6 run --summary-export=results/smoke-summary.json test/k6/smoke.js
```

Os resultados agregados dos testes principais ficaram abaixo da referência de 400 ms para duração média e abaixo de 1% para falhas HTTP.

### Análise adicional para o bônus

Para investigar o comportamento dos endpoints sob uma carga maior, executei uma análise adicional do Open Model com taxa configurada de 15 iterações por segundo, duração de 2 minutos, 100 VUs pré-alocados e máximo de 150 VUs.

Nessa execução, os resultados gerais foram:

- 6.977 requisições HTTP;
- 8.721 checks, com 100% de sucesso;
- nenhuma falha HTTP;
- duração média geral de 297,2 ms;
- 57 iterações descartadas (*dropped iterations*);
- máximo de 150 VUs.

A análise das métricas por endpoint identificou duas rotas com tempo médio acima da referência de 400 ms:

| Endpoint | Requisições | Tempo médio | Erros HTTP |
|---|---:|---:|---:|
| `products_list` | 1.744 | 411,76 ms | 0 |
| `product_search` | 1.744 | 774,67 ms | 0 |

As requisições analisadas foram:

- `GET /products?page=1&limit=20` — listagem de produtos;
- `GET /search/products?q={search_term}` — busca de produtos.

A taxa configurada de 15 iterações por segundo não foi totalmente atendida, pois 57 iterações foram descartadas. Por isso, considero esses valores como evidência do comportamento observado nas requisições concluídas, e não como uma execução que sustentou integralmente a carga planejada.

O documento com a análise e as evidências está em `evidence/bonus-results.md`. A pasta também contém os prints do resultado geral, da análise por endpoint e dos trechos de código das duas requisições.


