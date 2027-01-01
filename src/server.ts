import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const BROWSER_FOLDER = join(import.meta.dirname, '../browser');
const DEFAULT_PORT = 4000;
/** The build puts a hash in these names, so a changed file always gets a new one. */
const HASHED_NAME = /-[\w-]{8}\.\w+$/;

const app = express();
const angularApp = new AngularNodeAppEngine();

app.disable('x-powered-by');

app.use(
  express.static(BROWSER_FOLDER, {
    index: false,
    redirect: false,
    setHeaders: (response, path) => {
      if (HASHED_NAME.test(path)) {
        response.set('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);

app.use((request, response, next) => {
  angularApp
    .handle(request)
    .then((page) => (page ? writeResponseToNodeResponse(page, response) : next()))
    .catch(next);
});

// The Angular CLI also loads this file, and then starts a server of its own.
if (isMainModule(import.meta.url)) {
  // Without it every visitor would look signed out.
  if (!URL.canParse(process.env['API_ORIGIN'] ?? '')) {
    throw new Error('Set API_ORIGIN to the address of the API, such as http://127.0.0.1:3000.');
  }
  const port = Number(process.env['PORT'] ?? DEFAULT_PORT);
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Listening on http://localhost:${port}`);
  });
}

/** For the Angular CLI. */
export const reqHandler = createNodeRequestHandler(app);
