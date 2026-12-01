import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-movie-search',
  imports: [],
  templateUrl: './movie-search.component.html',
  styleUrl: './movie-search.component.css'
})
export class MovieSearchComponent {
  @Input() searchTerm = '';
  @Output() searchTermChange = new EventEmitter<string>();

  onSearch(event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement) {
      this.searchTermChange.emit(input.value);
    }
  }
}
