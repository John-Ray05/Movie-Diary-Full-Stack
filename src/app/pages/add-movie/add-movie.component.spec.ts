import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Movie } from '../../models/movie';
import { MovieService } from '../../services/movie.service';
import { AddMovieComponent } from './add-movie.component';

describe('AddMovieComponent validation and saving', () => {
  let component: AddMovieComponent;
  let api: jasmine.SpyObj<MovieService>;
  let response: Subject<Movie>;
  beforeEach(() => {
    api = jasmine.createSpyObj<MovieService>('MovieService', ['addMovie']);
    response = new Subject<Movie>();
    api.addMovie.and.returnValue(response);
    spyOn(console, 'error');
    TestBed.configureTestingModule({ providers: [{ provide: MovieService, useValue: api }] });
    component = TestBed.runInInjectionContext(() => new AddMovieComponent());
  });

  it('rejects whitespace-only titles without calling the API', () => {
    component.movieForm.patchValue({ title: '   ' });
    component.addMovie();
    expect(api.addMovie).not.toHaveBeenCalled();
    expect(component.movieForm.controls.title.touched).toBeTrue();
    expect(component.isSaving()).toBeFalse();
  });
  it('rejects invalid years, ratings, and non-HTTP poster URLs', () => {
    component.movieForm.patchValue({ title: 'Arrival' });
    for (const year of [1887, 2016.5, new Date().getFullYear() + 11]) {
      component.movieForm.controls.releaseYear.setValue(year);
      expect(component.movieForm.controls.releaseYear.invalid).toBeTrue();
    }
    component.movieForm.controls.releaseYear.setValue(2016);
    for (const rating of [-1, 11]) {
      component.movieForm.controls.rating.setValue(rating);
      expect(component.movieForm.controls.rating.invalid).toBeTrue();
    }
    component.movieForm.patchValue({ rating: 8, posterUrl: 'javascript:alert(1)' });
    component.addMovie();
    expect(api.addMovie).not.toHaveBeenCalled();
  });
  it('trims text, preserves a zero rating, and omits blank optional values', () => {
    component.movieForm.patchValue({ title: '  Arrival  ', releaseYear: 2016, genre: '   ', rating: 0 });
    component.addMovie();
    expect(api.addMovie).toHaveBeenCalledOnceWith({ title: 'Arrival', releaseYear: 2016, status: 'to-watch', rating: 0 });
    expect(component.isSaving()).toBeTrue();
    expect(component.movieAdded()).toBeFalse();
    response.next({ id: '1', title: 'Arrival', releaseYear: 2016, status: 'to-watch', isDeleted: false });
    response.complete();
    expect(component.movieAdded()).toBeTrue();
    expect(component.isSaving()).toBeFalse();
    expect(component.movieForm.controls.title.value).toBe('');
  });
  it('retains user input and enables retry when the save fails', () => {
    component.movieForm.patchValue({ title: 'Arrival', releaseYear: 2016 });
    component.addMovie();
    response.error(new Error('API unavailable'));
    expect(component.isSaving()).toBeFalse();
    expect(component.movieAdded()).toBeFalse();
    expect(component.saveError()).toContain('Could not add the movie');
    expect(component.movieForm.controls.title.value).toBe('Arrival');
    api.addMovie.and.returnValue(new Subject<Movie>());
    component.addMovie();
    expect(api.addMovie).toHaveBeenCalledTimes(2);
    expect(component.saveError()).toBeNull();
    expect(component.isSaving()).toBeTrue();
  });
});
