Evidências do Bônus – Teste de Performance com k6

1. Objetivo

O objetivo deste teste foi identificar endpoints da API que apresentassem tempo médio de resposta acima de 400 ms durante um cenário de carga mais elevada.

Para isso, foi executado um teste utilizando o k6 com o modelo Open Model, aumentando a taxa de chegada de requisições para observar o comportamento da API.

2. Configuração do teste

O teste foi executado com os seguintes parâmetros:

- Modelo: Open Model (`constant-arrival-rate`)
- Taxa de chegada configurada: 15 iterações por segundo
- Duração: 2 minutos
- Pre-allocated VUs: 100
- Máximo de VUs: 150
- Limite esperado para o tempo médio de resposta: 400 ms

3. Resultados gerais

Durante a execução, foram obtidos os seguintes resultados:

- Total de requisições HTTP: 6.977
- Checks executados: 8.721
- Checks com sucesso: 100%
- Falhas HTTP: 0%
- Média geral de resposta: 297,2 ms
- Iterações descartadas (`dropped_iterations`): 57
- Pico de usuários virtuais: 150

O teste apresentou 100% de sucesso nos checks e nenhuma falha HTTP. Entretanto, 57 iterações foram descartadas, indicando que a taxa de chegada configurada não foi totalmente atendida durante toda a execução.

4. Endpoints identificados

A análise dos tempos de resposta por endpoint identificou dois endpoints com média superior ao limite esperado de 400 ms.

| Endpoint         | Requisições | Tempo médio | Erros |
| ---------------- | ----------: | ----------: | ----: |
| `products_list`  |       1.744 |   411,76 ms |     0 |
| `product_search` |       1.744 |   774,67 ms |     0 |
| `product_detail` |       1.744 |     0,99 ms |     0 |
| `cart`           |       1.744 |     1,57 ms |     0 |

Os dois endpoints que ultrapassaram o limite foram:

**1. products_list**

- Método: GET
- Request: `/products?page=1&limit=20`
- Tempo médio: 411,76 ms

**2. product_search**

- Método: GET
- Request: `/search/products?q={search_term}`
- Tempo médio: 774,67 ms

O endpoint `product_search` apresentou o maior tempo médio de resposta entre os endpoints analisados.

5. Evidências no código-fonte

As requisições foram identificadas no arquivo `test/k6/scenarios/shopper.js`.

### Endpoint products_list

```javascript
export function browseCatalog(token) {
  const response = apiRequest(
    'GET',
    '/products?page=1&limit=20',
    null,
    token,
    'products_list'
  )
}
```

### Endpoint product_search

```javascript
export function searchProducts(token) {
  const row = pickSearch()

  apiRequest(
    'GET',
    `/search/products?q=${encodeURIComponent(row.term)}`,
    null,
    token,
    'product_search'
  )
}
```

Esses trechos mostram as requisições utilizadas durante o teste e as identificações (`tags`) que permitiram separar as métricas por endpoint.

6. Conclusão

Com a execução do teste de carga, identifiquei dois endpoints com tempo médio de resposta acima do limite de 400 ms: `products_list` e `product_search`.

O endpoint de busca apresentou o maior tempo médio, chegando a 774,67 ms, enquanto a listagem de produtos apresentou 411,76 ms.

Apesar de não terem ocorrido falhas HTTP, os resultados mostram que esses dois endpoints apresentaram tempos de resposta acima do esperado durante o cenário de maior carga.

Também foi observado que 57 iterações foram descartadas.

As evidências apresentadas demonstram os endpoints identificados, as requisições realizadas, as métricas obtidas e os respectivos trechos do código-fonte.

7. Lista de evidências

Os seguintes prints devem acompanhar este documento:

1. `01-stress-test.png` – Resultado geral da execução do teste de stress.
2. `02-endpoint-results.png` – Resultado da análise das métricas separadas por endpoint.
3. `03-source-code.png` – Trechos do código-fonte com as requisições `products_list` e `product_search`.
