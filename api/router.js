{
  "rewrites": [
    {
      "source": "/api/session",
      "destination": "/api/session.js"
    },
    {
      "source": "/api/:path*",
      "destination": "/api/router.js"
    }
  ]
}
