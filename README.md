# k9-performance-trabalho
Trabalho da Materia de performance
Usei a API de eCommerce indicada pelo professor:
https://github.com/tiagotaq/ecommerce_performance_lab_api

A ideia dos testes é simular algumas ações simples de quem está usando a loja: abrir a lista de produtos, consultar um produto, fazer uma busca e olhar o carrinho.

Antes de rodar
Você vai precisar ter o Node.js, o npm e o K6 instalados.
Primeiro, baixe e inicie a API em um terminal:
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
Ela fica disponível em http://localhost:3000.
Em outro terminal, baixe este projeto e entre na pasta dele:
git clone <URL_DO_SEU_REPOSITORIO>
cd k6-ecommerce-challenge
A API já vem com um usuário para os testes:
- E-mail: admin@ecommerce.local
- Senha: 123456
Esses dados e o endereço da API podem ser alterados. O arquivo .env.example mostra as variáveis usadas no projeto. O K6 não lê o arquivo .env sozinho, então é preciso exportar as variáveis no terminal ou passar os valores com -e.
Exemplo no macOS/Linux:
export BASE_URL=http://localhost:3000
export AUTH_EMAIL=admin@ecommerce.local
export AUTH_PASSWORD=123456
No PowerShell:
$env:BASE_URL="http://localhost:3000"
$env:AUTH_EMAIL="admin@ecommerce.local"
$env:AUTH_PASSWORD="123456"
Como executar
Eu deixei três arquivos principais para rodar os testes. Melhor começar pelo smoke test, que faz poucas requisições e ajuda a conferir se a API está respondendo.
k6 run test/k6/smoke.js
Depois, para executar o teste com quantidade de usuários virtuais:
k6 run test/k6/closed-model.js
E para executar o teste controlando a quantidade de iterações por segundo:
k6 run test/k6/open-model.js
Os valores de carga são baixos para começar. Se quiser mudar, pode passar variáveis pela linha de comando. Por exemplo:
k6 run -e VUS_TARGET=3 -e STAGE_HOLD=30s test/k6/closed-model.js
k6 run -e ARRIVAL_RATE=1 -e OPEN_DURATION=30s test/k6/open-model.js
O que foi usado no trabalho
Coloquei abaixo onde cada item pedido no desafio aparece no código.
- Ramp-up e ramp-down: estão em test/k6/config/options.js, na função closedModelOptions(). O teste começa com poucos usuários, aumenta até o valor configurado, mantém essa quantidade por um tempo e depois diminui até zero.
- Think time: está em test/k6/lib/think-time.js. A função thinkTime() usa sleep() para fazer uma pausa entre as ações da jornada, como aconteceria com uma pessoa navegando na loja.
- Checks: usei check() para conferir respostas HTTP, por exemplo no smoke.js, no arquivo lib/http.js e nas funções da jornada em scenarios/shopper.js.
- Thresholds: também ficam em config/options.js e no smoke.js. Coloquei como referência a média de resposta abaixo de 400 ms, taxa de falha abaixo de 1% e checks acima de 99%. No modelo aberto também verifico se não houve iterações descartadas.
- Dados únicos para cadastro: a função registerUniqueUser() em lib/auth.js monta um e-mail diferente usando data/hora, VU, iteração e um valor aleatório. Assim o cadastro não tenta usar sempre o mesmo e-mail.
- Reaproveitamento de resposta: a função login() em lib/auth.js faz o login e pega o token que a API retorna. O setup() dos testes chama essa função antes de começar e entrega o token para as iterações, que usam o token no cabeçalho Authorization.
- Variáveis de ambiente: estão configuradas em config/env.js e no arquivo .env.example. Elas permitem mudar endereço da API, usuário, senha e quantidade de carga sem editar os scripts.
- Massa de dados externa: os arquivos data/products.json e data/search-terms.csv têm os dados usados nas consultas. O arquivo lib/data.js carrega os dois usando SharedArray, e a jornada escolhe os dados para fazer as requisições.
- Função setup: está nos arquivos smoke.js, closed-model.js e open-model.js. Ela faz o login antes de começar o teste e disponibiliza o token para as outras funções.
- Métricas customizadas: estão em lib/metrics.js. Criei um contador de erros (business_errors), uma taxa de requisições bem-sucedidas (business_request_success) e uma métrica de duração (endpoint_duration_ms).
- Modelo fechado: está em closed-model.js. Ele usa stages para controlar a quantidade de VUs durante o teste.
- Modelo aberto: está em open-model.js. Ele usa constant-arrival-rate, que controla quantas iterações começam por intervalo de tempo.
- Modularização: separei configuração, autenticação, chamadas HTTP, dados, métricas, think time e jornada em arquivos diferentes dentro de test/k6.
Dashboard HTML
Para gerar o dashboard, é necessário usar o xk6-dashboard, que é uma extensão do K6. As instruções de instalação estão aqui:
https://github.com/grafana/xk6-dashboard
Depois de instalar a versão do K6 com essa extensão, rode, por exemplo:
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/closed-model.html k6 run test/k6/closed-model.js
Para o modelo aberto:
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/open-model.html k6 run test/k6/open-model.js
O HTML é criado depois que o teste termina. A pasta results está no projeto, mas os relatórios só vão aparecer depois de executar os testes. Não coloquei um dashboard de exemplo porque ele não seria resultado de uma execução real.
Sobre os resultados e o bônus
O enunciado considera como referência média de resposta de até 400 ms e taxa de erros de até 1%. Os thresholds do projeto usam esses valores.
Ainda é preciso executar os testes com a API funcionando para saber quais endpoints passam ou não nesses limites. Para tentar o bônus, vou olhar as métricas por endpoint no dashboard e registrar pelo menos dois casos que realmente apresentem demora acima de 400 ms ou erros acima de 1%.
Na pasta evidence deixei um arquivo explicando o que deve ser guardado. Depois da execução, podem ser colocados lá prints do dashboard e um relatório com o método e a rota testada, os valores encontrados e o cenário usado. Não preenchi resultados antes de executar, para não colocar números que não foram medidos.
Arquivos do projeto
k6-ecommerce-challenge/
├── README.md
├── .env.example
├── Makefile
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
Os arquivos dentro de config, data, lib e scenarios estão separados para não deixar todo o código dos testes em um único arquivo.
