import { fail } from 'k6';

const defaults = {
  BASE_URL: 'http://localhost:3000',
  AUTH_EMAIL: 'admin@ecommerce.local',
  AUTH_PASSWORD: '123456',
  THINK_TIME_MIN: '1',
  THINK_TIME_MAX: '3',
  VUS_START: '1',
  VUS_TARGET: '5',
  STAGE_RAMP_UP: '20s',
  STAGE_HOLD: '40s',
  STAGE_RAMP_DOWN: '20s',
  ARRIVAL_RATE: '2',
  TIME_UNIT: '1s',
  PRE_VUS: '2',
  MAX_VUS: '5',
  OPEN_DURATION: '60s',
  REQUEST_TIMEOUT: '30s',
};

export function env(name) {
  return __ENV[name] !== undefined && __ENV[name] !== '' ? __ENV[name] : defaults[name];
}

export function numberEnv(name) {
  const value = Number(env(name));
  if (!Number.isFinite(value)) fail(`Invalid numeric environment variable: ${name}`);
  return value;
}

export function baseUrl() {
  return env('BASE_URL').replace(/\/$/, '');
}
