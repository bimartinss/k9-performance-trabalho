import { Counter, Rate, Trend } from 'k6/metrics';

export const businessErrors = new Counter('business_errors');
export const successfulBusinessRequests = new Rate('business_request_success');
export const endpointDuration = new Trend('endpoint_duration_ms', true);
