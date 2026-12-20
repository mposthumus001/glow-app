import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/calm/audio/*": ["./audio/quiet-hours/*.enc"],
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: process.env.SENTRY_TUNNEL_ROUTE ?? "/monitoring",
  disableLogger: true,
  automaticVercelMonitors: Boolean(process.env.SENTRY_AUTH_TOKEN),
});
