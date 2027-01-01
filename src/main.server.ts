import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';
import { environment } from './environments/environment';

/** Runs for every page, so nothing may be kept between two calls. */
export default async function bootstrap(context: BootstrapContext) {
  await environment.prepareServer();
  return bootstrapApplication(AppComponent, config, context);
}
