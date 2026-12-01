import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MovieStatus, movieRules } from '../../models/movie';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-movie-detail',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.css'
})
export class MovieDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly movieService = inject(MovieService);
  readonly movieRules = movieRules;
  readonly isLoading = this.movieService.isLoading;
  readonly loadError = this.movieService.loadError;
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly saveError = signal<string | null>(null);
  readonly saveSuccess = signal(false);
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  readonly movie = computed(() => {
    const id = this.routeParams().get('id');
    return id ? this.movieService.getMovieById(id) : undefined;
  });

  readonly editForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(movieRules.title.maxLength)]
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

  startEditing(): void {
    const movie = this.movie();
    if (!movie) {
      return;
    }

    this.editForm.reset({
      title: movie.title,
      releaseYear: movie.releaseYear,
      genre: movie.genre ?? '',
      status: movie.status,
      rating: movie.rating ?? null,
      posterUrl: movie.posterUrl ?? ''
    });
    this.saveError.set(null);
    this.saveSuccess.set(false);
    this.isEditing.set(true);
  }

  saveChanges(): void {
    const movie = this.movie();
    if (!movie || this.isSaving()) {
      return;
    }

    this.saveError.set(null);
    this.saveSuccess.set(false);
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const { title, releaseYear, genre, status, rating, posterUrl } = this.editForm.getRawValue();
    this.isSaving.set(true);
    this.movieService.patchMovie(movie.id, {
      title: title.trim(),
      releaseYear,
      genre: genre.trim(),
      status,
      rating,
      posterUrl: posterUrl.trim()
    }).pipe(
      finalize(() => this.isSaving.set(false))
    ).subscribe({
      next: () => {
        this.isEditing.set(false);
        this.saveSuccess.set(true);
      },
      error: (error: unknown) => {
        console.error('Failed to save movie changes.', error);
        this.saveError.set('Could not save changes. Check that the movie API is running and try again.');
      }
    });
  }
}
