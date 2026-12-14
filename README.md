# Testes de Performance com k6 — E-commerce

Trabalho da disciplina de Performance. O projeto utiliza a API de e-commerce disponibilizada pelo professor: https://github.com/tiagotaq/ecommerce_performance_lab_api

Os cenários simulam ações comuns de uma pessoa navegando pela loja: consultar a saúde da API, fazer login, listar produtos, consultar um produto, pesquisar e acessar o carrinho.

## Requisitos

- Node.js e npm (para executar a API).
- k6 instalado.
- A API de e-commerce em execução localmente.

## 1. Iniciar a API

Em um terminal separado:

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

A API deve ficar disponível em `http://localhost:3000`. Mantenha esse terminal aberto durante os testes. O endpoint `/status` pode ser usado para verificar se a API está respondendo.

## 2. Preparar este projeto

Em outro terminal:

```bash
git clone https://github.com/bimartinss/k9-performance-trabalho.git
cd k9-performance-trabalho
```

A API disponibiliza uma conta de demonstração usada pelos testes:

- E-mail: `admin@ecommerce.local`
- Senha: `123456`

Os valores padrão, incluindo a URL da API e as configurações de carga, ficam em `test/k6/config/env.js`. O arquivo `.env.example` documenta as variáveis. O k6 não carrega automaticamente um arquivo `.env`; para sobrescrever os padrões, exporte variáveis no terminal ou utilize `-e`.

macOS/Linux:

```bash
export BASE_URL=http://localhost:3000
export AUTH_EMAIL=admin@ecommerce.local
export AUTH_PASSWORD=123456
```

PowerShell:

```powershell
$env:BASE_URL="http://localhost:3000"
$env:AUTH_EMAIL="admin@ecommerce.local"
$env:AUTH_PASSWORD="123456"
```

## 3. Executar os testes

Comece pelo Smoke Test:

```bash
k6 run test/k6/smoke.js
```

Modelo fechado (carga controlada pelo número de usuários virtuais):

```bash
k6 run test/k6/closed-model.js
```

Modelo aberto (taxa de início de iterações controlada por intervalo):

```bash
k6 run test/k6/open-model.js
```

Exemplos de sobrescrita de parâmetros:

```bash
k6 run -e VUS_TARGET=3 -e STAGE_HOLD=30s test/k6/closed-model.js
k6 run -e ARRIVAL_RATE=1 -e OPEN_DURATION=30s test/k6/open-model.js
```

## 4. Como os requisitos do desafio aparecem no código

- **Ramp-up, permanência e ramp-down:** `test/k6/config/options.js`, na função `closedModelOptions()`, define as etapas de aumento, manutenção e redução dos usuários virtuais.
- **Think time:** `test/k6/lib/think-time.js` utiliza `sleep()` para inserir pausas entre ações da jornada.
- **Checks:** verificações de respostas HTTP são feitas no Smoke Test e nas funções auxiliares/jornada.
- **Thresholds:** as opções dos testes estabelecem critérios para checks, duração média das requisições e falhas HTTP; o modelo aberto também verifica iterações descartadas.
- **Dados únicos de cadastro:** `registerUniqueUser()`, em `test/k6/lib/auth.js`, gera identificadores de usuário distintos para evitar reutilização do mesmo e-mail.
- **Reaproveitamento do token:** `login()` autentica e obtém o token. A função `setup()` disponibiliza o token para as iterações, que o enviam no cabeçalho de autorização.
- **Variáveis de ambiente:** `test/k6/config/env.js` e `.env.example` documentam endereço, credenciais e parâmetros de carga.
- **Massa de dados externa:** `test/k6/data/products.json` e `test/k6/data/search-terms.csv` fornecem dados carregados por `SharedArray` em `test/k6/lib/data.js`.
- **Setup:** os scripts de teste usam `setup()` para preparar os dados de autenticação antes das iterações.
- **Métricas customizadas:** `test/k6/lib/metrics.js` define métricas de erros de negócio, sucesso de requisições de negócio e duração de endpoints.
- **Modelo fechado:** `test/k6/closed-model.js` utiliza estágios de VUs.
- **Modelo aberto:** `test/k6/open-model.js` utiliza `constant-arrival-rate` para controlar o início de iterações por unidade de tempo.
- **Modularização:** configuração, autenticação, HTTP, dados, métricas, think time e jornada estão separados em módulos dentro de `test/k6/`.

## 5. Dashboards e evidências

Os dashboards HTML foram gerados com o dashboard web integrado à instalação do k6 utilizada no ambiente:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/closed-model.html k6 run test/k6/closed-model.js
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/open-model.html k6 run test/k6/open-model.js
```

Os arquivos de evidência gerados e mantidos em `results/` são:

- `results/smoke-summary.json` — resumo JSON da execução do Smoke Test.
- `results/closed-model.html` — dashboard HTML do modelo fechado.
- `results/open-model.html` — dashboard HTML do modelo aberto.

Para gerar novamente um resumo JSON do Smoke Test:

```bash
k6 run --summary-export=results/smoke-summary.json test/k6/smoke.js
```

## 6. Resultados observados

Resultados das execuções realizadas localmente, com a API em execução em `http://localhost:3000`:

| Cenário | Checks | Requisições HTTP | Duração média HTTP | Falhas HTTP | Iterações descartadas |
|---|---:|---:|---:|---:|---:|
| Smoke Test (execução mais recente) | 4/4 (100%) | 3 | 18,34 ms | 0% | Não aplicável |
| Closed Model | 216/216 (100%) | 170 | 28,33 ms | 0% | Não reportado |
| Open Model (configuração ajustada) | 601/601 (100%) | 481 | 28,21 ms | 0% | 0 |

### Observações sobre o modelo aberto

Na primeira execução do modelo aberto, a alocação de VUs foi insuficiente: foram observadas 83 iterações descartadas. Após aumentar os valores padrão para `PRE_VUS=20` e `MAX_VUS=25`, a execução seguinte terminou com zero iterações descartadas e todos os thresholds aprovados.

### Critérios de referência e bônus

Os thresholds configurados usam como referência duração média inferior a 400 ms, taxa de falhas HTTP inferior a 1% e checks acima de 99%. Nas execuções listadas, os resultados agregados ficaram dentro desses limites.

**O bônus por endpoints com média acima de 400 ms ou taxa de erro acima de 1% ainda não está comprovado por estas evidências.** Os números apresentados são agregados; não atribuem tempos ou taxas de erro a duas rotas específicas. Para reivindicar o bônus, é necessário coletar e apresentar métricas identificadas por endpoint, em uma execução que realmente satisfaça o critério.

## 7. Estrutura do projeto

```text
k9-performance-trabalho/
├── .env.example
├── Makefile
├── README.md
├── evidence/
├── results/
│   ├── closed-model.html
│   ├── open-model.html
│   └── smoke-summary.json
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

Os diretórios `config`, `data`, `lib` e `scenarios` mantêm as responsabilidades separadas e evitam concentrar toda a lógica em um único script.
