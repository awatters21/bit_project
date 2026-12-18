import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/map': 'http://localhost:3000',
      '/place.html': 'http://localhost:3000',
      '/savedpage.html': 'http://localhost:3000',
      '/results.html': 'http://localhost:3000',
      '/landingpage.html': 'http://localhost:3000',
    },
  },
});
