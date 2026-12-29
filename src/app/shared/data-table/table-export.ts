import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Page } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';
import { toCsv } from './csv';
import { MAX_PAGE_SIZE } from './table-params';
import { TableColumn, TableQuery } from './table.model';

/** Downloads every row that matches the query, not only the page on screen. */
@Component({
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  selector: 'app-table-export',
  template: `
    <button
      matButton="outlined"
      type="button"
      disabledInteractive
      [disabled]="disabled() || exporting()"
      [showProgress]="exporting()"
      (click)="export()"
    >
      <mat-icon>download</mat-icon>
      Export CSV
      @if (exporting()) {
        <mat-progress-spinner
          progressIndicator
          mode="indeterminate"
          diameter="20"
          aria-label="Please wait"
        />
      }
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
      const rows = await this.loadAll();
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

  private async loadAll(): Promise<T[]> {
    const load = this.load();
    const query = this.query();
    const rows: T[] = [];
    for (let page = 1; !this.destroyRef.destroyed; page++) {
      const { items, total } = await load({ ...query, page, pageSize: MAX_PAGE_SIZE });
      rows.push(...items);
      if (items.length === 0 || rows.length >= total) {
        break;
      }
    }
    return rows;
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
