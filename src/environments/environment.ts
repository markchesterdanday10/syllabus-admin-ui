import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  apiUrl: '/api',
  prepare: () => Promise.resolve(),
  prepareServer: () => Promise.resolve(),
};
