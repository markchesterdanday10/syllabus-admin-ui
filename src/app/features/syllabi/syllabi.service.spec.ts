import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SaveSyllabusRequest, SyllabusComment } from '../../core/models';
import { SyllabiService } from './syllabi.service';
import { syllabusWith } from './testing';

const syllabus = syllabusWith();
const request: SaveSyllabusRequest = {
  title: syllabus.title,
  description: syllabus.description,
  subjectId: 's1',
  schoolYearId: 'y1',
};

describe('SyllabiService', () => {
  let syllabi: SyllabiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    syllabi = TestBed.inject(SyllabiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Answers the one expected request and returns what was sent with it. */
  function answer(method: string, url: string, body: object | null): unknown {
    const call = http.expectOne({ method, url });
    call.flush(body);
    return call.request.body;
  }

  it('lists one page with the filters of the table', async () => {
    const page = { items: [syllabus], total: 1, page: 1, pageSize: 10 };
    const list = syllabi.list({
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      filters: { status: 'approved', authorId: 'u3' },
    });
    const call = http.expectOne(({ url }) => url === '/api/syllabi');
    call.flush(page);

    expect(Object.fromEntries(new URLSearchParams(call.request.params.toString()))).toEqual({
      page: '1',
      pageSize: '10',
      sort: 'updatedAt',
      direction: 'desc',
      status: 'approved',
      authorId: 'u3',
    });
    expect(await list).toEqual(page);
  });

  it('gets one syllabus, whatever characters its ID has', async () => {
    const get = syllabi.get('a/b');
    answer('GET', '/api/syllabi/a%2Fb', syllabus);

    expect(await get).toEqual(syllabus);
  });

  it('creates a syllabus', async () => {
    const create = syllabi.create(request);

    expect(answer('POST', '/api/syllabi', syllabus)).toEqual(request);
    expect(await create).toEqual(syllabus);
  });

  it('updates a syllabus', async () => {
    const update = syllabi.update('x1', request);

    expect(answer('PUT', '/api/syllabi/x1', syllabus)).toEqual(request);
    expect(await update).toEqual(syllabus);
  });

  it('deletes a syllabus', async () => {
    const deletion = syllabi.delete('x1');
    answer('DELETE', '/api/syllabi/x1', null);

    await expect(deletion).resolves.toBeUndefined();
  });

  it('sets the status', async () => {
    const setStatus = syllabi.setStatus('x1', 'approved');
    const approved = syllabusWith({ status: 'approved' });

    expect(answer('PUT', '/api/syllabi/x1/status', approved)).toEqual({ status: 'approved' });
    expect(await setStatus).toEqual(approved);
  });

  it('lists past versions', async () => {
    const versions = syllabi.listVersions('x1');
    answer('GET', '/api/syllabi/x1/versions', []);

    expect(await versions).toEqual([]);
  });

  it('lists and adds comments', async () => {
    const comment: SyllabusComment = {
      id: 'c1',
      syllabusId: 'x1',
      author: syllabus.author,
      body: 'Looks good.',
      createdAt: '2026-06-03T09:00:00.000Z',
    };
    const comments = syllabi.listComments('x1');
    answer('GET', '/api/syllabi/x1/comments', [comment]);
    expect(await comments).toEqual([comment]);

    const added = syllabi.addComment('x1', { body: 'Looks good.' });
    expect(answer('POST', '/api/syllabi/x1/comments', comment)).toEqual({ body: 'Looks good.' });
    expect(await added).toEqual(comment);
  });
});
