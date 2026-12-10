import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvExists = fs.existsSync(path.resolve(__dirname, '.env'));
const srcEnvExists = fs.existsSync(path.resolve(__dirname, 'src/.env'));
const envDir = !rootEnvExists && srcEnvExists ? 'src' : '.';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  envDir,
});
