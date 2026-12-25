/** @type {import('next').NextConfig} */
export default {
  async redirects() {
    return [
      { source: "/about", destination: "/notation", permanent: false },
      { source: "/archive", destination: "/", permanent: false },
      { source: "/post/:slug*", destination: "/", permanent: false },
      { source: "/author/:slug*", destination: "/", permanent: false },
      { source: "/contact", destination: "/", permanent: false }
    ];
  }
};
