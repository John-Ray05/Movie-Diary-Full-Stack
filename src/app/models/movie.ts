export type MovieStatus = 'to-watch' | 'watching' | 'watched';

export interface Movie {
	id: string;
	title: string;
	releaseYear: number;
	genre?: string;
	status: MovieStatus;
	rating?: number | null;
	race?: string;
	posterUrl?: string;
	isDeleted: boolean;
}

export const movieRules = {
	title: {
		required: true,
		maxLength: 200,
	},
	releaseYear: {
		min: 1888,
		max: new Date().getFullYear() + 10,
	},
	rating: {
		min: 0,
		max: 10,
	},
	statuses: ['to-watch', 'watching', 'watched'] as const,
};
// Component Communication: input(), output(), and model()