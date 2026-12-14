import { check } from 'k6';
import { apiRequest } from './lib/http.js';
import { login } from './lib/auth.js';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: { http_req_duration: ['avg<400'], http_req_failed: ['rate<0.01'], checks: ['rate>0.99'] },
};

export function setup() { return { token: login() }; }
export default function (data) {
  const response = apiRequest('GET', '/status', null, null, 'health_status');
  check(response, { 'status endpoint returns HTTP 200': (r) => r.status === 200 });
  apiRequest('GET', '/products?page=1&limit=10', null, data.token, 'products_smoke');
}
