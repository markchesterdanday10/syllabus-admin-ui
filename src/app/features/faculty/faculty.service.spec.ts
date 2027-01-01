import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth/auth.service';
import { testUser } from '../../layout/test-user';
import { TableQuery } from '../../shared/interface/table.interface';
import { FacultyService } from './faculty.service';

const user = testUser();
const query: TableQuery = {
  page: 2,
  pageSize: 10,
  sort: 'name',
  direction: 'asc',
  filters: { role: 'faculty' },
};
const params = 'role=faculty&page=2&pageSize=10&sort=name&direction=asc';

describe('FacultyService', () => {
  const auth = { updateUser: vi.fn() };
  let faculty: FacultyService;
  let http: HttpTestingController;

  beforeEach(() => {
    auth.updateUser.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    faculty = TestBed.inject(FacultyService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists one page with the filters of the table', async () => {
    const page = { items: [user], total: 11, page: 2, pageSize: 10 };
    const list = faculty.list(query);
    http.expectOne({ method: 'GET', url: `/api/users?${params}` }).flush(page);

    expect(await list).toEqual(page);
  });

  it('gets one person, whatever characters the ID has', async () => {
    const get = faculty.get('a/b');
    http.expectOne({ method: 'GET', url: '/api/users/a%2Fb' }).flush(user);

    expect(await get).toEqual(user);
  });

  it('updates a person, and the signed-in user in case it is them', async () => {
    const update = faculty.update('user-1', { role: 'faculty' });
    const call = http.expectOne({ method: 'PATCH', url: '/api/users/user-1' });
    const saved = testUser({ role: 'faculty' });
    call.flush(saved);

    expect(call.request.body).toEqual({ role: 'faculty' });
    expect(await update).toEqual(saved);
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith(saved);
  });

  it("lists a person's syllabi", async () => {
    const page = { items: [], total: 0, page: 2, pageSize: 10 };
    const list = faculty.listSyllabi('user-1', query);
    http.expectOne({ method: 'GET', url: `/api/users/user-1/syllabi?${params}` }).flush(page);

    expect(await list).toEqual(page);
  });
});
