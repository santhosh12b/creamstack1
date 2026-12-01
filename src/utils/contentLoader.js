/**
 * Zero-database Markdown content loader for Blog posts and Newsletter issues.
 * Uses Vite's import.meta.glob to bundle .md files at build time.
 */

const blogFiles = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const newsletterFiles = import.meta.glob('../content/newsletters/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/**
 * Parse YAML-style frontmatter and Markdown body from a raw .md string.
 */
export function parseFrontmatter(raw, fallbackSlug = '') {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return {
      data: { slug: fallbackSlug, title: fallbackSlug },
      content: normalized,
    };
  }

  const frontmatterBlock = match[1];
  const content = match[2].trim();
  const data = {};

  for (const line of frontmatterBlock.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;

    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();

    // Strip surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else if (value.startsWith('[') && value.endsWith(']')) {
      // Parse inline array e.g. [LinkedIn, Outreach]
      value = value
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }

    data[key] = value;
  }

  if (!data.slug) {
    data.slug = fallbackSlug;
  }

  return { data, content };
}

function estimateReadTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function loadCollection(globMap) {
  const items = Object.entries(globMap).map(([filepath, raw]) => {
    const filename = filepath.split('/').pop() || '';
    const fallbackSlug = filename.replace(/\.md$/i, '');
    const { data, content } = parseFrontmatter(raw, fallbackSlug);

    return {
      slug: data.slug || fallbackSlug,
      title: data.title || 'Untitled',
      date: data.date || '2026-01-01',
      category: data.category || 'General',
      excerpt: data.excerpt || '',
      author: data.author || 'Creamstack Team',
      readTime: data.readTime || estimateReadTime(content),
      issue: data.issue || '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      content,
    };
  });

  return items.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function getAllBlogPosts() {
  return loadCollection(blogFiles);
}

export function getBlogPostBySlug(slug) {
  return getAllBlogPosts().find((post) => post.slug === slug) || null;
}

export function getAllNewsletters() {
  return loadCollection(newsletterFiles);
}

export function getNewsletterBySlug(slug) {
  return getAllNewsletters().find((issue) => issue.slug === slug) || null;
}

