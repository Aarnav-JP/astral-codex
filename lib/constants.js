export const CATEGORIES = [
  {
    slug: 'restaurants',
    name: 'Restaurants & Cafes',
    icon: '🍽️',
    color: '#ff6b35',
    description: 'Your dining experiences and food discoveries',
    metadataFields: [
      { key: 'cuisine', label: 'Cuisine', type: 'text', placeholder: 'e.g. Japanese, Italian' },
      { key: 'price_range', label: 'Price Range', type: 'select', options: ['$', '$$', '$$$', '$$$$'] },
      { key: 'visited_on', label: 'Visited On', type: 'date' },
    ],
  },
  {
    slug: 'movies',
    name: 'Movies & Shows',
    icon: '🎬',
    color: '#e63946',
    description: 'Films and series that moved you',
    metadataFields: [
      { key: 'director', label: 'Director', type: 'text', placeholder: 'e.g. Christopher Nolan' },
      { key: 'genre', label: 'Genre', type: 'text', placeholder: 'e.g. Sci-Fi, Drama' },
      { key: 'year', label: 'Year', type: 'number', placeholder: '2024' },
      { key: 'watched_on', label: 'Watched On', type: 'date' },
    ],
  },
  {
    slug: 'songs',
    name: 'Songs & Music',
    icon: '🎵',
    color: '#a855f7',
    description: 'Tracks and albums that define your vibe',
    metadataFields: [
      { key: 'artist', label: 'Artist', type: 'text', placeholder: 'e.g. The Weeknd' },
      { key: 'album', label: 'Album', type: 'text', placeholder: 'e.g. After Hours' },
      { key: 'genre', label: 'Genre', type: 'text', placeholder: 'e.g. R&B, Pop' },
    ],
  },
  {
    slug: 'books',
    name: 'Books',
    icon: '📚',
    color: '#2a9d8f',
    description: 'Books that expanded your mind',
    metadataFields: [
      { key: 'author', label: 'Author', type: 'text', placeholder: 'e.g. Haruki Murakami' },
      { key: 'genre', label: 'Genre', type: 'text', placeholder: 'e.g. Fiction, Self-help' },
      { key: 'pages', label: 'Pages', type: 'number', placeholder: '300' },
      { key: 'read_on', label: 'Finished On', type: 'date' },
    ],
  },
  {
    slug: 'sports',
    name: 'Sports & Activities',
    icon: '🏃',
    color: '#06d6a0',
    description: 'Your physical adventures and fitness logs',
    metadataFields: [
      { key: 'activity_type', label: 'Activity', type: 'text', placeholder: 'e.g. Running, Swimming' },
      { key: 'duration', label: 'Duration (mins)', type: 'number', placeholder: '60' },
      { key: 'calories', label: 'Calories Burned', type: 'number', placeholder: '500' },
      { key: 'activity_date', label: 'Date', type: 'date' },
    ],
  },
  {
    slug: 'places',
    name: 'Places Visited',
    icon: '📍',
    color: '#4361ee',
    description: 'Destinations and spots you have explored',
    metadataFields: [
      { key: 'country', label: 'Country', type: 'text', placeholder: 'e.g. Japan' },
      { key: 'city', label: 'City', type: 'text', placeholder: 'e.g. Tokyo' },
      { key: 'trip_type', label: 'Trip Type', type: 'select', options: ['Solo', 'With Friends', 'Family', 'Business', 'Adventure'] },
      { key: 'visited_on', label: 'Visited On', type: 'date' },
    ],
  },
];

export function getCategoryBySlug(slug) {
  return CATEGORIES.find(c => c.slug === slug);
}
