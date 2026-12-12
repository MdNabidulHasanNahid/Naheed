/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://naheed.com.bd",
  generateRobotsTxt: true,
  exclude: ["/admin/*", "/account/*"],
  robotsTxtOptions: {
    policies: [
      { userAgent: "*", allow: "/" },
      { userAgent: "*", disallow: ["/admin", "/account"] },
    ],
  },
};
