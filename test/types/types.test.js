// The package's core type, as it declares it (types/package-manifest.avsc),
// checked with the engine: a valid schema, named by its package,
// documented throughout, each field's reader named; what place writes (a
// package placed from a sources folder written here into an mrepo built
// here), its value compatible with package-manifest, and the record whole
// against package-manifest/record, composed from the runtime package's
// record (read from its bundle in the sources; skipped without them).
// No runtime is started (base-docs-avro, "Build time and runtime apart").
import test from '../../modules/node_modules/brittle/index.js'
import process from '../../modules/node_modules/bare-process/index.js'
import fs, { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname, resolve } from '../../modules/node_modules/bare-path/index.js'
import { tmpdir } from '../../modules/node_modules/bare-os/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { typeOf, valid, compatible, uriOf, partsOf } from '../../modules/pear-full-square/mycelium-avro/index.js'
import { openRepo, p2pgitBackend } from '../../modules/pear-full-square/mycelium-git/index.js'
import { MANIFEST, manifestOf } from '../../modules/pear-full-square/mrepo-base-request/index.js'
import { latest } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import { build, place, parseSource } from '../../modules/pear-full-square/mrepo-base-boot/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const MANIFEST_TYPE = JSON.parse(readFileSync(join(pkg, 'types', 'package-manifest.avsc'), 'utf8'))
const named = {}
const type = typeOf(MANIFEST_TYPE, named)
const SOURCES = resolve(process.env.SOURCES || join(pkg, '..', '..', 'sources'))
const RUNTIME = join(SOURCES, 'haiccing', 'base-package-runtime.bundle')
const have = existsSync(RUNTIME)
const documented = s => {
  if (Array.isArray(s)) return s.every(documented)
  if (!s || typeof s !== 'object') return true
  if (s.type === 'array') return documented(s.items)
  if (s.type === 'map') return documented(s.values)
  if (s.type !== 'record') return true
  return Boolean(s.doc) && s.fields.every(f => Boolean(f.doc) && documented(f.type))
}

test('its type: a valid schema, named by the package, documented throughout, each field\'s reader named', (t) => {
  t.is(type.name, 'haiccing.basePackageBoot.packageManifest', 'named by its organisation, its package, its name')
  t.is(uriOf(MANIFEST_TYPE.name), 'haiccing/base-package-boot/package-manifest', 'its name its URI')
  t.ok(documented(MANIFEST_TYPE), 'a doc on it and on every field, all the way down')
  t.alike(MANIFEST_TYPE.fields.map(f => f.name), ['packages', 'sources', 'store'], 'its packages, its sources, its store')
  const placed = MANIFEST_TYPE.fields[0].type.items
  t.alike(placed.fields.map(f => f.name), ['name', 'sha256', 'id', 'entries', 'addons'], 'a package placed: its name, its hash, its id, its entries, its addons')
  t.ok([...MANIFEST_TYPE.fields.slice(1), ...placed.fields].every(f => /Read by /.test(f.doc)), 'each field\'s reader named (or none yet)')
})

test('what place writes: a record of the packages manifest appended at each place, its value a package-manifest; the record whole against package-manifest/record', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'boot-types-'))
  try {
    // a sources folder, one package: its bundle named in its organisation's manifest
    const src = join(work, 'src')
    mkdirSync(join(src, 'haiccing'), { recursive: true })
    const b = new Bundle()
    b.write('/package.json', Buffer.from('{}'))
    writeFileSync(join(src, 'haiccing', 'one.bundle'), b.toBuffer())
    writeFileSync(join(src, 'haiccing', 'manifest.json'), JSON.stringify({ packages: { 'haiccing/one': { file: 'haiccing/one.bundle', id: 'i1', sha256: 'a'.repeat(64), entries: ['protocol'], addons: [] } } }))
    const from = join(work, 'from')
    mkdirSync(join(from, 'packages'), { recursive: true })
    writeFileSync(join(from, 'packages', '.layer.json'), JSON.stringify({ mode: 'replicated', description: 'x' }))
    const { dir } = await build({ from, work, name: 'boot' })
    const sources = [parseSource(`folder:${src}`)]
    await place({ dir, store: join(work, 'packages'), sources, list: ['haiccing/one'] })
    await place({ dir, store: join(work, 'packages'), sources, list: ['haiccing/one'] })
    const repo = openRepo(p2pgitBackend(join(dir, '.git'), { fs }))
    const records = await repo.select(`${MANIFEST}/*`)
    t.is(records.length, 2, 'appended at each place, a repeat too')
    const rec = await latest(repo, MANIFEST)
    t.alike([rec.topic, rec.headers.valueType, (await manifestOf(repo)).packages], [MANIFEST, uriOf(MANIFEST_TYPE.name), [{ name: 'haiccing/one', sha256: 'a'.repeat(64), id: 'i1', entries: ['protocol'], addons: [] }]], 'its topic, its value\'s type this one by URI; its packages an array in deploy order')
    t.alike(compatible(type, rec.value), { valid: true }, 'its value: compatible with package-manifest')
    t.alike(valid(type, rec.value), { valid: true }, 'and valid, strictly')
    if (!have) return
    const rb = Bundle.from(readFileSync(RUNTIME))
    const of = name => JSON.parse(rb.read(`/types/${name}.avsc`).toString())
    const all = { ...named }
    typeOf(of('json'), all)
    const RECORD = of('record')
    const whole = typeOf({ ...RECORD, name: `${MANIFEST_TYPE.name}.${partsOf(RECORD.name).type}`, fields: [...RECORD.fields, { name: 'value', type: ['null', MANIFEST_TYPE.name], default: null, doc: 'its value' }] }, all)
    t.alike(compatible(whole, rec), { valid: true }, 'the record whole: compatible with package-manifest/record')
  } finally { rmSync(work, { recursive: true, force: true }) }
})
