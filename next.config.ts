import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3100",
        pathname: "/api/upload/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3100",
        pathname: "/upload/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3100",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
