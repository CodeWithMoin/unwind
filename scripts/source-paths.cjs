// Resolve build inputs by their original asset name. Published URLs stay stable.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const sources = new Map()

function indexDirectory(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) indexDirectory(file)
    else if (/\.(?:js|cjs|mjs)$/.test(entry.name)) {
      if (sources.has(entry.name)) throw Error('Duplicate source name: ' + entry.name)
      sources.set(entry.name, file)
    }
  }
}

indexDirectory(path.join(root, 'src'))

function sourcePath(name) {
  const original = path.resolve(root, name)
  return fs.existsSync(original) ? original : sources.get(name) || original
}

module.exports = { sourcePath }
