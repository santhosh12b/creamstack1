import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAllBlogPosts, getBlogPostBySlug } from '../utils/contentLoader';
import MarkdownRenderer from './MarkdownRenderer';
import CTASection from './CTASection';

const BlogPostPage = ({ onNavigate }) => {
  const { slug } = useParams();
  const post = useMemo(() => getBlogPostBySlug(slug), [slug]);
  const relatedPosts = useMemo(
    () => getAllBlogPosts().filter((p) => p.slug !== slug).slice(0, 2),
    [slug]
  );

  if (!post) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-black text-slate-900 mb-3">Article not found</h1>
        <p className="text-slate-500 mb-6">
          The blog post you are looking for does not exist or may have been moved.
        </p>
        <Link
          to="/blog"
          className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-hover transition-colors"
        >
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-10 sm:pt-16 pb-0">
      <article className="container mx-auto px-4 sm:px-6 max-w-3xl mb-16 sm:mb-24">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-primary transition-colors mb-8"
        >
          <span aria-hidden="true">&larr;</span>
          <span>All Articles</span>
        </Link>

        <header className="mb-10 pb-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold border border-blue-100">
              {post.category}
            </span>
            <span className="text-xs font-medium text-slate-400">{post.date}</span>
            <span className="text-xs font-medium text-slate-400">&bull;</span>
            <span className="text-xs font-medium text-slate-400">{post.readTime}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-black text-slate-900 tracking-tight leading-tight mb-4">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg text-slate-500 leading-relaxed font-medium mb-4">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="text-sm font-semibold text-slate-700">By {post.author}</span>
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        <MarkdownRenderer content={post.content} />

        {relatedPosts.length > 0 && (
          <section className="mt-16 pt-10 border-t border-slate-200">
            <h3 className="text-xl font-extrabold text-slate-900 mb-6">More from Creamstack</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedPosts.map((item) => (
                <Link
                  key={item.slug}
                  to={`/blog/${item.slug}`}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-primary/40 hover:shadow-md transition-all"
                >
                  <span className="text-xs font-bold text-primary">{item.category}</span>
                  <h4 className="text-base font-bold text-slate-900 mt-1.5 mb-2 line-clamp-2">
                    {item.title}
                  </h4>
                  <span className="text-xs text-slate-400">{item.readTime}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <CTASection onNavigate={onNavigate} />
    </div>
  );
};

export default BlogPostPage;

