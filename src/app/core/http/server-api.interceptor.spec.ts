import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { REQUEST } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API_ORIGIN, serverApiInterceptor } from './server-api.interceptor';

describe('serverApiInterceptor', () => {
  /** Sends a request while rendering a page for a visitor with these cookies. */
  function send(url: string, cookie?: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([serverApiInterceptor])),
        provideHttpClientTesting(),
        { provide: API_ORIGIN, useValue: 'http://api.internal:3000' },
        // Not a real `Request`, because jsdom's leaves out cookies like a browser does.
        { provide: REQUEST, useValue: { headers: new Map(cookie ? [['cookie', cookie]] : []) } },
      ],
    });
    TestBed.inject(HttpClient).get(url).subscribe();
    return TestBed.inject(HttpTestingController).expectOne(() => true).request;
  }

  it('asks the configured API as the visitor, with their session only', () => {
    const request = send('/api/subjects', 'theme=dark; sid=s1; XSRF-TOKEN=t');

    expect(request.url).toBe('http://api.internal:3000/api/subjects');
    expect(request.headers.get('Cookie')).toBe('sid=s1');
  });

  it('sends no cookie for a visitor without a session', () => {
    expect(send('/api/subjects').headers.has('Cookie')).toBe(false);
  });

  it.each(['https://elsewhere.example/api/subjects', '//elsewhere.example/api', '/apis/x'])(
    'never gives the session to %s',
    (url) => {
      const request = send(url, 'sid=s1');

      expect(request.url).toBe(url);
      expect(request.headers.has('Cookie')).toBe(false);
    },
  );
});
