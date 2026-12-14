import { env, numberEnv } from './env.js';

export function closedModelOptions() {
  return {
    stages: [
      { duration: env('STAGE_RAMP_UP'), target: numberEnv('VUS_TARGET') },
      { duration: env('STAGE_HOLD'), target: numberEnv('VUS_TARGET') },
      { duration: env('STAGE_RAMP_DOWN'), target: 0 },
    ],
    startVUs: numberEnv('VUS_START'),
    thresholds: {
      http_req_duration: ['avg<400'],
      http_req_failed: ['rate<0.01'],
      checks: ['rate>0.99'],
      business_errors: ['count==0'],
    },
  };
}

export function openModelOptions() {
  return {
    scenarios: {
      arrivals: {
        executor: 'constant-arrival-rate',
        rate: numberEnv('ARRIVAL_RATE'),
        timeUnit: env('TIME_UNIT'),
        duration: env('OPEN_DURATION'),
        preAllocatedVUs: numberEnv('PRE_VUS'),
        maxVUs: numberEnv('MAX_VUS'),
      },
    },
    thresholds: {
      http_req_duration: ['avg<400'],
      http_req_failed: ['rate<0.01'],
      checks: ['rate>0.99'],
      business_errors: ['count==0'],
      dropped_iterations: ['count==0'],
    },
  };
}
