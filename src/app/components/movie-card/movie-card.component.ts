import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie } from '../../models/movie';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-movie-card',
  imports: [RouterLink],
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.css'
})
export class MovieCardComponent {
  @Input() movie?: Movie;
  @Input() selectable = false;
  @Input() selected = false;
  @Input() deleting = false;
  @Input() archived = false;
  @Output() selectionChange = new EventEmitter<{ id: string; selected: boolean }>();
  @Output() deleteRequested = new EventEmitter<string>();
  private readonly movieService = inject(MovieService);
  readonly updatingStatus = signal(false);
  readonly statusError = signal<string | null>(null);
  // @Input() movie!: Movie;

  // protected readonly movie: Movie = {
  //     id: '1',
  //     title: 'Inception',
  //     releaseYear: 2010,
  //     genre: 'Sci-Fi',
  //     status: 'to-watch',
  //     rating: 8.8,
  //     race: 'Asian'
  // };


  updateMovieStatus(): void {
    if (!this.movie || this.updatingStatus()) {
      return;
    }

    const nextStatus = (() => {
      switch (this.movie?.status) {
      case 'to-watch':
          return 'watching';
      case 'watching':
          return 'watched';
      case 'watched':
          return 'to-watch';
        default:
          return undefined;
      }
    })();

    if (!nextStatus) {
      return;
    }

    this.statusError.set(null);
    this.updatingStatus.set(true);
    this.movieService.patchMovie(this.movie.id, { status: nextStatus }).subscribe({
      next: () => this.updatingStatus.set(false),
      error: (error: unknown) => {
        console.error('Failed to update movie status.', error);
        this.statusError.set('Could not update status. Please try again.');
        this.updatingStatus.set(false);
      }
    });
  }

  onSelectionChange(event: Event): void {
    if (!this.movie) {
      return;
    }

    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.selectionChange.emit({ id: this.movie.id, selected: target.checked });
    }
  }
}
