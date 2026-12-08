import fs from "fs/promises"
import path from "path"

// The GitLab Pages job restores the last build's .cache/ and public/ so
// webpack can reuse its persistent cache (.cache/webpack): bundling is most of
// the build, and the runner's ten-minute budget doesn't fit it reliably from
// cold. Gatsby only trusts .cache alongside the public/ it came with, so both
// are kept.
//
// Webpack never deletes the previous build's hashed bundles, though, and
// stale chunks would pile up in the Pages artifact (iGEM's 5 MB upload limit).
// Remove them before the build: webpack writes every current bundle again,
// from its cache. HTML and page-data stay, because Gatsby skips rewriting the
// pages it knows are unchanged.

const publicRoot = path.join(process.cwd(), "public")

let entries
try {
  entries = await fs.readdir(publicRoot, { withFileTypes: true })
} catch {
  console.log("No cached public/ to prune: building from cold.")
  process.exit(0)
}

const bundle = /\.(js|css|map|json)$|\.LICENSE\.txt$/
let removed = 0
for (const entry of entries) {
  // Top-level JS/CSS bundles, their maps and licence notes, and webpack's
  // manifests (chunk-map.json, webpack.stats.json), all rewritten each build.
  if (entry.isFile() && bundle.test(entry.name)) {
    await fs.rm(path.join(publicRoot, entry.name), { force: true })
    removed++
  }
}
// Hashed assets webpack emitted (fonts, imported images): rewritten too.
await fs.rm(path.join(publicRoot, "static"), { recursive: true, force: true })

console.log(`Restored build cache; removed ${removed} stale bundle files and public/static.`)
