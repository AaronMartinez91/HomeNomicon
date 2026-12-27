import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()

const filesUnder = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesUnder(join(dir, entry.name))
      : [join(dir, entry.name)],
  )

const foldersIn = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : []

describe('repo guards', () => {
  it('ignores env files and private notes', () => {
    const ignored = readFileSync(join(root, '.gitignore'), 'utf8').split(
      /\r?\n/,
    )

    expect(ignored).toEqual(
      expect.arrayContaining([
        '.env',
        '.env.*',
        '!.env.example',
        'CLAUDE.local.md',
      ]),
    )
  })

  it('has no index files under src', () => {
    const indexFiles = filesUnder(join(root, 'src')).filter((file) =>
      /[\\/]index\.tsx?$/.test(file),
    )

    expect(indexFiles).toEqual([])
  })

  it('documents the core and every module next to its code', () => {
    const modules = foldersIn(join(root, 'src', 'modules')).map((name) =>
      join('src', 'modules', name, `${name}.docs.md`),
    )
    const core = existsSync(join(root, 'src', 'core'))
      ? [join('src', 'core', 'core.docs.md')]
      : []
    const missing = [...core, ...modules].filter(
      (file) => !existsSync(join(root, file)),
    )

    expect(missing).toEqual([])
  })
})
