import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  devIndicators: false, // the dev badge would cover the Home tab
  // Next doesn't always see that a page needs Prisma's query engine (e.g. sign-in, through
  // next-auth), so on Vercel the database calls failed there. Ship it with every route.
  outputFileTracingIncludes: {
    "/**": ["./generated/prisma/*.node", "./generated/prisma/schema.prisma"],
  },
};

export default config;
