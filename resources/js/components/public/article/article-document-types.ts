/**
 * Stored article body (ProseMirror-style JSON, whitelisted by
 * `App\Support\ArticleDocument`): paragraph, heading level 2, bulletList,
 * orderedList, listItem, blockquote and image, with bold and italic marks.
 * The server adds `attrs.src` (display URL) to image nodes when serving.
 */
export type ArticleMark = { type: string };

export type ArticleNode = {
    type: string;
    attrs?: {
        level?: number;
        path?: string;
        alt?: string | null;
        src?: string | null;
    };
    content?: ArticleNode[];
    text?: string;
    marks?: ArticleMark[];
};

export type ArticleDocument = {
    type: 'doc';
    content?: ArticleNode[];
};
