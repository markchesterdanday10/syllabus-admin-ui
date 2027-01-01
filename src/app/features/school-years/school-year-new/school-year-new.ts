import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearForm } from '../school-year-form/school-year-form';

@Component({
  imports: [PageHeader, SchoolYearForm],
  selector: 'app-school-year-new',
  templateUrl: './school-year-new.html',
})
export class SchoolYearNew {}
