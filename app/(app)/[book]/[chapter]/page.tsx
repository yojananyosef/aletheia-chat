import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BIBLE_BOOKS } from '../../../../src/constants/books';
import { SITE_URL } from '../../../../src/constants/site';
import { chaptersFromFs } from '../../../../src/core/services/catalogFs';
import { loadChapterStatic } from '../../../../src/core/services/bibleServer';
import { ChapterPrerender } from '../../../../src/components/chat/ChapterPrerender';
import { ChapterPrerenderGate } from '../../../../src/components/chat/ChapterPrerenderGate';
import { ChatView } from '../../../../src/views/ChatView';

export const dynamicParams = false;

export function generateStaticParams() {
    const fromFs = chaptersFromFs();
    if (fromFs.length > 0) return fromFs;
    return BIBLE_BOOKS.flatMap((book) =>
        book.availableChapters.map((chapter) => ({
            book: book.id,
            chapter: String(chapter),
        }))
    );
}

export async function generateMetadata(
    { params }: { params: Promise<{ book: string; chapter: string }> }
): Promise<Metadata> {
    const { book, chapter } = await params;
    const config = BIBLE_BOOKS.find((b) => b.id === book);
    const title = `${config?.name ?? 'Capítulo'} ${chapter}`;
    // El title.template del root layout añade «| Aletheia Chat».
    return {
        title: config ? title : 'Capítulo no encontrado',
        description: config?.description,
        alternates: {
            canonical: `${SITE_URL}/${book}/${chapter}/`,
        },
        openGraph: {
            type: 'website',
            locale: 'es_ES',
            url: `${SITE_URL}/${book}/${chapter}/`,
            siteName: 'Aletheia Chat',
            title,
            description: config?.description,
            images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1200, height: 630, alt: 'Aletheia Chat' }],
        },
    };
}

export default async function BookChapterPage(
    { params }: { params: Promise<{ book: string; chapter: string }> }
) {
    const { book, chapter } = await params;
    const chapterNumber = Number(chapter);
    const config = BIBLE_BOOKS.find((b) => b.id === book);

    const fsParams = chaptersFromFs();
    const existsOnFs = fsParams.some((p) => p.book === book && p.chapter === String(chapterNumber));
    const listedInCatalog = !!config && config.availableChapters.includes(chapterNumber);

    if (!config || !Number.isFinite(chapterNumber) || (!existsOnFs && !listedInCatalog)) {
        notFound();
    }

    // Texto bíblico en el HTML prerenderizado (SEO / sin JS). Si el FS no es
    // legible (sandbox), la isla client lo carga por fetch como antes.
    const staticChapter = loadChapterStatic(book, chapterNumber);

    return (
        <>
            {staticChapter && (
                <ChapterPrerenderGate>
                    <ChapterPrerender data={staticChapter} bookName={config.name} />
                </ChapterPrerenderGate>
            )}
            <ChatView
                key={`${book}:${chapterNumber}`}
                bookId={book}
                chapter={chapterNumber}
                initialData={staticChapter ?? undefined}
            />
        </>
    );
}
