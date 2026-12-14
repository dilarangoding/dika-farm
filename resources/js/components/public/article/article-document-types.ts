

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
