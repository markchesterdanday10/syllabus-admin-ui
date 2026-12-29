import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';
import { setLatency } from './route';
import { onUnhandledFrame } from './unhandled';

const LATENCY_MS = 200;

export async function startMockApi(): Promise<void> {
  setLatency(LATENCY_MS);
  await setupWorker(...handlers).start({ onUnhandledFrame });
}
