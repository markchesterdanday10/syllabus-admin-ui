import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectFormComponent } from '../subject-form/subject-form.component';

@Component({
  imports: [PageHeader, SubjectFormComponent],
  selector: 'app-subject-new',
  templateUrl: './subject-new.component.html',
})
export class SubjectNewComponent {}
