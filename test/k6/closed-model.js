import { group, check } from 'k6';
import { closedModelOptions } from './config/options.js';
import { login, registerUniqueUser } from './lib/auth.js';
import { shopperFlow } from './scenarios/shopper.js';
import { businessErrors } from './lib/metrics.js';

export const options = closedModelOptions();

export function setup() {
  // Requisição feita uma única vez antes do cenário: token reaproveitado pelos VUs.
  const token = login();
  return { token };
}

export default function (data) {
  group('Cadastro e navegação', () => {
    if (__ITER === 0) {
      const response = registerUniqueUser();
      const ok = check(response, { 'register returns success': (r) => r.status === 200 || r.status === 201 });
      if (!ok) businessErrors.add(1, { endpoint: 'auth_register' });
    }
    shopperFlow(data.token);
  });
}
