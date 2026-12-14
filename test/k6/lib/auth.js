import { apiRequest, parseJson } from './http.js';
import { env } from '../config/env.js';

export function login() {
  const response = apiRequest('POST', '/auth/login', {
    email: env('AUTH_EMAIL'),
    password: env('AUTH_PASSWORD'),
  }, null, 'auth_login');
  const body = parseJson(response, 'auth_login');
  const token = body && (body.token || body.accessToken);
  if (!token) throw new Error(`Login não retornou token. HTTP ${response.status}: ${response.body}`);
  return token;
}

export function registerUniqueUser() {
  const unique = `${Date.now()}-${__VU}-${__ITER}-${Math.floor(Math.random() * 100000)}`;
  return apiRequest('POST', '/auth/register', {
    name: `k6-user-${unique}`,
    email: `k6-${unique}@example.test`,
    password: 'K6Test!12345',
  }, null, 'auth_register');
}
