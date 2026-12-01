import { Routes } from '@angular/router';
import { AddMovieComponent } from './pages/add-movie/add-movie.component';
import { ArchiveComponent } from './pages/archive/archive.component';
import { HomeComponent } from './pages/home/home.component';
import { MovieDetailComponent } from './pages/movie-detail/movie-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Movie Watchlist' },
  { path: 'add-movie', component: AddMovieComponent, title: 'Add a Movie' },
  { path: 'archive', component: ArchiveComponent, title: 'Movie Archive' },
  { path: 'movies/:id', component: MovieDetailComponent, title: 'Movie Details' },
  { path: '**', redirectTo: '' }
];
