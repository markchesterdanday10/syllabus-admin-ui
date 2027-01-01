import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearFormComponent } from '../school-year-form/school-year-form.component';

@Component({
  imports: [PageHeader, SchoolYearFormComponent],
  selector: 'app-school-year-new',
  templateUrl: './school-year-new.component.html',
})
export class SchoolYearNewComponent {}
