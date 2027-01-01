import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { DEPARTMENT_LABELS, SyllabusComment } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { formatDateTime } from '../../../shared/format';
import { LoadState } from '../../../shared/load-state/load-state';
import { SyllabiService } from '../syllabi.service';
import { CommentForm } from './comment-form/comment-form';

/** The comments on a syllabus, newest first, and a form to add one. */
@Component({
  host: { class: 'block max-w-160' },
  imports: [CommentForm, LoadState],
  selector: 'app-syllabus-comments',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">{{ heading() }}</h2>
    <!-- Another syllabus gets a new form, even while a comment is still being posted. -->
    @for (syllabus of [{ id: syllabusId() }]; track syllabus.id) {
      <app-comment-form [post]="post" />
    }
    <app-load-state [loading]="list.isLoading()" [error]="list.error()" (retry)="list.reload()" />
    @if (comments().length > 0) {
      <!-- Safari drops the list role when there are no markers. -->
      <ul role="list" class="mt-4">
        @for (comment of comments(); track comment.id) {
          <li class="border-t py-4 wrap-anywhere">
            <p class="author font-medium">{{ comment.author.name }}</p>
            <p class="details text-xs/relaxed text-muted-foreground">
              {{ departmentLabels[comment.author.department] }} ·
              <time [attr.datetime]="comment.createdAt">{{
                formatDateTime(comment.createdAt)
              }}</time>
            </p>
            <p class="body mt-2 whitespace-pre-wrap">{{ comment.body }}</p>
          </li>
        }
      </ul>
    } @else if (loaded()) {
      <p class="mt-4 text-muted-foreground">No comments yet.</p>
    }
  `,
})
export class SyllabusComments {
  private readonly notify = inject(NotifyService);
  private readonly syllabi = inject(SyllabiService);

  readonly syllabusId = input.required<string>();

  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly formatDateTime = formatDateTime;

  protected readonly list = resource({
    params: () => this.syllabusId(),
    loader: ({ params: id }) => this.syllabi.listComments(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.list.hasValue() ? this.list.value() : undefined,
  );
  /** Posted here, newest first. Kept apart from the list, which may still be loading. */
  private readonly posted = linkedSignal<string, SyllabusComment[]>({
    source: this.syllabusId,
    computation: () => [],
  });
  protected readonly comments = computed(() => {
    const loaded = this.loaded() ?? [];
    // A list that finished loading after the post already has the new comment.
    const missing = this.posted().filter(({ id }) => loaded.every((comment) => comment.id !== id));
    return [...missing, ...loaded];
  });
  protected readonly heading = computed(() =>
    this.loaded() ? `Comments (${this.comments().length})` : 'Comments',
  );

  protected readonly post = async (body: string): Promise<void> => {
    const id = this.syllabusId();
    const comment = await this.syllabi.addComment(id, { body });
    // The page may show another syllabus by now.
    if (id === this.syllabusId()) {
      this.posted.update((posted) => [comment, ...posted]);
    }
    this.notify.success('Comment posted.');
  };
}
