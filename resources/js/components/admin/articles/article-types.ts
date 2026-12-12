import type { ArticleDocument } from '@/components/public/article/article-document-types';

/** Stable status keys of the backend (`ArticleStatus`); the labels stay in the frontend. */
export type ArticleStatusKey = 'draft' | 'published';

export const articleStatusLabels = {
    draft: 'Draf',
    published: 'Terbit',
} as const satisfies Record<ArticleStatusKey, string>;

/** Row of the Artikel listing (`admin/articles`). */
export type AdminArticleRow = {
    id: number;
    title: string;
    category: string;
    status: ArticleStatusKey;
    /** `YYYY-MM-DD`. */
    publishedOn: string | null;
    coverUrl: string | null;
};

export type AdminArticleCounts = {
    semua: number;
    published: number;
    draft: number;
};

/** Article of the editor (`admin/article-create`); the page prop is `null` when writing a new one. */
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
