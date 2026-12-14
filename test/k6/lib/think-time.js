import { sleep } from 'k6';
import { numberEnv } from '../config/env.js';

export function thinkTime() {
  const min = numberEnv('THINK_TIME_MIN');
  const max = numberEnv('THINK_TIME_MAX');
  sleep(min + Math.random() * Math.max(0, max - min));
}
