import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ThemeMenu } from '../../shared/theme-menu/theme-menu';
import { FORM_FIELD_DEFAULTS } from '../../shared/forms/form-field-defaults';

@Component({
  host: { class: 'flex min-h-dvh flex-col' },
  imports: [HlmCardImports, NgOptimizedImage, RouterOutlet, ThemeMenu],
  providers: [FORM_FIELD_DEFAULTS],
  selector: 'app-auth-layout',
  template: `
    <header class="flex justify-end p-2"><app-theme-menu /></header>
    <main class="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 pt-2 pb-12">
      <p class="flex flex-col items-center gap-2 text-sm font-medium">
        <img ngSrc="/bulsu-logo.png" width="72" height="72" alt="" priority />
        CICT Syllabus Admin
      </p>
      <div class="[--card-spacing:--spacing(6)]" hlmCard>
        <div hlmCardContent><router-outlet /></div>
      </div>
    </main>
  `,
})
export class AuthLayout {}
