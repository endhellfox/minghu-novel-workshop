import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fsp } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = fileURLToPath(new URL('../', import.meta.url))
const resolve = (...parts) => join(root, ...parts)
const read = (...parts) => fsp.readFile(resolve(...parts), 'utf8')
const pkg = JSON.parse(await read('package.json'))

test('the package manifest exposes the Host, client, locale, and icon artifacts', async () => {
  assert.equal(pkg.type, 'module')
  assert.deepEqual(pkg.exports, {
    '.': './index.js',
    './client': './client.js',
    './locale/*.json': './locale/*.json',
    './icon': './icon.svg',
  })
  assert.deepEqual(pkg.dsh.bundle, { patch: './cordis.patch.yml' })
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.deepEqual(pkg.dsh.client.inject, [
    '@deepseek-ai/dsh-client-locale',
    '@deepseek-ai/dsh-client-ui-workspace',
  ])

  const required = [
    'index.js',
    'client.js',
    'lib/diff.js',
    'lib/prompts.js',
    'cordis.patch.yml',
    'locale/en.json',
    'locale/zh.json',
    'docs/DETAIL.md',
    'icon.svg',
    'README.md',
  ]
  const covered = (file) => pkg.files.some((entry) => (
    entry === file
    || file.startsWith(`${entry}/`)
    || (entry.endsWith('/*.json') && file.startsWith(`${entry.slice(0, -'*.json'.length)}`) && file.endsWith('.json'))
  ))
  for (const file of required) {
    await assert.doesNotReject(fsp.access(resolve(file)), `${file} must exist`)
    assert.equal(covered(file), true, `${file} must be covered by package.json files`)
  }
})

test('cordis.patch.yml activates the package under its current name', async () => {
  const patch = await read('cordis.patch.yml')
  const names = [...patch.matchAll(/^\s*name:\s*['"]?([^'"\s#]+)['"]?\s*(?:#.*)?$/gm)].map(match => match[1])
  assert.deepEqual(names, [pkg.name])
  assert.match(patch, /^\s*-\s*id:\s*minghu-novel-workshop\s*$/m)
})

test('client registration uses the package name and still fills both slots', async () => {
  const source = await read('client.js')
  let registration
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(value) { registration = value },
      },
    },
  }
  new vm.Script(source, { filename: 'client.js' }).runInNewContext(sandbox, { timeout: 1000 })

  assert.ok(registration, 'client.js must register a module factory')
  assert.equal(registration.id, pkg.name, 'the module factory id must equal the resolved package name')

  const registeredLocales = []
  const registeredSlots = []
  const React = {
    createElement: (...args) => args,
    useState: () => [],
    useEffect: () => {},
    useRef: () => ({ current: null }),
    useMemo: (factory) => factory(),
    useCallback: (callback) => callback,
  }
  const plugin = registration.factory((specifier) => {
    assert.equal(specifier, 'react')
    return React
  })
  const ctx = {
    effect(callback) { callback() },
    locale: {
      register(namespace, dictionaries) {
        registeredLocales.push({ namespace, dictionaries })
        return () => {}
      },
      bind(namespace) {
        return (key) => `${namespace}.${key}`
      },
    },
    slots: {
      inject(name, callback) { return callback() },
      register(config, component) {
        registeredSlots.push({ config, component })
        return () => {}
      },
    },
  }

  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  plugin.apply(ctx)

  assert.deepEqual(registeredLocales.map(entry => entry.namespace), ['minghu-novel-workshop'])
  assert.deepEqual(registeredSlots.map(entry => entry.config.name), ['sidebar.panellist', 'main'])
  assert.equal(registeredSlots[0].config.id, 'minghu-novel-workshop')
  assert.equal(registeredSlots[0].config.label(), 'minghu-novel-workshop.nav')
  assert.equal(registeredSlots[1].config.key, registeredSlots[0].config.id)
  assert.equal(typeof registeredSlots[0].component, 'function')
  assert.equal(typeof registeredSlots[1].component, 'function')
})
