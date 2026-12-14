import { SharedArray } from 'k6/data';

export const products = new SharedArray('products', () => JSON.parse(open('../data/products.json')));
export const searchRows = new SharedArray('search terms', () => {
  return open('../data/search-terms.csv').trim().split('\n').slice(1).map((line) => {
    const [term, category, minPrice, maxPrice] = line.split(',');
    return { term, category, minPrice, maxPrice };
  });
});

export function pickProduct() {
  return products[Math.floor(Math.random() * products.length)];
}

export function pickSearch() {
  return searchRows[Math.floor(Math.random() * searchRows.length)];
}
