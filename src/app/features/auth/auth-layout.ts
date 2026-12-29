import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterOutlet } from '@angular/router';
import { ThemeMenu } from '../../shared/theme-menu/theme-menu';
import { FORM_FIELD_DEFAULTS } from '../../shared/forms/form-field-defaults';

@Component({
  imports: [MatCardModule, NgOptimizedImage, RouterOutlet, ThemeMenu],
  providers: [FORM_FIELD_DEFAULTS],
  selector: 'app-auth-layout',
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }

    header {
      display: flex;
      justify-content: flex-end;
      padding: var(--app-space-sm);
    }

    main {
      display: grid;
      flex: 1;
      grid-template-columns: minmax(0, 420px);
      place-content: center;
      padding: var(--app-space-sm) var(--app-space-md) var(--app-space-lg);
    }

    mat-card {
      padding: var(--app-space-lg);
    }

    .brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--app-space-sm);
      margin: 0 0 var(--app-space-lg);
      font: var(--mat-sys-title-medium);
      text-align: center;
    }
  `,
  template: `
    <header><app-theme-menu /></header>
    <main>
      <mat-card appearance="outlined">
        <p class="brand">
          <img ngSrc="/bulsu-logo.png" width="72" height="72" alt="" priority />
          CICT Syllabus Admin
        </p>
        <router-outlet />
      </mat-card>
    </main>
  `,
})
export class AuthLayout {}
