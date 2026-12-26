import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

function findJavaScriptFiles(directory) {
  const files = []
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry)
    if (statSync(fullPath).isDirectory()) {
      files.push(...findJavaScriptFiles(fullPath))
    } else if (entry.endsWith('.js')) {
      files.push(fullPath)
    }
  }
  return files
}

export async function loadSsrModule(rootDir) {
  const ssrDir = join(rootDir, '.ssr')
  const files = findJavaScriptFiles(ssrDir).sort(
    (a, b) => statSync(b).size - statSync(a).size,
  )

  for (const file of files) {
    try {
      const mod = await import(pathToFileURL(file).href)
      const required = [
        'SITE_URL',
        'getPrerenderPaths',
        'getRouteMeta',
        'getSitemapPaths',
        'renderNotFound',
        'renderRoute',
      ]
      if (required.every((name) => name in mod)) return mod
    } catch {
      // Try the next candidate; Vite's SSR output can include helper chunks.
    }
  }

  throw new Error(
    `No SSR bundle exporting renderRoute found in ${ssrDir}; run npm run build first`,
  )
}
