import { Component, computed, inject, signal } from '@angular/core';
import { MovieSearchComponent } from '../../components/movie-search/movie-search.component';
import { WatchListComponent } from '../../components/watch-list/watch-list.component';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-home',
  imports: [MovieSearchComponent, WatchListComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly movieService = inject(MovieService);
  readonly searchTerm = signal('');
  readonly isLoading = this.movieService.isLoading;
  readonly loadError = this.movieService.loadError;

  readonly filteredMovies = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const movies = this.movieService.movies().filter((movie) => !movie.isDeleted);

    if (!query) {
      return movies;
    }

    return movies.filter((movie) =>
      [movie.title, movie.genre ?? '', String(movie.releaseYear)]
        .some((value) => value.toLocaleLowerCase().includes(query))
    );
  });

  updateSearchTerm(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
  }
}
