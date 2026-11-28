#!/usr/bin/env node
// Type-checks every ```vue and ```ts block in skills/**/*.md against the real vael-ui and vael-form
// builds, with vue-tsc. Snippets are fragments, so each block is completed before the check:
// - a ```vue block with no <template> or <script> is wrapped in a <template>;
// - vael-ui components and directives a template uses are imported, as the auto-import resolver would;
// - free names are imported when vue, vael-ui, vael-ui/motion or vael-form exports them, and
//   declared as `any` otherwise;
// - a first line of `<!-- Name.vue -->` or `// name.ts` names the file, so blocks import each other.
// A `<!-- check:skip -->` line right before a fence skips that block.
//
// Usage: node scripts/check-code-blocks.mjs [--keep] [--verbose]  (--keep leaves the temp project, --verbose lists fragment errors)
// Env: VAEL_UI_DIR (default ../u-ui/packages/ui, built), VAEL_FORM_DIR (default ../vael-form/packages/vael-form).

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const UI = resolve(process.env.VAEL_UI_DIR ?? join(repo, '../u-ui/packages/ui'))
const FORM = resolve(process.env.VAEL_FORM_DIR ?? join(repo, '../vael-form/packages/vael-form'))
const keep = process.argv.includes('--keep')
const verbose = process.argv.includes('--verbose')

for (const [name, dir] of [['vael-ui', UI], ['vael-form', FORM]])
  if (!existsSync(join(dir, 'dist/index.d.ts'))) {
    console.error(`${name}: no built types at ${dir}/dist (build it, or set ${name === 'vael-ui' ? 'VAEL_UI_DIR' : 'VAEL_FORM_DIR'})`)
    process.exit(2)
  }
const VUE_TSC = [join(UI, 'node_modules/.bin/vue-tsc'), join(UI, '../../node_modules/.bin/vue-tsc')].find(existsSync)
if (!VUE_TSC) {
  console.error(`no vue-tsc under ${UI}/node_modules`)
  process.exit(2)
}

// Names a module's .d.ts exports, from its `export { … }` lists and `export declare` lines.
function exportsOf(file) {
  const src = readFileSync(file, 'utf8')
  const names = new Set()
  for (const [, list] of src.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g))
    for (const part of list.split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()?.trim()
      if (name && name !== 'default') names.add(name)
    }
  for (const [, name] of src.matchAll(/export\s+(?:declare\s+)?(?:const|function|class|let|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g))
    names.add(name)
  return names
}

const VUE_NAMES = new Set(
  'Ref ShallowRef ComputedRef MaybeRef MaybeRefOrGetter Component PropType InjectionKey Plugin VNode CSSProperties StyleValue ref shallowRef computed reactive shallowReactive readonly watch watchEffect watchPostEffect nextTick onMounted onUnmounted onBeforeMount onBeforeUnmount onUpdated onScopeDispose useTemplateRef useId useSlots useAttrs useModel toValue toRef toRefs unref isRef markRaw triggerRef customRef effectScope provide inject defineComponent defineAsyncComponent h createApp createSSRApp createVaporApp vaporInteropPlugin Teleport Transition TransitionGroup KeepAlive Suspense getCurrentInstance hasInjectionContext'.split(' '),
)
const SOURCES = [
  ['vue', VUE_NAMES],
  ['vael-ui', exportsOf(join(UI, 'dist/index.d.ts'))],
  ['vael-ui/motion', exportsOf(join(UI, 'dist/motion/index.d.ts'))],
  ['vael-form', exportsOf(join(FORM, 'dist/index.d.ts'))],
]
const UI_EXPORTS = SOURCES[1][1]
const MOTION_EXPORTS = SOURCES[2][1]
const sourceOf = (name) => SOURCES.find(([, names]) => names.has(name))?.[0]

// Subpaths a package.json `exports` map allows, to catch a wrong vael-* import.
const subpaths = (dir) => Object.keys(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).exports ?? { '.': 1 })
const VALID_SPECIFIERS = new Set([
  ...subpaths(UI).map((p) => `vael-ui${p.slice(1)}`),
  ...subpaths(FORM).map((p) => `vael-form${p.slice(1)}`),
])

// Third-party packages snippets import: linked when installed near the libraries, else `any`.
const SEARCH = [join(UI, 'node_modules'), join(UI, '../../node_modules'), join(UI, '../../docs/node_modules'), join(FORM, 'node_modules'), join(FORM, '../../node_modules')]
const findPackage = (name) => SEARCH.map((root) => join(root, name)).find((dir) => existsSync(join(dir, 'package.json')))

// --- Collect blocks ---------------------------------------------------------------------------

function mdFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? mdFiles(join(dir, entry.name)) : entry.name.endsWith('.md') ? [join(dir, entry.name)] : [],
  )
}

const blocks = []
for (const file of mdFiles(join(repo, 'skills')).sort()) {
  const lines = readFileSync(file, 'utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^(\s*)```(vue|ts|typescript)\s*$/)
    if (!open) continue
    const indent = open[1]
    let end = i + 1
    while (end < lines.length && !/^\s*```\s*$/.test(lines[end])) end++
    let prev = i - 1
    while (prev >= 0 && !lines[prev].trim()) prev--
    blocks.push({
      md: relative(repo, file),
      line: i + 2, // first code line, 1-based
      lang: open[2] === 'vue' ? 'vue' : 'ts',
      code: lines.slice(i + 1, end).map((l) => (l.startsWith(indent) ? l.slice(indent.length) : l)).join('\n'),
      skip: prev >= 0 && /<!--\s*check:skip\s*-->/.test(lines[prev]),
    })
    i = end
  }
}

// --- Write the project ------------------------------------------------------------------------

const tmp = mkdtempSync(join(tmpdir(), 'skill-blocks-'))
const nm = join(tmp, 'node_modules')
mkdirSync(join(nm, '@phosphor-icons'), { recursive: true })
symlinkSync(UI, join(nm, 'vael-ui'))
symlinkSync(FORM, join(nm, 'vael-form'))
const linked = new Set(['vael-ui', 'vael-form'])
const link = (name) => {
  if (linked.has(name)) return true
  const dir = findPackage(name)
  if (!dir) return false
  mkdirSync(dirname(join(nm, name)), { recursive: true })
  symlinkSync(dir, join(nm, name))
  linked.add(name)
  return true
}
link('vue')

const BUILTIN_TAGS = new Set(['Teleport', 'Transition', 'TransitionGroup', 'KeepAlive', 'Suspense', 'Component', 'RouterView', 'RouterLink', 'NuxtPage', 'NuxtLayout', 'ClientOnly'])
const BUILTIN_DIRECTIVES = new Set(['if', 'else', 'else-if', 'for', 'show', 'model', 'bind', 'on', 'slot', 'html', 'text', 'once', 'memo', 'pre', 'cloak'])
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase())

const ambient = new Set()
const stubs = new Map() // relative file -> Set of named imports
const badSpecifiers = []

// The imports a template needs that the block doesn't bring itself.
function templateImports(code, declared) {
  const imports = new Map()
  const add = (from, name) => {
    if (declared.has(name)) return
    if (!imports.has(from)) imports.set(from, new Set())
    imports.get(from).add(name)
  }
  for (const [, tag] of code.matchAll(/<([A-Z][\w]*)[\s/>]/g))
    if (!BUILTIN_TAGS.has(tag) && UI_EXPORTS.has(tag)) add('vael-ui', tag)
  for (const [, dir] of code.matchAll(/\sv-([a-z][\w-]*)(?=[\s=.:>/])/g)) {
    if (BUILTIN_DIRECTIVES.has(dir)) continue
    const name = `v${camel(dir).replace(/^\w/, (c) => c.toUpperCase())}`
    if (MOTION_EXPORTS.has(name)) add('vael-ui/motion', name)
    else if (UI_EXPORTS.has(name)) add('vael-ui', name)
  }
  return imports
}

const importNamesIn = (code) => {
  const names = new Set()
  for (const [, clause] of code.matchAll(/import\s+(?:type\s+)?([^'";]+?)\s+from\s+['"]/g)) {
    const def = clause.match(/^([A-Za-z_$][\w$]*)/)?.[1]
    if (def) names.add(def)
    for (const part of clause.match(/\{([^}]*)\}/)?.[1].split(',') ?? []) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()?.trim()
      if (name) names.add(name)
    }
  }
  return names
}

function render(block, free) {
  const declared = importNamesIn(block.code)
  const imports = block.lang === 'vue' ? templateImports(block.code, declared) : new Map()
  const loose = []
  for (const name of free) {
    const from = sourceOf(name)
    if (from && !declared.has(name)) {
      if (!imports.has(from)) imports.set(from, new Set())
      imports.get(from).add(name)
    } else loose.push(name)
  }
  const importLine = [...imports].map(([from, names]) => `import { ${[...names].join(', ')} } from '${from}';`).join(' ')
  const sfc = block.lang === 'vue'
  // Generic, so `Name<T>` works too.
  const looseLine = loose.map((n) => `${sfc ? 'let' : 'declare let'} ${n}: any; type ${n}<A = any, B = any, C = any> = any;`).join(' ')
  // An augmentation needs its module in the program.
  const augmented = [...block.code.matchAll(/^\s*declare module ['"](vael-[^'"]+)['"]/gm)].map(([, m]) => `import '${m}';`).join(' ')
  const prelude = `${augmented} ${importLine} ${looseLine}`.trim()

  if (!sfc) return { text: `${prelude}\n${block.code}\nexport {}\n`, offset: 1 }
  const isSfc = /<template[\s>]|<script[\s>]/.test(block.code)
  if (!isSfc)
    return { text: `<script setup lang="ts">${prelude}</script><template>\n${block.code}\n</template>\n`, offset: 1 }
  // The prelude goes on the <script setup> line, so the block's lines keep their numbers.
  const setup = block.code.match(/<script\b[^>]*\bsetup\b[^>]*>/)
  if (setup) {
    const tag = /lang=/.test(setup[0]) ? setup[0] : setup[0].replace('<script', '<script lang="ts"')
    return { text: `${block.code.replace(setup[0], `${tag}${prelude}`)}\n`, offset: 0 }
  }
  const other = block.code.match(/<script\b[^>]*>/)
  // A plain <script> takes the script setup with the same lang beside it.
  const lang = other?.[0].match(/lang="(\w+)"/)?.[1] ?? 'ts'
  return { text: `${block.code}\n<script setup lang="${lang}">${prelude}</script>\n`, offset: 0 }
}

// Imports a block makes: vael-* checked against `exports`, others linked or loosened, relative
// files not among the blocks stubbed.
function noteImports(block, dir, names) {
  for (const [, clause, spec] of block.code.matchAll(/import\s+(?:type\s+)?(?:([^'";]+?)\s+from\s+)?['"]([^'"]+)['"]/g)) {
    if (/^vael-(ui|form)(\/|$)/.test(spec)) {
      if (!VALID_SPECIFIERS.has(spec) && !/\.css$/.test(spec)) badSpecifiers.push({ block, spec })
      continue
    }
    if (spec.startsWith('.')) {
      const target = join(dir, spec)
      if (names.has(relative(tmp, target))) continue
      const key = relative(tmp, target)
      if (!stubs.has(key)) stubs.set(key, new Set())
      for (const n of importNamesIn(`import ${clause ?? '{}'} from '${spec}'`)) stubs.get(key).add(n)
      continue
    }
    if (/\.css$/.test(spec)) continue
    const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
    if (!link(pkg)) ambient.add(spec)
  }
}

// A fragment's `open` or `top` is a DOM global to tsc, so it never reads as a free name.
const DOM_GLOBALS = 'open close name status top parent length event origin self frames closed screen history location scroll focus blur stop print find external opener'.split(' ')
const domGlobalsIn = (code) =>
  DOM_GLOBALS.filter(
    (g) =>
      new RegExp(`(?<![.\\w$'"\`-])${g}(?![\\w$'"\`-]|\\s*:(?!:))`).test(code) &&
      !new RegExp(`(?:const|let|var)\\s+(?:[^=;(]*[{,\\s])?${g}\\b|function\\s*[\\w$]*\\s*\\([^)]*\\b${g}\\b|\\((?:[^()]*,)?\\s*${g}\\s*(?:[:=,][^()]*)?\\)\\s*(?::[^=]+)?=>|import[^;\\n]*\\b${g}\\b`).test(code),
  )

const files = new Map() // relative path -> block
let n = 0
for (const block of blocks) {
  if (block.skip) continue
  // A module augmentation would leak into every other block, so it gets a program of its own.
  block.isolated = /^\s*declare module ['"]vael-/m.test(block.code)
  const dir = join(tmp, block.isolated ? `iso/${blocks.indexOf(block)}` : '', block.md.replace(/\.md$/, '').replace(/[^\w/]/g, '_'))
  const named = block.code.match(/^\s*(?:<!--\s*([\w.-]+\.(?:vue|ts))\s*-->|\/\/\s*([\w.-]+\.(?:vue|ts))\s*$)/m)
  const firstLine = block.code.split('\n')[0]
  const name = named && firstLine.includes(named[1] ?? named[2]) ? (named[1] ?? named[2]) : `b${String(++n).padStart(3, '0')}.${block.lang}`
  block.file = relative(tmp, join(dir, name))
  block.free = new Set(domGlobalsIn(block.code))
  files.set(block.file, block)
}
for (const block of files.values()) noteImports(block, dirname(join(tmp, block.file)), new Set(files.keys()))

writeFileSync(
  join(tmp, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: {
      target: 'ESNext',
      module: 'ESNext',
      moduleResolution: 'bundler',
      strict: true,
      noImplicitAny: false,
      noEmit: true,
      skipLibCheck: true,
      jsx: 'preserve',
      lib: ['ESNext', 'DOM', 'DOM.Iterable'],
      types: [],
      allowJs: true,
      allowImportingTsExtensions: true,
      paths: { vue: [join(nm, 'vue')] },
    },
    // Unknown props fail; v-model stays as loose as a default app's (no strictVModel).
    vueCompilerOptions: { checkUnknownProps: true },
    include: ['**/*.ts', '**/*.vue'],
    exclude: ['iso', 'node_modules'],
  }),
)
for (const block of files.values())
  if (block.isolated)
    writeFileSync(
      join(tmp, `tsconfig.${blocks.indexOf(block)}.json`),
      JSON.stringify({ extends: './tsconfig.json', include: ['ambient.d.ts', block.file], exclude: [] }),
    )
writeFileSync(
  join(tmp, 'ambient.d.ts'),
  [...ambient].map((spec) => `declare module '${spec}'`).join('\n') +
    "\ndeclare module '*.css'\n",
)
for (const [file, names] of stubs) {
  const path = join(tmp, /\.(vue|ts)$/.test(file) ? file : `${file}.ts`)
  mkdirSync(dirname(path), { recursive: true })
  if (path.endsWith('.vue')) writeFileSync(path, '<script setup lang="ts">defineProps<Record<string, any>>()</script>\n<template><slot /></template>\n')
  else writeFileSync(path, [...names].map((name) => `export const ${name}: any = {}`).join('\n') + '\nexport default {} as any\n')
}

// tsc reports only syntax errors while any file has one, so a block that doesn't parse leaves the
// program and keeps its errors.
const unparsed = new Map()
function check() {
  for (const block of files.values()) {
    const path = join(tmp, block.file)
    mkdirSync(dirname(path), { recursive: true })
    if (unparsed.has(block)) {
      rmSync(path, { force: true })
      continue
    }
    const { text, offset } = render(block, block.free)
    block.offset = offset
    writeFileSync(path, text)
  }
  let out = ''
  const projects = ['tsconfig.json', ...[...files.values()].filter((b) => b.isolated && !unparsed.has(b)).map((b) => `tsconfig.${blocks.indexOf(b)}.json`)]
  for (const project of projects)
    try {
      execFileSync(VUE_TSC, ['--noEmit', '-p', project, '--pretty', 'false'], { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 26 })
    } catch (error) {
      out += `${error.stdout ?? ''}${error.stderr ?? ''}\n`
    }
  const errors = []
  let last
  for (const line of out.split('\n')) {
    const m = line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/)
    if (m) errors.push((last = { file: m[1], line: +m[2], code: m[4], message: m[5] }))
    else if (last && line.startsWith('  ')) last.message += `\n${line}`
  }
  return errors
}

// Free names: a "Cannot find name" (script or template) becomes an import or an `any`, for a few rounds.
let errors = []
for (let round = 0; round < 12; round++) {
  errors = check()
  const syntax = errors.filter((e) => /^TS1\d{3}$/.test(e.code) && files.has(e.file))
  if (syntax.length) {
    for (const e of syntax) {
      const block = files.get(e.file)
      if (!unparsed.has(block)) unparsed.set(block, [])
      unparsed.get(block).push(e)
    }
    continue
  }
  let added = 0
  for (const error of errors) {
    const block = files.get(error.file)
    if (!block) continue
    const name =
      (['TS2304', 'TS2552', 'TS2580', 'TS2582', 'TS2593', 'TS2503', 'TS18004'].includes(error.code) && error.message.match(/'([\w$]+)'/)?.[1]) ||
      (['TS2339', 'TS2551'].includes(error.code) && /does not exist on type '(\{|CreateComponentPublicInstance|ComponentPublicInstance)/.test(error.message) && block.lang === 'vue'
        ? error.message.match(/^Property '([\w$]+)'/)?.[1]
        : undefined)
    if (name && !block.free.has(name)) {
      block.free.add(name)
      added++
    }
  }
  if (!added) break
}

// --- Report -----------------------------------------------------------------------------------

// A syntax error, or an error inside the added prelude, is the fragment's, not the API's.
// So is a clash between snippets the harness put in one file or program, or an unresolved package.
const FRAGMENT_CODES = new Set(['TS2307', 'TS2300', 'TS2391', 'TS2440', 'TS2448', 'TS2451', 'TS2454', 'TS2589', 'TS2717'])
const isFragment = (error, block) => /^TS1\d{3}$/.test(error.code) || error.line <= block.offset || FRAGMENT_CODES.has(error.code)
// An HTML attribute or listener on a component falls through to its root: not an unknown prop.
const FALLTHROUGH = /^(on[A-Z]\w*|aria-[\w-]+|data-[\w-]+|role|id|tabindex|form|type|title|name|hidden|lang|dir|inert|autofocus|autocomplete|inputmode|enterkeyhint)$/
const isFallthrough = (error) =>
  error.code === 'TS2353' && FALLTHROUGH.test(error.message.match(/and '+([^']+)'+ does not exist/)?.[1] ?? '')
const byBlock = new Map(unparsed)
for (const error of errors) {
  if (isFallthrough(error)) continue
  const block = files.get(error.file)
  if (!block) {
    if (verbose) console.log(`(outside blocks) ${error.file}:${error.line} ${error.code} ${error.message}`)
    continue
  }
  if (!byBlock.has(block)) byBlock.set(block, [])
  byBlock.get(block).push(error)
}

for (const { block, spec } of badSpecifiers) {
  if (!byBlock.has(block)) byBlock.set(block, [])
  byBlock.get(block).push({ line: block.offset + 1, code: 'import', message: `'${spec}' is not in the package's exports` })
}

const api = []
const fragments = []
for (const [block, list] of byBlock) (list.some((e) => !isFragment(e, block)) ? api : fragments).push([block, list])

const where = (block, error) => `${block.md}:${block.line + Math.max(0, error.line - 1 - block.offset)}`
const show = (title, groups, all) => {
  if (!groups.length) return
  console.log(`\n${title} (${groups.length})`)
  for (const [block, list] of groups)
    for (const error of list.filter((e) => all || !isFragment(e, block)))
      console.log(`  ${where(block, error)}  ${error.code}  ${error.message.replace(/\n/g, '\n      ')}`)
}
show('API errors: a wrong prop, import or type', api, false)
if (verbose) show('Fragment errors: the snippet is incomplete', fragments, true)
else if (fragments.length) {
  console.log(`\nFragment errors (${fragments.length} blocks; --verbose lists them):`)
  for (const [block, list] of fragments) console.log(`  ${block.md}:${block.line}  ${list[0].code}  ${list[0].message.split('\n')[0]}`)
}

const skipped = blocks.filter((b) => b.skip).length
const checked = blocks.length - skipped
console.log(`\n${blocks.length} blocks: ${checked} checked, ${checked - api.length - fragments.length} passing, ${api.length} with API errors, ${fragments.length} fragment-only, ${skipped} skipped`)
if (keep) console.log(`kept ${tmp}`)
else rmSync(tmp, { recursive: true, force: true })
process.exit(api.length ? 1 : 0)
