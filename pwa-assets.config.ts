import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// `npm run icons` regenerates the PNG app icons from public/logo.svg.
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#FF8A3D' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#FF8A3D' } },
  },
  images: ['public/logo.svg'],
});
