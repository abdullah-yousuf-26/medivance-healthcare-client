import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiUrl}/api/auth/:path*`,
      },
      {
        source: "/api/appointments/:path*",
        destination: `${apiUrl}/api/appointments/:path*`,
      },
      {
        source: "/api/payments/:path*",
        destination: `${apiUrl}/api/payments/:path*`,
      },
      {
        source: "/api/patient/:path*",
        destination: `${apiUrl}/api/patient/:path*`,
      },
      {
        source: "/api/operator/:path*",
        destination: `${apiUrl}/api/operator/:path*`,
      },
      {
        source: "/api/analytics/:path*",
        destination: `${apiUrl}/api/analytics/:path*`,
      },
      {
        source: "/api/admin/:path*",
        destination: `${apiUrl}/api/admin/:path*`,
      },
      {
        source: "/api/health-assistant",
        destination: `${apiUrl}/api/health-assistant`,
      },
      {
        source: "/api/profile/:path*",
        destination: `${apiUrl}/api/profile/:path*`,
      },
      {
        source: "/api/support",
        destination: `${apiUrl}/api/support`,
      },
    ];
  },
};

export default nextConfig;
