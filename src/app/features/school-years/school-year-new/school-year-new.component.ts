import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SchoolYearFormComponent } from '../school-year-form/school-year-form.component';

@Component({
  imports: [PageHeaderComponent, SchoolYearFormComponent],
  selector: 'app-school-year-new',
  templateUrl: './school-year-new.component.html',
})
export class SchoolYearNewComponent {}
