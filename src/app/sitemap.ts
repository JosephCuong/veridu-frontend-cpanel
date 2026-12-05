import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabaseClient';
import { getCanonicalBookSlug } from '@/lib/bibleData';
import { slugify } from '@/lib/slugHelper';

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.cruxveritatis.org';

  // 1. Static Core Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/thu-vien`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/thu-vien/sach`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/thu-vien/tai-lieu`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kinh-thanh`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly/doc/loi-mo-dau`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/giao-ly/doc/phan-1`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly/doc/phan-2`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly/doc/phan-3`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly/doc/phan-4`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/giao-ly/the-lat`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/khoa-hoc`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/ban-do`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/lich-su`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/nhan-vat`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/quiz`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/game`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/game/hanh-trinh-dat-hua`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/game/trieu-phu-duc-tin`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/sach-tranh`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/thanh-nhac`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/ung-dung`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/ung-dung/huong-dan`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/tac-gia`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/dong-gop`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/noi-dung-can-thiet`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.65,
    },
    {
      url: `${baseUrl}/huong-dan-viet-bai`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/dieu-khoan-tac-gia`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/dieu-khoan-su-dung`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/chinh-sach-bao-mat`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    }
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    // 2. Dynamic Articles (Short SEO URLs)
    const { data: posts } = await supabase
      .from('posts')
      .select('slug, title_en, updated_at, created_at')
      .eq('status', 'published');

    if (posts) {
      posts.forEach((post) => {
                dynamicRoutes.push({
          url: `${baseUrl}/${post.slug}`,
          lastModified: new Date(post.updated_at || post.created_at || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.8,
        });

        // Dual-Slug SEO: Add English canonical URL to sitemap if title_en exists
        if (post.title_en && typeof post.title_en === 'string' && post.title_en.trim()) {
          const enSlug = slugify(post.title_en);
          if (enSlug) {
            dynamicRoutes.push({
              url: `${baseUrl}/en/${enSlug}`,
              lastModified: new Date(post.updated_at || post.created_at || Date.now()),
              changeFrequency: 'weekly',
              priority: 0.85,
            });
          }
        }
      });
    }

    // 3. Dynamic Storybooks
    const { data: storybooks } = await supabase
      .from('storybooks')
      .select('slug, updated_at, created_at')
      .eq('status', 'published');

    if (storybooks) {
      storybooks.forEach((sb) => {
        dynamicRoutes.push({
          url: `${baseUrl}/sach-tranh/${sb.slug}`,
          lastModified: new Date(sb.updated_at || sb.created_at || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      });
    }

    // 4. Dynamic Characters
    const { data: characters } = await supabase
      .from('characters')
      .select('slug, updated_at, created_at');

    if (characters) {
      characters.forEach((char) => {
        dynamicRoutes.push({
          url: `${baseUrl}/nhan-vat/${char.slug}`,
          lastModified: new Date(char.updated_at || char.created_at || Date.now()),
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      });
    }

    // 5. Dynamic Courses
    const { data: courses } = await supabase
      .from('courses')
      .select('slug, updated_at, created_at')
      .eq('published', true);

    if (courses) {
      courses.forEach((c) => {
        dynamicRoutes.push({
          url: `${baseUrl}/khoa-hoc/${c.slug}`,
          lastModified: new Date(c.updated_at || c.created_at || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      });
    }

    // 6. Dynamic Library Items (Books & Docs)
    const { data: libraryItems } = await supabase
      .from('library_items')
      .select('slug, item_type, updated_at, created_at');

    if (libraryItems) {
      libraryItems.forEach((item) => {
        const pathPrefix = (item.item_type === 'book' || item.item_type === 'sach') ? 'sach' : 'tai-lieu';
        dynamicRoutes.push({
          url: `${baseUrl}/thu-vien/${pathPrefix}/${item.slug}`,
          lastModified: new Date(item.updated_at || item.created_at || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      });
    }

    // 7. Dynamic Sacred Music (Thư Viện Thánh Nhạc)
    const { data: sacredMusicItems } = await supabase
      .from('sacred_music')
      .select('slug, updated_at, created_at')
      .eq('status', 'published');

    if (sacredMusicItems) {
      sacredMusicItems.forEach((song) => {
        dynamicRoutes.push({
          url: `${baseUrl}/thanh-nhac/${song.slug}`,
          lastModified: new Date(song.updated_at || song.created_at || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      });
    }

    // 8. Dynamic Catholic Bible Books (73 Sách Kinh Thánh)
    const { data: bibleBooks } = await supabase
      .from('bible_books')
      .select('code, name, chapters_count')
      .order('order_index', { ascending: true });

    if (bibleBooks) {
      const seenBookSlugs = new Set<string>();
      bibleBooks.forEach((b) => {
        const rawCode = (b.code || '').toLowerCase();
        const bookSlug = getCanonicalBookSlug(rawCode) || rawCode;
        if (bookSlug && !seenBookSlugs.has(bookSlug)) {
          seenBookSlugs.add(bookSlug);
          dynamicRoutes.push({
            url: `${baseUrl}/kinh-thanh/${bookSlug}/1`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.85,
          });
        }
      });
    }

  } catch (error) {
    console.error('Error generating dynamic sitemap:', error);
  }

  return [...staticRoutes, ...dynamicRoutes];
}
