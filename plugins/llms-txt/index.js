// @ts-check

const fs = require('fs')
const path = require('path')

/**
 * Generate /llms.txt and /llms-full.txt (https://llmstxt.org/) from the docs sidebars.
 *
 * @param {import('@docusaurus/types').LoadContext} context Docusaurus load context
 * @param {{intro?: string, sidebarLabels?: Object<string, string>, blogPath?: string}} options Plugin options
 * @return {import('@docusaurus/types').Plugin} The plugin
 */
module.exports = function llmsTxtPlugin(context, options = {}) {
  const { siteConfig, siteDir } = context
  const siteUrl = siteConfig.url.replace(/\/$/, '')
  const sidebarLabels = options.sidebarLabels || {}
  // Copy served by the dev server, which never runs postBuild
  const devDir = path.join(context.generatedFilesDir, 'llms-txt-dev')
  let files = {}
  // Site paths listed in llms.txt, checked against the generated routes after the build
  let listedPaths = []

  /**
   * Write both files into a directory.
   *
   * @param {string} dir Target directory
   * @return {void}
   */
  function writeFiles(dir) {
    fs.mkdirSync(dir, { recursive: true })
    for (const [name, content] of Object.entries(files)) {
      fs.writeFileSync(path.join(dir, name), content)
    }
  }

  /**
   * Absolute URL of a site path, matching the trailingSlash setting of the site.
   * Docusaurus applies trailingSlash to routes only, not to the permalinks in metadata.
   *
   * @param {string} permalink Path starting with the site baseUrl
   * @return {string} Absolute URL
   */
  function absoluteUrl(permalink) {
    if (siteConfig.trailingSlash === false) {
      permalink = permalink.replace(/(.)\/$/, '$1')
    } else if (siteConfig.trailingSlash === true && !permalink.endsWith('/')) {
      permalink += '/'
    }
    listedPaths.push(permalink)
    return siteUrl + permalink
  }

  return {
    name: 'llms-txt',

    /**
     * Build both files from the loaded docs metadata and sidebars.
     *
     * @param {{allContent: Object}} args Content loaded by all plugins
     * @return {Promise<void>}
     */
    async allContentLoaded({ allContent }) {
      const docsPlugin = allContent['docusaurus-plugin-content-docs']
      if (!docsPlugin || !docsPlugin.default) {
        throw new Error('llms-txt: the default docs plugin is not loaded')
      }
      // With docs versioning, describe the latest released version, not the unreleased "next"
      const versions = docsPlugin.default.loadedVersions
      const version = versions.find((v) => v.isLast) || versions[0]
      const docsById = new Map(version.docs.map((doc) => [doc.id, doc]))
      const seen = new Set()
      listedPaths = []

      let header = `# ${siteConfig.title}\n\n`
      if (siteConfig.tagline) {
        header += `> ${siteConfig.tagline}\n\n`
      }
      if (options.intro) {
        header += `${options.intro}\n`
      }
      let index = header
      let full = header

      for (const [sidebarId, items] of Object.entries(version.sidebars)) {
        const label = sidebarLabels[sidebarId] || sidebarId
        for (const section of getSections(items, label)) {
          const docs = section.ids
            .filter((id) => !seen.has(id))
            .map((id) => docsById.get(id))
            // Unlisted docs stay in the sidebar data, Docusaurus only hides them on display
            .filter(
              (doc) => doc && !doc.unlisted && doc.frontMatter.llms !== false,
            )
          if (docs.length === 0) {
            continue
          }
          index += `\n## ${oneLine(section.label)}\n\n`
          for (const doc of docs) {
            seen.add(doc.id)
            const title = oneLine(doc.title)
            const url = absoluteUrl(doc.permalink)
            const description = oneLine(doc.frontMatter.description)
            index += `- [${title.replace(/[\\[\]]/g, '\\$&')}](${url})`
            index += description ? `: ${description}\n` : '\n'
            const file = path.join(siteDir, doc.source.replace(/^@site\//, ''))
            const source = fs.readFileSync(file, 'utf8')
            full += `\n---\n\n# ${title}\n\nSource: ${url}\n\n${cleanMarkdown(source)}\n`
          }
        }
      }

      if (allContent['docusaurus-plugin-content-blog']) {
        const blogUrl = absoluteUrl(
          siteConfig.baseUrl + (options.blogPath || 'blog').replace(/^\//, ''),
        )
        index += `\n## Optional\n\n- [Blog](${blogUrl}): Release announcements and project news\n`
      }
      files = { 'llms.txt': index, 'llms-full.txt': full }
      writeFiles(devDir)
    },

    /**
     * Serve the generated files from the dev server (`npm start`).
     *
     * @param {Object} config Webpack config
     * @param {boolean} isServer Whether this is the server bundle
     * @return {Object} Webpack config to merge
     */
    configureWebpack(config, isServer) {
      if (isServer) {
        return {}
      }
      return {
        devServer: {
          static: [{ publicPath: siteConfig.baseUrl, directory: devDir }],
        },
      }
    },

    /**
     * Write both files at the root of the build directory, after checking that every
     * listed URL matches a generated route.
     *
     * @param {{outDir: string, routesPaths: string[]}} props Build properties
     * @return {Promise<void>}
     */
    async postBuild({ outDir, routesPaths }) {
      const routes = new Set(routesPaths)
      const missing = listedPaths.filter((p) => !routes.has(p))
      if (missing.length > 0) {
        const message = `llms-txt: llms.txt lists paths with no generated route: ${missing.join(', ')}`
        if (siteConfig.onBrokenLinks === 'throw') {
          throw new Error(message)
        }
        console.warn(message)
      }
      writeFiles(outDir)
    },
  }
}

/**
 * Split a sidebar into sections: one per top-level category, plus one for loose top-level docs.
 *
 * @param {Array<Object>} items Processed sidebar items
 * @param {string} looseLabel Section title for docs placed at the root of the sidebar
 * @return {Array<{label: string, ids: string[]}>} Sections in sidebar order
 */
function getSections(items, looseLabel) {
  const sections = []
  let loose = null
  for (const item of items) {
    if (item.type === 'category') {
      sections.push({ label: item.label, ids: getDocIds([item]) })
      loose = null
    } else if (item.type === 'doc') {
      if (!loose) {
        loose = { label: looseLabel, ids: [] }
        sections.push(loose)
      }
      loose.ids.push(item.id)
    }
  }
  return sections
}

/**
 * Collect doc ids from sidebar items, recursing into nested categories.
 *
 * @param {Array<Object>} items Processed sidebar items
 * @return {string[]} Doc ids in sidebar order
 */
function getDocIds(items) {
  return items.flatMap((item) => {
    if (item.type === 'category') {
      // A category can itself link to a doc, used as its index page
      const own = item.link && item.link.type === 'doc' ? [item.link.id] : []
      return [...own, ...getDocIds(item.items)]
    }
    return item.type === 'doc' ? [item.id] : []
  })
}

/**
 * Collapse a value to a single line of text, so it cannot break the Markdown list.
 *
 * @param {*} value Any value, usually a string from front matter
 * @return {string} Single line string, empty if the value is not a string
 */
function oneLine(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
}

/**
 * Strip front matter, the leading H1 and MDX import/export blocks (outside code blocks).
 *
 * An MDX import/export block starts a paragraph with `import ` or `export ` and runs
 * until the next blank line. Code blocks are left untouched.
 *
 * @param {string} source Raw markdown source
 * @return {string} Cleaned markdown
 */
function cleanMarkdown(source) {
  const body = source
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^---\n[\s\S]*?\n---(\n|$)/, '')
  const lines = []
  let fence = null
  let inEsm = false
  let previous = ''
  let titleRemoved = false
  for (const line of body.split('\n')) {
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})/)
    if (fence) {
      // A fence closes with the same character, at least as long, and nothing else
      const closing = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/)
      if (
        closing &&
        closing[1][0] === fence[0] &&
        closing[1].length >= fence.length
      ) {
        fence = null
      }
      lines.push(line)
    } else if (opening) {
      fence = opening[1]
      inEsm = false
      lines.push(line)
    } else if (inEsm) {
      inEsm = line.trim() !== ''
    } else if (previous.trim() === '' && /^(import|export)\s/.test(line)) {
      inEsm = true
    } else if (
      !titleRemoved &&
      /^# /.test(line) &&
      lines.join('').trim() === ''
    ) {
      // Leading H1, replaced by the title written in front of each page
      titleRemoved = true
    } else {
      lines.push(line)
    }
    previous = line
  }
  return lines.join('\n').trim()
}
