import type { ArticleDocument } from '@/components/public/article/article-document-types';

export type ArticleStatusKey = 'draft' | 'published';

export const articleStatusLabels = {
    draft: 'Draf',
    published: 'Terbit',
} as const satisfies Record<ArticleStatusKey, string>;

export type AdminArticleRow = {
    id: number;
    title: string;
    category: string;
    status: ArticleStatusKey;

    publishedOn: string | null;
    coverUrl: string | null;
};

export type AdminArticleCounts = {
    semua: number;
    published: number;
    draft: number;
};

export type AdminArticle = {
    id: number;
    title: string;
    category: string;
    summary: string;
    body: ArticleDocument;
    coverUrl: string | null;
    publishedOn: string | null;
    isFeatured: boolean;
    promotedProductId: number | null;
    status: ArticleStatusKey;
};

export type ArticleProductOption = { id: number; name: string };
