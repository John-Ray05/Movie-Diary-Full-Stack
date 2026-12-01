import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Movie } from '../../models/movie';
import { MovieService } from '../../services/movie.service';
import { HomeComponent } from './home.component';

describe('HomeComponent search', () => {
  const first: Movie = { id: '1', title: 'Arrival', genre: 'Science Fiction', releaseYear: 2016, status: 'to-watch', isDeleted: false };
  const second: Movie = { id: '2', title: 'Dune', releaseYear: 2021, status: 'watched', isDeleted: false };
  let movies: ReturnType<typeof signal<Movie[]>>;
  let component: HomeComponent;
  beforeEach(() => {
    movies = signal([first, second, { ...first, id: '3', isDeleted: true }]);
    TestBed.configureTestingModule({ providers: [{ provide: MovieService, useValue: { movies, isLoading: signal(false), loadError: signal(null) } }] });
    component = TestBed.runInInjectionContext(() => new HomeComponent());
  });

  it('excludes archived movies even when the query matches them', () => {
    component.updateSearchTerm('Arrival');
    expect(component.filteredMovies()).toEqual([first]);
  });
  it('ignores surrounding whitespace and letter case', () => {
    component.updateSearchTerm('  aRRiVaL  ');
    expect(component.filteredMovies()).toEqual([first]);
  });
  it('searches genre and year, including movies without a genre', () => {
    component.updateSearchTerm('science');
    expect(component.filteredMovies()).toEqual([first]);
    component.updateSearchTerm('2021');
    expect(component.filteredMovies()).toEqual([second]);
  });
  it('returns no matches for an unknown term and all active movies for a blank query', () => {
    component.updateSearchTerm('nonexistent');
    expect(component.filteredMovies()).toEqual([]);
    component.updateSearchTerm('   ');
    expect(component.filteredMovies()).toEqual([first, second]);
  });
  it('recomputes results when a matching movie is archived', () => {
    component.updateSearchTerm('Arrival');
    expect(component.filteredMovies()).toEqual([first]);
    movies.set([{ ...first, isDeleted: true }, second]);
    expect(component.filteredMovies()).toEqual([]);
  });
});
