import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SaveSchoolYearRequest, SchoolYear } from '../../core/models';
import { SchoolYearsService } from './school-years.service';

const request: SaveSchoolYearRequest = {
  startDate: '2026-08-03',
  endDate: '2027-05-28',
  status: 'open',
};
const schoolYear: SchoolYear = {
  ...request,
  id: 'y1',
  title: 'SY 2026-2027',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('SchoolYearsService', () => {
  let schoolYears: SchoolYearsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    schoolYears = TestBed.inject(SchoolYearsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists one page with the status filter of the table', async () => {
    const page = { items: [schoolYear], total: 1, page: 1, pageSize: 10 };
    const list = schoolYears.list({
      page: 1,
      pageSize: 10,
      sort: 'startDate',
      direction: 'desc',
      filters: { status: 'open' },
    });
    const call = http.expectOne(({ url }) => url === '/api/school-years');
    call.flush(page);

    expect(call.request.method).toBe('GET');
    expect(Object.fromEntries(new URLSearchParams(call.request.params.toString()))).toEqual({
      page: '1',
      pageSize: '10',
      sort: 'startDate',
      direction: 'desc',
      status: 'open',
    });
    expect(await list).toEqual(page);
  });

  it('lists every school year for a select', async () => {
    const all = schoolYears.listAll();
    const call = http.expectOne(({ url }) => url === '/api/school-years');
    call.flush({ items: [schoolYear], total: 1, page: 1, pageSize: 100 });

    expect(call.request.params.toString()).toBe(
      'sort=startDate&direction=desc&page=1&pageSize=100',
    );
    expect(await all).toEqual([schoolYear]);
  });

  it('gets one school year', async () => {
    const get = schoolYears.get('y1');
    http.expectOne({ method: 'GET', url: '/api/school-years/y1' }).flush(schoolYear);

    expect(await get).toEqual(schoolYear);
  });

  it('creates a school year', async () => {
    const create = schoolYears.create(request);
    const call = http.expectOne({ method: 'POST', url: '/api/school-years' });
    call.flush(schoolYear);

    expect(call.request.body).toEqual(request);
    expect(await create).toEqual(schoolYear);
  });

  it('updates a school year', async () => {
    const update = schoolYears.update('y1', request);
    const call = http.expectOne({ method: 'PUT', url: '/api/school-years/y1' });
    call.flush(schoolYear);

    expect(call.request.body).toEqual(request);
    expect(await update).toEqual(schoolYear);
  });

  it('deletes a school year', async () => {
    const deletion = schoolYears.delete('y1');
    http.expectOne({ method: 'DELETE', url: '/api/school-years/y1' }).flush(null);

    await expect(deletion).resolves.toBeUndefined();
  });
});
