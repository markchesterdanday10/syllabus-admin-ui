import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashboard.service';
import { summaryWith } from './testing';

describe('DashboardService', () => {
  it('gets the totals', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);

    const get = TestBed.inject(DashboardService).getSummary();
    http.expectOne({ method: 'GET', url: '/api/dashboard' }).flush(summaryWith());

    expect(await get).toEqual(summaryWith());
    http.verify();
  });
});
