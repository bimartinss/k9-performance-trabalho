import { check } from 'k6';
import { apiRequest, parseJson } from '../lib/http.js';
import { pickProduct, pickSearch } from '../lib/data.js';
import { thinkTime } from '../lib/think-time.js';

export function browseCatalog(token) {
  const response = apiRequest('GET', '/products?page=1&limit=20', null, token, 'products_list');
  check(response, { 'products list returns JSON': (r) => r.headers['Content-Type']?.includes('application/json') });
  parseJson(response, 'products_list');
}

export function viewProduct(token) {
  const product = pickProduct();
  apiRequest('GET', `/products/${product.id}`, null, token, 'product_detail');
}

export function searchProducts(token) {
  const row = pickSearch();
  apiRequest('GET', `/search/products?q=${encodeURIComponent(row.term)}`, null, token, 'product_search');
}

export function viewCart(token) {
  apiRequest('GET', '/cart', null, token, 'cart');
}

export function shopperFlow(token) {
  browseCatalog(token);
  thinkTime();
  viewProduct(token);
  thinkTime();
  searchProducts(token);
  thinkTime();
  viewCart(token);
  thinkTime();
}
