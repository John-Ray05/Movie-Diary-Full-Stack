import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MovieService, MovieArchiveResult } from './movie.service';
import { Movie } from '../models/movie';

describe('MovieService API behavior', () => {
  let service: MovieService;
  let http: HttpTestingController;
  const movie: Movie = { id: '1', title: 'Arrival', releaseYear: 2016, status: 'to-watch', isDeleted: false };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    spyOn(console, 'error');
    service = TestBed.inject(MovieService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('exposes loading state until the initial movie list arrives', () => {
    expect(service.isLoading()).toBeTrue();
    expect(service.movies()).toEqual([]);
    http.expectOne('/api/movies').flush([movie]);
    expect(service.movies()).toEqual([movie]);
    expect(service.getMovieById('1')).toEqual(movie);
    expect(service.isLoading()).toBeFalse();
    expect(service.loadError()).toBeNull();
  });

  it('ends loading and exposes a recoverable message when the API fails', () => {
    http.expectOne('/api/movies').flush('Unavailable', { status: 503, statusText: 'Unavailable' });
    expect(service.isLoading()).toBeFalse();
    expect(service.movies()).toEqual([]);
    expect(service.loadError()).toContain('Could not load movies');
  });

  it('only appends a new movie after a successful POST response', () => {
    http.expectOne('/api/movies').flush([]);
    service.addMovie({ title: movie.title, releaseYear: movie.releaseYear, status: movie.status }).subscribe();
    const request = http.expectOne('/api/movies');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ title: 'Arrival', releaseYear: 2016, status: 'to-watch', isDeleted: false });
    expect(service.movies()).toEqual([]);
    request.flush(movie);
    expect(service.movies()).toEqual([movie]);
  });

  it('preserves the list and forwards failed create requests to the caller', () => {
    http.expectOne('/api/movies').flush([movie]);
    const error = jasmine.createSpy('error');
    service.addMovie({ title: 'New movie', releaseYear: 2020, status: 'to-watch' }).subscribe({ error });
    http.expectOne('/api/movies').flush('Rejected', { status: 500, statusText: 'Error' });
    expect(error).toHaveBeenCalled();
    expect(service.movies()).toEqual([movie]);
  });

  it('updates only the saved movie while preserving other entries', () => {
    const other = { ...movie, id: '2', title: 'Dune' };
    http.expectOne('/api/movies').flush([movie, other]);
    service.patchMovie('1', { status: 'watched' }).subscribe();
    const request = http.expectOne('/api/movies/1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'watched' });
    expect(service.getMovieById('1')?.status).toBe('to-watch');
    request.flush({ ...movie, status: 'watched' });
    expect(service.getMovieById('1')?.status).toBe('watched');
    expect(service.getMovieById('2')).toEqual(other);
  });

  it('does not change local status when saving fails', () => {
    http.expectOne('/api/movies').flush([movie]);
    service.patchMovie('1', { status: 'watched' }).subscribe({ error: () => {} });
    http.expectOne('/api/movies/1').flush('Rejected', { status: 500, statusText: 'Error' });
    expect(service.movies()).toEqual([movie]);
  });

  it('continues bulk archiving after a failure and changes only successful entries', () => {
    const movies = ['1', '2', '3'].map(id => ({ ...movie, id }));
    http.expectOne('/api/movies').flush(movies);
    let results: MovieArchiveResult[] = [];
    service.archiveMovies(['1', '2', '3']).subscribe(value => results = value);
    const first = http.expectOne('/api/movies/1');
    expect(first.request.method).toBe('PATCH');
    expect(first.request.body).toEqual({ isDeleted: true });
    http.expectNone('/api/movies/2');
    first.flush({ ...movies[0], isDeleted: true });
    http.expectOne('/api/movies/2').flush('Rejected', { status: 500, statusText: 'Error' });
    http.expectOne('/api/movies/3').flush({ ...movies[2], isDeleted: true });
    expect(results).toEqual([{ id: '1', success: true }, { id: '2', success: false }, { id: '3', success: true }]);
    expect(service.movies().map(item => item.isDeleted)).toEqual([true, false, true]);
  });

  it('completes an empty archive selection without sending writes', () => {
    http.expectOne('/api/movies').flush([movie]);
    const next = jasmine.createSpy('next');
    service.archiveMovies([]).subscribe(next);
    expect(next).toHaveBeenCalledWith([]);
    http.expectNone(request => request.method !== 'GET');
    expect(service.movies()).toEqual([movie]);
  });
});
