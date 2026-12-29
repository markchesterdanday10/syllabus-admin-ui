import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SaveSubjectRequest, Subject } from '../../core/models';
import { SubjectsService } from './subjects.service';

const request: SaveSubjectRequest = {
  courseCode: 'WEB-101',
  title: 'Web Fundamentals',
  description: 'HTML and CSS.',
  creditUnits: 2.5,
};
const subject: Subject = {
  ...request,
  id: 's1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('SubjectsService', () => {
  let subjects: SubjectsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    subjects = TestBed.inject(SubjectsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists one page with the search and sorting of the table', async () => {
    const page = { items: [subject], total: 1, page: 2, pageSize: 10 };
    const list = subjects.list({
      page: 2,
      pageSize: 10,
      sort: 'title',
      direction: 'desc',
      search: 'web',
      filters: {},
    });
    const call = http.expectOne(({ url }) => url === '/api/subjects');
    call.flush(page);

    expect(call.request.method).toBe('GET');
    expect(Object.fromEntries(new URLSearchParams(call.request.params.toString()))).toEqual({
      page: '2',
      pageSize: '10',
      sort: 'title',
      direction: 'desc',
      search: 'web',
    });
    expect(await list).toEqual(page);
  });

  it('lists every subject for a select', async () => {
    const all = subjects.listAll();
    const call = http.expectOne(({ url }) => url === '/api/subjects');
    call.flush({ items: [subject], total: 1, page: 1, pageSize: 100 });

    expect(call.request.params.toString()).toBe(
      'sort=courseCode&direction=asc&page=1&pageSize=100',
    );
    expect(await all).toEqual([subject]);
  });

  it('gets one subject, whatever characters its ID has', async () => {
    const get = subjects.get('a/b');
    http.expectOne({ method: 'GET', url: '/api/subjects/a%2Fb' }).flush(subject);

    expect(await get).toEqual(subject);
  });

  it('creates a subject', async () => {
    const create = subjects.create(request);
    const call = http.expectOne({ method: 'POST', url: '/api/subjects' });
    call.flush(subject);

    expect(call.request.body).toEqual(request);
    expect(await create).toEqual(subject);
  });

  it('updates a subject', async () => {
    const update = subjects.update('s1', request);
    const call = http.expectOne({ method: 'PUT', url: '/api/subjects/s1' });
    call.flush(subject);

    expect(call.request.body).toEqual(request);
    expect(await update).toEqual(subject);
  });

  it('deletes a subject', async () => {
    const deletion = subjects.delete('s1');
    http.expectOne({ method: 'DELETE', url: '/api/subjects/s1' }).flush(null);

    await expect(deletion).resolves.toBeUndefined();
  });
});
