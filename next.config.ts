import {testLoginEnabled, usesDevelopmentServices} from "./lib/api/environment";
import type { NextConfig } from "next";
if(process.env.NODE_ENV==='production'&&process.env.NEXT_PUBLIC_USE_MOCKS==='1'&&!usesDevelopmentServices("production",process.env.NEXT_PUBLIC_USE_MOCKS,process.env.NEXT_PUBLIC_FLURZI_CHANNEL)){
 throw new Error('Mock services require an explicit preview build. Clear NEXT_PUBLIC_USE_MOCKS for a release.');
}
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", port: "", pathname: "/t/p/**", search: "" }] },
  ...(process.env.CODEX_PREVIEW_HOST ? {allowedDevOrigins: [process.env.CODEX_PREVIEW_HOST, "127.0.0.1"]} : {}),
  headers() {
    return [
      {
        source: "/downloads/Flurzi-Cinema-Android-Full-Design-Polish-Prompt.md",
        headers: [
          { key: "Content-Disposition", value: 'attachment; filename="Flurzi-Cinema-Android-Full-Design-Polish-Prompt.md"' },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
  redirects() {
    const discoveryOnly = !process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_USE_MOCKS !== "1";
    const guestRoutes = [
      { source: "/browse/movies", destination: "/movies" },
      { source: "/browse/series", destination: "/series" },
      { source: "/browse/my-list", destination: "/explore?saved=1" },
      { source: "/browse/my-cinema", destination: "/explore?saved=1" },
      { source: "/browse", destination: "/" },
      { source: "/browse/:path*", destination: "/explore" },
    ];
    return [
      ...(testLoginEnabled ? [
        { source: "/signup", destination: "/login" },
        { source: "/profiles/:action(new|manage)", destination: "/profiles" },
      ] : []),
      ...(discoveryOnly ? guestRoutes : []),
      { source: "/register", destination: "/signup" },
      { source: "/pricing", destination: "/premium" },
      { source: "/subscribe", destination: "/premium" },
      { source: "/account/subscription", destination: "/account/billing" },
      { source: "/account/subscription/change", destination: "/account/billing/change" },
      { source: "/home", destination: "/browse" },
      { source: "/discover", destination: "/browse/discover" },
      { source: "/discover/genre/:slug", destination: "/browse/discover/genre/:slug" },
      { source: "/search", destination: "/browse/search" },
      { source: "/spotlight", destination: "/browse/spotlight" },
      { source: "/title/:id", destination: "/browse/title/:id" },
      { source: "/my-cinema", destination: "/browse/my-cinema" },
      { source: "/junior", destination: "/browse/junior" },
      { source: "/notifications", destination: "/account/notifications" },
      { source: "/settings/parental", destination: "/account/parental" },
      { source: "/settings/privacy", destination: "/account/privacy" },
      { source: "/settings/profile", destination: "/profiles/manage" },
      { source: "/reset-password/:token", destination: "/reset-password?token=:token" },
    ].map(route => ({ ...route, permanent: false }));
  },
  // Missing values must also fold to a literal so release bundles omit preview tools.
  env: { NEXT_PUBLIC_USE_MOCKS: process.env.NEXT_PUBLIC_USE_MOCKS || "0" },
  poweredByHeader: false, devIndicators: false, productionBrowserSourceMaps: false, experimental: { serverSourceMaps: false, turbopackSourceMaps: process.env.NODE_ENV !== "production" } };
export default nextConfig;
