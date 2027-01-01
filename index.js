/**
 * 冥狐的小说工坊 — Host half.
 *
 * Files are the only durable store:
 *   <library root>/<book title>/<volume title>/<chapter title>.txt
 *   <library root>/<book title>/metadata.json
 *   <library root>/<book title>/<volume title>/<chapter title>.txt.bak
 *
 * The browser half reaches this service through an authenticated
 * `ctx.connection.fetch` route. Model calls use the Harness `ctx.llm` path and
 * the current default model selection; no session log or preset is modified.
 */
import { promises as fsp } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { randomUUID } from 'node:crypto'
import {
  buildDiffSegments,
  composeSelection,
  hunksOf,
  polishLooksFaithful,
} from './lib/diff.js'
import {
  CONTINUE_SYSTEM_PROMPT,
  POLISH_SYSTEM_PROMPT,
  REVIEW_SYSTEM_PROMPT,
  WRITE_SYSTEM_PROMPT,
  buildContinuePrompt,
  buildOcSystemPrompt,
  buildPolishPrompt,
  buildReviewPrompt,
  buildWritePrompt,
  normalizeOneParagraph,
  parsePolishResult,
  parseWriteOptions,
  polishOutputIsUsable,
  stripModelFence,
} from './lib/prompts.js'

export const ROUTE_PATH = '/api/novel-workshop/op'
const METADATA_FILE = 'metadata.json'
const PROPOSAL_TTL_MS = 60 * 60 * 1000

class WorkshopError extends Error {
  constructor(message, status = 400, code = 'bad-request') {
    super(message)
    this.name = 'WorkshopError'
    this.status = status
    this.code = code
  }
}

function nowIso() {
  return new Date().toISOString()
}

function cleanText(value, label, { required = true, max = 200 } = {}) {
  const text = String(value ?? '').trim()
  if (required && !text) throw new WorkshopError(`${label}不能为空`)
  if (text.length > max) throw new WorkshopError(`${label}过长（最多 ${max} 个字符）`)
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) throw new WorkshopError(`${label}含有不可见控制字符`)
  return text
}

function safeSegment(value, label, max = 120) {
  const text = cleanText(value, label, { max })
  if (text === '.' || text === '..') throw new WorkshopError(`${label}不合法`)
  if (/[\\/:*?"<>|]/.test(text) || /[\u0000-\u001f]/.test(text)) {
    throw new WorkshopError(`${label}不能包含 \\ / : * ? " < > | 等字符`)
  }
  if (/[. ]$/.test(text)) throw new WorkshopError(`${label}不能以空格或句点结尾`)
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(text)) {
    throw new WorkshopError(`${label}不能使用系统保留名称`)
  }
  return text
}

function chapterTitle(value) {
  const raw = cleanText(value, '章节名')
  const text = raw.replace(/\.txt$/i, '')
  if (!text) throw new WorkshopError('章节名不能为空')
  return safeSegment(text, '章节名')
}

function normalizeRelPath(value) {
  return String(value).replaceAll('\\', '/')
}

function resolveRoot(value) {
  if (typeof value !== 'string' || !value.trim()) throw new WorkshopError('请先选择书库目录')
  return resolve(value.trim())
}

function safeInside(base, relative) {
  const baseResolved = resolve(base)
  const full = resolve(baseResolved, ...normalizeRelPath(relative).split('/'))
  if (full !== baseResolved && !full.startsWith(baseResolved + sep)) {
    throw new WorkshopError('文件路径越出了书籍目录')
  }
  return full
}

function chapterFile(volumeTitle, title) {
  return normalizeRelPath(join(volumeTitle, `${title}.txt`))
}

function flattenChapters(metadata) {
  const list = []
  for (const volume of metadata.volumes) {
    for (const chapter of volume.chapters) list.push({ volume, chapter })
  }
  return list
}

function findChapter(metadata, chapterId) {
  for (let volumeIndex = 0; volumeIndex < metadata.volumes.length; volumeIndex++) {
    const volume = metadata.volumes[volumeIndex]
    for (let chapterIndex = 0; chapterIndex < volume.chapters.length; chapterIndex++) {
      const chapter = volume.chapters[chapterIndex]
      if (chapter.id === chapterId) return { volume, chapter, volumeIndex, chapterIndex }
    }
  }
  throw new WorkshopError('章节不存在或已被删除', 404, 'chapter-not-found')
}

function findVolume(metadata, volumeId) {
  const volume = metadata.volumes.find(item => item.id === volumeId)
  if (!volume) throw new WorkshopError('卷不存在或已被删除', 404, 'volume-not-found')
  return volume
}

function sameName(a, b) {
  return a.toLocaleLowerCase() === b.toLocaleLowerCase()
}

function hasName(list, name, exceptId) {
  return list.some(item => item.id !== exceptId && sameName(item.title ?? item.name, name))
}

function normalizeMetadata(value, fallbackTitle = '') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new WorkshopError('metadata.json 格式不正确', 409, 'metadata-invalid')
  }
  const metadata = {
    schemaVersion: 1,
    title: typeof value.title === 'string' && value.title.trim() ? value.title : fallbackTitle,
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : nowIso(),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : nowIso(),
    volumes: Array.isArray(value.volumes) ? value.volumes : [],
    settingCards: Array.isArray(value.settingCards) ? value.settingCards : [],
    characterCards: Array.isArray(value.characterCards) ? value.characterCards : [],
    chapterTags: value.chapterTags && typeof value.chapterTags === 'object' && !Array.isArray(value.chapterTags)
      ? value.chapterTags
      : {},
  }
  for (const volume of metadata.volumes) {
    if (!volume || typeof volume !== 'object' || !Array.isArray(volume.chapters)) {
      throw new WorkshopError('metadata.json 的卷章结构不正确', 409, 'metadata-invalid')
    }
    volume.id = typeof volume.id === 'string' ? volume.id : randomUUID()
    volume.title = typeof volume.title === 'string' ? volume.title : '未命名卷'
    for (const chapter of volume.chapters) {
      if (!chapter || typeof chapter !== 'object') {
        throw new WorkshopError('metadata.json 的章节结构不正确', 409, 'metadata-invalid')
      }
      chapter.id = typeof chapter.id === 'string' ? chapter.id : randomUUID()
      chapter.title = typeof chapter.title === 'string' ? chapter.title : '未命名章节'
      chapter.file = typeof chapter.file === 'string'
        ? normalizeRelPath(chapter.file)
        : chapterFile(volume.title, chapter.title)
    }
  }
  for (const card of metadata.settingCards) {
    if (!card || typeof card !== 'object') continue
    if (!card.id) card.id = randomUUID()
    if (card.kind !== 'worldview' && card.kind !== 'world') card.kind = 'worldview'
    if (typeof card.title !== 'string') card.title = ''
    if (typeof card.content !== 'string') card.content = ''
  }
  for (const card of metadata.characterCards) {
    if (!card || typeof card !== 'object') continue
    if (!card.id) card.id = randomUUID()
    for (const key of ['name', 'personality', 'speechStyle', 'relations', 'experience', 'background']) {
      if (typeof card[key] !== 'string') card[key] = ''
    }
    // Reference images are stored on the card but are for the author's eyes only:
    // they are never read or injected into any generation context.
    card.images = Array.isArray(card.images)
      ? card.images.filter(image => typeof image === 'string' && image.length > 0)
      : []
  }
  for (const [tag, file] of Object.entries(metadata.chapterTags)) {
    if (typeof file !== 'string') delete metadata.chapterTags[tag]
    else metadata.chapterTags[tag] = normalizeRelPath(file)
  }
  return metadata
}

async function readMetadata(bookDir, fallbackTitle = '') {
  let raw
  try {
    raw = await fsp.readFile(join(bookDir, METADATA_FILE), 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') throw new WorkshopError('书籍的 metadata.json 不存在', 404, 'metadata-missing')
    throw error
  }
  try {
    return normalizeMetadata(JSON.parse(raw.replace(/^\uFEFF/, '')), fallbackTitle)
  } catch (error) {
    if (error instanceof WorkshopError) throw error
    throw new WorkshopError('metadata.json 不是有效的 JSON', 409, 'metadata-invalid')
  }
}

async function writeAtomic(file, content) {
  const temporary = `${file}.${process.pid}.${randomUUID()}.tmp`
  try {
    await fsp.writeFile(temporary, content, 'utf8')
    try {
      await fsp.rename(temporary, file)
    } catch (error) {
      if (error?.code === 'EPERM' || error?.code === 'EEXIST') {
        await fsp.copyFile(temporary, file)
        await fsp.rm(temporary, { force: true })
      } else {
        throw error
      }
    }
  } catch (error) {
    await fsp.rm(temporary, { force: true }).catch(() => {})
    throw error
  }
}

async function saveMetadata(bookDir, metadata) {
  metadata.updatedAt = nowIso()
  await writeAtomic(join(bookDir, METADATA_FILE), `${JSON.stringify(metadata, null, 2)}\n`)
}

async function exists(file) {
  try {
    await fsp.access(file)
    return true
  } catch {
    return false
  }
}

async function bookStats(metadata) {
  return {
    volumes: metadata.volumes.length,
    chapters: metadata.volumes.reduce((count, volume) => count + volume.chapters.length, 0),
  }
}

function bookView(bookId, metadata) {
  return { bookId, metadata }
}

const MAX_PREV_CHAPTERS = 5

function normalizePrevChapterCount(input) {
  if (input.prevChapterCount !== undefined && input.prevChapterCount !== null && input.prevChapterCount !== '') {
    const value = Number(input.prevChapterCount)
    if (Number.isFinite(value)) return Math.max(0, Math.min(MAX_PREV_CHAPTERS, Math.trunc(value)))
  }
  return input.includePrevChapter === true ? 1 : 0
}

function normalizeContext(value) {
  const input = value && typeof value === 'object' ? value : {}
  const strings = (candidate) => Array.isArray(candidate)
    ? [...new Set(candidate.filter(item => typeof item === 'string' && item.length > 0))]
    : []
  const prevChapterCount = normalizePrevChapterCount(input)
  return {
    settingIds: strings(input.settingIds),
    characterIds: strings(input.characterIds),
    // Legacy callers send includePrevChapter:true; it means "the latest 1 chapter".
    includePrevChapter: prevChapterCount > 0,
    prevChapterCount,
    tags: strings(input.tags),
  }
}

function normalizeInstructions(value) {
  const text = String(value ?? '').trim()
  if (text.length > 2000) throw new WorkshopError('附加要求过长（最多 2000 个字符）')
  return text
}

const MAX_CHARACTER_IMAGES = 8
const MAX_IMAGE_DATA_URL_LENGTH = 8_000_000

// Character reference images are base64 data URLs kept on the card. They exist
// only so the author can look at them in the editor; nothing here ever feeds
// them to a model.
function normalizeImages(value) {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw new WorkshopError('人物图片格式不正确', 400, 'image-invalid')
  const images = value.filter(item => typeof item === 'string' && item.length > 0)
  if (images.length > MAX_CHARACTER_IMAGES) {
    throw new WorkshopError(`人物图片最多 ${MAX_CHARACTER_IMAGES} 张`, 400, 'image-too-many')
  }
  for (const image of images) {
    if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(image)) {
      throw new WorkshopError('人物图片必须是 base64 图片数据', 400, 'image-invalid')
    }
    if (image.length > MAX_IMAGE_DATA_URL_LENGTH) {
      throw new WorkshopError('单张人物图片过大，请压缩后重试', 400, 'image-too-large')
    }
  }
  return images
}

function ocStemForName(name) {
  let stem = String(name ?? '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '')
  if (!stem) stem = '未命名人物'
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(stem)) stem = `_${stem}`
  return stem.slice(0, 120) || '未命名人物'
}

function normalizeOcRecord(value, character) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const messages = Array.isArray(input.messages)
    ? input.messages
      .filter(message => message && typeof message === 'object'
        && (message.role === 'user' || message.role === 'assistant')
        && typeof message.content === 'string')
      .map(message => ({
        role: message.role,
        content: message.content,
        ...(typeof message.at === 'string' ? { at: message.at } : {}),
        ...(message.role === 'assistant' && typeof message.provider === 'string' ? { provider: message.provider } : {}),
        ...(message.role === 'assistant' && typeof message.model === 'string' ? { model: message.model } : {}),
      }))
    : []
  const settingCardIds = Array.isArray(input.settingCardIds)
    ? [...new Set(input.settingCardIds.filter(id => typeof id === 'string' && id.length > 0))]
    : []
  return {
    version: 1,
    characterId: character.id,
    characterName: character.name,
    createdAt: typeof input.createdAt === 'string' ? input.createdAt : nowIso(),
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : nowIso(),
    settingCardIds,
    messages,
  }
}

function validSettingIds(metadata, ids) {
  const allowed = new Set(metadata.settingCards
    .filter(card => card.kind === 'worldview' || card.kind === 'world')
    .map(card => card.id))
  return ids.filter(id => allowed.has(id))
}

async function ocRecordBelongsTo(file, character) {
  try {
    const data = JSON.parse((await fsp.readFile(file, 'utf8')).replace(/^\uFEFF/, ''))
    return Boolean(data && (data.characterId === character.id
      || (!data.characterId && data.characterName === character.name)))
  } catch {
    return false
  }
}

async function ocFileForCharacter(bookDir, character) {
  const dir = join(bookDir, 'OC')
  const base = ocStemForName(character.name)
  const candidates = [base, `${base}~${character.id.slice(0, 8)}`, `${base}~${character.id}`]

  // 1. Files named after the current character name.
  for (const stem of candidates) {
    const file = join(dir, `${stem}.json`)
    if (await exists(file) && await ocRecordBelongsTo(file, character)) {
      return { file, relative: `OC/${stem}.json`, stem }
    }
  }

  // 2. A renamed/reused character keeps the same record: find it by characterId,
  // even when the filename still carries the former name.
  let entries = []
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.json')) continue
    const file = join(dir, entry.name)
    if (await ocRecordBelongsTo(file, character)) {
      const stem = entry.name.slice(0, -5)
      return { file, relative: `OC/${entry.name}`, stem }
    }
  }

  // 3. Otherwise use the first free filename for the current name. Damaged or
  // foreign files under a candidate name are never reused.
  for (const stem of candidates) {
    const file = join(dir, `${stem}.json`)
    if (!(await exists(file))) return { file, relative: `OC/${stem}.json`, stem }
  }
  const stem = `${base}~${character.id}`
  return { file: join(dir, `${stem}.json`), relative: `OC/${stem}.json`, stem }
}

async function readOcRecord(file, character) {
  if (!(await exists(file))) return { record: normalizeOcRecord({}, character), exists: false }
  let parsed
  try {
    parsed = JSON.parse((await fsp.readFile(file, 'utf8')).replace(/^\uFEFF/, ''))
  } catch {
    throw new WorkshopError('OC 对话记录不是有效的 JSON，请先修复或移走该文件', 409, 'oc-record-invalid')
  }
  return { record: normalizeOcRecord(parsed, character), exists: true }
}

function trimOcHistory(messages, maxMessages = 40, maxChars = 60000) {
  let start = 0
  let total = messages.reduce((sum, message) => sum + message.content.length, 0)
  while (start < messages.length && (messages.length - start > maxMessages || total > maxChars)) {
    total -= messages[start].content.length
    start++
  }
  while (start < messages.length && messages[start].role !== 'user') start++
  return messages.slice(start)
}

function buildOcModelMessages(history, newMessage, selection) {
  const messages = trimOcHistory(history).map((message) => {
    if (message.role === 'assistant') {
      return {
        id: randomUUID(),
        role: 'assistant',
        content: [{ type: 'text', text: message.content }],
        source: {
          kind: 'model',
          provider: message.provider || selection.provider,
          model: message.model || selection.model,
        },
      }
    }
    return {
      id: randomUUID(),
      role: 'user',
      content: [{ type: 'text', text: message.content }],
      source: { kind: 'user' },
    }
  })
  messages.push({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text: newMessage }],
    source: { kind: 'user' },
  })
  return messages
}

export class WorkshopService {
  constructor(ctx) {
    this.ctx = ctx
    this.proposals = new Map()
    this.ocLocks = new Map()
    this.lifetime = new AbortController()
    this.writeQueue = Promise.resolve()
    this.disposed = false
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.lifetime.abort()
    this.proposals.clear()
    this.ocLocks.clear()
  }

  withOcLock(key, operation) {
    const previous = this.ocLocks.get(key) ?? Promise.resolve()
    const run = previous.then(operation, operation)
    const settled = run.then(() => undefined, () => undefined).finally(() => {
      if (this.ocLocks.get(key) === settled) this.ocLocks.delete(key)
    })
    this.ocLocks.set(key, settled)
    return run
  }

  enqueueWrite(operation) {
    const next = this.writeQueue.then(operation, operation)
    this.writeQueue = next.then(() => undefined, () => undefined)
    return next
  }

  async dispatch(action, payload, signal) {
    if (typeof action !== 'string' || !action) throw new WorkshopError('缺少操作名称')
    const input = payload && typeof payload === 'object' ? payload : {}
    const callSignal = signal ?? this.lifetime.signal
    switch (action) {
      case 'library.list': return this.listBooks(input)
      case 'book.create': return this.createBook(input)
      case 'book.read': return this.readBook(input)
      case 'book.rename': return this.renameBook(input)
      case 'book.delete': return this.deleteBook(input)
      case 'volume.create': return this.createVolume(input)
      case 'volume.rename': return this.renameVolume(input)
      case 'volume.delete': return this.deleteVolume(input)
      case 'chapter.create': return this.createChapter(input)
      case 'chapter.read': return this.readChapter(input)
      case 'chapter.save': return this.saveChapter(input)
      case 'chapter.rename': return this.renameChapter(input)
      case 'chapter.delete': return this.deleteChapter(input)
      case 'chapter.tags': return this.setChapterTags(input)
      case 'card.save': return this.saveCard(input)
      case 'card.delete': return this.deleteCard(input)
      case 'polish.generate': return this.generatePolish(input, callSignal)
      case 'polish.review': return this.generateReview(input, callSignal)
      case 'polish.decide': return this.decidePolish(input)
      case 'polish.acceptAll': return this.acceptAllPolish(input)
      case 'continue.generate': return this.generateContinue(input, callSignal)
      case 'continue.accept': return this.acceptContinue(input)
      case 'write.generate': return this.generateWrite(input, callSignal)
      case 'write.accept': return this.acceptWrite(input)
      case 'oc.read': return this.readOc(input)
      case 'oc.saveContext': return this.saveOcContext(input)
      case 'oc.chat': return this.ocChat(input, callSignal)
      case 'oc.clear': return this.clearOc(input)
      case 'proposal.discard': return this.discardProposal(input)
      default: throw new WorkshopError(`未知操作：${action}`, 404, 'unknown-action')
    }
  }

  async listBooks(payload) {
    const root = resolveRoot(payload.root)
    let entries
    try {
      entries = await fsp.readdir(root, { withFileTypes: true })
    } catch (error) {
      if (error?.code === 'ENOENT') return { root, books: [], errors: [] }
      throw error
    }
    const books = []
    const errors = []
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const bookDir = join(root, entry.name)
      if (!(await exists(join(bookDir, METADATA_FILE)))) continue
      try {
        const metadata = await readMetadata(bookDir, entry.name)
        books.push({
          bookId: entry.name,
          title: metadata.title || entry.name,
          ...(await bookStats(metadata)),
          updatedAt: metadata.updatedAt,
        })
      } catch (error) {
        errors.push({ bookId: entry.name, message: error?.message || String(error) })
      }
    }
    books.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    return { root, books, errors }
  }

  async createBook(payload) {
    const root = resolveRoot(payload.root)
    const title = safeSegment(payload.title, '书名')
    return this.enqueueWrite(async () => {
      const bookDir = join(root, title)
      await fsp.mkdir(root, { recursive: true })
      if (await exists(bookDir)) throw new WorkshopError('该目录下已有同名书籍或文件夹', 409, 'book-exists')
      const volume = { id: randomUUID(), title: '第一卷', chapters: [] }
      const chapter = { id: randomUUID(), title: '第一章', file: chapterFile(volume.title, '第一章') }
      volume.chapters.push(chapter)
      const metadata = normalizeMetadata({
        title,
        volumes: [volume],
        settingCards: [],
        characterCards: [],
        chapterTags: {},
      }, title)
      try {
        await fsp.mkdir(join(bookDir, volume.title), { recursive: true })
        await fsp.writeFile(join(bookDir, chapter.file), '', 'utf8')
        await saveMetadata(bookDir, metadata)
      } catch (error) {
        await fsp.rm(bookDir, { recursive: true, force: true }).catch(() => {})
        throw error
      }
      return { bookId: title, metadata }
    })
  }

  async requireBook(payload) {
    const root = resolveRoot(payload.root)
    const bookId = safeSegment(payload.bookId, '书名')
    const bookDir = join(root, bookId)
    if (!(await exists(bookDir))) throw new WorkshopError('书籍不存在或已被删除', 404, 'book-not-found')
    const metadata = await readMetadata(bookDir, bookId)
    return { root, bookId, bookDir, metadata }
  }

  async readBook(payload) {
    const { bookId, metadata } = await this.requireBook(payload)
    return bookView(bookId, metadata)
  }

  async renameBook(payload) {
    const { root, bookId, bookDir, metadata } = await this.requireBook(payload)
    const title = safeSegment(payload.title, '书名')
    if (title === bookId) return bookView(bookId, metadata)
    return this.enqueueWrite(async () => {
      const target = join(root, title)
      if (await exists(target)) throw new WorkshopError('该目录下已有同名书籍或文件夹', 409, 'book-exists')
      await fsp.rename(bookDir, target)
      const previousTitle = metadata.title
      metadata.title = title
      try {
        await saveMetadata(target, metadata)
      } catch (error) {
        metadata.title = previousTitle
        await fsp.rename(target, bookDir).catch(() => {})
        throw error
      }
      return bookView(title, metadata)
    })
  }

  async deleteBook(payload) {
    const { bookId, bookDir } = await this.requireBook(payload)
    return this.enqueueWrite(async () => {
      await fsp.rm(bookDir, { recursive: true, force: true })
      return { deleted: true, bookId }
    })
  }

  async createVolume(payload) {
    const { bookId, bookDir, metadata } = await this.requireBook(payload)
    const title = safeSegment(payload.title, '卷名')
    if (hasName(metadata.volumes, title)) throw new WorkshopError('本书已有同名卷', 409, 'volume-exists')
    return this.enqueueWrite(async () => {
      const volume = { id: randomUUID(), title, chapters: [] }
      const dir = join(bookDir, title)
      if (await exists(dir)) throw new WorkshopError('该卷目录已经存在', 409, 'volume-exists')
      await fsp.mkdir(dir)
      metadata.volumes.push(volume)
      try {
        await saveMetadata(bookDir, metadata)
      } catch (error) {
        metadata.volumes.pop()
        await fsp.rm(dir, { recursive: true, force: true }).catch(() => {})
        throw error
      }
      return bookView(bookId, metadata)
    })
  }

  async renameVolume(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const volume = findVolume(metadata, String(payload.volumeId ?? ''))
    const title = safeSegment(payload.title, '卷名')
    if (title === volume.title) return bookView(bookId, metadata)
    if (hasName(metadata.volumes, title, volume.id)) throw new WorkshopError('本书已有同名卷', 409, 'volume-exists')
    return this.enqueueWrite(async () => {
      const oldDir = join(bookDir, volume.title)
      const newDir = join(bookDir, title)
      if (await exists(newDir)) throw new WorkshopError('目标卷目录已经存在', 409, 'volume-exists')
      await fsp.rename(oldDir, newDir)
      const previousTitle = volume.title
      const previousFiles = volume.chapters.map(chapter => chapter.file)
      const previousTags = { ...metadata.chapterTags }
      volume.title = title
      for (const chapter of volume.chapters) {
        chapter.file = normalizeRelPath(join(title, basename(chapter.file)))
      }
      for (const [tag, file] of Object.entries(metadata.chapterTags)) {
        if (file === previousTitle || file.startsWith(`${previousTitle}/`)) {
          metadata.chapterTags[tag] = `${title}/${file.slice(previousTitle.length + 1)}`
        }
      }
      try {
        await saveMetadata(bookDir, metadata)
      } catch (error) {
        volume.title = previousTitle
        volume.chapters.forEach((chapter, index) => { chapter.file = previousFiles[index] })
        metadata.chapterTags = previousTags
        await fsp.rename(newDir, oldDir).catch(() => {})
        throw error
      }
      return bookView(bookId, metadata)
    })
  }

  async deleteVolume(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const volume = findVolume(metadata, String(payload.volumeId ?? ''))
    return this.enqueueWrite(async () => {
      await fsp.rm(join(bookDir, volume.title), { recursive: true, force: true })
      metadata.volumes = metadata.volumes.filter(item => item.id !== volume.id)
      for (const [tag, file] of Object.entries(metadata.chapterTags)) {
        if (file === volume.title || file.startsWith(`${volume.title}/`)) delete metadata.chapterTags[tag]
      }
      await saveMetadata(bookDir, metadata)
      return bookView(bookId, metadata)
    })
  }

  async createChapter(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const volume = findVolume(metadata, String(payload.volumeId ?? ''))
    const title = chapterTitle(payload.title)
    if (hasName(volume.chapters, title)) throw new WorkshopError('本卷已有同名章节', 409, 'chapter-exists')
    return this.enqueueWrite(async () => {
      const file = chapterFile(volume.title, title)
      const full = safeInside(bookDir, file)
      await fsp.mkdir(dirname(full), { recursive: true })
      try {
        await fsp.writeFile(full, '', { encoding: 'utf8', flag: 'wx' })
      } catch (error) {
        if (error?.code === 'EEXIST') throw new WorkshopError('章节文件已经存在', 409, 'chapter-exists')
        throw error
      }
      volume.chapters.push({ id: randomUUID(), title, file })
      try {
        await saveMetadata(bookDir, metadata)
      } catch (error) {
        volume.chapters.pop()
        await fsp.rm(full, { force: true }).catch(() => {})
        throw error
      }
      return bookView(bookId, metadata)
    })
  }

  async loadChapter(payload) {
    const { root, bookId, bookDir, metadata } = await this.requireBook(payload)
    const found = findChapter(metadata, String(payload.chapterId ?? ''))
    const full = safeInside(bookDir, found.chapter.file)
    let content
    try {
      content = await fsp.readFile(full, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') throw new WorkshopError('章节 TXT 文件不存在', 404, 'chapter-file-missing')
      throw error
    }
    return { root, bookId, bookDir, metadata, ...found, full, content }
  }

  async readChapter(payload) {
    const loaded = await this.loadChapter(payload)
    return {
      bookId: loaded.bookId,
      metadata: loaded.metadata,
      chapterId: loaded.chapter.id,
      volumeId: loaded.volume.id,
      title: loaded.chapter.title,
      file: loaded.chapter.file,
      content: loaded.content,
    }
  }

  async saveChapter(payload) {
    const loaded = await this.loadChapter(payload)
    const content = typeof payload.content === 'string' ? payload.content : ''
    return this.enqueueWrite(async () => {
      await fsp.writeFile(loaded.full, content, 'utf8')
      return { saved: true, chapterId: loaded.chapter.id, length: content.length }
    })
  }

  async renameChapter(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const found = findChapter(metadata, String(payload.chapterId ?? ''))
    const title = chapterTitle(payload.title)
    if (title === found.chapter.title) return bookView(bookId, metadata)
    if (hasName(found.volume.chapters, title, found.chapter.id)) {
      throw new WorkshopError('本卷已有同名章节', 409, 'chapter-exists')
    }
    return this.enqueueWrite(async () => {
      const oldRel = found.chapter.file
      const oldFull = safeInside(bookDir, oldRel)
      const newRel = chapterFile(found.volume.title, title)
      const newFull = safeInside(bookDir, newRel)
      if (await exists(newFull)) throw new WorkshopError('目标章节文件已经存在', 409, 'chapter-exists')
      await fsp.rename(oldFull, newFull)
      const oldBak = `${oldFull}.bak`
      const newBak = `${newFull}.bak`
      if (await exists(oldBak)) await fsp.rename(oldBak, newBak).catch(() => {})
      const previousTitle = found.chapter.title
      const previousTags = { ...metadata.chapterTags }
      found.chapter.title = title
      found.chapter.file = newRel
      for (const [tag, file] of Object.entries(metadata.chapterTags)) {
        if (file === oldRel) metadata.chapterTags[tag] = newRel
      }
      try {
        await saveMetadata(bookDir, metadata)
      } catch (error) {
        found.chapter.title = previousTitle
        found.chapter.file = oldRel
        metadata.chapterTags = previousTags
        await fsp.rename(newFull, oldFull).catch(() => {})
        if (await exists(newBak)) await fsp.rename(newBak, oldBak).catch(() => {})
        throw error
      }
      return bookView(bookId, metadata)
    })
  }

  async deleteChapter(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const found = findChapter(metadata, String(payload.chapterId ?? ''))
    return this.enqueueWrite(async () => {
      const full = safeInside(bookDir, found.chapter.file)
      await fsp.rm(full, { force: true })
      await fsp.rm(`${full}.bak`, { force: true })
      found.volume.chapters = found.volume.chapters.filter(chapter => chapter.id !== found.chapter.id)
      for (const [tag, file] of Object.entries(metadata.chapterTags)) {
        if (file === found.chapter.file) delete metadata.chapterTags[tag]
      }
      await saveMetadata(bookDir, metadata)
      return bookView(bookId, metadata)
    })
  }

  async setChapterTags(payload) {
    const { bookDir, metadata, bookId } = await this.requireBook(payload)
    const found = findChapter(metadata, String(payload.chapterId ?? ''))
    if (!Array.isArray(payload.tags)) throw new WorkshopError('标签格式不正确')
    const tags = []
    for (const raw of payload.tags) {
      const tag = cleanText(raw, '标签', { max: 60 })
      if (tag.includes('\n')) throw new WorkshopError('标签不能换行')
      if (!tags.includes(tag)) tags.push(tag)
    }
    return this.enqueueWrite(async () => {
      for (const tag of tags) {
        const owner = metadata.chapterTags[tag]
        if (owner && owner !== found.chapter.file) {
          throw new WorkshopError(`标签「${tag}」已被其他章节使用，请换一个标签名`, 409, 'tag-in-use')
        }
      }
      for (const [tag, file] of Object.entries(metadata.chapterTags)) {
        if (file === found.chapter.file) delete metadata.chapterTags[tag]
      }
      for (const tag of tags) metadata.chapterTags[tag] = found.chapter.file
      await saveMetadata(bookDir, metadata)
      return bookView(bookId, metadata)
    })
  }

  async saveCard(payload) {
    const kind = String(payload.kind ?? '')
    const card = payload.card && typeof payload.card === 'object' ? payload.card : {}
    return this.enqueueWrite(async () => {
      const { bookDir, metadata, bookId } = await this.requireBook(payload)
      if (kind === 'worldview' || kind === 'world') {
        const title = cleanText(card.title, '设定名称', { max: 100 })
        const content = String(card.content ?? '')
        if (content.length > 200000) throw new WorkshopError('设定内容过长', 400, 'card-too-long')
        if (card.id) {
          const existing = metadata.settingCards.find(item => item.id === card.id)
          if (!existing || existing.kind !== kind) throw new WorkshopError('设定卡不存在', 404, 'card-not-found')
          existing.title = title
          existing.content = content
          existing.updatedAt = nowIso()
        } else {
          metadata.settingCards.push({
            id: randomUUID(), kind, title, content, updatedAt: nowIso(),
          })
        }
      } else if (kind === 'character') {
        const name = cleanText(card.name, '人物姓名', { max: 100 })
        const existing = card.id ? metadata.characterCards.find(item => item.id === card.id) : undefined
        if (card.id && !existing) throw new WorkshopError('人物卡不存在', 404, 'card-not-found')
        const fields = {}
        for (const [key, label] of [['personality', '性格'], ['speechStyle', '说话风格'], ['relations', '关系'], ['experience', '经历'], ['background', '背景补充']]) {
          const raw = card[key]
          fields[key] = raw === undefined && existing ? (existing[key] ?? '') : String(raw ?? '')
          if (fields[key].length > 50000) throw new WorkshopError(`${label}内容过长`, 400, 'card-too-long')
        }
        // Reference images are view-only: stored on the card, never injected into AI context.
        const images = card.images === undefined && existing
          ? (Array.isArray(existing.images) ? existing.images : [])
          : normalizeImages(card.images)
        fields.images = images
        if (existing) {
          existing.name = name
          Object.assign(existing, fields)
          existing.updatedAt = nowIso()
        } else {
          metadata.characterCards.push({ id: randomUUID(), name, ...fields, updatedAt: nowIso() })
        }
      } else {
        throw new WorkshopError('未知的设定卡类型')
      }
      await saveMetadata(bookDir, metadata)
      return bookView(bookId, metadata)
    })
  }

  async deleteCard(payload) {
    const kind = String(payload.kind ?? '')
    const id = String(payload.id ?? '')
    return this.enqueueWrite(async () => {
      const { bookDir, metadata, bookId } = await this.requireBook(payload)
      if (kind === 'worldview' || kind === 'world') {
        const before = metadata.settingCards.length
        metadata.settingCards = metadata.settingCards.filter(item => !(item.id === id && item.kind === kind))
        if (metadata.settingCards.length === before) throw new WorkshopError('设定卡不存在', 404, 'card-not-found')
      } else if (kind === 'character') {
        const before = metadata.characterCards.length
        metadata.characterCards = metadata.characterCards.filter(item => item.id !== id)
        if (metadata.characterCards.length === before) throw new WorkshopError('人物卡不存在', 404, 'card-not-found')
      } else {
        throw new WorkshopError('未知的设定卡类型')
      }
      await saveMetadata(bookDir, metadata)
      return bookView(bookId, metadata)
    })
  }

  async buildInjectedContext(loaded, contextInput, options = {}) {
    const context = normalizeContext(contextInput)
    const blocks = []
    const blockByPath = new Map()

    for (const id of context.settingIds) {
      const card = loaded.metadata.settingCards.find(item => item.id === id)
      if (!card || (card.kind !== 'worldview' && card.kind !== 'world')) {
        throw new WorkshopError('勾选的设定卡已不存在，请重新选择', 409, 'context-stale')
      }
      blocks.push({
        label: `${card.kind === 'worldview' ? '世界观' : '世界设定'} · ${card.title}`,
        content: card.content || '（空）',
      })
    }
    for (const id of context.characterIds) {
      const card = loaded.metadata.characterCards.find(item => item.id === id)
      if (!card) throw new WorkshopError('勾选的人物卡已不存在，请重新选择', 409, 'context-stale')
      const lines = [
        `姓名：${card.name}`,
        `性格：${card.personality || '（未填写）'}`,
        `说话风格：${card.speechStyle || '（未填写）'}`,
        `关系：${card.relations || '（未填写）'}`,
      ]
      if (card.experience) lines.push(`经历：${card.experience}`)
      if (card.background) lines.push(`背景补充：${card.background}`)
      const backgroundNote = '（以下人物卡仅作背景参考：只可用于保持已出场人物的既有设定与语气，禁止据此提前写入尚未发生的剧情、尚未见面的人物关系、未来称呼或未揭示的设定；只写当前原文时间点之前已发生或正在发生的内容，当前原文未出场的人物不要主动描写。）'
      blocks.push({ label: `人物卡 · ${card.name}`, content: `${backgroundNote}\n${lines.join('\n')}` })
    }

    if (context.prevChapterCount > 0) {
      const flat = flattenChapters(loaded.metadata)
      const index = flat.findIndex(item => item.chapter.id === loaded.chapter.id)
      if (index > 0) {
        const count = Math.min(context.prevChapterCount, index, MAX_PREV_CHAPTERS)
        const start = index - count
        // Keep the preceding chapters in chronological order (oldest first).
        for (let i = start; i < index; i++) {
          const item = flat[i]
          const full = safeInside(loaded.bookDir, item.chapter.file)
          const content = await this.readContextFile(full, `前章「${item.chapter.title}」`)
          const label = count === 1
            ? `上一章衔接 · ${item.chapter.title}`
            : `前文衔接（${i - start + 1}/${count}） · ${item.chapter.title}`
          const block = { label, content }
          blocks.push(block)
          blockByPath.set(item.chapter.file, block)
        }
      }
    }

    for (const tag of context.tags) {
      const file = loaded.metadata.chapterTags[tag]
      if (!file) throw new WorkshopError(`勾选的标签「${tag}」已不存在，请重新选择`, 409, 'context-stale')
      // Continuation already carries the full current chapter as its base, so
      // a tag pointing at that same chapter is skipped. Polish may still want
      // the whole chapter as reference for the selected excerpt.
      if (options.skipCurrentChapterTag === true && file === loaded.chapter.file) continue
      const existing = blockByPath.get(file)
      if (existing) {
        existing.label += `（亦为章节标签 · ${tag}）`
        continue
      }
      const full = safeInside(loaded.bookDir, file)
      const content = await this.readContextFile(full, `标签「${tag}」指向的章节`)
      const chapter = flattenChapters(loaded.metadata).find(item => item.chapter.file === file)?.chapter
      const block = { label: `章节标签 · ${tag}${chapter ? `（${chapter.title}）` : ''}`, content }
      blocks.push(block)
      blockByPath.set(file, block)
    }

    const total = blocks.reduce((sum, block) => sum + block.label.length + block.content.length, 0)
    if (total > 400000) {
      throw new WorkshopError('所选上下文过长（超过 40 万字符），请减少勾选后再生成', 413, 'context-too-large')
    }
    return blocks
  }

  async readContextFile(full, label) {
    try {
      return await fsp.readFile(full, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') throw new WorkshopError(`${label}不存在或已被删除`, 409, 'context-file-missing')
      throw error
    }
  }

  resolveModelSelection() {
    const selection = this.ctx.agentDefaultModel?.currentSelection?.()
    if (!selection || !selection.provider || !selection.model) {
      throw new WorkshopError('当前没有可用的默认模型，请先在模型设置中选择模型', 503, 'model-unavailable')
    }
    return selection
  }

  async callModelMessages(system, messages, signal, maxTokens, selection = this.resolveModelSelection()) {
    signal.throwIfAborted()
    let prepared
    try {
      prepared = await this.ctx.llm.prepareCall({
        provider: selection.provider,
        model: selection.model,
        ...(selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort }),
        maxTokens,
      }, signal)
    } catch (error) {
      if (signal.aborted) throw new WorkshopError('生成已取消', 499, 'cancelled')
      throw new WorkshopError(`模型准备失败：${error?.message || String(error)}`, 502, 'model-error')
    }
    const stream = prepared.stream({
      ...prepared.config,
      messages,
      system,
      tools: [],
      signal,
    })
    let text = ''
    let finish
    let sawTool = false
    try {
      for await (const chunk of stream) {
        signal.throwIfAborted()
        if (chunk.type === 'text-delta') text += chunk.text
        else if (chunk.type === 'block-start' && chunk.blockType === 'tool-call') sawTool = true
        else if (chunk.type === 'block-end' && chunk.block?.type === 'tool-call') sawTool = true
        else if (chunk.type === 'finish') finish = chunk.reason
      }
    } catch (error) {
      if (signal.aborted) throw new WorkshopError('生成已取消', 499, 'cancelled')
      throw new WorkshopError(`模型生成失败：${error?.message || String(error)}`, 502, 'model-error')
    }
    if (finish?.kind === 'aborted') throw new WorkshopError('生成已取消', 499, 'cancelled')
    if (finish?.kind === 'error') {
      throw new WorkshopError(`模型生成失败：${finish.failure?.message || '未知错误'}`, 502, 'model-error')
    }
    if (finish?.kind === 'tool-calls' || sawTool) {
      throw new WorkshopError('模型返回了意外的工具调用，请重试', 502, 'model-error')
    }
    if (finish?.kind === 'max-tokens') {
      throw new WorkshopError('模型输出达到长度上限，请缩小选区或重试', 502, 'model-truncated')
    }
    if (finish?.kind !== 'stop') throw new WorkshopError('模型没有正常完成输出', 502, 'model-error')
    if (!text.trim()) throw new WorkshopError('模型返回了空结果，请重试', 502, 'model-empty')
    return text
  }

  async callModel(system, prompt, signal, maxTokens) {
    return this.callModelMessages(system, [{ role: 'user', content: [{ type: 'text', text: prompt }] }], signal, maxTokens)
  }

  async generatePolish(payload, signal) {
    const loaded = await this.loadChapter(payload)
    const start = Number.isInteger(payload.start) ? payload.start : Number(payload.start)
    const end = Number.isInteger(payload.end) ? payload.end : Number(payload.end)
    const selection = typeof payload.selection === 'string' ? payload.selection : ''
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start) {
      throw new WorkshopError('请先在正文中选中一段文字')
    }
    if (!selection.trim()) throw new WorkshopError('请先在正文中选中一段文字')
    if (end - start !== selection.length) throw new WorkshopError('选区位置不一致，请重新选择')
    if (end > loaded.content.length || loaded.content.slice(start, end) !== selection) {
      throw new WorkshopError('选中的原文已变化，请重新选择后再试', 409, 'selection-stale')
    }
    if (selection.length > 120000) throw new WorkshopError('选中的文字过长（最多 12 万字符）', 413, 'selection-too-large')
    const instruction = normalizeInstructions(payload.instruction)
    const contextBlocks = await this.buildInjectedContext(loaded, payload.context)
    const prompt = buildPolishPrompt({ selection, instruction, contextBlocks })
    // Pure-text polish no longer carries diagnosis / change-list JSON, but keep
    // a generous dynamic budget so a ~3000-character Chinese passage is not cut off.
    const outputBudget = Math.min(16384, Math.max(8192, Math.ceil(selection.length * 2.4) + 2048))
    const sameText = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '')
    const retryNote = '上一次的输出不合格（复述原文或没有完成润色）。请重新输出：只输出润色后的最终正文，不要复述原文，不要输出诊断、解释、自检过程、标题、对比标签或修改标记。可以适当补充感官、动作、心理或环境细节，但不得新增剧情事件、人物、道具，不得改变设定、人物关系、剧情走向，也不得提前写入人物卡里尚未发生的未来关系、未来称呼或未揭示的设定。'
    // The model is asked for pure final prose; parsePolishResult is kept only as a
    // defensive extractor in case a model wraps the prose in stray headings.
    let parsed = parsePolishResult(await this.callModel(POLISH_SYSTEM_PROMPT, prompt, signal, outputBudget))
    let revised = parsed && parsed.revised ? parsed.revised.trim() : ''
    if (!revised || sameText(selection, revised)) {
      const retryPrompt = `${prompt}\n\n【特别提醒】${retryNote}`
      parsed = parsePolishResult(await this.callModel(POLISH_SYSTEM_PROMPT, retryPrompt, signal, outputBudget))
      revised = parsed && parsed.revised ? parsed.revised.trim() : ''
    }
    if (!revised || !polishOutputIsUsable(selection, revised)) {
      throw new WorkshopError('模型没有返回可用的润色结果，请重试', 502, 'model-empty')
    }
    if (!polishLooksFaithful(selection, revised)) {
      throw new WorkshopError('润色结果扩写过多，疑似新增原文没有的内容，已拦截。请重新生成或缩小选区。', 422, 'unfaithful')
    }
    if (sameText(selection, revised)) throw new WorkshopError('模型没有对文字做出实质性修改，请重试或补充润色要求。', 422, 'no-change')
    const segments = buildDiffSegments(selection, revised)
    const hunks = hunksOf(segments)
    if (hunks.length === 0) throw new WorkshopError('润色结果与原文一致，没有可应用的修改。', 422, 'no-change')
    this.pruneProposals()
    const proposalId = randomUUID()
    const proposal = {
      kind: 'polish',
      id: proposalId,
      root: loaded.root,
      bookId: loaded.bookId,
      chapterId: loaded.chapter.id,
      filePath: loaded.full,
      baseText: loaded.content,
      workingText: loaded.content,
      start,
      end,
      originalSelection: selection,
      revisedText: revised,
      segments,
      decisions: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    this.proposals.set(proposalId, proposal)
    return this.polishView(proposal, { changed: false })
  }

  async generateReview(payload, signal) {
    const loaded = await this.loadChapter(payload)
    const start = Number.isInteger(payload.start) ? payload.start : Number(payload.start)
    const end = Number.isInteger(payload.end) ? payload.end : Number(payload.end)
    const selection = typeof payload.selection === 'string' ? payload.selection : ''
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start) {
      throw new WorkshopError('请先在正文中选中一段文字')
    }
    if (!selection.trim()) throw new WorkshopError('请先在正文中选中一段文字')
    if (end - start !== selection.length) throw new WorkshopError('选区位置不一致，请重新选择')
    if (end > loaded.content.length || loaded.content.slice(start, end) !== selection) {
      throw new WorkshopError('选中的原文已变化，请重新选择后再试', 409, 'selection-stale')
    }
    if (selection.length > 120000) throw new WorkshopError('选中的文字过长（最多 12 万字符）', 413, 'selection-too-large')
    const instruction = normalizeInstructions(payload.instruction)
    const contextBlocks = await this.buildInjectedContext(loaded, payload.context)
    const prompt = buildReviewPrompt({ selection, instruction, contextBlocks })
    const raw = await this.callModel(REVIEW_SYSTEM_PROMPT, prompt, signal, 4096)
    const review = stripModelFence(raw)
    if (!review.trim()) throw new WorkshopError('模型返回了空评价，请重试', 502, 'model-empty')
    return { review }
  }

  polishView(proposal, extra = {}) {
    return {
      proposalId: proposal.id,
      type: 'polish',
      segments: proposal.segments,
      decisions: { ...proposal.decisions },
      chapterText: proposal.workingText,
      backupName: `${basename(proposal.filePath)}.bak`,
      ...extra,
    }
  }

  requireProposal(proposalId, kind) {
    const proposal = this.proposals.get(String(proposalId ?? ''))
    if (!proposal) throw new WorkshopError('生成结果已过期，请重新生成', 410, 'proposal-expired')
    if (kind && proposal.kind !== kind) throw new WorkshopError('生成结果类型不匹配', 400, 'proposal-kind')
    if (Date.now() - proposal.createdAt > PROPOSAL_TTL_MS) {
      this.proposals.delete(proposal.id)
      throw new WorkshopError('生成结果已过期，请重新生成', 410, 'proposal-expired')
    }
    return proposal
  }

  async decidePolish(payload) {
    const proposal = this.requireProposal(payload.proposalId, 'polish')
    const hunkId = String(payload.hunkId ?? '')
    const decision = payload.decision === 'accept' ? 'accept' : payload.decision === 'reject' ? 'reject' : undefined
    if (!decision) throw new WorkshopError('采纳决定不正确')
    const hunk = hunksOf(proposal.segments).find(segment => segment.id === hunkId)
    if (!hunk) throw new WorkshopError('差异片段不存在', 404, 'hunk-not-found')
    if (proposal.decisions[hunkId] === decision) return this.polishView(proposal, { changed: false })
    return this.enqueueWrite(async () => {
      if (proposal.decisions[hunkId] === decision) return this.polishView(proposal, { changed: false })
      const previousDecision = proposal.decisions[hunkId]
      proposal.decisions[hunkId] = decision
      const selected = composeSelection(proposal.segments, proposal.decisions)
      const candidate = proposal.baseText.slice(0, proposal.start) + selected + proposal.baseText.slice(proposal.end)
      if (candidate === proposal.workingText) {
        proposal.updatedAt = Date.now()
        return this.polishView(proposal, { changed: false })
      }
      try {
        const current = await fsp.readFile(proposal.filePath, 'utf8')
        if (current !== proposal.workingText) {
          throw new WorkshopError('章节正文已在别处发生变化，本次采纳未写入。请关闭面板后重新生成。', 409, 'chapter-changed')
        }
        const backupFull = await this.backupAndWrite(proposal.filePath, candidate)
        proposal.workingText = candidate
        proposal.updatedAt = Date.now()
        return this.polishView(proposal, {
          changed: true,
          chapterText: candidate,
          backupPath: basename(backupFull),
        })
      } catch (error) {
        if (previousDecision === undefined) delete proposal.decisions[hunkId]
        else proposal.decisions[hunkId] = previousDecision
        throw error
      }
    })
  }

  async acceptAllPolish(payload) {
    const proposal = this.requireProposal(payload.proposalId, 'polish')
    return this.enqueueWrite(async () => {
      let changed = false
      const previous = { ...proposal.decisions }
      for (const hunk of hunksOf(proposal.segments)) proposal.decisions[hunk.id] = 'accept'
      const candidate = proposal.baseText.slice(0, proposal.start) + proposal.revisedText + proposal.baseText.slice(proposal.end)
      if (candidate === proposal.workingText) {
        proposal.updatedAt = Date.now()
        return this.polishView(proposal, { changed: false })
      }
      try {
        const current = await fsp.readFile(proposal.filePath, 'utf8')
        if (current !== proposal.workingText) {
          throw new WorkshopError('章节正文已在别处发生变化，本次采纳未写入。请关闭面板后重新生成。', 409, 'chapter-changed')
        }
        const backupFull = await this.backupAndWrite(proposal.filePath, candidate)
        proposal.workingText = candidate
        proposal.updatedAt = Date.now()
        changed = true
        return this.polishView(proposal, {
          changed,
          chapterText: candidate,
          backupPath: basename(backupFull),
        })
      } catch (error) {
        proposal.decisions = previous
        throw error
      }
    })
  }

  async generateContinue(payload, signal) {
    const loaded = await this.loadChapter(payload)
    const instruction = normalizeInstructions(payload.instruction)
    const contextBlocks = await this.buildInjectedContext(loaded, payload.context, { skipCurrentChapterTag: true })
    const prompt = buildContinuePrompt({ chapterText: loaded.content, instruction, contextBlocks })
    const raw = await this.callModel(CONTINUE_SYSTEM_PROMPT, prompt, signal, 2048)
    const generatedText = normalizeOneParagraph(raw)
    if (!generatedText) throw new WorkshopError('模型返回了空段落，请重新生成', 502, 'model-empty')
    this.pruneProposals()
    const proposalId = randomUUID()
    const proposal = {
      kind: 'continue',
      id: proposalId,
      root: loaded.root,
      bookId: loaded.bookId,
      chapterId: loaded.chapter.id,
      filePath: loaded.full,
      baseText: loaded.content,
      generatedText,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    this.proposals.set(proposalId, proposal)
    return {
      proposalId,
      type: 'continue',
      generatedText,
      backupName: `${basename(loaded.full)}.bak`,
    }
  }

  async acceptContinue(payload) {
    const proposal = this.requireProposal(payload.proposalId, 'continue')
    return this.enqueueWrite(async () => {
      const current = await fsp.readFile(proposal.filePath, 'utf8')
      if (current !== proposal.baseText) {
        throw new WorkshopError('章节正文已在别处发生变化，请重新生成后再采纳。', 409, 'chapter-changed')
      }
      const separator = current.length === 0 || current.endsWith('\n') ? '' : '\n'
      const nextText = current + separator + proposal.generatedText
      const backupFull = await this.backupAndWrite(proposal.filePath, nextText)
      proposal.baseText = nextText
      proposal.updatedAt = Date.now()
      this.proposals.delete(proposal.id)
      return {
        proposalId: proposal.id,
        type: 'continue',
        changed: true,
        chapterText: nextText,
        backupPath: basename(backupFull),
      }
    })
  }

  async generateWrite(payload, signal) {
    const loaded = await this.loadChapter(payload)
    const outline = String(payload.outline ?? '').trim()
    if (!outline) throw new WorkshopError('请输入粗纲')
    if (outline.length > 5000) throw new WorkshopError('粗纲过长（最多 5000 个字符）', 413, 'outline-too-long')
    const instruction = normalizeInstructions(payload.instruction)
    const contextBlocks = await this.buildInjectedContext(loaded, payload.context, { skipCurrentChapterTag: true })
    const prompt = buildWritePrompt({ chapterText: loaded.content, outline, instruction, contextBlocks })
    const raw = await this.callModel(WRITE_SYSTEM_PROMPT, prompt, signal, 3072)
    const options = parseWriteOptions(raw).slice(0, 3)
    if (options.length < 2) {
      throw new WorkshopError('模型没有返回至少 2 个候选段落，请重新生成', 502, 'model-error')
    }
    this.pruneProposals()
    const proposalId = randomUUID()
    const proposal = {
      kind: 'write',
      id: proposalId,
      root: loaded.root,
      bookId: loaded.bookId,
      chapterId: loaded.chapter.id,
      filePath: loaded.full,
      baseText: loaded.content,
      options: options.map((text, index) => ({ id: `o${index + 1}`, text })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    this.proposals.set(proposalId, proposal)
    return {
      proposalId,
      type: 'write',
      options: proposal.options,
      backupName: `${basename(loaded.full)}.bak`,
    }
  }

  async acceptWrite(payload) {
    const proposal = this.requireProposal(payload.proposalId, 'write')
    const option = proposal.options.find(item => item.id === String(payload.optionId ?? ''))
    if (!option) throw new WorkshopError('请选择一个候选段落', 404, 'write-option-not-found')
    return this.enqueueWrite(async () => {
      const current = await fsp.readFile(proposal.filePath, 'utf8')
      if (current !== proposal.baseText) {
        throw new WorkshopError('章节正文已在别处发生变化，请重新生成后再采纳。', 409, 'chapter-changed')
      }
      const separator = current.length === 0 || current.endsWith('\n') ? '' : '\n'
      const nextText = current + separator + option.text
      const backupFull = await this.backupAndWrite(proposal.filePath, nextText)
      proposal.baseText = nextText
      proposal.updatedAt = Date.now()
      this.proposals.delete(proposal.id)
      return {
        proposalId: proposal.id,
        type: 'write',
        changed: true,
        chapterText: nextText,
        backupPath: basename(backupFull),
        optionId: option.id,
      }
    })
  }

  requireCharacter(metadata, characterId) {
    const character = metadata.characterCards.find(card => card.id === characterId)
    if (!character) throw new WorkshopError('人物卡不存在或已被删除', 404, 'character-not-found')
    return character
  }

  normalizeOcContext(metadata, character, payload) {
    const rawIds = Array.isArray(payload.settingCardIds) ? payload.settingCardIds : []
    const settingCardIds = [...new Set(rawIds.filter(id => typeof id === 'string' && id.length > 0))]
    for (const id of settingCardIds) {
      const card = metadata.settingCards.find(item => item.id === id)
      if (!card || (card.kind !== 'worldview' && card.kind !== 'world')) {
        throw new WorkshopError('勾选的设定卡已不存在，请重新选择', 409, 'context-stale')
      }
    }
    const experience = typeof payload.experience === 'string'
      ? payload.experience
      : (character.experience || '')
    if (experience.length > 50000) throw new WorkshopError('人物经历过长（最多 5 万字符）', 413, 'experience-too-long')
    return { settingCardIds, experience }
  }

  async readOc(payload) {
    const { bookDir, metadata } = await this.requireBook(payload)
    const character = this.requireCharacter(metadata, String(payload.characterId ?? ''))
    const location = await ocFileForCharacter(bookDir, character)
    const { record, exists: recordExists } = await readOcRecord(location.file, character)
    record.settingCardIds = validSettingIds(metadata, record.settingCardIds)
    return {
      character,
      metadata,
      record,
      ocFile: location.relative,
      exists: recordExists,
    }
  }

  async saveOcContext(payload) {
    const base = await this.requireBook(payload)
    const initialCharacter = this.requireCharacter(base.metadata, String(payload.characterId ?? ''))
    return this.withOcLock(`${base.bookId}:${initialCharacter.id}`, () => this.enqueueWrite(async () => {
      const { bookDir, metadata } = await this.requireBook(payload)
      const character = this.requireCharacter(metadata, initialCharacter.id)
      const location = await ocFileForCharacter(bookDir, character)
      const { settingCardIds, experience } = this.normalizeOcContext(metadata, character, payload)
      const experienceChanged = character.experience !== experience
      if (experienceChanged) {
        character.experience = experience
        character.updatedAt = nowIso()
      }
      const { record } = await readOcRecord(location.file, character)
      record.settingCardIds = settingCardIds
      record.characterName = character.name
      record.updatedAt = nowIso()
      if (experienceChanged) await saveMetadata(bookDir, metadata)
      await fsp.mkdir(dirname(location.file), { recursive: true })
      await writeAtomic(location.file, `${JSON.stringify(record, null, 2)}\n`)
      return { character, metadata, record, ocFile: location.relative }
    }))
  }

  async ocChat(payload, signal) {
    const message = String(payload.message ?? '').trim()
    if (!message) throw new WorkshopError('请输入要对人物说的话')
    if (message.length > 8000) throw new WorkshopError('单条消息过长（最多 8000 字符）', 413, 'message-too-long')
    const base = await this.requireBook(payload)
    const initialCharacter = this.requireCharacter(base.metadata, String(payload.characterId ?? ''))
    return this.withOcLock(`${base.bookId}:${initialCharacter.id}`, async () => {
      // Read the current metadata and record inside the write queue, so a
      // concurrent card edit cannot be overwritten by an older snapshot.
      const prepared = await this.enqueueWrite(async () => {
        const { bookDir, metadata } = await this.requireBook(payload)
        const character = this.requireCharacter(metadata, initialCharacter.id)
        const location = await ocFileForCharacter(bookDir, character)
        const { settingCardIds, experience } = this.normalizeOcContext(metadata, character, payload)
        const experienceChanged = character.experience !== experience
        if (experienceChanged) {
          character.experience = experience
          character.updatedAt = nowIso()
        }
        const { record } = await readOcRecord(location.file, character)
        record.settingCardIds = settingCardIds
        record.characterName = character.name
        record.updatedAt = nowIso()

        const selection = this.resolveModelSelection()
        const selectedSettingCards = metadata.settingCards.filter(card => settingCardIds.includes(card.id))
        const system = buildOcSystemPrompt({ character, settingCards: selectedSettingCards })
        if (system.length > 400000) {
          throw new WorkshopError('OC 对话上下文过长（超过 40 万字符），请减少设定卡内容或经历文本', 413, 'context-too-large')
        }
        const messages = buildOcModelMessages(record.messages, message, selection)

        // Save the context/experience even if the model call below fails; the
        // new user/assistant exchange is appended only after a successful reply.
        if (experienceChanged) await saveMetadata(bookDir, metadata)
        await fsp.mkdir(dirname(location.file), { recursive: true })
        await writeAtomic(location.file, `${JSON.stringify(record, null, 2)}\n`)
        return { bookDir, metadata, character, location, record, selection, system, messages }
      })

      const raw = await this.callModelMessages(prepared.system, prepared.messages, signal, 1200, prepared.selection)
      const reply = stripModelFence(raw).trim()
      if (!reply) throw new WorkshopError('模型返回了空回复，请重试', 502, 'model-empty')
      const at = nowIso()
      prepared.record.messages.push({ role: 'user', content: message, at })
      prepared.record.messages.push({
        role: 'assistant', content: reply, at,
        provider: prepared.selection.provider, model: prepared.selection.model,
      })
      prepared.record.updatedAt = nowIso()
      await this.enqueueWrite(async () => {
        await writeAtomic(prepared.location.file, `${JSON.stringify(prepared.record, null, 2)}\n`)
      })
      return {
        character: prepared.character,
        metadata: prepared.metadata,
        record: prepared.record,
        ocFile: prepared.location.relative,
        reply,
      }
    })
  }

  async clearOc(payload) {
    const base = await this.requireBook(payload)
    const initialCharacter = this.requireCharacter(base.metadata, String(payload.characterId ?? ''))
    return this.withOcLock(`${base.bookId}:${initialCharacter.id}`, () => this.enqueueWrite(async () => {
      const { bookDir, metadata } = await this.requireBook(payload)
      const character = this.requireCharacter(metadata, initialCharacter.id)
      const location = await ocFileForCharacter(bookDir, character)
      const { record } = await readOcRecord(location.file, character)
      const empty = normalizeOcRecord({ ...record, messages: [], updatedAt: nowIso() }, character)
      empty.settingCardIds = validSettingIds(metadata, record.settingCardIds)
      let backupPath = ''
      if (await exists(location.file)) {
        const backup = await this.backupAndWrite(location.file, `${JSON.stringify(empty, null, 2)}\n`)
        backupPath = basename(backup)
      } else {
        await fsp.mkdir(dirname(location.file), { recursive: true })
        await writeAtomic(location.file, `${JSON.stringify(empty, null, 2)}\n`)
      }
      return { character, metadata, record: empty, ocFile: location.relative, backupPath }
    }))
  }

  async backupAndWrite(file, content) {
    const backup = `${file}.bak`
    try {
      await fsp.copyFile(file, backup)
    } catch (error) {
      if (error?.code === 'ENOENT') await fsp.writeFile(backup, '', 'utf8')
      else throw error
    }
    await writeAtomic(file, content)
    return backup
  }

  discardProposal(payload) {
    const id = String(payload.proposalId ?? '')
    this.proposals.delete(id)
    return { discarded: true }
  }

  pruneProposals() {
    const cutoff = Date.now() - PROPOSAL_TTL_MS
    for (const [id, proposal] of this.proposals) {
      if (proposal.createdAt < cutoff) this.proposals.delete(id)
    }
  }
}

async function readJsonBody(request) {
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('body must be an object')
    return body
  } catch {
    throw new WorkshopError('请求内容不是有效的 JSON', 400, 'bad-json')
  }
}

function errorResponse(error) {
  const status = error instanceof WorkshopError ? error.status : 500
  const message = error instanceof WorkshopError
    ? error.message
    : `本地文件操作失败${error?.message ? `：${error.message}` : ''}`
  const code = error instanceof WorkshopError ? error.code : 'internal'
  const body = { ok: false, error: { message, code } }
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  ctx.inject(['connection', 'llm', 'agentDefaultModel'], (scope) => {
    const service = new WorkshopService(scope)
    scope.effect(() => scope.connection.fetch.register({
      path: ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        try {
          const body = await readJsonBody(request)
          const { action, ...payload } = body
          const signal = AbortSignal.any([request.signal, service.lifetime.signal])
          const result = await service.dispatch(action, payload, signal)
          return Response.json({ ok: true, ...result }, { headers: { 'cache-control': 'no-store' } })
        } catch (error) {
          return errorResponse(error)
        }
      },
    }), 'minghu-novel-workshop: api route')
    scope.effect(() => () => service.dispose(), 'minghu-novel-workshop: cleanup')
  })
}

export { WorkshopError }
