import { MATERIAL_ANIMATIONS } from '@angular/material/core';

// Providers of every spec. Without animations, menus and dialogs open and close at once.
export default [{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }];
