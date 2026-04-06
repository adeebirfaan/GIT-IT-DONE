import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow all local dev origins or specifically the IP address blocking the requests.
  async headers() {
      return [
          {
              source: "/_next/(.*)",
              headers: [
                  { key: "Access-Control-Allow-Origin", value: "*" }
              ]
          }
      ];
  },
  // In Next.js 15+ using App Router, dev server settings can be passed in experimental or directly sometimes.
  // Next docs suggest `allowedDevOrigins` goes here or in turbo if reported.
  // But let's try the direct property if it exists in Next 15's types or silently ignore:
  // "Blocked cross-origin request... Read more: https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins"
  // According to the error URL, the config is `allowedDevOrigins: ['192.168.56.1', 'localhost']` inside nextConfig.
  
  // Actually, wait, it's just a top level config property in Next +16!
  // @ts-ignore - we ignore ts error in case Next type definitions in node_modules aren't caught up.
  allowedDevOrigins: ['192.168.56.1', 'localhost', '127.0.0.1'],
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
