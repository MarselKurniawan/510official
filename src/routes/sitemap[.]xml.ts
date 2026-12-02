import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { SITE_URL } from "@/lib/seo";

const BASE_URL = SITE_URL;

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/shop-all", changefreq: "weekly", priority: "0.8" },
        ];

        // Public reads only; errors must not produce a silently incomplete sitemap.
        const databaseUrl = import.meta.env['VITE_SUPABASE_URL'] || process.env['SUPABASE_URL'];
        const publishableKey = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_PUBLISHABLE_KEY'];
        if (!databaseUrl || !publishableKey) return new Response('Sitemap temporarily unavailable', { status: 503 });
        const pageSize = 500;
        for (let offset = 0; ; offset += pageSize) {
          const endpoint = new URL('/rest/v1/press', databaseUrl);
          endpoint.search = new URLSearchParams({ select: 'id', order: 'id.asc', limit: String(pageSize), offset: String(offset) }).toString();
          const response = await fetch(endpoint, { headers: { apikey: publishableKey } });
          if (!response.ok) return new Response('Sitemap temporarily unavailable', { status: 503 });
          const rows: unknown = await response.json();
          if (!Array.isArray(rows) || rows.some((row) => typeof row !== 'object' || row === null || !('id' in row) || typeof row.id !== 'string')) {
            return new Response('Sitemap temporarily unavailable', { status: 503 });
          }
          for (const row of rows) {
            entries.push({ path: `/press/${encodeURIComponent(row.id)}`, changefreq: 'monthly', priority: '0.6' });
          }
          if (rows.length < pageSize) break;
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
