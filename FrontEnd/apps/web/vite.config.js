import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        // React plugin enables Fast Refresh for instant HMR during development.
        react(),
    ],
    resolve: {
        alias: {
            // '@/' maps to src/ so all imports are absolute and refactor-safe.
            // Example: import { useAuth } from '@/shared/hooks/useAuth'
            '@': path.resolve(__dirname, './src'),
        },
        // Prevent duplicate React copies (breaks react-router hooks in Docker + pnpm).
        dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom'],
    },
    optimizeDeps: {
        include: ['react', 'react-dom', 'react-router', 'react-router/dom', 'react-router-dom', 'react/jsx-runtime'],
    },
    server: {
        port: 3000,
        host: '0.0.0.0',
        allowedHosts: ['localhost', '127.0.0.1', '.localhost'],
        // Proxy API calls to the .NET backend during development.
        // This avoids CORS issues without changing browser origin.
        proxy: {
            '/api': {
                target: process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
                changeOrigin: true,
            },
            '/connect': {
                // OpenIddict token endpoint lives at /connect/token (not under /api/).
                target: process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: true,
        // Split vendor chunks for better long-term caching.
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ['react', 'react-dom'],
                    router: ['react-router-dom'],
                    query: ['@tanstack/react-query'],
                    // CoreUI is the CSS library (compiled via SCSS); only the JS icon
                    // package is chunked here.  Plain bootstrap was removed in favour
                    // of @coreui/coreui.
                    ui: ['react-bootstrap'],
                    coreui: ['@coreui/icons-react'],
                },
            },
        },
    },
});
