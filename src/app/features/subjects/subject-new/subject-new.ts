import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectForm } from '../subject-form/subject-form';

@Component({
  imports: [PageHeader, SubjectForm],
  selector: 'app-subject-new',
  template: `
    <app-page-header heading="Add subject" backLink="/subjects" backLabel="Subjects" />
    <app-subject-form />
  `,
})
export class SubjectNew {}
