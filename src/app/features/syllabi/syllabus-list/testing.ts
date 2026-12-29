import { WritableSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../../core/auth/auth.service';
import { Page, SchoolYear, Subject, Syllabus, User } from '../../../core/models';
import { TableQuery } from '../../../shared/data-table/table.model';
import { FormPage } from '../../../shared/forms/testing';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { schoolYearWith } from '../../school-years/testing';
import { SubjectsService } from '../../subjects/subjects.service';
import { subjectWith } from '../../subjects/testing';
import { SyllabiService } from '../syllabi.service';
import { MY_FILES_ROUTES, SYLLABI_ROUTES } from '../syllabi.routes';

// Test support for the lists of syllabi. Only imported by specs.

export interface ListApi {
  list: (query: TableQuery) => Promise<Page<Syllabus>>;
  schoolYears: () => Promise<SchoolYear[]>;
  subjects: () => Promise<Subject[]>;
}

export const SCHOOL_YEARS = [schoolYearWith(), schoolYearWith({ id: 'y2', title: 'SY 2025-2026' })];
export const SUBJECTS = [
  subjectWith(),
  subjectWith({ id: 's2', courseCode: 'BA-101', title: 'Introduction to Analytics' }),
];

export function pageOf(...items: Syllabus[]): Page<Syllabus> {
  return { items, total: items.length, page: 1, pageSize: 10 };
}

/** Opens `/syllabi…` or `/my-files…` through its real route, without waiting for the API. */
export async function openList(
  url: string,
  user: User,
  api: ListApi,
): Promise<{ page: FormPage<unknown>; user: WritableSignal<User | null> }> {
  const signedIn = signal<User | null>(user);
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: 'syllabi', children: SYLLABI_ROUTES },
          { path: 'my-files', children: MY_FILES_ROUTES },
        ],
        withComponentInputBinding(),
      ),
      { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      { provide: AuthService, useValue: { user: signedIn } },
      { provide: SyllabiService, useValue: { list: api.list } },
      { provide: SchoolYearsService, useValue: { listAll: api.schoolYears } },
      { provide: SubjectsService, useValue: { listAll: api.subjects } },
    ],
  });
  const app = await RouterTestingHarness.create(url);
  return { page: new FormPage(app.fixture), user: signedIn };
}
