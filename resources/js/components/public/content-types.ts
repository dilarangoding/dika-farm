import type { ArticleDocument } from '@/components/public/article/article-document-types';
import type { ProductCardData } from '@/types/domain';

export type ArticleCardData = {
    id: number;
    slug: string;
    title: string;
    category: string;
    summary: string;
    coverUrl: string | null;

    publishedOn: string | null;
};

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
