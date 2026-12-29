import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearForm } from '../school-year-form/school-year-form';

@Component({
  imports: [PageHeader, SchoolYearForm],
  selector: 'app-school-year-new',
  template: `
    <app-page-header heading="Add school year" backLink="/school-years" backLabel="School years" />
    <app-school-year-form />
  `,
})
export class SchoolYearNew {}
