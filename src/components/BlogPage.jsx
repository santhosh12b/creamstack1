import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllBlogPosts } from '../utils/contentLoader';
import CTASection from './CTASection';

const BlogPage = ({ onNavigate }) => {
  const posts = useMemo(() => getAllBlogPosts(), []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.category === selectedCategory;
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery]);

  return (
    <div className="bg-white min-h-screen pt-12 sm:pt-20 pb-0">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl mb-16 sm:mb-24">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-primary font-bold text-xs uppercase tracking-wider mb-4 border border-blue-100">
            Creamstack Blog
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Playbooks for Modern <span className="text-primary">Outbound Teams</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed mb-6">
            Practical guides on LinkedIn outreach, lead enrichment, deliverability, and scaling B2B conversations.
          </p>
          <Link
            to="/newsletter"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
          >
            <span>Browse Creamstack Newsletter Issues</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Search & Category Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Posts Grid */}
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 px-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
            <p className="text-slate-600 font-semibold mb-2">No articles match your filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-sm font-bold text-primary hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredPosts.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl border border-slate-200 bg-white hover:border-primary/40 hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold border border-blue-100">
                      {post.category}
                    </span>
                    <span className="text-xs font-medium text-slate-400">{post.readTime}</span>
                  </div>

                  <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-primary transition-colors mb-3 leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-5">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>{post.date}</span>
                  <span className="text-primary font-bold group-hover:translate-x-0.5 transition-transform">
                    Read more &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <CTASection onNavigate={onNavigate} />
    </div>
  );
};

export default BlogPage;

