import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fsp } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { WorkshopService, apply } from '../index.js'
import { buildDiffSegments, composeSelection, hunksOf, myersDiff } from '../lib/diff.js'

const state = { responder: { text: '润色结果' }, queue: [], calls: [] }

function fakeCtx() {
  return {
    agentDefaultModel: {
      currentSelection: () => ({ provider: 'fake-provider', model: 'fake-model' }),
    },
    llm: {
      async prepareCall(config) {
        return {
          config,
          stream(options) {
            const response = state.queue.length > 0 ? state.queue.shift() : state.responder.text
            state.calls.push({
              system: options.system,
              messages: options.messages,
              prompt: options.messages.at(-1).content[0].text,
              promptAll: options.messages.map(message => message.content.map(block => block.text || '').join('')).join('\n'),
              config,
              response: String(response),
            })
            return (async function* generate() {
              for (const delta of String(response).match(/[\s\S]{1,17}/g) ?? ['']) {
                yield { type: 'text-delta', index: 0, text: delta }
              }
              yield { type: 'finish', reason: { kind: 'stop' } }
            })()
          },
        }
      },
    },
  }
}

test('diff engine round-trips original and revised text', () => {
  for (let round = 0; round < 80; round++) {
    const alphabet = ['甲', '乙', '丙', '', '丁丁']
    const a = Array.from({ length: Math.floor(Math.random() * 9) }, () => alphabet[Math.floor(Math.random() * alphabet.length)])
    const b = Array.from({ length: Math.floor(Math.random() * 9) }, () => alphabet[Math.floor(Math.random() * alphabet.length)])
    const original = a.join('\n')
    const revised = b.join('\n')
    const ops = myersDiff(a, b)
    assert.equal(ops.filter(op => op.type !== 'insert').map(op => op.value).join('\n'), original)
    assert.equal(ops.filter(op => op.type !== 'delete').map(op => op.value).join('\n'), revised)
    const segments = buildDiffSegments(original, revised)
    assert.equal(composeSelection(segments, {}), original)
    const allAccepted = Object.fromEntries(hunksOf(segments).map(hunk => [hunk.id, 'accept']))
    assert.equal(composeSelection(segments, allAccepted), revised)
  }
  const segments = buildDiffSegments('第一段\n旧句子\n保留', '第一段\n新句子\n保留\n新增句')
  assert.deepEqual(hunksOf(segments).map(hunk => hunk.type), ['modify', 'insert'])
})

test('the authenticated fetch route registers and dispatches actions', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-route-'))
  let route
  const base = fakeCtx()
  const scope = {
    ...base,
    connection: {
      fetch: {
        register(registration) {
          route = registration
          return Promise.resolve(async () => {})
        },
      },
    },
    effect(fn) { fn() },
  }
  apply({ inject(_services, callback) { callback(scope) } })
  assert.equal(route.path, '/api/novel-workshop/op')
  assert.deepEqual(route.methods, ['POST'])
  try {
    const request = new Request('http://127.0.0.1/api/novel-workshop/op', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'book.create', root, title: '路由测试' }),
    })
    const response = await route.fetch(request)
    assert.equal(response.status, 200)
    const body = await response.json()
    assert.equal(body.ok, true)
    assert.equal(body.metadata.title, '路由测试')

    const missing = await route.fetch(new Request('http://127.0.0.1/api/novel-workshop/op', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'nope' }),
    }))
    assert.equal(missing.status, 404)
    assert.equal((await missing.json()).ok, false)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('character experience is injected into OC and only into manual character-card context', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-oc-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  try {
    const created = await service.dispatch('book.create', { root, title: 'OC测试' }, signal)
    const bookId = created.bookId
    let meta = created.metadata
    const chapterId = meta.volumes[0].chapters[0].id
    let result = await service.dispatch('chapter.save', { root, bookId, chapterId, content: '正文第一句。\n正文第二句。' }, signal)
    assert.equal(result.saved, true)

    result = await service.dispatch('card.save', {
      root, bookId, kind: 'worldview', card: { title: '港口设定', content: '港口设定专属标记：潮声港。' },
    }, signal)
    meta = result.metadata
    const selectedSettingCard = meta.settingCards.find(card => card.title === '港口设定')
    await service.dispatch('card.save', {
      root, bookId, kind: 'world', card: { title: '隐藏设定', content: '隐藏设定专属标记：不应被注入。' },
    }, signal)
    result = await service.dispatch('card.save', {
      root, bookId, kind: 'character',
      card: {
        name: '阿青', personality: '人物性格专属标记：克制', speechStyle: '短句',
        relations: '主角旧友', experience: '人物经历专属标记：曾在雾港生活。', background: '背景专属标记：住在船屋。',
      },
    }, signal)
    meta = result.metadata
    const character = meta.characterCards.find(card => card.name === '阿青')
    assert.equal(character.experience, '人物经历专属标记：曾在雾港生活。')
    assert.equal(JSON.parse(await fsp.readFile(join(root, bookId, 'metadata.json'), 'utf8')).characterCards[0].experience, character.experience)

    const content = '正文第一句。\n正文第二句。'
    const selection = content
    const start = 0
    const end = content.length

    // No character card selected: experience/personality must not enter polish or continue.
    state.responder.text = '正文第一句，改。\n正文第二句。'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId, start, end, selection, instruction: '', context: {},
    }, signal)
    let prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('人物经历专属标记'), false)
    assert.equal(prompt.includes('人物性格专属标记'), false)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    state.responder.text = '续写的正文。'
    result = await service.dispatch('continue.generate', { root, bookId, chapterId, instruction: '', context: {} }, signal)
    assert.equal(state.calls.at(-1).prompt.includes('人物经历专属标记'), false)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // A manually checked character card carries its experience into polish and continue.
    state.responder.text = '正文第一句，改。\n正文第二句。'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId, start, end, selection, instruction: '', context: { characterIds: [character.id] },
    }, signal)
    prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('人物经历专属标记'), true)
    assert.equal(prompt.includes('人物性格专属标记'), true)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    state.responder.text = '续写的正文。'
    result = await service.dispatch('continue.generate', {
      root, bookId, chapterId, instruction: '', context: { characterIds: [character.id] },
    }, signal)
    assert.equal(state.calls.at(-1).prompt.includes('人物经历专属标记'), true)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // OC first turn: required character card (including experience), only the checked setting card.
    state.responder.text = '阿青抬头：你来了。'
    result = await service.dispatch('oc.chat', {
      root, bookId, characterId: character.id, message: '你还记得雾港吗？',
      settingCardIds: [selectedSettingCard.id], experience: character.experience,
    }, signal)
    assert.equal(result.record.messages.length, 2)
    assert.equal(result.record.messages[0].content, '你还记得雾港吗？')
    assert.equal(result.record.messages[1].content, '阿青抬头：你来了。')
    let call = state.calls.at(-1)
    for (const marker of ['人物经历专属标记', '人物性格专属标记', '港口设定专属标记']) {
      assert.equal(call.system.includes(marker), true, `OC context missing: ${marker}`)
    }
    assert.equal(call.system.includes('隐藏设定专属标记'), false)
    const ocPath = join(root, bookId, 'OC', '阿青.json')
    const firstRecord = JSON.parse(await fsp.readFile(ocPath, 'utf8'))
    assert.equal(firstRecord.characterId, character.id)
    assert.equal(firstRecord.messages.length, 2)
    assert.equal(firstRecord.settingCardIds[0], selectedSettingCard.id)
    assert.equal(await fsp.readFile(join(root, bookId, '第一卷', '第一章.txt'), 'utf8'), content)

    // OC second turn: the prior exchange is sent as history to the model.
    state.responder.text = '阿青低声：后来，船屋被潮水淹了。'
    result = await service.dispatch('oc.chat', {
      root, bookId, characterId: character.id, message: '后来呢？',
      settingCardIds: [selectedSettingCard.id], experience: character.experience,
    }, signal)
    call = state.calls.at(-1)
    assert.deepEqual(call.messages.map(message => message.role), ['user', 'assistant', 'user'])
    assert.equal(call.messages[0].content[0].text, '你还记得雾港吗？')
    assert.equal(call.messages[1].content[0].text, '阿青抬头：你来了。')
    assert.equal(call.messages[2].content[0].text, '后来呢？')
    assert.equal(result.record.messages.length, 4)
    assert.equal(JSON.parse(await fsp.readFile(ocPath, 'utf8')).messages.length, 4)

    // Renaming the character card keeps the same conversation (looked up by characterId).
    result = await service.dispatch('card.save', {
      root, bookId, kind: 'character', card: { id: character.id, name: '阿青改' },
    }, signal)
    assert.equal(result.metadata.characterCards.find(card => card.id === character.id).name, '阿青改')
    assert.equal(result.metadata.characterCards.find(card => card.id === character.id).experience, character.experience)
    const afterRename = await service.dispatch('oc.read', { root, bookId, characterId: character.id }, signal)
    assert.equal(afterRename.ocFile, 'OC/阿青.json')
    assert.equal(afterRename.record.messages.length, 4)

    // Clearing backs up the whole conversation before replacing it with an empty record.
    const beforeClear = await fsp.readFile(ocPath, 'utf8')
    const cleared = await service.dispatch('oc.clear', { root, bookId, characterId: character.id }, signal)
    assert.equal(cleared.backupPath, '阿青.json.bak')
    assert.equal(await fsp.readFile(`${ocPath}.bak`, 'utf8'), beforeClear)
    const clearedRecord = JSON.parse(await fsp.readFile(ocPath, 'utf8'))
    assert.deepEqual(clearedRecord.messages, [])
    assert.deepEqual(clearedRecord.settingCardIds, [selectedSettingCard.id])
    assert.equal(clearedRecord.characterId, character.id)

    // Experience can also be edited from the OC context area and saved into metadata.
    await service.dispatch('oc.saveContext', {
      root, bookId, characterId: character.id, settingCardIds: [], experience: '更新后的经历标记。',
    }, signal)
    const reread = await service.dispatch('book.read', { root, bookId }, signal)
    assert.equal(reread.metadata.characterCards.find(card => card.id === character.id).experience, '更新后的经历标记。')
    const ocRead = await service.dispatch('oc.read', { root, bookId, characterId: character.id }, signal)
    assert.equal(ocRead.ocFile, 'OC/阿青.json')
    assert.equal(ocRead.character.experience, '更新后的经历标记。')
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('character reference images are stored but never injected into AI context', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-img-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  try {
    const created = await service.dispatch('book.create', { root, title: '图片测试' }, signal)
    const bookId = created.bookId
    const chapterId = created.metadata.volumes[0].chapters[0].id
    await service.dispatch('chapter.save', { root, bookId, chapterId, content: '正文。' }, signal)

    const imageUrl = 'data:image/png;base64,FAKEIMAGE'
    const saved = await service.dispatch('card.save', {
      root, bookId, kind: 'character',
      card: { name: '带图人物', personality: '冷静专属标记', images: [imageUrl] },
    }, signal)
    const character = saved.metadata.characterCards.find(card => card.name === '带图人物')
    assert.deepEqual(character.images, [imageUrl])
    const persisted = JSON.parse(await fsp.readFile(join(root, bookId, 'metadata.json'), 'utf8'))
    assert.deepEqual(persisted.characterCards[0].images, [imageUrl])

    // Selecting the character must inject its text fields but not its image data.
    state.responder.text = '续写的正文。'
    const result = await service.dispatch('continue.generate', {
      root, bookId, chapterId, instruction: '', context: { characterIds: [character.id] },
    }, signal)
    const call = state.calls.at(-1)
    assert.equal(call.promptAll.includes('冷静专属标记'), true)
    assert.equal(call.promptAll.includes('data:image/'), false)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // Images are validated and bounded.
    await assert.rejects(
      service.dispatch('card.save', { root, bookId, kind: 'character', card: { name: '坏图', images: ['https://example.com/x.png'] } }, signal),
      /base64 图片数据/,
    )
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('polish review returns a critique and leaves the chapter untouched', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-review-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  state.queue = []
  try {
    const created = await service.dispatch('book.create', { root, title: '评价测试' }, signal)
    const bookId = created.bookId
    const chapterId = created.metadata.volumes[0].chapters[0].id
    const content = '风从山口吹进来。\n他站着，一动不动。'
    await service.dispatch('chapter.save', { root, bookId, chapterId, content }, signal)

    state.responder.text = '亮点：画面简洁。\n问题：第二句动作单一。\n建议：补充听觉与触觉细节。'
    const result = await service.dispatch('polish.review', {
      root, bookId, chapterId, start: 0, end: content.length, selection: content,
      instruction: '关注节奏', context: {},
    }, signal)
    assert.match(result.review, /建议/)
    const call = state.calls.at(-1)
    assert.equal(call.system.includes('评价'), true)
    assert.equal(call.prompt.includes('待评价原文'), true)
    assert.equal(call.prompt.includes('关注节奏'), true)
    assert.equal(await fsp.readFile(join(root, bookId, '第一卷', '第一章.txt'), 'utf8'), content)
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('polish retries once when the model repeats the original passage', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-retry-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  state.queue = []
  try {
    const created = await service.dispatch('book.create', { root, title: '重写测试' }, signal)
    const bookId = created.bookId
    const chapterId = created.metadata.volumes[0].chapters[0].id
    const content = '夜色很深。\n他沿着河边慢慢往前走。'
    await service.dispatch('chapter.save', { root, bookId, chapterId, content }, signal)

    const revised = '夜色浓重如墨，他沿着河岸缓缓前行。'
    state.queue = [content, revised]
    const before = state.calls.length
    const result = await service.dispatch('polish.generate', {
      root, bookId, chapterId, start: 0, end: content.length, selection: content,
      instruction: '', context: {},
    }, signal)
    assert.equal(state.calls.length - before, 2)
    assert.equal(state.calls.at(-1).prompt.includes('没有完成润色'), true)
    assert.equal(state.calls.at(-1).response, revised)
    assert.equal(hunksOf(result.segments).length > 0, true)
    assert.equal(await fsp.readFile(join(root, bookId, '第一卷', '第一章.txt'), 'utf8'), content)
  } finally {
    state.queue = []
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('polish returns pure prose and guards against future spoilers from character cards', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-polish-guard-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  state.queue = []
  try {
    const created = await service.dispatch('book.create', { root, title: '润色边界测试' }, signal)
    const bookId = created.bookId
    const chapterId = created.metadata.volumes[0].chapters[0].id
    const content = '风从山口吹进来。\n他站着，一动不动。'
    await service.dispatch('chapter.save', { root, bookId, chapterId, content }, signal)
    const savedCard = await service.dispatch('card.save', {
      root, bookId, kind: 'character',
      card: { name: '阿青', personality: '冷静克制', relations: '尚未揭示：他其实是主角的师父' },
    }, signal)
    const character = savedCard.metadata.characterCards.find(card => card.name === '阿青')

    const revised = '冷风从山口灌进来，卷起地上的细沙，擦过他的耳廓。\n他脊背绷直，指节抵着刀鞘，站着未动。'
    state.responder.text = revised
    const result = await service.dispatch('polish.generate', {
      root, bookId, chapterId, start: 0, end: content.length, selection: content,
      instruction: '', context: { characterIds: [character.id] },
    }, signal)
    const call = state.calls.at(-1)
    assert.equal(call.system.includes('只输出润色后的最终正文'), true)
    assert.equal(call.system.includes('不要复述原文'), true)
    assert.equal(call.system.includes('不得提前写入尚未发生的剧情'), true)
    assert.equal(call.system.includes('当前原文未出场的人物'), true)
    assert.equal(call.system.includes('不要展示自检过程'), true)
    assert.equal(call.prompt.includes('仅作背景参考'), true)
    assert.equal(call.prompt.includes('尚未揭示：他其实是主角的师父'), true)
    assert.equal(call.prompt.includes('性格：冷静克制'), true)
    assert.equal(result.diagnosis, undefined)
    assert.equal(result.changes, undefined)
    assert.equal(result.backupName, '第一章.txt.bak')
    assert.equal(hunksOf(result.segments).length > 0, true)
    assert.equal(call.response, revised)
  } finally {
    state.queue = []
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('context bridges between one and five recent chapters in chronological order', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-prev5-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  state.queue = []
  try {
    const created = await service.dispatch('book.create', { root, title: '前文章节测试' }, signal)
    const bookId = created.bookId
    let metadata = created.metadata
    const volumeId = metadata.volumes[0].id
    const chapterIds = [metadata.volumes[0].chapters[0].id]
    for (let i = 2; i <= 6; i++) {
      const result = await service.dispatch('chapter.create', {
        root, bookId, volumeId, title: `第${i}章`,
      }, signal)
      metadata = result.metadata
      chapterIds.push(metadata.volumes[0].chapters.find(chapter => chapter.title === `第${i}章`).id)
    }
    for (let i = 0; i < chapterIds.length; i++) {
      await service.dispatch('chapter.save', {
        root, bookId, chapterId: chapterIds[i], content: `章节${i + 1}内容标记`,
      }, signal)
    }

    // Sixth chapter asking for five previous chapters gets 1..5 in order.
    const sixthSelection = '章节6内容标记'
    state.responder.text = '章节6内容标记（润色版）'
    let result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: chapterIds[5],
      start: 0, end: sixthSelection.length, selection: sixthSelection, instruction: '',
      context: { prevChapterCount: 5 },
    }, signal)
    let prompt = state.calls.at(-1).prompt
    const positions = []
    for (let i = 1; i <= 5; i++) {
      const marker = `章节${i}内容标记`
      positions.push(prompt.indexOf(marker))
      assert.equal(prompt.includes(marker), true, `missing previous chapter ${i}`)
    }
    assert.deepEqual([...positions].sort((a, b) => a - b), positions)
    assert.equal(prompt.includes('前文衔接（1/5）'), true)
    assert.equal(prompt.includes('前文衔接（5/5）'), true)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // Third chapter asking for five is clamped to the two chapters available before it.
    const thirdSelection = '章节3内容标记'
    state.responder.text = '章节3内容标记（润色版）'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: chapterIds[2],
      start: 0, end: thirdSelection.length, selection: thirdSelection, instruction: '',
      context: { prevChapterCount: 5 },
    }, signal)
    prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('章节1内容标记'), true)
    assert.equal(prompt.includes('章节2内容标记'), true)
    assert.equal(prompt.includes('章节4内容标记'), false)
    assert.equal(prompt.includes('前文衔接（1/2）'), true)
    assert.equal(prompt.includes('前文衔接（2/2）'), true)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // Zero means no bridge; legacy includePrevChapter:true still means exactly one.
    state.responder.text = '章节3内容标记（润色版二）'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: chapterIds[2],
      start: 0, end: thirdSelection.length, selection: thirdSelection, instruction: '',
      context: { prevChapterCount: 0 },
    }, signal)
    assert.equal(state.calls.at(-1).prompt.includes('章节2内容标记'), false)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    state.responder.text = '章节3内容标记（润色版三）'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: chapterIds[2],
      start: 0, end: thirdSelection.length, selection: thirdSelection, instruction: '',
      context: { includePrevChapter: true },
    }, signal)
    prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('章节1内容标记'), false)
    assert.equal(prompt.includes('章节2内容标记'), true)
    assert.equal(prompt.includes('上一章衔接'), true)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)
  } finally {
    state.queue = []
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('write for me generates 2-3 options, respects tags, and writes the chosen option with backup', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-write-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  try {
    const created = await service.dispatch('book.create', { root, title: '帮你写测试' }, signal)
    const bookId = created.bookId
    let meta = created.metadata
    const first = meta.volumes[0].chapters[0]
    const base = '开头段落。\n'
    await service.dispatch('chapter.save', { root, bookId, chapterId: first.id, content: base }, signal)
    let result = await service.dispatch('chapter.create', { root, bookId, volumeId: meta.volumes[0].id, title: '参考章' }, signal)
    meta = result.metadata
    const reference = meta.volumes[0].chapters.find(chapter => chapter.title === '参考章')
    await service.dispatch('chapter.save', { root, bookId, chapterId: reference.id, content: '标签参考专属标记：密道在钟楼下面。' }, signal)
    await service.dispatch('chapter.tags', { root, bookId, chapterId: reference.id, tags: ['密道'] }, signal)

    const candidates = ['候选一：他推开钟楼的门。', '候选二：钟声里露出向下的石阶。', '候选三：密道的凉风先一步钻了出来。']
    state.responder.text = JSON.stringify({ options: candidates })

    // Selected tag is found through metadata.chapterTags and its chapter text reaches the prompt.
    result = await service.dispatch('write.generate', {
      root, bookId, chapterId: first.id, outline: '主角发现钟楼下的密道', instruction: '保持紧张感',
      context: { tags: ['密道'] },
    }, signal)
    let prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('标签参考专属标记'), true)
    assert.equal(result.options.length, 3)
    assert.deepEqual(result.options.map(option => option.text), candidates)
    const firstProposal = result.proposalId
    await service.dispatch('proposal.discard', { proposalId: firstProposal }, signal)

    // No context selected: the tagged chapter's text must not be injected.
    state.responder.text = JSON.stringify({ options: ['候选甲。', '候选乙。'] })
    result = await service.dispatch('write.generate', {
      root, bookId, chapterId: first.id, outline: '继续写', instruction: '', context: {},
    }, signal)
    prompt = state.calls.at(-1).prompt
    assert.equal(prompt.includes('标签参考专属标记'), false)
    assert.equal(result.options.length, 2)
    const proposalId = result.proposalId

    const accepted = await service.dispatch('write.accept', { proposalId, optionId: 'o2' }, signal)
    assert.equal(accepted.chapterText, base + '候选乙。')
    assert.equal(accepted.backupPath, '第一章.txt.bak')
    const chapterPath = join(root, bookId, '第一卷', '第一章.txt')
    assert.equal(await fsp.readFile(chapterPath, 'utf8'), base + '候选乙。')
    assert.equal(await fsp.readFile(`${chapterPath}.bak`, 'utf8'), base)
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('file storage, CRUD, tags, cards and context injection', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  try {
    const created = await service.dispatch('book.create', { root, title: '测试书名' }, signal)
    assert.equal(created.bookId, '测试书名')
    let meta = created.metadata
    assert.equal(meta.volumes[0].title, '第一卷')
    assert.equal(meta.volumes[0].chapters[0].title, '第一章')
    assert.equal(await fsp.readFile(join(root, '测试书名', '第一卷', '第一章.txt'), 'utf8'), '')
    const stored = JSON.parse(await fsp.readFile(join(root, '测试书名', 'metadata.json'), 'utf8'))
    assert.equal(stored.title, '测试书名')
    assert.deepEqual(stored.chapterTags, {})

    // volumes and chapters
    let result = await service.dispatch('volume.create', { root, bookId: '测试书名', title: '第二卷' }, signal)
    meta = result.metadata
    const v2 = meta.volumes.find(v => v.title === '第二卷')
    result = await service.dispatch('chapter.create', { root, bookId: '测试书名', volumeId: v2.id, title: '第二章' }, signal)
    meta = result.metadata
    assert.equal(meta.volumes.find(v => v.id === v2.id).chapters.length, 1)
    const chapter2 = meta.volumes.find(v => v.id === v2.id).chapters[0]
    result = await service.dispatch('chapter.rename', { root, bookId: '测试书名', chapterId: chapter2.id, title: '第二章 改名' }, signal)
    meta = result.metadata
    assert.equal(meta.volumes.find(v => v.id === v2.id).chapters[0].file, '第二卷/第二章 改名.txt')
    assert.equal(await fsp.readFile(join(root, '测试书名', '第二卷', '第二章 改名.txt'), 'utf8'), '')

    // chapter save/read
    await service.dispatch('chapter.save', { root, bookId: '测试书名', chapterId: chapter2.id, content: '正文内容' }, signal)
    const read = await service.dispatch('chapter.read', { root, bookId: '测试书名', chapterId: chapter2.id }, signal)
    assert.equal(read.content, '正文内容')

    // tags
    const c1 = meta.volumes[0].chapters[0]
    result = await service.dispatch('chapter.tags', { root, bookId: '测试书名', chapterId: c1.id, tags: ['前情', '伏笔'] }, signal)
    meta = result.metadata
    assert.deepEqual(meta.chapterTags, { 前情: '第一卷/第一章.txt', 伏笔: '第一卷/第一章.txt' })
    await assert.rejects(
      service.dispatch('chapter.tags', { root, bookId: '测试书名', chapterId: chapter2.id, tags: ['前情'] }, signal),
      /已被其他章节使用/,
    )

    // settings and character cards
    result = await service.dispatch('card.save', { root, bookId: '测试书名', kind: 'worldview', card: { title: '潮汐历法', content: '潮汐历法设定' } }, signal)
    meta = result.metadata
    const worldview = meta.settingCards.find(card => card.kind === 'worldview')
    await service.dispatch('card.save', { root, bookId: '测试书名', kind: 'world', card: { title: '雾港', content: '雾港世界设定' } }, signal)
    result = await service.dispatch('card.save', { root, bookId: '测试书名', kind: 'character', card: { name: '阿青', personality: '克制', speechStyle: '短句', relations: '主角的旧友', background: '曾住在雾港' } }, signal)
    meta = result.metadata
    const character = meta.characterCards[0]
    assert.equal(character.name, '阿青')
    result = await service.dispatch('card.save', { root, bookId: '测试书名', kind: 'worldview', card: { id: worldview.id, title: '潮汐历法', content: '潮汐历法设定（改）' } }, signal)
    assert.equal(result.metadata.settingCards.find(card => card.id === worldview.id).content, '潮汐历法设定（改）')

    // rename book keeps relative structure
    result = await service.dispatch('book.rename', { root, bookId: '测试书名', title: '新书名' }, signal)
    assert.equal(result.bookId, '新书名')
    assert.equal(await fsp.readFile(join(root, '新书名', '第一卷', '第一章.txt'), 'utf8'), '')
    const list = await service.dispatch('library.list', { root }, signal)
    assert.equal(list.books.length, 1)
    assert.equal(list.books[0].bookId, '新书名')
    assert.equal(list.books[0].chapters, 2)
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})

test('polish/continue adopt, backups, no hidden context, and selected-range isolation', async () => {
  const root = await fsp.mkdtemp(join(tmpdir(), 'minghu-workshop-ai-'))
  const service = new WorkshopService(fakeCtx())
  const signal = new AbortController().signal
  try {
    const created = await service.dispatch('book.create', { root, title: '长篇测试' }, signal)
    const bookId = created.bookId
    let meta = created.metadata
    const first = meta.volumes[0].chapters[0]
    let result = await service.dispatch('chapter.create', { root, bookId, volumeId: meta.volumes[0].id, title: '第二章' }, signal)
    meta = result.metadata
    const second = meta.volumes[0].chapters.find(chapter => chapter.title === '第二章')

    // unique markers prove whether a block reached the prompt
    await service.dispatch('chapter.save', { root, bookId, chapterId: first.id, content: '前章专属标记：青铜罗盘在雾里发亮。' }, signal)
    const prefix = '开头保持不动。\n'
    const selection = '他看见桌上的灯。'
    const suffix = '\n结尾保持不动。'
    const baseChapter = prefix + selection + suffix
    await service.dispatch('chapter.save', { root, bookId, chapterId: second.id, content: baseChapter }, signal)
    await service.dispatch('chapter.tags', { root, bookId, chapterId: first.id, tags: ['前情'] }, signal)
    await service.dispatch('chapter.tags', { root, bookId, chapterId: second.id, tags: ['本章标签'] }, signal)

    result = await service.dispatch('card.save', { root, bookId, kind: 'worldview', card: { title: '潮汐历法', content: '世界观专属标记：潮汐历法设定' } }, signal)
    meta = result.metadata
    const worldviewId = meta.settingCards[0].id
    await service.dispatch('card.save', { root, bookId, kind: 'world', card: { title: '雾港', content: '世界专属标记：雾港世界设定' } }, signal)
    await service.dispatch('card.save', { root, bookId, kind: 'worldview', card: { title: '隐藏卡', content: '隐藏卡专属标记：绝不能被注入' } }, signal)
    result = await service.dispatch('card.save', { root, bookId, kind: 'character', card: { name: '阿青', personality: '人物专属标记：克制', speechStyle: '短句', relations: '旧友', background: '' } }, signal)
    meta = result.metadata
    const characterId = meta.characterCards[0].id

    const start = prefix.length
    const end = start + selection.length

    // No context selected: the prompt must not contain any setting, tag, or previous chapter.
    state.responder.text = '他望见桌上的灯。'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: second.id, start, end, selection, instruction: '', context: {},
    }, signal)
    const noContextPrompt = state.calls.at(-1).prompt
    for (const marker of ['世界观专属标记', '世界专属标记', '人物专属标记', '前章专属标记', '隐藏卡专属标记', '前情']) {
      assert.equal(noContextPrompt.includes(marker), false, `unselected context leaked: ${marker}`)
    }
    assert.equal(result.segments.some(segment => segment.type !== 'equal'), true)
    assert.equal(result.chapterText, baseChapter)
    let proposalId = result.proposalId
    const hunk = hunksOf(result.segments)[0]
    assert.equal(hunk.type, 'modify')

    // Accept the only hunk: only the selected range changes and a .bak appears.
    let decision = await service.dispatch('polish.decide', { proposalId, hunkId: hunk.id, decision: 'accept' }, signal)
    assert.equal(decision.changed, true)
    assert.equal(decision.chapterText, prefix + '他望见桌上的灯。' + suffix)
    const chapterFile = join(root, bookId, second.file)
    assert.equal(await fsp.readFile(chapterFile, 'utf8'), prefix + '他望见桌上的灯。' + suffix)
    assert.equal(await fsp.readFile(`${chapterFile}.bak`, 'utf8'), baseChapter)
    assert.equal(decision.backupPath, '第二章.txt.bak')

    // Rejecting the same hunk writes the original back and backs up the accepted version.
    decision = await service.dispatch('polish.decide', { proposalId, hunkId: hunk.id, decision: 'reject' }, signal)
    assert.equal(decision.chapterText, baseChapter)
    assert.equal(await fsp.readFile(chapterFile, 'utf8'), baseChapter)
    assert.equal(await fsp.readFile(`${chapterFile}.bak`, 'utf8'), prefix + '他望见桌上的灯。' + suffix)

    // Accept all writes the revised selection once more.
    decision = await service.dispatch('polish.acceptAll', { proposalId }, signal)
    assert.equal(decision.chapterText, prefix + '他望见桌上的灯。' + suffix)
    await service.dispatch('proposal.discard', { proposalId }, signal)

    // Context selected: all and only the chosen cards, previous chapter, and tag are present.
    const revisedSelection = '他望见桌上的灯。'
    state.responder.text = '他望见桌上的那盏灯。'
    result = await service.dispatch('polish.generate', {
      root, bookId, chapterId: second.id, start, end: start + revisedSelection.length, selection: revisedSelection,
      instruction: '只改这一个动作',
      context: { settingIds: [worldviewId], characterIds: [characterId], includePrevChapter: true, tags: ['前情', '本章标签'] },
    }, signal)
    const withContextPrompt = state.calls.at(-1).prompt
    for (const marker of ['世界观专属标记', '人物专属标记', '前章专属标记', '前情', '本章标签', '开头保持不动', '结尾保持不动']) {
      assert.equal(withContextPrompt.includes(marker), true, `selected context missing: ${marker}`)
    }
    for (const marker of ['世界专属标记', '隐藏卡专属标记']) {
      assert.equal(withContextPrompt.includes(marker), false, `unselected context leaked: ${marker}`)
    }
    // previous chapter and tag point at the same file; it is injected once
    assert.equal(withContextPrompt.split('前章专属标记').length - 1, 1)
    await service.dispatch('proposal.discard', { proposalId: result.proposalId }, signal)

    // Continue without context: no setting/tag/previous text in the prompt, exactly one paragraph output.
    const beforeContinue = prefix + '他望见桌上的灯。' + suffix
    state.responder.text = '```text\n他推开门，雨声灌了进来。\n\n门外空无一人。\n```'
    result = await service.dispatch('continue.generate', {
      root, bookId, chapterId: second.id, instruction: '', context: {},
    }, signal)
    const continuePrompt = state.calls.at(-1).prompt
    for (const marker of ['世界观专属标记', '世界专属标记', '人物专属标记', '前章专属标记', '隐藏卡专属标记', '前情']) {
      assert.equal(continuePrompt.includes(marker), false, `unselected continue context leaked: ${marker}`)
    }
    assert.equal(result.generatedText, '他推开门，雨声灌了进来。门外空无一人。')
    assert.equal(continuePrompt.includes(beforeContinue), true)
    const accepted = await service.dispatch('continue.accept', { proposalId: result.proposalId }, signal)
    const expectedAfterContinue = beforeContinue + '\n他推开门，雨声灌了进来。门外空无一人。'
    assert.equal(accepted.chapterText, expectedAfterContinue)
    assert.equal(await fsp.readFile(chapterFile, 'utf8'), expectedAfterContinue)
    assert.equal(await fsp.readFile(`${chapterFile}.bak`, 'utf8'), beforeContinue)

    // Continue with context selected
    state.responder.text = '他又往前一步。'
    result = await service.dispatch('continue.generate', {
      root, bookId, chapterId: second.id, instruction: '保持克制',
      context: { settingIds: [worldviewId], characterIds: [], includePrevChapter: false, tags: ['前情', '本章标签'] },
    }, signal)
    const continueWithContext = state.calls.at(-1).prompt
    assert.equal(continueWithContext.includes('世界观专属标记'), true)
    assert.equal(continueWithContext.includes('前章专属标记'), true)
    assert.equal(continueWithContext.includes('隐藏卡专属标记'), false)
    assert.equal(continueWithContext.includes('世界专属标记'), false)
    // continuation already includes the current chapter as its base, so its own tag is not injected again
    assert.equal(continueWithContext.includes('章节标签 · 本章标签'), false)
  } finally {
    service.dispose()
    await fsp.rm(root, { recursive: true, force: true })
  }
})
