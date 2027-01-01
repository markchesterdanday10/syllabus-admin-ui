import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { DEPARTMENT_LABELS, SyllabusComment } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { formatDateTime } from '../../../shared/format';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { SyllabiService } from '../syllabi.service';
import { CommentFormComponent } from './comment-form/comment-form.component';

/** The comments on a syllabus, newest first, and a form to add one. */
@Component({
  host: { class: 'block max-w-160' },
  imports: [CommentFormComponent, LoadStateComponent],
  selector: 'app-syllabus-comments',
  templateUrl: './syllabus-comments.component.html',
})
export class SyllabusCommentsComponent {
  private readonly notify = inject(NotifyService);
  private readonly syllabi = inject(SyllabiService);

  readonly syllabusId = input.required<string>();

  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly formatDateTime = formatDateTime;

  protected readonly list = resource({
    id: handedOver('syllabus-comments'),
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
