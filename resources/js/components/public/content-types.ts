import type { ArticleDocument } from '@/components/public/article/article-document-types';
import type { ProductCardData } from '@/types/domain';

/** Article teaser served by the public pages (`ArticleController::card`). */
export type ArticleCardData = {
    id: number;
    slug: string;
    title: string;
    category: string;
    summary: string;
    coverUrl: string | null;
    /** `YYYY-MM-DD`. */
    publishedOn: string | null;
};

/** Article of the "Baca artikel" page. */
export type ArticleDetailData = ArticleCardData & {
    authorName: string | null;
    readingMinutes: number;
    body: ArticleDocument;
    product: ProductCardData | null;
};

export type TestimonialData = {
    id: number;
    name: string;
    descriptor: string | null;
    quote: string;
};

export type PublicGalleryPhoto = {
    id: number;
    url: string | null;
    caption: string;
    category: string;
};
