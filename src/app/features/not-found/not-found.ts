import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
  imports: [HlmButton, RouterLink],
  selector: 'app-not-found',
  templateUrl: './not-found.html',
})
export class NotFound {}
