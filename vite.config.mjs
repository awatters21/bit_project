import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/js': 'http://localhost:3000',
      '/img': 'http://localhost:3000',
      '/style.css': 'http://localhost:3000',
      '/modern.css': 'http://localhost:3000',
      '/login': 'http://localhost:3000',
      '/signup': 'http://localhost:3000',
      '/logout': 'http://localhost:3000',
      '/place.html': 'http://localhost:3000',
      '/map.html': 'http://localhost:3000',
      '/profilepage.html': 'http://localhost:3000',
      '/savedpage.html': 'http://localhost:3000',
      '/results.html': 'http://localhost:3000',
      '/landingpage.html': 'http://localhost:3000',
    },
  },
});
