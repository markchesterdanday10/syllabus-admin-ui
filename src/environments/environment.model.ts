export interface AppEnvironment {
  /** Same-origin base path, so the session cookie and CSRF header are sent automatically. */
  apiUrl: string;
  /** Runs before the app boots. Development uses it to start the mock API. */
  prepare: () => Promise<void>;
  /** Runs on the server before it renders a page. Development uses it to start the mock API there. */
  prepareServer: () => Promise<void>;
}
