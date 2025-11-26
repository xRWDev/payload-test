import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig = withPayload({
  experimental: {
    serverActions: {
      allowedOrigins: [
        'localhost:3000',
        '127.0.0.1:3000',
        process.env.NEXT_PUBLIC_SERVER_URL?.replace(/^https?:\/\//, '')
      ].filter(Boolean)
    }
  }
})

export default nextConfig
