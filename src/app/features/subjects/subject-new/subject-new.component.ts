import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SubjectFormComponent } from '../subject-form/subject-form.component';

@Component({
  imports: [PageHeaderComponent, SubjectFormComponent],
  selector: 'app-subject-new',
  templateUrl: './subject-new.component.html',
})
export class SubjectNewComponent {}
