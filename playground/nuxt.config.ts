import Aura from '@primeuix/themes/aura';

export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '../src/module'],

  devtools: { enabled: true },

  primevue: {
    options: {
      ripple: true,
      theme: {
        preset: Aura,
        options: {
          cssLayer: {
            name: 'primevue',
            order: 'tailwind-base, primevue, tailwind-utilities',
          },
          darkModeSelector: 'dark',
        },
      },
    },
  },

  tailwindcss: {
    config: '~~/tailwind.config.js',
    cssPath: '~/assets/tailwind.css',
  },
});
