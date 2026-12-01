import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { MovieArchiveResult, MovieService } from '../../services/movie.service';
import { WatchListComponent } from './watch-list.component';

describe('WatchListComponent bulk archive', () => {
  let component: WatchListComponent;
  let api: jasmine.SpyObj<MovieService>;
  let response: Subject<MovieArchiveResult[]>;
  beforeEach(() => {
    api = jasmine.createSpyObj<MovieService>('MovieService', ['archiveMovies']);
    response = new Subject<MovieArchiveResult[]>();
    api.archiveMovies.and.returnValue(response);
    spyOn(console, 'error');
    TestBed.configureTestingModule({ providers: [{ provide: MovieService, useValue: api }] });
    component = TestBed.runInInjectionContext(() => new WatchListComponent());
    component.movies = ['Arrival', 'Dune'].map((title, index) => ({ id: String(index + 1), title, releaseYear: 2021, status: 'to-watch', isDeleted: false }));
  });
  it('ignores empty selections and duplicate submissions while a request is pending', () => {
    component.deleteSelectedMovies();
    expect(api.archiveMovies).not.toHaveBeenCalled();
    component.updateSelection({ id: '1', selected: true });
    component.deleteSelectedMovies();
    component.deleteSelectedMovies();
    expect(api.archiveMovies).toHaveBeenCalledOnceWith(['1']);
    expect(component.isDeletingSelection()).toBeTrue();
  });
  it('keeps failed entries selected for retry and clears pending state', () => {
    component.updateSelection({ id: '1', selected: true });
    component.updateSelection({ id: '2', selected: true });
    component.deleteSelectedMovies();
    response.next([{ id: '1', success: true }, { id: '2', success: false }]);
    response.complete();
    expect([...component.selectedIds()]).toEqual(['2']);
    expect(component.deleteMessage()).toContain('Could not archive Dune');
    expect(component.isDeletingSelection()).toBeFalse();
    expect(component.deletingIds().size).toBe(0);
  });
  it('preserves selection after an unexpected error and allows another request', () => {
    component.updateSelection({ id: '1', selected: true });
    component.deleteSelectedMovies();
    response.error(new Error('Disconnected'));
    expect([...component.selectedIds()]).toEqual(['1']);
    expect(component.isDeletingSelection()).toBeFalse();
    expect(component.deletingIds().size).toBe(0);
    expect(component.deleteMessage()).toContain('Please try again');
    api.archiveMovies.and.returnValue(new Subject<MovieArchiveResult[]>());
    component.deleteSelectedMovies();
    expect(api.archiveMovies).toHaveBeenCalledTimes(2);
  });
});
