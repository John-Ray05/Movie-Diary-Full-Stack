import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, concatMap, from, map, of, tap, toArray } from 'rxjs';
import { Movie } from '../models/movie';

export interface MovieArchiveResult {
  id: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly movieState = signal<Movie[]>([]);
  private readonly loadingState = signal(true);
  private readonly errorState = signal<string | null>(null);
  private readonly apiUrl = '/api/movies';

  readonly movies = this.movieState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly loadError = this.errorState.asReadonly();

  constructor() {
    this.http.get<Movie[]>(this.apiUrl).subscribe({
      next: (movies) => {
        this.movieState.set(movies);
        this.loadingState.set(false);
      },
      error: (error: unknown) => {
        console.error('Failed to load movies from JSON Server.', error);
        this.errorState.set('Could not load movies. Make sure the movie API is running, then reload the page.');
        this.loadingState.set(false);
      }
    });
  }

  getMovieById(id: string): Movie | undefined {
    return this.movieState().find((movie) => movie.id === id);
  }

  addMovie(movie: Omit<Movie, 'id' | 'isDeleted'>): Observable<Movie> {
    return this.http.post<Movie>(this.apiUrl, { ...movie, isDeleted: false }).pipe(
      tap((createdMovie) => {
        this.movieState.update((movies) => [...movies, createdMovie]);
      })
    );
  }

  patchMovie(id: string, changes: Partial<Omit<Movie, 'id'>>): Observable<Movie> {
    return this.http.patch<Movie>(`${this.apiUrl}/${id}`, changes).pipe(
      tap((updatedMovie) => {
        this.movieState.update((movies) =>
          movies.map((movie) => movie.id === id ? updatedMovie : movie)
        );
      })
    );
  }

  archiveMovies(ids: string[]): Observable<MovieArchiveResult[]> {
    return from(ids).pipe(
      concatMap((id) =>
        this.http.patch<Movie>(`${this.apiUrl}/${id}`, { isDeleted: true }).pipe(
          map((): MovieArchiveResult => ({ id, success: true })),
          catchError((error: unknown) => {
            console.error(`Failed to archive movie ${id}.`, error);
            return of({ id, success: false });
          }),
          tap((result) => {
            if (result.success) {
              this.movieState.update((movies) =>
                movies.map((movie) => movie.id === id ? { ...movie, isDeleted: true } : movie)
              );
            }
          })
        )
      ),
      toArray()
    );
  }
}
