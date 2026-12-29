import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const output = path.join(root, 'index.json')

const catalog = {
  title: { ru: 'Плагины Moe для DeepSeek Harness', en: 'Moe plugins for DeepSeek Harness' },
  description: {
    ru: 'Подсказки орфографии, удаление сессий, локальный голосовой ввод и индикатор тарифа для DeepSeek Harness.',
    en: 'Spellcheck suggestions, session deletion, local voice input and a tariff indicator for DeepSeek Harness.',
  },
  plugins: [
    {
      repo: 'moe0men/dsh-spellcheck-menu',
      title: { ru: 'Подсказки орфографии', en: 'Spellcheck menu' },
      description: {
        ru: 'Подсказки исправлений для русского и английского языков в контекстном меню поля ввода.',
        en: 'Russian and English spelling suggestions in the composer context menu.',
      },
    },
    {
      repo: 'moe0men/dsh-session-delete',
      title: { ru: 'Удаление сессий', en: 'Session deletion' },
      description: {
        ru: 'Безвозвратное удаление сессии из меню ••• с подтверждением и очисткой связанных записей.',
        en: 'Permanently delete a session from its ••• menu with confirmation and cleanup of related records.',
      },
    },
    {
      repo: 'moe0men/dsh-speech-to-text-tinyasr',
      title: { ru: 'Голосовой ввод TinyASR', en: 'TinyASR voice input' },
      description: {
        ru: 'Локальное распознавание русской, английской и украинской речи через TinyASR; worker и модели скачиваются из GitHub-релизов.',
        en: 'Local Russian, English and Ukrainian speech recognition with TinyASR; worker and models are downloaded from GitHub releases.',
      },
    },
    {
      repo: 'moe0men/dsh-deepseek-tariff',
      title: { ru: 'Индикатор тарифа DeepSeek', en: 'DeepSeek tariff indicator' },
      description: {
        ru: 'Полоска внизу боковой панели с текущим множителем трафика DeepSeek (×1 или ×2), обратным отсчётом до смены тарифа, расписанием по местному времени и балансом аккаунта.',
        en: 'Sidebar-foot strip with the current DeepSeek traffic multiplier (×1 or ×2), a countdown to the next tariff change, a local-time schedule, and the account balance.',
      },
    },
  ],
}

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'moe0men-dsh-plugins-index',
  'X-GitHub-Api-Version': '2022-11-28',
}
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

async function readJson(url, api = true) {
  const response = await fetch(url, { headers: api ? headers : { 'User-Agent': headers['User-Agent'] } })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.json()
}

const plugins = []
for (const definition of catalog.plugins) {
  const commit = await readJson(`https://api.github.com/repos/${definition.repo}/commits/main`)
  const sha = commit.sha
  const manifest = await readJson(`https://raw.githubusercontent.com/${definition.repo}/${sha}/package.json`, false)
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`${definition.repo}: expected a full commit SHA`)
  if (typeof manifest.name !== 'string' || typeof manifest.version !== 'string') {
    throw new Error(`${definition.repo}: package.json has no name or version`)
  }
  if (manifest.dsh?.bundle === undefined) throw new Error(`${definition.repo}: package is not a DSH bundle`)
  const timestamp = Math.floor(Date.parse(commit.commit.committer.date) / 1000)
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) throw new Error(`${definition.repo}: commit has no valid date`)
  const dshRange = manifest.engines?.dsh
  plugins.push({
    name: manifest.name,
    title: definition.title,
    description: definition.description,
    icon: `https://raw.githubusercontent.com/${definition.repo}/${sha}/icon.svg`,
    author: typeof manifest.author === 'string' ? manifest.author : 'Moe',
    homepage: typeof manifest.homepage === 'string'
      ? manifest.homepage
      : `https://github.com/${definition.repo}#readme`,
    repository: { url: `https://github.com/${definition.repo}` },
    versions: [{
      version: manifest.version,
      publishTimestamp: timestamp,
      source: {
        type: 'git',
        url: `https://github.com/${definition.repo}`,
        commit: sha,
      },
      ...(typeof dshRange === 'string' ? { engines: { dsh: dshRange } } : {}),
    }],
  })
  console.log(`${manifest.name}@${manifest.version} -> ${sha}`)
}

const document = {
  format: 1,
  title: catalog.title,
  description: catalog.description,
  plugins,
}
const next = JSON.stringify(document, null, 2) + '\n'
let previous
try {
  previous = await readFile(output, 'utf8')
} catch (error) {
  if (error?.code !== 'ENOENT') throw error
}
if (previous === next) {
  console.log('index.json is already current')
} else {
  await writeFile(output, next, 'utf8')
  console.log('index.json updated')
}
