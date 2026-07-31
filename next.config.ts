import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const makePreviewDevOrigins = [
  '*.figdev.systems', // Coder devbox proxy
  // makeproxy preview proxies (4-label hosts)
  '*.makeproxy-c.figma.site', // production
  '*.makeproxy-m.figma.site', // production
  '*.makeproxy-c.pung.site', // staging
  '*.makeproxy-m.pung.site', // staging
  '*.makeproxy-c.pung-sandbox.site', // devenv01
  '*.makeproxy-m.pung-sandbox.site', // devenv01
  '*.makeproxy-c.pung-devbox.site', // devbox
  '*.makeproxy-m.pung-devbox.site', // devbox
  '*.makeproxy-c.figma-gov.site', // gov
  '*.makeproxy-m.figma-gov.site', // gov
  // figmaiframepreview wrapper origin (3-label host)
  '*.figma.site', // production
  '*.pung.site', // staging
  '*.pung-sandbox.site', // devenv01
  '*.pung-devbox.site', // devbox
  '*.figma-gov.site', // gov
]

const makePreviewServerActionOrigins = [
  '*.figdev.systems', // Coder devbox proxy
  // Non-production makeproxy preview proxies (4-label hosts)
  '*.makeproxy-c.pung.site', // staging
  '*.makeproxy-m.pung.site', // staging
  '*.makeproxy-c.pung-sandbox.site', // devenv01
  '*.makeproxy-m.pung-sandbox.site', // devenv01
  '*.makeproxy-c.pung-devbox.site', // devbox
  '*.makeproxy-m.pung-devbox.site', // devbox
  // Non-production figmaiframepreview wrapper origins (3-label hosts)
  '*.pung.site', // staging
  '*.pung-sandbox.site', // devenv01
  '*.pung-devbox.site', // devbox
]

const nextConfig: NextConfig = {
  assetPrefix: process.env.FIGMA_PUBLIC_URL || '',
  output: 'standalone',
  // `next dev` serves the Make preview at a per-sandbox cross-origin host. Next
  // blocks its dev resources (`/_next/*`, HMR WebSocket, internal endpoints)
  // unless the origin is listed here, and a blocked HMR socket stalls Turbopack
  // so the Payload `/admin` panel renders blank in the preview iframe.
  // Dev-only - ignored by `next build`.
  //
  // Where these origins come from:
  //   - `*.figdev.systems` - Coder devbox proxy (services/coder/app/config.tf)
  //   - `*.makeproxy-{c,m}.<site domain>` - Nimbus CF/Modal sandbox proxies
  //     (services/nimbus/internal/provider/env.go:36-50, ORIGIN_HOST)
  //   - `*.<site domain>` - editor figmaiframepreview wrapper origin
  allowedDevOrigins: makePreviewDevOrigins,
  // Payload Admin uses Next Server Actions. In the Make preview proxy, the
  // browser origin is the figdev/makeproxy host while `x-forwarded-host` points
  // at the local dev server. This allowlist is used outside development too, so
  // keep it to non-production preview hosts instead of the full dev/HMR origin
  // list above.
  experimental: {
    serverActions: {
      allowedOrigins: makePreviewServerActionOrigins,
    },
  },
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.FIGMA_PUBLIC_URL || 'http://localhost:3000',
    // NOTE: Do not add FIGMA_OAUTH_CLIENT_SECRET, FIGMA_CONTENT_API_ACCESS_KEY,
    // or any other credential here. Values placed in `env` are inlined into
    // the JavaScript bundle by Next.js at build time and become readable by
    // anyone who can load the app's client assets. Server-side code
    // (payload.config.ts, route handlers, server components) can still read
    // these values from `process.env.*` without declaring them here. Only
    // public, non-secret values that explicitly need to be available in
    // browser code should be added - and those should use the `NEXT_PUBLIC_*`
    // naming convention.
    FIGMA_CONTENT_API_CONTENT_SYSTEM_ID: process.env.FIGMA_CONTENT_API_CONTENT_SYSTEM_ID,
    FIGMA_CONTENT_API_URL: process.env.FIGMA_CONTENT_API_URL,
    FIGMA_OAUTH_CLIENT_ID: process.env.FIGMA_OAUTH_CLIENT_ID,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
