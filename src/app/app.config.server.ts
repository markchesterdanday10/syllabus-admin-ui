import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_ORIGIN, serverApiInterceptor } from './core/http/server-api.interceptor';
import { LOCAL_API_ORIGIN } from './core/http/server-api.interceptor.constant';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    // Adds to the interceptors of `appConfig`.
    provideHttpClient(withInterceptors([serverApiInterceptor])),
    {
      provide: API_ORIGIN,
      useFactory: () => new URL(process.env['API_ORIGIN'] ?? LOCAL_API_ORIGIN).origin,
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
