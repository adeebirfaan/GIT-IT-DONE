import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export",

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

    // @ts-ignore
    allowedDevOrigins: ["192.168.56.1", "localhost", "127.0.0.1"],
};

export default nextConfig;