export interface AppEnvironment {
  /** Same-origin base path, so the session cookie and CSRF header are sent automatically. */
  apiUrl: string;
  /** Runs before the app boots. Development uses it to start the mock API. */
  prepare: () => Promise<void>;
}
