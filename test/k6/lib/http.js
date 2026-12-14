import http from 'k6/http';
import { check } from 'k6';
import { baseUrl, env } from '../config/env.js';
import { businessErrors, successfulBusinessRequests, endpointDuration } from './metrics.js';

export function requestParams(token, tags = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return {
    headers,
    timeout: env('REQUEST_TIMEOUT'),
    tags,
  };
}

export function apiRequest(method, path, body, token, endpoint) {
  const url = `${baseUrl()}${path}`;
  const params = requestParams(token, { endpoint });
  const response = method === 'GET'
    ? http.get(url, params)
    : http.request(method, url, body ? JSON.stringify(body) : null, params);
  const ok = response.status >= 200 && response.status < 400;
  successfulBusinessRequests.add(ok, { endpoint });
  endpointDuration.add(response.timings.duration, { endpoint });
  if (!ok) businessErrors.add(1, { endpoint });
  check(response, { [`${endpoint} returns 2xx/3xx`]: () => ok });
  return response;
}

export function parseJson(response, endpoint) {
  try {
    return response.json();
  } catch (error) {
    businessErrors.add(1, { endpoint });
    return null;
  }
}
