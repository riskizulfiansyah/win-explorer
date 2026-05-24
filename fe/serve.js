Bun.serve({
  port: 80,
  async fetch(req) {
    const url = new URL(req.url)
    let path = url.pathname === '/' ? '/index.html' : url.pathname
    const file = Bun.file('dist' + path)
    return (await file.exists()) ? new Response(file) : new Response('Not Found', { status: 404 })
  }
})
