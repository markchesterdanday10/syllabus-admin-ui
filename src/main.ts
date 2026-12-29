import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { environment } from './environments/environment';

environment
  .prepare()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err: unknown) => console.error(err));
