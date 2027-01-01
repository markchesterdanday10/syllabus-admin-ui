import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  apiUrl: '/api',
  // Imported lazily, and only from this file, so mocks never reach a production build.
  prepare: async () => {
    const { startMockApi } = await import('../mocks/browser');
    await startMockApi();
  },
  prepareServer: async () => {
    const { startServerMockApi } = await import('../mocks/node');
    startServerMockApi();
  },
};
