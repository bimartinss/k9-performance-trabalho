import { openModelOptions } from './config/options.js';
import { login } from './lib/auth.js';
import { shopperFlow } from './scenarios/shopper.js';

export const options = openModelOptions();

export function setup() {
  return { token: login() };
}

export default function (data) {
  // constant-arrival-rate controla iterações por unidade de tempo (modelo aberto).
  shopperFlow(data.token);
}
