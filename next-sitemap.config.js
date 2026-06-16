/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://texasattorneyfinder.com",
  generateRobotsTxt: false,
  generateIndexSitemap: false,
  outDir: "./public",
  exclude: ["/admin", "/admin/*", "/api/*"],
  changefreq: "weekly",
  priority: 0.7,
  sitemapSize: 5000,
  transform: async (_config, path) => {
    if (path === "/") {
      return { loc: path, changefreq: "daily", priority: 1.0, lastmod: new Date().toISOString() };
    }
    if (path === "/attorneys") {
      return { loc: path, changefreq: "daily", priority: 0.9, lastmod: new Date().toISOString() };
    }
    if (path.startsWith("/listing/")) {
      return { loc: path, changefreq: "weekly", priority: 0.8, lastmod: new Date().toISOString() };
    }
    if (path.startsWith("/city/") || path.startsWith("/category/")) {
      return { loc: path, changefreq: "weekly", priority: 0.85, lastmod: new Date().toISOString() };
    }
    return {
      loc: path,
      changefreq: "monthly",
      priority: 0.5,
      lastmod: new Date().toISOString(),
    };
  },
};
