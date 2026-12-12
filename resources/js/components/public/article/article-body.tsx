import { Breadcrumb } from '@/components/public/breadcrumb';
import { articlesBreadcrumbRoot } from '@/components/public/article/article-detail-parts';
import type { ArticleBlock, ArticleDetailContent } from '@/components/public/article/article-detail-content';
import type { SampleArticle } from '@/components/public/sample-articles';
import { samplePhoto } from '@/components/public/sample-products';

function Block({ block }: { block: ArticleBlock }) {
    switch (block.kind) {
        case 'lead':
            return <p className="text-body text-content lg:text-body-lg">{block.text}</p>;
        case 'heading':
            return <h2 className="mt-2 text-section-mobile text-content lg:text-h2">{block.text}</h2>;
        case 'paragraph':
            return <p className="text-body text-content-muted lg:text-body-lg">{block.text}</p>;
        case 'steps':
            return (
                <section className="rounded-card bg-surface-soft p-5">
                    <h3 className="text-label text-forest lg:text-h3">{block.title}</h3>
                    <ol className="mt-3 list-inside list-decimal text-caption text-content lg:text-body">
                        {block.items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ol>
                </section>
            );
    }
}

/**
 * Reading column (720 px, centered): breadcrumb, category overline, h1, metadata
 * line, 720 × 200 cover (radius 24) and the body blocks (16 px rhythm). Body
 * text is rendered from typed data as paragraphs, headings and an ordered
 * list; nothing is injected as HTML.
 */
export function ArticleBody({ article, detail }: { article: SampleArticle; detail: ArticleDetailContent }) {
    return (
        <article aria-labelledby="article-title" className="layout-container">
            <div className="mx-auto max-w-180 pt-5 pb-10">
                <Breadcrumb items={[articlesBreadcrumbRoot(), { label: article.category }]} />
                <p className="mt-3 text-overline text-leaf uppercase">{article.category}</p>
                <h1 id="article-title" className="mt-3 text-title-mobile text-content lg:text-h1">{article.title}</h1>
                {detail.meta ? <p className="mt-3 text-caption text-content-muted">{detail.meta}</p> : null}
                <img src={samplePhoto} alt="" className="mt-3 h-50 w-full rounded-hero object-cover" />
                <div className="mt-4 flex flex-col gap-4">
                    {detail.blocks.map((block, index) => (
                        <Block key={index} block={block} />
                    ))}
                </div>
            </div>
        </article>
    );
}
