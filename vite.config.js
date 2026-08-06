import { defineConfig } from 'vite';
import { default as laravel } from 'laravel-vite-plugin';
import { default as react } from '@vitejs/plugin-react';
import { default as tailwindcss } from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        tailwindcss(),
        react(), 
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
    ],
    server: {
        host: '127.0.0.1',
        hmr: {
            host: '127.0.0.1',
        },
    },
});