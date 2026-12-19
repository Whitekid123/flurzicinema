import {usesDevelopmentServices} from "./lib/api/environment";
import type { NextConfig } from "next";
if(process.env.NODE_ENV==='production'&&process.env.NEXT_PUBLIC_USE_MOCKS==='1'&&!usesDevelopmentServices("production",process.env.NEXT_PUBLIC_USE_MOCKS,process.env.NEXT_PUBLIC_FLURZI_CHANNEL)){
 throw new Error('Mock services require an explicit preview build. Clear NEXT_PUBLIC_USE_MOCKS for a release.');
}
const nextConfig: NextConfig = {
  ...(process.env.CODEX_PREVIEW_HOST ? {allowedDevOrigins: [process.env.CODEX_PREVIEW_HOST, "127.0.0.1"]} : {}),
  // Missing values must also fold to a literal so release bundles omit preview tools.
  env: { NEXT_PUBLIC_USE_MOCKS: process.env.NEXT_PUBLIC_USE_MOCKS || "0" },
  poweredByHeader: false, devIndicators: false, productionBrowserSourceMaps: false, experimental: { serverSourceMaps: false, turbopackSourceMaps: process.env.NODE_ENV !== "production" } };
export default nextConfig;
