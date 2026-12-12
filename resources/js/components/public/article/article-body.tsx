import { Breadcrumb } from '@/components/public/breadcrumb';
import { ArticleDocumentView } from '@/components/public/article/article-document';
import { articlesBreadcrumbRoot } from '@/components/public/article/article-detail-parts';
import { formatArticleDate } from '@/components/public/article/article-presentation';
import type { ArticleDetailData } from '@/components/public/content-types';
import { samplePhoto } from '@/components/public/placeholder-photo';

/** "Tim DikaFarm · 5 menit baca · 2 Desember 2026"; parts that are unknown are left out. */
function articleMeta(article: ArticleDetailData): string {
    return [
        article.authorName,
        `${article.readingMinutes} menit baca`,
        article.publishedOn ? formatArticleDate(article.publishedOn) : null,
    ]
        .filter(Boolean)
        .join(' · ');
}

/**
 * Reading column (720 px, centered): breadcrumb, category overline, h1, metadata
 * line, 720 × 200 cover (radius 24, the placeholder photo without a cover) and
 * the stored document rendered by `ArticleDocumentView`; nothing is injected as HTML.
 */
export function ArticleBody({ article }: { article: ArticleDetailData }) {
    return (
        <article aria-labelledby="article-title" className="layout-container">
            <div className="mx-auto max-w-180 pt-5 pb-10">
                <Breadcrumb
                    items={[
                        articlesBreadcrumbRoot(),
                        { label: article.category },
                    ]}
                />
                <p className="mt-3 text-overline text-leaf uppercase">
                    {article.category}
                </p>
                <h1
                    id="article-title"
                    className="mt-3 text-title-mobile text-content lg:text-h1"
                >
                    {article.title}
                </h1>
                <p className="mt-3 text-caption text-content-muted">
                    {articleMeta(article)}
                </p>
                <img
                    src={article.coverUrl ?? samplePhoto}
                    alt=""
                    className="mt-3 h-50 w-full rounded-hero object-cover"
                />
                <ArticleDocumentView body={article.body} />
            </div>
        </article>
    );
}
