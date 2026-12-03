import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  devIndicators: false, // the dev badge would cover the Home tab
  // Next doesn't always see that a page needs Prisma's query engine (e.g. sign-in, through
  // next-auth), so on Vercel the database calls failed there. Ship it with every route.
  experimental: {
    // Keep pages you've just seen in the browser for a while, so going back to one is instant.
    // Anything that changes data calls revalidatePath, which throws these away straight after.
    staleTimes: { dynamic: 30, static: 180 },
  },
  outputFileTracingIncludes: {
    "/**": ["./generated/prisma/*.node", "./generated/prisma/schema.prisma"],
  },
};

export default config;
