import { makeStateKey } from '@angular/core';
import { User } from '../models';

/** What the server found out while rendering the page: the user, or null when nobody is signed in. */
export const SESSION_STATE = makeStateKey<User | null>('session');
