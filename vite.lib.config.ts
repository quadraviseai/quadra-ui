import { defineConfig } from 'vite';
export default defineConfig({ build: { outDir: 'dist-lib', lib: { entry: 'src/lib/index.tsx', formats: ['es'], fileName: 'index' }, rollupOptions: { external: ['react', 'react/jsx-runtime', 'react-dom', 'lucide-react', '@radix-ui/react-select', '@floating-ui/react-dom'], output: { banner: '"use client";' } } } });
