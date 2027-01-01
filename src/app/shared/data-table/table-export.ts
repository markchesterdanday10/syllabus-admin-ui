import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { Page } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';
import { TableColumn, TableQuery } from '../interface/table.interface';
import { toCsv } from './csv';
import { loadAll } from './load-all';

/** Downloads every row that matches the query, not only the page on screen. */
@Component({
  imports: [HlmButton, HlmSpinner, NgIcon],
  providers: [provideIcons({ lucideDownload })],
  selector: 'app-table-export',
  template: `
    <button
      hlmBtn
      variant="outline"
      type="button"
      [attr.aria-disabled]="disabled() || exporting() || null"
      (click)="export()"
    >
      @if (exporting()) {
        <hlm-spinner aria-label="Please wait" data-icon="inline-start" />
      } @else {
        <ng-icon name="lucideDownload" data-icon="inline-start" />
      }
      Export CSV
    </button>
  `,
})
export class TableExport<T> {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly notify = inject(NotifyService);

  /** File name without its extension. */
  readonly name = input.required<string>();
  readonly columns = input.required<readonly TableColumn<T>[]>();
  readonly query = input.required<TableQuery>();
  readonly load = input.required<(query: TableQuery) => Promise<Page<T>>>();
  readonly disabled = input.required<boolean>();

  protected readonly exporting = signal(false);

  protected async export(): Promise<void> {
    // The button stays focusable, and so clickable, while disabled.
    if (this.disabled() || this.exporting()) {
      return;
    }
    this.exporting.set(true);
    try {
      const rows = await loadAll(this.load(), this.query(), () => this.destroyRef.destroyed);
      // A download, or its failure, would be a surprise on another page.
      if (!this.destroyRef.destroyed) {
        this.download(toCsv(this.columns(), rows));
      }
    } catch (error) {
      if (!this.destroyRef.destroyed) {
        this.notify.apiError(error);
      }
    } finally {
      this.exporting.set(false);
    }
  }

  private download(csv: string): void {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `${this.name()}.csv`;
    link.click();
    // Some browsers only start reading the file after the click has been handled.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}
