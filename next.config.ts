import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["sharp"],
  async redirects() {
    return [
      {
        source: "/uslugi",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/markizy-dlya-kafe-i-restoranov-chastnyh-domov",
        destination: "/catalog/markizy",
        permanent: true,
      },
      {
        source: "/pergoly-dlya-kafe-i-restoranov-chastnyh-domov",
        destination: "/catalog/pergoly",
        permanent: true,
      },
      {
        source: "/gilotinnoe-osteklenie",
        destination: "/catalog/gilotinnoe-osteklenie",
        permanent: true,
      },
      {
        source: "/razdvizhnoe-osteklenie",
        destination: "/catalog/razdvizhnoe-osteklenie",
        permanent: true,
      },
      {
        source: "/avtomatika-dvigateli-somfy",
        destination: "/catalog/avtomatika-somfy",
        permanent: true,
      },
      {
        source: "/vypolnennye-raboty",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/video-vypolnennyh-rabot",
        destination: "/projects?type=video",
        permanent: true,
      },
      {
        source: "/o-nas",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/montazh-pergol-i-markiz",
        destination: "/montazh",
        permanent: true,
      },
      {
        source: "/politika-konfidencialnosti",
        destination: "/privacy",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
