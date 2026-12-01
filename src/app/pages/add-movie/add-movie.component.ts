import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MovieStatus, movieRules } from '../../models/movie';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-add-movie',
  imports: [ReactiveFormsModule],
  templateUrl: './add-movie.component.html',
  styleUrl: './add-movie.component.css'
})
export class AddMovieComponent {
  readonly movieRules = movieRules;
  readonly movieAdded = signal(false);
  readonly isSaving = signal(false);
  readonly saveError = signal<string | null>(null);
  private readonly movieService = inject(MovieService);

  readonly movieForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(movieRules.title.maxLength)
      ]
    }),
    releaseYear: new FormControl(new Date().getFullYear(), {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(movieRules.releaseYear.min),
        Validators.max(movieRules.releaseYear.max),
        Validators.pattern(/^\d+$/)
      ]
    }),
    genre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(80)]
    }),
    status: new FormControl<MovieStatus>('to-watch', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    rating: new FormControl<number | null>(null, [
      Validators.min(movieRules.rating.min),
      Validators.max(movieRules.rating.max)
    ]),
    posterUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^https?:\/\/\S+$/i)]
    })
  });

  addMovie(): void {
    this.movieAdded.set(false);
    this.saveError.set(null);
    if (this.movieForm.invalid) {
      this.movieForm.markAllAsTouched();
      return;
    }

    const { title, releaseYear, genre, status, rating, posterUrl } = this.movieForm.getRawValue();
    this.isSaving.set(true);
    this.movieService.addMovie({
      title: title.trim(),
      releaseYear,
      status,
      ...(genre.trim() ? { genre: genre.trim() } : {}),
      ...(rating !== null ? { rating } : {}),
      ...(posterUrl.trim() ? { posterUrl: posterUrl.trim() } : {})
    }).pipe(
      finalize(() => this.isSaving.set(false))
    ).subscribe({
      next: () => {
        this.movieForm.reset({
          title: '',
          releaseYear: new Date().getFullYear(),
          genre: '',
          status: 'to-watch',
          rating: null,
          posterUrl: ''
        });
        this.movieAdded.set(true);
      },
      error: (error: unknown) => {
        console.error('Failed to add movie to JSON Server.', error);
        this.saveError.set('Could not add the movie. Check that the movie API is running and try again.');
      }
    });
  }
}
