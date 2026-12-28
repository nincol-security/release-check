import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const text = (path) => readFile(`${root}${path}`, 'utf8')
const guides = ['README.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md', 'CHANGELOG.md', 'THIRD-PARTY.md', ...(await readdir(`${root}docs`)).map((file) => `docs/${file}`)]
const everything = new Map(await Promise.all(guides.map(async (path) => [path, await text(path)])))

test('every guide names one real version of this action, ready to use', async () => {
  const uses = [...everything].flatMap(([path, content]) => [...content.matchAll(/nincol-security\/release-check(?:\/publish)?@(.*)$/gm)].map(([, version]) => ({ path, version })))
  assert.equal(uses.length, 5)
  const [version, ...others] = new Set(uses.map((use) => use.version))
  assert.deepEqual(others, [])
  const [, commit, name] = /^([0-9a-f]{40}) # v(\d+\.\d+\.\d+)$/.exec(version) ?? assert.fail(`${version} is not a full commit with its version`)
  const checker = JSON.parse(execFileSync('git', ['show', `${commit}:checker.json`], { cwd: root, encoding: 'utf8' }))
  assert.equal(checker.version, name)
  assert.match(everything.get('CHANGELOG.md'), new RegExp(`^## ${name.replaceAll('.', '\\.')}$`, 'm'))
})

test('the quick start and the set-up guide show the same file', () => {
  const file = (path) => /```yaml\n(name: Release Check\n[\s\S]*?)```/.exec(everything.get(path))[1]
  assert.equal(file('README.md'), file('docs/set-up.md'))
})

test('every link between the guides leads somewhere', async () => {
  const slug = (heading) => heading.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s/g, '-')
  for (const [guide, content] of everything)
    for (const [, link] of content.matchAll(/\]\((?!https?:|mailto:)([^)\s]+)\)/g)) {
      const [path, anchor] = link.split('#')
      const target = path ? new URL(path, `file:///${guide}`).pathname.slice(1) : guide
      const found = await text(target)
      if (anchor && target.endsWith('.md')) assert.ok([...found.matchAll(/^#+ (.+)$/gm)].some(([, heading]) => slug(heading) === anchor), `${guide} -> ${link}`)
    }
})
