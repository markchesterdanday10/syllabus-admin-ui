/** Where the API listens during development. A real server needs the `API_ORIGIN` setting. */
export const LOCAL_API_ORIGIN = 'http://127.0.0.1:3000';

/** A page without some of its data is better than one that never arrives. */
export const SERVER_REQUEST_TIMEOUT_MS = 5000;
