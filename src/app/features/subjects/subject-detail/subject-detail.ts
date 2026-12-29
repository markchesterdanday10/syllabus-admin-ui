import { Component, computed, inject, input, resource } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Subject } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [LoadState, MatButtonModule, PageHeader, RouterLink],
  selector: 'app-subject-detail',
  styles: `
    dl {
      display: grid;
      gap: var(--app-space-md);
      max-width: 640px;
      margin: 0;
    }

    dt {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
    }

    dd {
      margin: 0;
      font: var(--mat-sys-body-large);
      overflow-wrap: anywhere;
    }

    .description {
      white-space: pre-wrap;
    }
  `,
  template: `
    <app-page-header
      [heading]="loaded()?.title ?? 'Subject'"
      backLink="/subjects"
      backLabel="Subjects"
    >
      @if (isAdmin() && loaded(); as subject) {
        <a matButton="outlined" [routerLink]="['/subjects', subject.id, 'edit']">Edit</a>
        <button matButton="outlined" type="button" (click)="delete(subject)">Delete</button>
      }
    </app-page-header>
    <app-load-state
      [loading]="subject.isLoading()"
      [error]="subject.error()"
      (retry)="subject.reload()"
    />
    @if (loaded(); as subject) {
      <dl>
        <div>
          <dt>Course code</dt>
          <dd>{{ subject.courseCode }}</dd>
        </div>
        <div>
          <dt>Credit units</dt>
          <dd>{{ subject.creditUnits }}</dd>
        </div>
        <div>
          <dt>Description</dt>
          <dd class="description">{{ subject.description }}</dd>
        </div>
      </dl>
    }
  `,
})
export class SubjectDetail {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly subject = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.subjects.get(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.subject.hasValue() ? this.subject.value() : undefined,
  );

  protected async delete({ id, courseCode, title }: Subject): Promise<void> {
    const deleted = await this.confirm.open({
      title: 'Delete subject?',
      message: `${courseCode}, ${title}, will be deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
      action: () => this.subjects.delete(id),
    });
    if (deleted) {
      this.notify.success('Subject deleted.');
      await this.router.navigateByUrl('/subjects');
    }
  }
}
