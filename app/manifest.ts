import { MetadataRoute } from 'next';
import { withBase } from '../src/lib/base-path';

export const dynamic = 'force-static';


export default function manifest(): MetadataRoute.Manifest {
    return {
        id: withBase('/'),
        name: 'Aletheia Chat',
        short_name: 'Aletheia Chat',
        description: 'Experiencia bíblica conversacional e inmersiva',
        lang: 'es',
        dir: 'ltr',
        categories: ['books', 'education', 'lifestyle'],
        start_url: withBase('/'),
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#FFD600',
        icons: [
            {
                src: withBase('/icon-192.png'),
                sizes: '192x192',
                type: 'image/png',
            },
            {
                src: withBase('/icon-512.png'),
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any',
            },
            {
                src: withBase('/maskable-512.png'),
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
            },
        ],
    };
}
