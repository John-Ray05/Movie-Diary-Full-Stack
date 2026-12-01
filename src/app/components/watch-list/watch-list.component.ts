import { Component, Input, inject, signal } from '@angular/core';
import { MovieArchiveResult, MovieService } from '../../services/movie.service';
import { finalize } from 'rxjs';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { Movie } from '../../models/movie';

@Component({
  selector: 'app-watch-list',
  imports: [MovieCardComponent],
  templateUrl: './watch-list.component.html',
  styleUrl: './watch-list.component.css'
})
export class WatchListComponent {
  @Input() movies: Movie[] = [];
  @Input() searchTerm = '';
  @Input() archivedView = false;
  private readonly movieService = inject(MovieService);
  readonly selectedIds = signal<ReadonlySet<string>>(new Set());
  readonly deletingIds = signal<ReadonlySet<string>>(new Set());
  readonly isDeletingSelection = signal(false);
  readonly deleteMessage = signal<string | null>(null);

  updateSelection(selection: { id: string; selected: boolean }): void {
    this.selectedIds.update((ids) => {
      const updated = new Set(ids);
      if (selection.selected) {
        updated.add(selection.id);
      } else {
        updated.delete(selection.id);
      }
      return updated;
    });
  }

  archiveMovie(id: string): void {
    this.deleteMessage.set(null);
    this.archiveMovies([id]);
  }

  deleteSelectedMovies(): void {
    const ids = [...this.selectedIds()];
    if (ids.length === 0 || this.isDeletingSelection()) {
      return;
    }

    this.deleteMessage.set(null);
    this.isDeletingSelection.set(true);
    this.archiveMovies(ids, true);
  }

  private archiveMovies(ids: string[], isBulk = false): void {
    this.deletingIds.update((current) => new Set([...current, ...ids]));
    this.movieService.archiveMovies(ids).pipe(
      finalize(() => {
        this.deletingIds.update((current) => {
          const updated = new Set(current);
          ids.forEach((id) => updated.delete(id));
          return updated;
        });
        if (isBulk) {
          this.isDeletingSelection.set(false);
        }
      })
    ).subscribe({
      next: (results) => this.handleDeleteResults(results),
      error: (error: unknown) => {
        console.error('Failed to process movie archive requests.', error);
        this.deleteMessage.set('Could not process the archive request. Please try again.');
      }
    });
  }

  private handleDeleteResults(results: MovieArchiveResult[]): void {
    const succeededIds = results.filter((result) => result.success).map((result) => result.id);
    const failedIds = results.filter((result) => !result.success).map((result) => result.id);

    this.selectedIds.update((current) => {
      const updated = new Set(current);
      succeededIds.forEach((id) => updated.delete(id));
      return updated;
    });

    if (failedIds.length > 0) {
      const failedTitles = failedIds
        .map((id) => this.movies.find((movie) => movie.id === id)?.title)
        .filter((title): title is string => title !== undefined);
      this.deleteMessage.set(
        `Could not archive ${failedTitles.length ? failedTitles.join(', ') : 'one or more movies'}. Please retry.`
      );
    } else if (results.length === 1) {
      this.deleteMessage.set('Movie moved to the archive.');
    } else if (results.length > 1) {
      this.deleteMessage.set(`${results.length} movies moved to the archive.`);
    }
  }
}
