import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TryGC Client Performance Intelligence',
    short_name: 'TryGC Reports',
    description: 'MJS Group × TryGC client performance intelligence reporting platform.',
    start_url: '/',
    display: 'standalone',
    background_color: '#13101B',
    theme_color: '#13101B',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
