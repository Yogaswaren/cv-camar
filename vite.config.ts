import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function pjpCmsApiPlugin(): Plugin {
  const overridesPath = path.resolve(process.cwd(), 'src/data/cmsOverrides.json')
  const uploadsDir = path.resolve(process.cwd(), 'public/assets/uploads')

  return {
    name: 'pjp-cms-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0]
        if (url && url.startsWith('/assets/uploads/') && (req.method === 'GET' || req.method === 'HEAD')) {
          const safeName = path.basename(decodeURIComponent(url))
          const filePath = path.join(uploadsDir, safeName)
          try {
            const fileBuffer = await fs.readFile(filePath)
            const ext = path.extname(safeName).toLowerCase()
            const mimeMap: Record<string, string> = {
              '.webp': 'image/webp',
              '.jpg': 'image/jpeg',
              '.jpeg': 'image/jpeg',
              '.png': 'image/png',
              '.gif': 'image/gif',
              '.svg': 'image/svg+xml',
              '.avif': 'image/avif',
            }
            res.statusCode = 200
            res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream')
            res.setHeader('Content-Length', String(fileBuffer.length))
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
            res.end(req.method === 'HEAD' ? undefined : fileBuffer)
            return
          } catch {
            res.statusCode = 404
            res.end('Not found')
            return
          }
        }

        if (!url || (!url.startsWith('/api/cms') && !url.startsWith('/api/upload'))) {
          return next()
        }

        res.setHeader('Content-Type', 'application/json; charset=utf-8')

        try {
          if (url === '/api/cms' && req.method === 'GET') {
            try {
              const raw = await fs.readFile(overridesPath, 'utf8')
              const parsed = JSON.parse(raw || '{}')
              res.statusCode = 200
              res.end(JSON.stringify({ ok: true, data: parsed }))
            } catch {
              res.statusCode = 200
              res.end(JSON.stringify({ ok: true, data: {} }))
            }
            return
          }

          if (url === '/api/cms' && req.method === 'POST') {
            const rawBody = await readBody(req)
            const payload = JSON.parse(rawBody || '{}')
            await fs.mkdir(path.dirname(overridesPath), { recursive: true })
            await fs.writeFile(overridesPath, JSON.stringify(payload, null, 2) + '\n', 'utf8')
            res.statusCode = 200
            res.end(JSON.stringify({ ok: true }))
            return
          }

          if (url === '/api/cms' && req.method === 'DELETE') {
            await fs.writeFile(overridesPath, '{}\n', 'utf8')
            res.statusCode = 200
            res.end(JSON.stringify({ ok: true }))
            return
          }

          if (url === '/api/upload' && req.method === 'POST') {
            const rawBody = await readBody(req)
            const { filename, dataUrl } = JSON.parse(rawBody || '{}') as {
              filename?: string
              dataUrl?: string
            }
            if (!dataUrl || !dataUrl.startsWith('data:image/')) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Format gambar tidak valid.' }))
              return
            }

            const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/)
            if (!matches) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Data base64 gambar tidak valid.' }))
              return
            }

            const mimeSub = matches[1].toLowerCase()
            const ext = mimeSub === 'jpeg' ? 'jpg' : mimeSub === 'svg+xml' ? 'svg' : mimeSub
            const baseName = (filename || 'foto')
              .replace(/\.[^/.]+$/, '')
              .toLowerCase()
              .replace(/[^a-z0-9-_]+/g, '-')
              .replace(/^-+|-+$/g, '')
              .slice(0, 48) || 'foto'

            const finalName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${baseName}.${ext}`
            await fs.mkdir(uploadsDir, { recursive: true })
            const buffer = Buffer.from(matches[2], 'base64')
            await fs.writeFile(path.join(uploadsDir, finalName), buffer)

            res.statusCode = 200
            res.end(JSON.stringify({ ok: true, url: `/assets/uploads/${finalName}` }))
            return
          }

          if (url === '/api/upload' && req.method === 'DELETE') {
            const rawBody = await readBody(req)
            const { url: fileUrl } = JSON.parse(rawBody || '{}') as { url?: string }
            if (fileUrl && fileUrl.startsWith('/assets/uploads/')) {
              const safeName = path.basename(fileUrl)
              const targetPath = path.join(uploadsDir, safeName)
              try {
                await fs.unlink(targetPath)
              } catch {
                // File may already be deleted
              }
            }
            res.statusCode = 200
            res.end(JSON.stringify({ ok: true }))
            return
          }

          res.statusCode = 405
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
        } catch (error) {
          res.statusCode = 500
          res.end(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : 'Server error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    pjpCmsApiPlugin(),
  ],
  server: {
    watch: {
      ignored: ['**/src/data/cmsOverrides.json', '**/public/assets/uploads/**'],
    },
  },
})
