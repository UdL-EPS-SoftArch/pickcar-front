import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects() {
    return [
      // The template's registration page moved to /register (#14)
      { source: "/users/register", destination: "/register", permanent: true },
    ];
  },
};

export default nextConfig;
