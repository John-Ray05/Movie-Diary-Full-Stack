import { Component, computed, inject } from '@angular/core';
import { WatchListComponent } from '../../components/watch-list/watch-list.component';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-archive',
  imports: [WatchListComponent],
  templateUrl: './archive.component.html',
  styleUrl: './archive.component.css'
})
export class ArchiveComponent {
  private readonly movieService = inject(MovieService);
  readonly isLoading = this.movieService.isLoading;
  readonly loadError = this.movieService.loadError;
  readonly archivedMovies = computed(() =>
    this.movieService.movies().filter((movie) => movie.isDeleted)
  );
}
