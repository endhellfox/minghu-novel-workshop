window.__ModuleLoader__.load({
  id: 'dsh-minghu-novel-workshop',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef, useMemo, useCallback } = React

    const API = '/api/novel-workshop/op'
    const ROOT_KEY = 'minghu-novel-workshop.root'
    const NS = 'minghu-novel-workshop'

    const zh = {
      nav: '冥狐的小说工坊',
      title: '冥狐的小说工坊',
      subtitle: '本地 TXT 写作、设定管理与 AI 润色',
      library: '书库',
      libraryHint: '书稿保存在你指定的本地目录。每本书一个文件夹，正文按「卷名/章节名.txt」存放，根目录放 metadata.json。',
      rootLabel: '书库目录',
      rootPlaceholder: '例如 D:\\小说',
      chooseRoot: '选择目录',
      loadRoot: '载入',
      refresh: '刷新',
      rootEmpty: '输入或选择一个本地文件夹作为书库目录。',
      noBooks: '这个书库里还没有书。新建一本开始写作。',
      createBook: '新建书',
      bookTitlePlaceholder: '书名',
      create: '创建',
      creating: '创建中…',
      booksCount: '{volumes} 卷 · {chapters} 章',
      updated: '更新于 {time}',
      openBook: '打开',
      deleteBook: '删除书',
      renameBook: '重命名',
      backLibrary: '返回书库',
      backBook: '返回书',
      editSettings: '编辑设定',
      ocPlaceholder: 'OC 对话',
      ocSoon: 'OC 对话 · 后续版本',
      ocTitle: 'OC 对话',
      ocChooseTitle: '选择对话人物',
      ocChooseHint: '先选择本书中的一张人物卡；对话只读取你手动勾选的上下文和人物经历字段，不自动遍历正文。',
      ocNoCharacters: '本书还没有人物卡。请先到“编辑设定”中创建人物卡。',
      ocGoSettings: '去编辑设定',
      ocStartChat: '与 {name} 对话',
      ocCharacterRequired: '人物卡（必选，始终注入）',
      ocContextTitle: '对话上下文',
      ocContextHint: '人物卡必选；设定卡只注入勾选项。人物经历是人物卡里的自由文本，不会自动遍历正文。',
      ocSettingCards: '设定卡（手动勾选）',
      ocNoSettingCards: '本书还没有世界观或世界设定卡。',
      ocExperienceLabel: '人物经历（自由文本）',
      ocExperienceHint: '可手写或粘贴；保存后写入人物卡，并只用于 OC 对话和手动勾选该人物卡时的生成上下文。',
      ocExperiencePlaceholder: '手写或粘贴这个人物经历过什么；不会自动遍历正文……',
      ocSaveContext: '保存上下文',
      ocContextSaved: 'OC 上下文已保存',
      ocChangeCharacter: '更换人物',
      ocMessagesEmpty: '还没有对话。以人物身份开始第一句吧。',
      ocInputPlaceholder: '对 {name} 说点什么……',
      ocSend: '发送',
      ocSending: '回复中…',
      ocThinking: '正在以人物身份回复…',
      ocClear: '清空对话',
      ocClearConfirmTitle: '清空对话',
      ocClearConfirm: '确定清空与 {name} 的全部对话吗？清空前会自动备份为 人物名.json.bak。',
      ocCleared: '对话已清空，备份为 {name}',
      ocClearedNoBackup: '对话已清空',
      ocRecordFile: '记录文件：{file}',
      ocYou: '你',
      ocSettingsSelected: '已选 {n} 张设定卡',
      ocBackground: '聊天背景',
      ocBackgroundNone: '不使用',
      ocBackgroundHint: '选择一张人物卡图片作为聊天背景（仅界面显示，不会发送给 AI）。',
      ocBackgroundEmpty: '人物卡暂无图片，可在“编辑设定”中添加。',
      ocBackgroundUse: '用第 {n} 张图片作为聊天背景',
      writeForMe: '帮你写',
      writeOutlineLabel: '粗纲',
      writeOutlinePlaceholder: '写下这一段想发生什么……',
      writeOutlineHint: '可以写事件、冲突、转折或想出现的关键画面。',
      writeResultTitle: '候选段落（选一个采纳）',
      writeOption: '候选 {n}',
      writeAdopt: '采纳并写回',
      writeAcceptHint: '选出最合适的一段，采纳后会追加到当前章节末尾并备份原文件。',
      writeNeedOutline: '请先输入粗纲',
      volumes: '卷',
      addVolume: '新建卷',
      noVolumes: '还没有卷。',
      volumeCount: '{n} 章',
      addChapter: '新建章',
      noChapters: '本卷还没有章节。',
      renameVolume: '重命名卷',
      deleteVolume: '删除卷',
      renameChapter: '重命名章',
      deleteChapter: '删除章',
      chapterTags: '章节标签',
      saveChapter: '保存正文',
      saved: '已保存',
      unsaved: '未保存',
      saving: '保存中…',
      loading: '加载中…',
      selectHint: '在正文中选中一段文字，然后点“AI 润色”。',
      selectionLabel: '已选中 {n} 字',
      charCount: '{n} 字符',
      polish: 'AI 润色',
      continue: '续写',
      editorPlaceholder: '在这里直接输入或粘贴正文……',
      tagPlaceholder: '输入标签后回车',
      addTag: '添加标签',
      removeTag: '移除标签',
      noTags: '本章还没有标签。',
      tagHelp: '标签会出现在润色/续写的上下文选择器里，由你手动勾选。',
      tagAdded: '标签已添加',
      tagRemoved: '标签已移除',
      settingsTitle: '编辑设定',
      settingsSubtitle: '世界观、世界设定与人物卡。只有被勾选的卡片才会进入生成上下文。',
      worldview: '世界观',
      world: '世界设定',
      character: '人物设定',
      newCard: '新建卡片',
      editCard: '编辑卡片',
      deleteCard: '删除卡片',
      noCards: '还没有卡片。',
      cardTitle: '名称',
      cardContent: '内容',
      charName: '姓名',
      charPersonality: '性格',
      charSpeech: '说话风格',
      charRelations: '关系',
      charExperience: '经历',
      charBackground: '背景补充',
      charImages: '立绘 / 参考图',
      charImagesHint: '可添加角色立绘或参考图，仅你自己查看；这些图片不会发送给 AI。',
      addImage: '添加图片',
      removeImage: '移除图片',
      imageAddFailed: '图片读取失败，请换一张试试',
      viewPortrait: '鉴赏立绘',
      viewPortraitHint: '点击图片放大观看，可用键盘左右方向键切换。',
      prevImage: '上一张',
      nextImage: '下一张',
      saveCard: '保存卡片',
      save: '保存',
      cancel: '取消',
      close: '关闭',
      delete: '删除',
      rename: '重命名',
      confirm: '确认',
      working: '处理中…',
      bookNameLabel: '书名',
      volumeNameLabel: '卷名',
      chapterNameLabel: '章节名',
      contextTitle: '本次注入哪些上下文',
      contextHint: '只注入勾选的条目；未勾选的内容不会发送给模型。',
      selectAll: '全部勾选',
      clearAll: '清空',
      selectAllSettings: '全选设定卡',
      clearSettings: '清空设定卡',
      settingsGroup: '设定卡',
      worldviewGroup: '世界观',
      worldGroup: '世界设定',
      characterGroup: '人物卡',
      prevChapter: '最近章节衔接',
      prevChapterHint: '选择回看最近 1～5 章；超出实际前文章节数时只取已有章节。',
      prevChapterNone: '不衔接',
      prevChapterCount: '最近 {n} 章',
      tagsGroup: '章节标签',
      tagsHint: '手动勾选；不会自动匹配。',
      noTagOptions: '还没有章节标签，可在章节页添加。',
      instructionLabel: '补充要求（可选）',
      polishInstructionPlaceholder: '例如：只改对话，不动叙述',
      continueInstructionPlaceholder: '例如：语气克制一些，不要推进太快',
      generate: '生成',
      regenerate: '重新生成',
      generating: '生成中…',
      cancelGeneration: '取消生成',
      generationCancelled: '已取消生成',
      currentChapterTag: '当前章节（已在正文中）',
      currentChapterReference: '当前章节（整章作为参考）',
      noPreviousChapter: '当前已是第一章，没有前文章节可衔接。',
      unnamedCard: '未命名',
      selectedOriginal: '选中原文（只读）',
      polishResult: '润色结果',
      review: 'AI 评价 / 诊断',
      reviewTitle: 'AI 评价 / 诊断',
      reviewing: '评价中…',
      reviewHint: '独立调用模型，对这段文字给出薄弱点诊断、优点、问题与修改建议；不会改动正文，也不影响润色请求。',
      reviewEmpty: '还没有评价。',
      polishDiagnosis: '薄弱点诊断',
      polishChanges: '修改清单',
      polishChangeReason: '原因：{reason}',
      diffLegendInsert: '新增',
      diffLegendModify: '修改',
      diffLegendDelete: '删除',
      diffLegendEqual: '未改动',
      apply: '采纳',
      reject: '拒绝',
      applied: '已采纳',
      rejected: '已拒绝',
      acceptAll: '全部采纳',
      backupNote: '已写回正文；同目录的 {name} 已更新为本次写回前的版本',
      continueResult: '续写结果（1 段）',
      adoptContinue: '采纳并写回',
      selectionNeeded: '请先在正文中选中一段文字。',
      selectionChanged: '选中的原文已经变化，请重新选择。',
      confirmDeleteBook: '确定删除《{title}》及其全部卷章、设定和标签吗？此操作不可撤销。',
      confirmDeleteVolume: '确定删除卷「{title}」及其中所有章节吗？',
      confirmDeleteChapter: '确定删除章节「{title}」吗？',
      confirmDeleteCard: '确定删除这张卡片吗？',
      promptRenameBook: '输入新的书名',
      promptRenameVolume: '输入新的卷名',
      promptRenameChapter: '输入新的章节名',
      promptNewVolume: '输入新卷的名称',
      promptNewChapter: '输入新章节的名称',
      dirPickerUnavailable: '当前环境没有可用的目录选择器，请手动输入目录路径。',
      createdBook: '已创建《{title}》',
      bookRenamed: '书名已更新',
      bookDeleted: '书籍已删除',
      volumeCreated: '已新建卷',
      volumeRenamed: '卷名已更新',
      volumeDeleted: '卷已删除',
      chapterCreated: '已新建章节',
      chapterRenamed: '章节名已更新',
      chapterDeleted: '章节已删除',
      cardSaved: '卡片已保存',
      cardDeleted: '卡片已删除',
      discardChanges: '放弃修改',
      confirmDiscardCard: '当前设定卡有未保存的修改。放弃这些修改并继续吗？',
      confirmDiscardOc: 'OC 上下文有未保存的修改。放弃这些修改并继续吗？',
      bookList: '书籍',
      currentRoot: '当前书库',
      notSet: '未选择',
      metadataErrors: '有 {n} 本书的 metadata.json 无法读取',
      draftRestored: '已恢复上次未保存的草稿',
      noEntries: '暂无内容',
      todoLater: '后续版本',
    }

    const en = {
      nav: 'Novel workshop',
      title: 'Minghu’s novel workshop',
      subtitle: 'Local TXT writing, story settings, and AI polish',
      library: 'Library',
      libraryHint: 'Manuscripts live in the local folder you choose. Each book is one folder: chapters are stored as volume/chapter.txt and metadata.json sits at the book root.',
      rootLabel: 'Library folder',
      rootPlaceholder: 'For example D:\\Novels',
      chooseRoot: 'Choose folder',
      loadRoot: 'Load',
      refresh: 'Refresh',
      rootEmpty: 'Choose or enter a local folder as the library folder.',
      noBooks: 'This library has no books yet. Create one to start writing.',
      createBook: 'New book',
      bookTitlePlaceholder: 'Book title',
      create: 'Create',
      creating: 'Creating…',
      booksCount: '{volumes} volumes · {chapters} chapters',
      updated: 'Updated {time}',
      openBook: 'Open',
      deleteBook: 'Delete book',
      renameBook: 'Rename',
      backLibrary: 'Back to library',
      backBook: 'Back to book',
      editSettings: 'Edit settings',
      ocPlaceholder: 'OC chat',
      ocSoon: 'OC chat · later version',
      ocTitle: 'OC chat',
      ocChooseTitle: 'Choose a character',
      ocChooseHint: 'Choose one of this book’s character cards first. The chat only reads the context you check and the character’s experience field; it never scans the chapters automatically.',
      ocNoCharacters: 'This book has no character cards yet. Create one in Edit settings first.',
      ocGoSettings: 'Go to settings',
      ocStartChat: 'Chat with {name}',
      ocCharacterRequired: 'Character card (required, always injected)',
      ocContextTitle: 'Chat context',
      ocContextHint: 'The character card is required; only checked setting cards are injected. Experience is free text on the character card and is never extracted by scanning chapters.',
      ocSettingCards: 'Setting cards (choose manually)',
      ocNoSettingCards: 'This book has no worldview or world-setting cards yet.',
      ocExperienceLabel: 'Character experience (free text)',
      ocExperienceHint: 'Write or paste it here. Saving stores it on the character card; it is used only in OC chat and in polish/continue when you manually check that character card.',
      ocExperiencePlaceholder: 'Write or paste this character’s history; chapters are not scanned automatically…',
      ocSaveContext: 'Save context',
      ocContextSaved: 'OC context saved',
      ocChangeCharacter: 'Change character',
      ocMessagesEmpty: 'No conversation yet. Start with the first line as this character.',
      ocInputPlaceholder: 'Say something to {name}…',
      ocSend: 'Send',
      ocSending: 'Replying…',
      ocThinking: 'Replying as the character…',
      ocClear: 'Clear chat',
      ocClearConfirmTitle: 'Clear chat',
      ocClearConfirm: 'Clear the entire conversation with {name}? It is backed up as 人物名.json.bak before clearing.',
      ocCleared: 'Chat cleared; backup saved as {name}',
      ocClearedNoBackup: 'Chat cleared',
      ocRecordFile: 'Record file: {file}',
      ocYou: 'You',
      ocSettingsSelected: '{n} setting cards selected',
      ocBackground: 'Chat background',
      ocBackgroundNone: 'None',
      ocBackgroundHint: 'Use a character image as the chat background (display only; never sent to the AI).',
      ocBackgroundEmpty: 'This character has no images yet. Add some in Edit settings.',
      ocBackgroundUse: 'Use image {n} as the chat background',
      writeForMe: 'Write for me',
      writeOutlineLabel: 'Rough outline',
      writeOutlinePlaceholder: 'What should happen in this passage…',
      writeOutlineHint: 'Describe events, conflict, a turn, or a key image you want to include.',
      writeResultTitle: 'Candidate paragraphs (choose one)',
      writeOption: 'Option {n}',
      writeAdopt: 'Accept and write back',
      writeAcceptHint: 'Choose the best paragraph. Accepting appends it to the end of this chapter and backs up the original file.',
      writeNeedOutline: 'Enter a rough outline first',
      volumes: 'Volumes',
      addVolume: 'New volume',
      noVolumes: 'No volumes yet.',
      volumeCount: '{n} chapters',
      addChapter: 'New chapter',
      noChapters: 'No chapters in this volume yet.',
      renameVolume: 'Rename volume',
      deleteVolume: 'Delete volume',
      renameChapter: 'Rename chapter',
      deleteChapter: 'Delete chapter',
      chapterTags: 'Chapter tags',
      saveChapter: 'Save text',
      saved: 'Saved',
      unsaved: 'Unsaved',
      saving: 'Saving…',
      loading: 'Loading…',
      selectHint: 'Select a passage in the text, then choose AI polish.',
      selectionLabel: '{n} characters selected',
      charCount: '{n} characters',
      polish: 'AI polish',
      continue: 'Continue',
      editorPlaceholder: 'Type or paste chapter text here…',
      tagPlaceholder: 'Type a tag and press Enter',
      addTag: 'Add tag',
      removeTag: 'Remove tag',
      noTags: 'This chapter has no tags yet.',
      tagHelp: 'Tags appear in the context picker for polish and continue; you choose them manually.',
      tagAdded: 'Tag added',
      tagRemoved: 'Tag removed',
      settingsTitle: 'Edit settings',
      settingsSubtitle: 'Worldview, world settings, and character cards. Only checked cards enter a generation context.',
      worldview: 'Worldview',
      world: 'World settings',
      character: 'Characters',
      newCard: 'New card',
      editCard: 'Edit card',
      deleteCard: 'Delete card',
      noCards: 'No cards yet.',
      cardTitle: 'Name',
      cardContent: 'Content',
      charName: 'Name',
      charPersonality: 'Personality',
      charSpeech: 'Speech style',
      charRelations: 'Relationships',
      charExperience: 'Experience',
      charBackground: 'Background',
      charImages: 'Portrait / reference',
      charImagesHint: 'Add portraits or reference images for your own viewing only; they are never sent to the AI.',
      addImage: 'Add image',
      removeImage: 'Remove image',
      imageAddFailed: 'Could not read that image. Try another file.',
      viewPortrait: 'View portrait',
      viewPortraitHint: 'Click an image to enlarge; use the Left/Right arrow keys to switch.',
      prevImage: 'Previous image',
      nextImage: 'Next image',
      saveCard: 'Save card',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      delete: 'Delete',
      rename: 'Rename',
      confirm: 'Confirm',
      working: 'Working…',
      bookNameLabel: 'Book title',
      volumeNameLabel: 'Volume name',
      chapterNameLabel: 'Chapter name',
      contextTitle: 'Context to inject this time',
      contextHint: 'Only checked entries are injected; unchecked content never reaches the model.',
      selectAll: 'Select all',
      clearAll: 'Clear',
      selectAllSettings: 'Select all cards',
      clearSettings: 'Clear cards',
      settingsGroup: 'Setting cards',
      worldviewGroup: 'Worldview',
      worldGroup: 'World settings',
      characterGroup: 'Characters',
      prevChapter: 'Recent chapter bridge',
      prevChapterHint: 'Choose 1–5 recent chapters; if fewer exist, only the available previous chapters are used.',
      prevChapterNone: 'None',
      prevChapterCount: 'Last {n} chapter(s)',
      tagsGroup: 'Chapter tags',
      tagsHint: 'Chosen manually; no automatic matching.',
      noTagOptions: 'No chapter tags yet. Add tags on a chapter page.',
      instructionLabel: 'Extra instruction (optional)',
      polishInstructionPlaceholder: 'For example: revise dialogue only, leave narration alone',
      continueInstructionPlaceholder: 'For example: keep the tone restrained and move slowly',
      generate: 'Generate',
      regenerate: 'Regenerate',
      generating: 'Generating…',
      cancelGeneration: 'Cancel generation',
      generationCancelled: 'Generation cancelled',
      currentChapterTag: 'Current chapter (already in the base text)',
      currentChapterReference: 'Current chapter (full text as reference)',
      noPreviousChapter: 'This is the first chapter, so there are no previous chapters.',
      unnamedCard: 'Untitled',
      selectedOriginal: 'Selected original (read-only)',
      polishResult: 'Polish result',
      review: 'AI review / diagnosis',
      reviewTitle: 'AI review / diagnosis',
      reviewing: 'Reviewing…',
      reviewHint: 'A separate model call: diagnose weaknesses and suggest improvements without changing the text or affecting polish.',
      reviewEmpty: 'No review yet.',
      polishDiagnosis: 'Weakness diagnosis',
      polishChanges: 'Change list',
      polishChangeReason: 'Why: {reason}',
      diffLegendInsert: 'Added',
      diffLegendModify: 'Modified',
      diffLegendDelete: 'Deleted',
      diffLegendEqual: 'Unchanged',
      apply: 'Accept',
      reject: 'Reject',
      applied: 'Accepted',
      rejected: 'Rejected',
      acceptAll: 'Accept all',
      backupNote: 'Written to the chapter; {name} in the same folder now holds the state before this write',
      continueResult: 'Continuation (one paragraph)',
      adoptContinue: 'Accept and write back',
      selectionNeeded: 'Select a passage in the text first.',
      selectionChanged: 'The selected text has changed. Select it again.',
      confirmDeleteBook: 'Delete “{title}”, including all volumes, chapters, cards, and tags? This cannot be undone.',
      confirmDeleteVolume: 'Delete volume “{title}” and all chapters in it?',
      confirmDeleteChapter: 'Delete chapter “{title}”?',
      confirmDeleteCard: 'Delete this card?',
      promptRenameBook: 'Enter the new book title',
      promptRenameVolume: 'Enter the new volume name',
      promptRenameChapter: 'Enter the new chapter name',
      promptNewVolume: 'Enter the new volume name',
      promptNewChapter: 'Enter the new chapter name',
      dirPickerUnavailable: 'No folder picker is available here. Type a folder path instead.',
      createdBook: 'Created “{title}”',
      bookRenamed: 'Book title updated',
      bookDeleted: 'Book deleted',
      volumeCreated: 'Volume created',
      volumeRenamed: 'Volume name updated',
      volumeDeleted: 'Volume deleted',
      chapterCreated: 'Chapter created',
      chapterRenamed: 'Chapter name updated',
      chapterDeleted: 'Chapter deleted',
      cardSaved: 'Card saved',
      cardDeleted: 'Card deleted',
      discardChanges: 'Discard changes',
      confirmDiscardCard: 'This card has unsaved changes. Discard them and continue?',
      confirmDiscardOc: 'The OC context has unsaved changes. Discard them and continue?',
      bookList: 'Books',
      currentRoot: 'Current library',
      notSet: 'Not set',
      metadataErrors: '{n} metadata.json files could not be read',
      draftRestored: 'Restored the last unsaved draft',
      noEntries: 'Nothing here yet',
      todoLater: 'A later version',
    }

    const CSS = `
.mh-root {
  position: relative;
  height: 100%;
  min-height: 0;
  overflow: auto;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 1.55;
}
.mh-root *, .mh-root *::before, .mh-root *::after { box-sizing: border-box; }
.mh-page { min-height: 100%; padding-bottom: 48px; }
.mh-header {
  position: sticky; top: 0; z-index: 4;
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  padding: 18px 28px 16px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 91%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.mh-header-main { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.mh-brand { display: flex; align-items: center; gap: 12px; }
.mh-brand-mark { display: flex; color: var(--dsw-alias-brand-primary); flex: none; }
.mh-title { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: .01em; overflow-wrap: anywhere; }
.mh-subtitle { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.mh-header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mh-container { max-width: 1180px; margin: 0 auto; padding: 22px 28px 0; display: flex; flex-direction: column; gap: 18px; }
.mh-back {
  display: inline-flex; align-items: center; gap: 6px; width: max-content;
  border: 0; background: transparent; color: var(--dsw-alias-label-secondary); padding: 0; font: inherit; cursor: pointer;
}
.mh-back:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }
.mh-back:disabled { opacity: .46; cursor: not-allowed; }
.mh-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mh-pill {
  display: inline-flex; align-items: center; max-width: 100%;
  background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
  padding: 2px 9px; color: var(--dsw-alias-label-secondary); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.mh-pill--root { max-width: min(560px, 60vw); }
.mh-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 12px;
  border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary); font: inherit; cursor: pointer; white-space: nowrap;
  transition: background .15s ease, border-color .15s ease, opacity .15s ease;
}
.mh-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--dsw-alias-bg-layer-2)); }
.mh-btn:focus-visible, .mh-icon-btn:focus-visible, .mh-link-btn:focus-visible, .mh-back:focus-visible, .mh-chapter-open:focus-visible, .mh-card-pick:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
}
.mh-btn:disabled { opacity: .48; cursor: not-allowed; }
.mh-btn-primary { background: var(--dsw-alias-brand-primary); border-color: transparent; color: var(--dsw-alias-bg-base); font-weight: 600; }
.mh-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary)); }
.mh-btn-danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, var(--dsw-alias-border-l2)); background: transparent; }
.mh-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.mh-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
.mh-btn-ghost:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.mh-btn-small { min-height: 28px; padding: 0 9px; font-size: 12px; border-radius: 7px; }
.mh-btn.is-selected { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent); }
.mh-icon-btn {
  display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; flex: none;
  border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
}
.mh-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mh-icon-btn:disabled { opacity: .42; cursor: not-allowed; }
.mh-link-btn { border: 0; background: transparent; color: var(--dsw-alias-brand-primary); padding: 0; font: inherit; font-size: 12px; cursor: pointer; }
.mh-link-btn:hover:not(:disabled) { text-decoration: underline; }
.mh-link-btn:disabled { opacity: .42; cursor: not-allowed; }
.mh-card { background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; padding: 18px; }
.mh-card--dashed { border-style: dashed; background: transparent; }
.mh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 14px; }
.mh-book-card { display: flex; flex-direction: column; gap: 8px; min-height: 150px; }
.mh-book-card h3 { margin: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.mh-card-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mh-spacer { flex: 1; }
.mh-muted { color: var(--dsw-alias-label-secondary); font-size: 13px; }
.mh-empty { padding: 30px 18px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.mh-section-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.mh-section-title { margin: 0; font-size: 15px; font-weight: 600; }
.mh-section-sub { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-input, .mh-textarea {
  width: 100%; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; padding: 8px 10px; outline: none;
}
.mh-input:focus, .mh-textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
}
.mh-input::placeholder, .mh-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: .8; }
.mh-textarea { min-height: 76px; resize: vertical; line-height: 1.65; }
.mh-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.mh-label { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; }
.mh-form { display: flex; flex-direction: column; gap: 14px; }
.mh-form-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.mh-char-images { display: flex; flex-direction: column; gap: 9px; }
.mh-char-images-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 9px; }
.mh-char-image-tile {
  position: relative; aspect-ratio: 3 / 4; overflow: hidden; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base);
}
.mh-char-image-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mh-char-image-remove {
  position: absolute; top: 5px; right: 5px; width: 24px; height: 24px; display: inline-flex;
  align-items: center; justify-content: center; border: 0; border-radius: 6px; cursor: pointer;
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 88%, transparent); color: var(--dsw-alias-label-primary);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
}
.mh-char-image-remove:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); }
.mh-char-image-remove:disabled { opacity: .55; cursor: not-allowed; }
.mh-char-image-add {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 30px;
  padding: 0 11px; border-radius: 8px; border: 1px dashed var(--dsw-alias-border-l2);
  background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; align-self: flex-start;
}
.mh-char-image-add:hover:not(:disabled) { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); }
.mh-char-image-add:disabled { opacity: .5; cursor: not-allowed; }
.mh-char-image-open {
  position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: transparent;
  display: block; cursor: zoom-in; color: inherit;
}
.mh-char-image-open img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mh-char-image-open:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.mh-char-image-open:disabled { cursor: default; }
.mh-char-image-remove { z-index: 1; }
.mh-lightbox-backdrop {
  position: fixed; inset: 0; z-index: 1300; display: flex; align-items: center; justify-content: center;
  padding: 24px; background: rgba(8, 8, 12, .82); backdrop-filter: blur(4px);
}
.mh-lightbox { width: min(1200px, 94vw); max-height: 92vh; display: flex; flex-direction: column; }
.mh-lightbox-head { display: flex; align-items: center; gap: 10px; padding: 0 4px 10px; color: #fff; }
.mh-lightbox-title { font-weight: 600; overflow-wrap: anywhere; }
.mh-lightbox-counter { margin-left: auto; font-size: 12px; opacity: .8; }
.mh-lightbox-head .mh-icon-btn { color: #fff; }
.mh-lightbox-head .mh-icon-btn:hover:not(:disabled) { color: #fff; background: rgba(255, 255, 255, .16); }
.mh-lightbox-stage { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
.mh-lightbox-img {
  max-width: 100%; max-height: 82vh; object-fit: contain; display: block; border-radius: 10px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, .5); background: rgba(0, 0, 0, .2);
}
.mh-lightbox-nav {
  position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; display: inline-flex;
  align-items: center; justify-content: center; border: 0; border-radius: 999px; cursor: pointer;
  background: rgba(0, 0, 0, .5); color: #fff;
}
.mh-lightbox-nav:hover { background: rgba(0, 0, 0, .72); }
.mh-oc-bg-picker { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mh-oc-bg-options { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.mh-oc-bg-option {
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);
  border-radius: 7px; padding: 3px 9px; font: inherit; font-size: 12px; cursor: pointer;
}
.mh-oc-bg-option:hover:not(:disabled) { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l2)); }
.mh-oc-bg-option.is-active {
  border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1));
}
.mh-oc-bg-option:disabled { opacity: .5; cursor: not-allowed; }
.mh-oc-bg-thumb { padding: 0; width: 34px; height: 44px; overflow: hidden; border-radius: 6px; }
.mh-oc-bg-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mh-chat-messages--bg { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l2)); }
.mh-review {
  margin: 0; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 13px; line-height: 1.75;
  max-height: 40vh; overflow: auto;
}
.mh-change-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 1.65; }
.mh-change-item { overflow-wrap: anywhere; }
.mh-change-action { font-weight: 600; color: var(--dsw-alias-brand-primary); }
.mh-change-reason { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-inline-form { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.mh-inline-form .mh-input { flex: 1; min-width: 180px; }
.mh-volume { display: flex; flex-direction: column; gap: 4px; padding: 16px 18px; }
.mh-volume-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mh-volume-head h2 { margin: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.mh-volume-actions { display: flex; align-items: center; gap: 4px; margin-left: auto; flex-wrap: wrap; }
.mh-chapter-list { display: flex; flex-direction: column; margin-top: 6px; border-top: 1px solid var(--dsw-alias-border-l1); }
.mh-chapter-row { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mh-chapter-row:last-child { border-bottom: 0; }
.mh-chapter-open {
  flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; border: 0; background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer; padding: 4px 0; border-radius: 6px;
}
.mh-chapter-open:hover .mh-chapter-title { color: var(--dsw-alias-brand-primary); }
.mh-chapter-index { width: 24px; flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; font-variant-numeric: tabular-nums; }
.mh-chapter-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mh-chapter-tags { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; max-width: 42%; }
.mh-row-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.mh-chip {
  display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; padding: 1px 7px; overflow-wrap: anywhere;
}
.mh-chip button { border: 0; background: transparent; color: inherit; padding: 0; line-height: 1; cursor: pointer; font-size: 14px; }
.mh-chip button:hover { color: var(--dsw-alias-state-error-primary); }
.mh-editor-shell {
  display: flex; flex-direction: column; overflow: hidden; min-height: 56vh;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px;
}
.mh-editor-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 10px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mh-editor {
  flex: 1; width: 100%; min-height: 56vh; resize: vertical; border: 0; outline: none;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 15px; line-height: 1.9; padding: 18px 20px;
}
.mh-editor::placeholder { color: var(--dsw-alias-label-secondary); opacity: .75; }
.mh-editor:focus { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.mh-toolbar {
  position: sticky; bottom: 12px; z-index: 2;
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 10px 12px; margin-top: 12px;
  background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px;
  box-shadow: 0 12px 35px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}
.mh-toolbar-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-toolbar-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }
.mh-tag-editor { display: flex; flex-direction: column; gap: 9px; margin-top: 14px; }
.mh-tag-list { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.mh-oc-char-card {
  display: flex; flex-direction: column; gap: 7px; text-align: left; border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  padding: 16px; font: inherit; cursor: pointer; min-height: 132px;
}
.mh-oc-char-card:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-1)); }
.mh-oc-char-card:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.mh-oc-char-card:disabled { opacity: .55; cursor: wait; }
.mh-oc-char-name { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.mh-oc-char-snippet { color: var(--dsw-alias-label-secondary); font-size: 13px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
.mh-oc-shell { display: flex; flex-direction: column; gap: 16px; }
.mh-oc-context { display: flex; flex-direction: column; gap: 12px; }
.mh-oc-required {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 9px 11px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-base);
}
.mh-oc-required-name { font-weight: 600; overflow-wrap: anywhere; }
.mh-oc-setting-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 7px; }
.mh-oc-chat { display: flex; flex-direction: column; gap: 12px; }
.mh-chat-messages {
  display: flex; flex-direction: column; gap: 10px; min-height: 180px; max-height: 52vh; overflow: auto;
  padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base);
}
.mh-chat-msg { display: flex; flex-direction: column; gap: 3px; max-width: 84%; }
.mh-chat-msg--user { align-self: flex-end; align-items: flex-end; }
.mh-chat-msg--assistant { align-self: flex-start; align-items: flex-start; }
.mh-chat-who { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-chat-bubble {
  padding: 9px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px;
  white-space: pre-wrap; overflow-wrap: anywhere; font-size: 14px; line-height: 1.7;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
}
.mh-chat-msg--user .mh-chat-bubble {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1));
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1));
}
.mh-chat-bubble--pending { opacity: .7; }
.mh-chat-bubble--typing { color: var(--dsw-alias-label-secondary); }
.mh-chat-composer { display: flex; gap: 8px; align-items: flex-end; flex-wrap: wrap; }
.mh-chat-composer .mh-textarea { flex: 1; min-width: 220px; }
.mh-chat-composer-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.mh-write-options { display: flex; flex-direction: column; gap: 9px; }
.mh-write-option {
  display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; cursor: pointer;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-layer-1);
}
.mh-write-option:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); }
.mh-write-option.is-selected {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 60%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1));
}
.mh-write-option input { margin: 3px 0 0; flex: none; accent-color: var(--dsw-alias-brand-primary); }
.mh-write-option-body { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.mh-write-option-title { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
.mh-write-option-text { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
.mh-status { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mh-status--dirty { color: var(--dsw-alias-state-warn-primary); }
.mh-status--saved { color: var(--dsw-alias-state-success-primary); }
.mh-tabs { display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--dsw-alias-border-l1); padding-bottom: 0; flex-wrap: wrap; }
.mh-tab {
  border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary);
  padding: 8px 12px 9px; font: inherit; cursor: pointer; border-radius: 7px 7px 0 0;
}
.mh-tab:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.mh-tab:disabled { opacity: .5; cursor: not-allowed; }
.mh-tab.is-active { color: var(--dsw-alias-brand-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.mh-settings-layout { display: grid; grid-template-columns: minmax(220px, 310px) minmax(0, 1fr); gap: 16px; align-items: start; }
.mh-settings-list { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.mh-card-pick {
  width: 100%; display: flex; flex-direction: column; gap: 2px; text-align: left; border: 1px solid transparent;
  border-radius: 8px; background: transparent; color: inherit; font: inherit; padding: 9px 10px; cursor: pointer;
}
.mh-card-pick:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mh-card-pick:disabled { opacity: .55; cursor: not-allowed; }
.mh-card-pick.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); }
.mh-card-pick-title { font-weight: 550; overflow-wrap: anywhere; }
.mh-card-pick-snippet { color: var(--dsw-alias-label-secondary); font-size: 12px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.mh-settings-editor { display: flex; flex-direction: column; gap: 12px; }
.mh-modal-backdrop {
  position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 24px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); backdrop-filter: blur(3px);
}
.mh-modal {
  width: min(560px, 100%); max-height: min(90vh, 900px); display: flex; flex-direction: column; overflow: hidden;
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px;
  box-shadow: 0 24px 80px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
}
.mh-modal--wide { width: min(840px, 100%); }
.mh-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex: none; }
.mh-modal-title { margin: 0; font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.mh-modal-body { display: flex; flex-direction: column; gap: 14px; padding: 16px 18px 18px; overflow: auto; }
.mh-panel-section { display: flex; flex-direction: column; gap: 6px; }
.mh-panel-label { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; }
.mh-readonly {
  margin: 0; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); white-space: pre-wrap; overflow-wrap: anywhere;
  font: inherit; font-size: 13px; line-height: 1.7; max-height: 180px; overflow: auto;
}
.mh-context { display: flex; flex-direction: column; gap: 10px; margin: 0; min-width: 0; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.mh-context-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; flex-wrap: wrap; }
.mh-context-title { font-size: 13px; font-weight: 600; }
.mh-context-hint { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-context-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mh-context-block { display: flex; flex-direction: column; gap: 6px; }
.mh-context-block-title { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
.mh-context-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 8px; }
.mh-context-group { display: flex; flex-direction: column; gap: 5px; padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-base); min-width: 0; }
.mh-context-group-title { display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
.mh-context-single { padding-top: 9px; border-top: 1px dashed var(--dsw-alias-border-l1); }
.mh-prev-chapter-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.mh-prev-chapter-copy { min-width: 0; flex: 1; }
.mh-prev-chapter-select { width: auto; min-width: 140px; flex: none; padding: 5px 8px; font-size: 13px; }
.mh-check { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.45; cursor: pointer; }
.mh-check input { margin: 2px 0 0; flex: none; accent-color: var(--dsw-alias-brand-primary); }
.mh-check:has(input:disabled) { cursor: not-allowed; opacity: .68; }
.mh-check input:disabled { cursor: not-allowed; }
.mh-check-text { min-width: 0; overflow-wrap: anywhere; }
.mh-check--group { font-weight: 550; }
.mh-diff { display: flex; flex-direction: column; gap: 8px; }
.mh-diff-legend { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mh-legend-dot { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 3px; vertical-align: -1px; }
.mh-legend-dot--insert { background: var(--dsw-alias-state-success-primary); }
.mh-legend-dot--modify { background: var(--dsw-alias-state-warn-primary); }
.mh-legend-dot--delete { background: var(--dsw-alias-state-error-primary); }
.mh-legend-dot--equal { background: var(--dsw-alias-state-idle-primary); }
.mh-diff-equal {
  margin: 0; padding: 4px 10px; border-radius: 6px; background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary); white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 13px; line-height: 1.65;
}
.mh-hunk { overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); }
.mh-hunk--insert { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 52%, var(--dsw-alias-border-l2)); }
.mh-hunk--delete { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 52%, var(--dsw-alias-border-l2)); }
.mh-hunk--modify { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 52%, var(--dsw-alias-border-l2)); }
.mh-hunk-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 6px 10px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; }
.mh-hunk-kind { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; }
.mh-hunk-state { color: var(--dsw-alias-label-secondary); margin-right: auto; }
.mh-hunk-state.is-accepted { color: var(--dsw-alias-state-success-primary); }
.mh-hunk-state.is-rejected { color: var(--dsw-alias-state-error-primary); }
.mh-hunk-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.mh-hunk-lines { padding: 4px 0; }
.mh-line { margin: 0; padding: 2px 10px; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 13px; line-height: 1.65; }
.mh-line--del { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }
.mh-line--ins { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent); }
.mh-result-text {
  margin: 0; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-base));
  white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 14px; line-height: 1.8;
}
.mh-backup-note { color: var(--dsw-alias-state-success-primary); font-size: 12px; line-height: 1.5; }
.mh-inline-error {
  padding: 8px 10px; border-radius: 8px; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 1.5;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l2));
  overflow-wrap: anywhere;
}
.mh-notice {
  position: fixed; right: 22px; bottom: 22px; z-index: 1200; display: flex; align-items: flex-start; gap: 10px;
  max-width: min(440px, calc(100vw - 44px)); padding: 10px 12px; border-radius: 10px;
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: 0 14px 42px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  font-size: 13px; line-height: 1.5;
}
.mh-notice--error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-border-l2)); }
.mh-notice--success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-border-l2)); }
.mh-notice--info { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); }
.mh-notice-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.mh-notice .mh-icon-btn { width: 24px; height: 24px; margin: -2px -3px 0 0; flex: none; }
.mh-errors { margin: 0; padding-left: 18px; color: var(--dsw-alias-state-error-primary); font-size: 12px; }
@media (max-width: 800px) {
  .mh-header { padding: 14px 16px; }
  .mh-container { padding: 16px 16px 0; }
  .mh-settings-layout { grid-template-columns: minmax(0, 1fr); }
  .mh-chapter-tags { display: none; }
  .mh-editor { min-height: 48vh; font-size: 15px; }
  .mh-modal-backdrop { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .mh-root * { transition: none !important; animation: none !important; }
}
`

    function loadStoredRoot() {
      try { return window.localStorage.getItem(ROOT_KEY) || '' } catch { return '' }
    }
    function storeRoot(root) {
      try { window.localStorage.setItem(ROOT_KEY, root) } catch { /* local storage is optional */ }
    }
    function writeDraft(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)) } catch { /* quota or privacy mode: normal saves still apply */ }
    }
    function readDraft(key) {
      try {
        const raw = window.localStorage.getItem(key)
        return raw ? JSON.parse(raw) : null
      } catch { return null }
    }
    function removeDraft(key) {
      try { window.localStorage.removeItem(key) } catch { /* nothing to clean */ }
    }
    function chapterDraftKey(bookId, chapterId) {
      return `minghu-novel-workshop.draft.chapter.${bookId}.${chapterId}`
    }
    function settingsDraftKey(bookId) {
      return `minghu-novel-workshop.draft.settings.${bookId}`
    }
    function ocDraftKey(bookId, characterId) {
      return `minghu-novel-workshop.draft.oc.${bookId}.${characterId}`
    }
    function ocBgKey(bookId, characterId) {
      return `minghu-novel-workshop.ocbg.${bookId}.${characterId}`
    }
    function readOcBg(key) {
      try {
        const raw = window.localStorage.getItem(key)
        if (raw === null || raw === '') return -1
        const value = Number(raw)
        return Number.isInteger(value) && value >= 0 ? value : -1
      } catch { return -1 }
    }
    function writeOcBg(key, index) {
      try {
        if (Number.isInteger(index) && index >= 0) window.localStorage.setItem(key, String(index))
        else window.localStorage.removeItem(key)
      } catch { /* local storage is optional */ }
    }
    function errorText(error) {
      return error && error.message ? error.message : String(error)
    }
    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }
    function formatTime(iso) {
      if (!iso) return ''
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return String(iso)
      return date.toLocaleString()
    }

    // Read a picked file as a data URL, downscaling large images so the card's
    // metadata.json stays small. The result is stored on the card but never
    // sent to the model.
    function readImageDataUrl(file, maxDim = 1600, quality = 0.85) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('read-failed'))
        reader.onload = () => {
          const source = String(reader.result || '')
          if (!source) { reject(new Error('read-failed')); return }
          const img = new Image()
          img.onerror = () => reject(new Error('decode-failed'))
          img.onload = () => {
            const width = img.naturalWidth || img.width || 0
            const height = img.naturalHeight || img.height || 0
            if (!width || !height) { reject(new Error('decode-failed')); return }
            if (width <= maxDim && height <= maxDim) { resolve(source); return }
            const scale = Math.min(maxDim / width, maxDim / height)
            const canvas = document.createElement('canvas')
            canvas.width = Math.max(1, Math.round(width * scale))
            canvas.height = Math.max(1, Math.round(height * scale))
            const context = canvas.getContext('2d')
            if (!context) { resolve(source); return }
            context.drawImage(img, 0, 0, canvas.width, canvas.height)
            try { resolve(canvas.toDataURL('image/jpeg', quality)) }
            catch { resolve(source) }
          }
          img.src = source
        }
        reader.readAsDataURL(file)
      })
    }

    async function api(action, payload = {}, signal) {
      let response
      try {
        response = await fetch(API, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action, ...payload }),
          cache: 'no-store',
          signal,
        })
      } catch (error) {
        if (error && error.name === 'AbortError') throw error
        throw new Error(`请求本地服务失败：${errorText(error)}`)
      }
      let data = null
      try { data = await response.json() } catch { /* non-json failure */ }
      if (!response.ok || !data || data.ok !== true) {
        const message = data && data.error && data.error.message
          ? data.error.message
          : `请求失败（HTTP ${response.status}）`
        const failure = new Error(message)
        failure.code = data && data.error ? data.error.code : 'http'
        throw failure
      }
      return data
    }

    function selectedPrevChapterCount(selected) {
      let count = 0
      for (const id of selected) {
        if (id === 'prev') count = Math.max(count, 1)
        else if (id.startsWith('prev:')) {
          const value = Number(id.slice(5))
          if (Number.isInteger(value) && value > 0) count = Math.max(count, Math.min(5, value))
        }
      }
      return count
    }

    function selectedContextPayload(selected) {
      const settingIds = []
      const characterIds = []
      const tags = []
      for (const id of selected) {
        if (id.startsWith('set:')) settingIds.push(id.slice(4))
        else if (id.startsWith('char:')) characterIds.push(id.slice(5))
        else if (id.startsWith('tag:')) tags.push(id.slice(4))
      }
      const prevChapterCount = selectedPrevChapterCount(selected)
      return {
        settingIds,
        characterIds,
        includePrevChapter: prevChapterCount > 0,
        prevChapterCount,
        tags,
      }
    }

    function WorkshopIcon({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': true, style: { display: 'block' } },
        h('path', { d: 'M5 10.5c4.7-1.7 8.7-1 13 1.8 4.3-2.8 8.3-3.5 13-1.8v17c-4.7-1.5-8.7-.8-13 2-4.3-2.8-8.3-3.5-13-2z', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' }),
        h('path', { d: 'M18 12.3v17', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }),
        h('path', { d: 'M11.8 16.4l2 2.1 2-2.1M20.2 16.4l2 2.1 2-2.1M11 23.8c2.4 1.4 4.6 1.7 6.7 1.3M25 23.8c-2.4 1.4-4.6 1.7-6.7 1.3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' })
      )
    }

    const GLYPHS = {
      plus: 'M12 5v14M5 12h14',
      trash: 'M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
      edit: 'M4 20h4l11-11-4-4L4 16v4zM13.5 6.5l4 4',
      chevronRight: 'M9 5l7 7-7 7',
      arrowLeft: 'M19 12H5M11 6l-6 6 6 6',
      spark: 'M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16z',
      pen: 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 7l3 3',
      folder: 'M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z',
      refresh: 'M20 7v5h-5M4 17v-5h5M6.1 8.3A7 7 0 0118.8 7M17.9 15.7A7 7 0 015.2 17',
      tag: 'M4 4h7l9 9-7 7-9-9V4zM8 8h.01',
      close: 'M6 6l12 12M18 6L6 18',
      image: 'M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 15l4.5-4.5 3 3L16 9l4 4M9 9h.01',
      check: 'M5 12l4.5 4.5L19 7',
      save: 'M5 4h11l3 3v13H5V4zM8 4v5h7V4M8 20v-6h8v6',
      book: 'M4 5h7a2 2 0 012 2v13a2 2 0 00-2-2H4V5zM20 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7V5z',
      chat: 'M4 5h16v11H9l-5 4V5zM8 10h8M8 13h5',
      send: 'M4 12l16-8-6 16-3-6-7-2z',
      dots: 'M5 12h.01M12 12h.01M19 12h.01',
    }

    function Glyph({ name, size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, style: { display: 'block', flex: 'none' } },
        h('path', { d: GLYPHS[name] || GLYPHS.dots, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })
      )
    }

    function isComposing(event) {
      return Boolean(event?.nativeEvent?.isComposing || event?.isComposing || event?.keyCode === 229)
    }

    function GroupCheck({ checked, indeterminate, onChange, disabled, children }) {
      const inputRef = useRef(null)
      useEffect(() => {
        if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate && !checked)
      }, [indeterminate, checked])
      return h('label', { className: 'mh-check mh-check--group' },
        h('input', {
          ref: inputRef, type: 'checkbox', checked, disabled,
          onChange: (event) => onChange(event.target.checked),
        }),
        h('span', { className: 'mh-check-text' }, children)
      )
    }

    function createUi(ctx, t) {
      function Notice({ notice, onClose }) {
        if (!notice) return null
        return h('div', { className: cx('mh-notice', `mh-notice--${notice.kind || 'info'}`), role: notice.kind === 'error' ? 'alert' : 'status', 'aria-live': 'polite' },
          h('div', { className: 'mh-notice-text' }, notice.text),
          h('button', { type: 'button', className: 'mh-icon-btn', onClick: onClose, 'aria-label': t('close') }, h(Glyph, { name: 'close', size: 14 }))
        )
      }

      function Modal({ title, onClose, busy = false, wide = false, children }) {
        const modalRef = useRef(null)
        const closeRef = useRef(onClose)
        const busyRef = useRef(busy)
        closeRef.current = onClose
        busyRef.current = busy

        useEffect(() => {
          const previous = document.activeElement
          const node = modalRef.current
          const focusable = () => node
            ? Array.from(node.querySelectorAll('button:not(:disabled), textarea:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])')).filter(element => element.offsetParent !== null)
            : []
          const initial = node && node.querySelector('[data-autofocus="true"]')
          if (initial && typeof initial.focus === 'function') initial.focus()
          else {
            const first = focusable()[0]
            if (first) first.focus()
          }
          const onKeyDown = (event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              if (!busyRef.current) closeRef.current()
              return
            }
            if (event.key !== 'Tab') return
            const items = focusable()
            if (items.length === 0) { event.preventDefault(); return }
            const first = items[0]
            const last = items[items.length - 1]
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
          }
          document.addEventListener('keydown', onKeyDown, true)
          return () => {
            document.removeEventListener('keydown', onKeyDown, true)
            if (previous && typeof previous.focus === 'function') previous.focus()
          }
        }, [])

        return h('div', { className: 'mh-modal-backdrop', onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose() } },
          h('div', { className: cx('mh-modal', wide && 'mh-modal--wide'), ref: modalRef, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
            h('div', { className: 'mh-modal-head' },
              h('h2', { className: 'mh-modal-title' }, title),
              h('button', { type: 'button', className: 'mh-icon-btn', onClick: () => { if (!busy) onClose() }, disabled: busy, 'aria-label': t('close') }, h(Glyph, { name: 'close', size: 16 }))
            ),
            h('div', { className: 'mh-modal-body' }, children)
          )
        )
      }

      function PromptDialog({ title, label, initialValue = '', placeholder = '', confirmLabel, onConfirm, onClose }) {
        const [value, setValue] = useState(initialValue)
        const [busy, setBusy] = useState(false)
        const composingRef = useRef(false)
        const submit = async (event) => {
          event.preventDefault()
          if (composingRef.current) return
          const next = value.trim()
          if (!next || busy) return
          setBusy(true)
          try { await onConfirm(next) } finally { setBusy(false) }
        }
        return h(Modal, { title, onClose, busy },
          h('form', { className: 'mh-form', onSubmit: submit },
            h('label', { className: 'mh-field' },
              h('span', { className: 'mh-label' }, label),
              h('input', {
                className: 'mh-input', value, onChange: (event) => setValue(event.target.value), placeholder, disabled: busy,
                autoFocus: true, 'data-autofocus': 'true',
                onCompositionStart: () => { composingRef.current = true },
                onCompositionEnd: () => { composingRef.current = false },
              })
            ),
            h('div', { className: 'mh-form-actions' },
              h('button', { type: 'button', className: 'mh-btn', onClick: onClose, disabled: busy }, t('cancel')),
              h('button', { type: 'submit', className: 'mh-btn mh-btn-primary', disabled: busy || !value.trim() }, busy ? t('working') : (confirmLabel || t('save')))
            )
          )
        )
      }

      function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }) {
        const [busy, setBusy] = useState(false)
        const confirm = async () => {
          if (busy) return
          setBusy(true)
          try { await onConfirm() } finally { setBusy(false) }
        }
        return h(Modal, { title, onClose, busy },
          h('p', { style: { margin: 0, lineHeight: 1.7, overflowWrap: 'anywhere' } }, message),
          h('div', { className: 'mh-form-actions' },
            h('button', { type: 'button', className: 'mh-btn', onClick: onClose, disabled: busy, 'data-autofocus': 'true' }, t('cancel')),
            h('button', { type: 'button', className: 'mh-btn mh-btn-danger', onClick: confirm, disabled: busy }, busy ? t('working') : (confirmLabel || t('delete')))
          )
        )
      }

      // Full-screen portrait viewer with prev/next navigation for character images.
      function ImageLightbox({ images, index, title, onIndex, onClose }) {
        const count = images.length
        useEffect(() => {
          const handler = (event) => {
            if (event.key === 'Escape') { event.preventDefault(); onClose() }
            else if (event.key === 'ArrowLeft' && count > 1) { event.preventDefault(); onIndex((index - 1 + count) % count) }
            else if (event.key === 'ArrowRight' && count > 1) { event.preventDefault(); onIndex((index + 1) % count) }
          }
          document.addEventListener('keydown', handler, true)
          return () => document.removeEventListener('keydown', handler, true)
        }, [index, count, onIndex, onClose])
        const url = images[index]
        if (!url) return null
        return h('div', {
          className: 'mh-lightbox-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || t('viewPortrait'),
          onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
        },
          h('div', { className: 'mh-lightbox' },
            h('div', { className: 'mh-lightbox-head' },
              h('span', { className: 'mh-lightbox-title' }, title || ''),
              h('span', { className: 'mh-lightbox-counter' }, `${index + 1} / ${count}`),
              h('button', { type: 'button', className: 'mh-icon-btn', onClick: onClose, 'aria-label': t('close') }, h(Glyph, { name: 'close', size: 16 }))
            ),
            h('div', { className: 'mh-lightbox-stage' },
              count > 1 && h('button', {
                type: 'button', className: 'mh-lightbox-nav', style: { left: 10 },
                'aria-label': t('prevImage'), title: t('prevImage'),
                onClick: () => onIndex((index - 1 + count) % count),
              }, h(Glyph, { name: 'arrowLeft', size: 18 })),
              h('img', { className: 'mh-lightbox-img', src: url, alt: `${title || t('viewPortrait')} ${index + 1}` }),
              count > 1 && h('button', {
                type: 'button', className: 'mh-lightbox-nav', style: { right: 10 },
                'aria-label': t('nextImage'), title: t('nextImage'),
                onClick: () => onIndex((index + 1) % count),
              }, h(Glyph, { name: 'chevronRight', size: 18 }))
            )
          )
        )
      }

      function ContextSelector({ metadata, selected, onChange, currentFile, previousCount = 0, allowCurrentTag = true, disabled = false }) {
        const settingCards = metadata.settingCards || []
        const characterCards = metadata.characterCards || []
        const maxPrev = Math.max(0, Math.min(5, Number(previousCount) || 0))
        const prevSelected = selectedPrevChapterCount(selected)
        const tags = Object.keys(metadata.chapterTags || {})
        const chapterByFile = new Map()
        for (const volume of metadata.volumes || []) {
          for (const chapter of volume.chapters || []) {
            chapterByFile.set(chapter.file, { volumeTitle: volume.title, chapterTitle: chapter.title })
          }
        }

        const settingIds = settingCards.map(card => `set:${card.id}`)
        const characterIds = characterCards.map(card => `char:${card.id}`)
        const isCurrentTag = (tag) => Boolean(currentFile && metadata.chapterTags[tag] === currentFile)
        const selectableTags = allowCurrentTag ? tags : tags.filter(tag => !isCurrentTag(tag))
        const tagIds = selectableTags.map(tag => `tag:${tag}`)
        const allIds = [...settingIds, ...characterIds, ...(maxPrev > 0 ? [`prev:${maxPrev}`] : []), ...tagIds]

        const toggle = (id, checked) => {
          const next = new Set(selected)
          if (checked) next.add(id)
          else next.delete(id)
          onChange(next)
        }
        const toggleGroup = (ids, checked) => {
          const next = new Set(selected)
          for (const id of ids) {
            if (checked) next.add(id)
            else next.delete(id)
          }
          onChange(next)
        }
        const cardCheckbox = (id, label) => h('label', { className: 'mh-check', key: id },
          h('input', { type: 'checkbox', checked: selected.has(id), onChange: (event) => toggle(id, event.target.checked) }),
          h('span', { className: 'mh-check-text' }, label)
        )
        const group = (title, ids, items) => {
          const all = ids.length > 0 && ids.every(id => selected.has(id))
          const some = ids.some(id => selected.has(id))
          return h('div', { className: 'mh-context-group', key: title },
            h(GroupCheck, {
              checked: all, indeterminate: some && !all, disabled: ids.length === 0,
              onChange: (checked) => toggleGroup(ids, checked),
            }, title),
            items.length > 0 ? items : h('span', { className: 'mh-muted' }, t('noCards'))
          )
        }

        const worldviewCards = settingCards.filter(card => card.kind === 'worldview')
        const worldCards = settingCards.filter(card => card.kind === 'world')

        return h('fieldset', { className: 'mh-context', disabled },
          h('div', { className: 'mh-context-head' },
            h('div', null,
              h('div', { className: 'mh-context-title' }, t('contextTitle')),
              h('div', { className: 'mh-context-hint' }, t('contextHint'))
            ),
            h('div', { className: 'mh-context-actions' },
              h('button', { type: 'button', className: 'mh-link-btn', onClick: () => onChange(new Set(allIds)), disabled: allIds.length === 0 }, t('selectAll')),
              h('button', { type: 'button', className: 'mh-link-btn', onClick: () => onChange(new Set()), disabled: selected.size === 0 }, t('clearAll'))
            )
          ),
          h('div', { className: 'mh-context-block' },
            h('div', { className: 'mh-section-head' },
              h('div', { className: 'mh-context-block-title' }, t('settingsGroup')),
              h('div', { className: 'mh-context-actions' },
                h('button', {
                  type: 'button', className: 'mh-link-btn', disabled: settingIds.length + characterIds.length === 0,
                  onClick: () => onChange(new Set([...selected, ...settingIds, ...characterIds])),
                }, t('selectAllSettings')),
                h('button', {
                  type: 'button', className: 'mh-link-btn', disabled: ![...selected].some(id => id.startsWith('set:') || id.startsWith('char:')),
                  onClick: () => {
                    const next = new Set(selected)
                    for (const id of settingIds) next.delete(id)
                    for (const id of characterIds) next.delete(id)
                    onChange(next)
                  },
                }, t('clearSettings'))
              )
            ),
            h('div', { className: 'mh-context-groups' },
              group(t('worldviewGroup'), worldviewCards.map(card => `set:${card.id}`),
                worldviewCards.map(card => cardCheckbox(`set:${card.id}`, card.title || t('unnamedCard')))),
              group(t('worldGroup'), worldCards.map(card => `set:${card.id}`),
                worldCards.map(card => cardCheckbox(`set:${card.id}`, card.title || t('unnamedCard')))),
              group(t('characterGroup'), characterCards.map(card => `char:${card.id}`),
                characterCards.map(card => cardCheckbox(`char:${card.id}`, card.name || t('unnamedCard'))))
            )
          ),
          h('div', { className: 'mh-context-single' },
            h('div', { className: 'mh-prev-chapter-row' },
              h('div', { className: 'mh-prev-chapter-copy' },
                h('span', { className: 'mh-label' }, t('prevChapter')),
                h('span', { className: 'mh-muted', style: { display: 'block' } },
                  maxPrev > 0 ? t('prevChapterHint') : t('noPreviousChapter'))
              ),
              h('select', {
                className: 'mh-input mh-prev-chapter-select',
                value: String(prevSelected),
                disabled: disabled || maxPrev === 0,
                'aria-label': t('prevChapter'),
                onChange: (event) => {
                  const count = Number(event.target.value) || 0
                  const next = new Set([...selected].filter(id => !(id === 'prev' || id.startsWith('prev:'))))
                  if (count > 0) next.add(`prev:${Math.min(5, count)}`)
                  onChange(next)
                },
              },
                h('option', { value: '0' }, t('prevChapterNone')),
                [1, 2, 3, 4, 5].map(n =>
                  h('option', { key: n, value: String(n) }, t('prevChapterCount', { n })))
              )
            )
          ),
          h('div', { className: 'mh-context-block' },
            h('div', { className: 'mh-context-block-title' }, t('tagsGroup'), h('span', { className: 'mh-muted', style: { fontWeight: 400, marginLeft: 6 } }, t('tagsHint'))),
            tags.length === 0
              ? h('div', { className: 'mh-muted' }, t('noTagOptions'))
              : h('div', { className: 'mh-context-groups' },
                tags.map(tag => {
                  const file = metadata.chapterTags[tag]
                  const current = isCurrentTag(tag)
                  const disabled = current && !allowCurrentTag
                  const target = chapterByFile.get(file)
                  const targetText = target ? `${target.volumeTitle} / ${target.chapterTitle}` : file
                  const note = current
                    ? `${allowCurrentTag ? t('currentChapterReference') : t('currentChapterTag')} · ${targetText}`
                    : `→ ${targetText}`
                  return h('label', { className: 'mh-check', key: tag },
                    h('input', {
                      type: 'checkbox', checked: disabled ? false : selected.has(`tag:${tag}`), disabled,
                      onChange: (event) => toggle(`tag:${tag}`, event.target.checked),
                    }),
                    h('span', { className: 'mh-check-text' },
                      tag,
                      h('span', { className: 'mh-muted', style: { display: 'block', fontWeight: 400 } }, note)
                    )
                  )
                })
              )
          )
        )
      }

      function DiffPreview({ segments, decisions, deciding, onDecide }) {
        const labels = { insert: t('diffLegendInsert'), delete: t('diffLegendDelete'), modify: t('diffLegendModify') }
        const dots = { insert: 'insert', delete: 'delete', modify: 'modify', equal: 'equal' }
        const rows = []
        segments.forEach((segment, index) => {
          if (segment.type === 'equal') {
            rows.push(h('pre', { className: 'mh-diff-equal', key: `e${index}` }, segment.lines.join('\n') || ' '))
            return
          }
          const state = decisions[segment.id]
          const stateLabel = state === 'accept' ? t('applied') : state === 'reject' ? t('rejected') : ''
          rows.push(h('div', { className: cx('mh-hunk', `mh-hunk--${segment.type}`), key: segment.id },
            h('div', { className: 'mh-hunk-head' },
              h('span', { className: 'mh-hunk-kind' },
                h('span', { className: cx('mh-legend-dot', `mh-legend-dot--${dots[segment.type]}`) }),
                labels[segment.type]
              ),
              h('span', { className: cx('mh-hunk-state', state === 'accept' && 'is-accepted', state === 'reject' && 'is-rejected') }, stateLabel),
              h('div', { className: 'mh-hunk-actions' },
                h('button', {
                  type: 'button', className: cx('mh-btn mh-btn-small', state === 'accept' && 'mh-btn-primary is-selected'),
                  disabled: Boolean(deciding), onClick: () => onDecide(segment.id, 'accept'),
                }, state === 'accept' ? t('applied') : t('apply')),
                h('button', {
                  type: 'button', className: cx('mh-btn mh-btn-small mh-btn-danger', state === 'reject' && 'is-selected'),
                  disabled: Boolean(deciding), onClick: () => onDecide(segment.id, 'reject'),
                }, state === 'reject' ? t('rejected') : t('reject'))
              )
            ),
            h('div', { className: 'mh-hunk-lines' },
              segment.originalLines.map((line, i) => h('pre', { className: 'mh-line mh-line--del', key: `d${i}` }, line || ' ')),
              segment.revisedLines.map((line, i) => h('pre', { className: 'mh-line mh-line--ins', key: `i${i}` }, line || ' '))
            )
          ))
        })
        return h('div', { className: 'mh-diff' },
          h('div', { className: 'mh-diff-legend' },
            ['insert', 'modify', 'delete', 'equal'].map(kind => h('span', { key: kind },
              h('span', { className: cx('mh-legend-dot', `mh-legend-dot--${kind}`) }),
              kind === 'insert' ? t('diffLegendInsert') : kind === 'modify' ? t('diffLegendModify') : kind === 'delete' ? t('diffLegendDelete') : t('diffLegendEqual')
            ))
          ),
          rows
        )
      }

      function PolishPanel({ root, bookId, chapterId, metadata, selection, currentFile, previousCount, notify, onApplied, onClose }) {
        const [instruction, setInstruction] = useState('')
        const [selected, setSelected] = useState(() => new Set())
        const [proposal, setProposal] = useState(null)
        const [generating, setGenerating] = useState(false)
        const [deciding, setDeciding] = useState(null)
        const [lastBackup, setLastBackup] = useState('')
        const [generateError, setGenerateError] = useState('')
        const [review, setReview] = useState('')
        const [reviewing, setReviewing] = useState(false)
        const [reviewError, setReviewError] = useState('')
        const abortRef = useRef(null)
        const reviewAbortRef = useRef(null)
        const busy = generating || Boolean(deciding) || reviewing

        useEffect(() => () => {
          abortRef.current?.abort()
          reviewAbortRef.current?.abort()
        }, [])

        const close = async () => {
          if (busy) return
          if (proposal) {
            try { await api('proposal.discard', { proposalId: proposal.proposalId }) } catch { /* expired results are fine */ }
          }
          onClose()
        }

        const generate = async () => {
          if (generating || deciding || reviewing) return
          const controller = new AbortController()
          abortRef.current = controller
          setGenerating(true)
          setGenerateError('')
          setProposal(null)
          setLastBackup('')
          try {
            const result = await api('polish.generate', {
              root, bookId, chapterId,
              start: selection.start, end: selection.end, selection: selection.text,
              instruction, context: selectedContextPayload(selected),
            }, controller.signal)
            if (!controller.signal.aborted) setProposal(result)
          } catch (error) {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              setGenerateError('')
            } else {
              setGenerateError(errorText(error))
              notify(errorText(error), 'error')
            }
          } finally {
            if (abortRef.current === controller) abortRef.current = null
            setGenerating(false)
          }
        }

        const cancelGenerate = () => {
          abortRef.current?.abort()
        }

        const evaluate = async () => {
          if (generating || deciding || reviewing) return
          const controller = new AbortController()
          reviewAbortRef.current = controller
          setReviewing(true)
          setReviewError('')
          setReview('')
          try {
            const result = await api('polish.review', {
              root, bookId, chapterId,
              start: selection.start, end: selection.end, selection: selection.text,
              instruction, context: selectedContextPayload(selected),
            }, controller.signal)
            if (!controller.signal.aborted) setReview(result.review || '')
          } catch (error) {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              setReviewError('')
            } else {
              setReviewError(errorText(error))
              notify(errorText(error), 'error')
            }
          } finally {
            if (reviewAbortRef.current === controller) reviewAbortRef.current = null
            setReviewing(false)
          }
        }

        const cancelReview = () => {
          reviewAbortRef.current?.abort()
        }

        const decide = async (hunkId, decision) => {
          if (!proposal || deciding) return
          setDeciding({ hunkId, decision })
          try {
            const result = await api('polish.decide', { proposalId: proposal.proposalId, hunkId, decision })
            setProposal((previous) => previous ? { ...previous, decisions: result.decisions, segments: result.segments || previous.segments, chapterText: result.chapterText } : previous)
            if (result.changed) {
              setLastBackup(result.backupPath || '')
              onApplied(result.chapterText, result.backupPath)
            }
          } catch (error) {
            notify(errorText(error), 'error')
          } finally {
            setDeciding(null)
          }
        }

        const acceptAll = async () => {
          if (!proposal || deciding) return
          setDeciding({ all: true })
          try {
            const result = await api('polish.acceptAll', { proposalId: proposal.proposalId })
            setProposal((previous) => previous ? { ...previous, decisions: result.decisions, segments: result.segments || previous.segments, chapterText: result.chapterText } : previous)
            if (result.changed) {
              setLastBackup(result.backupPath || '')
              onApplied(result.chapterText, result.backupPath)
            }
          } catch (error) {
            notify(errorText(error), 'error')
          } finally {
            setDeciding(null)
          }
        }

        const allAccepted = proposal
          ? proposal.segments.filter(segment => segment.type !== 'equal').every(segment => proposal.decisions[segment.id] === 'accept')
          : false
        const hasAccepted = proposal
          ? Object.values(proposal.decisions || {}).some(value => value === 'accept')
          : false

        return h(Modal, { title: t('polish'), onClose: close, busy, wide: true },
          h('div', { className: 'mh-panel-section' },
            h('div', { className: 'mh-panel-label' }, t('selectedOriginal')),
            h('pre', { className: 'mh-readonly' }, selection.text)
          ),
          h('label', { className: 'mh-field' },
            h('span', { className: 'mh-label' }, t('instructionLabel')),
            h('textarea', { className: 'mh-textarea', value: instruction, onChange: (event) => setInstruction(event.target.value), placeholder: t('polishInstructionPlaceholder'), disabled: generating, rows: 2, 'data-autofocus': 'true' })
          ),
          h(ContextSelector, { metadata, selected, onChange: setSelected, currentFile, previousCount, allowCurrentTag: true, disabled: busy }),
          h('div', { className: 'mh-form-actions', style: { justifyContent: 'flex-start' } },
            h('button', {
              type: 'button', className: 'mh-btn mh-btn-primary', onClick: generate,
              disabled: busy || hasAccepted,
              title: hasAccepted ? t('selectionChanged') : undefined,
            },
              h(Glyph, { name: 'spark', size: 16 }), generating ? t('generating') : (proposal ? t('regenerate') : t('generate'))
            ),
            h('button', {
              type: 'button', className: 'mh-btn', onClick: evaluate, disabled: busy || hasAccepted,
              title: hasAccepted ? t('selectionChanged') : t('reviewHint'),
            }, h(Glyph, { name: 'chat', size: 15 }), reviewing ? t('reviewing') : t('review')),
            generating && h('button', { type: 'button', className: 'mh-btn', onClick: cancelGenerate, disabled: Boolean(deciding) || reviewing }, t('cancelGeneration')),
            reviewing && h('button', { type: 'button', className: 'mh-btn', onClick: cancelReview, disabled: Boolean(deciding) || generating }, t('cancel'))
          ),
          h('div', { className: 'mh-muted', style: { margin: '-4px 0 0' } }, t('reviewHint')),
          generateError && h('div', { className: 'mh-inline-error', role: 'alert' }, generateError),
          reviewError && h('div', { className: 'mh-inline-error', role: 'alert' }, reviewError),
          (review || reviewing) && h('div', { className: 'mh-panel-section' },
            h('div', { className: 'mh-panel-label' }, t('reviewTitle')),
            reviewing
              ? h('div', { className: 'mh-muted' }, t('reviewing'))
              : h('pre', { className: 'mh-review' }, review)
          ),
          proposal && h('div', { className: 'mh-panel-section' },
            h('div', { className: 'mh-section-head' },
              h('div', { className: 'mh-panel-label' }, t('polishResult')),
              h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-primary', onClick: acceptAll, disabled: busy || allAccepted || proposal.segments.every(segment => segment.type === 'equal') }, t('acceptAll'))
            ),
            lastBackup && h('div', { className: 'mh-backup-note' }, t('backupNote', { name: lastBackup })),
            h(DiffPreview, { segments: proposal.segments, decisions: proposal.decisions, deciding: Boolean(deciding), onDecide: decide })
          ),
          proposal && h('div', { className: 'mh-form-actions' },
            h('button', { type: 'button', className: 'mh-btn', onClick: close, disabled: busy }, t('close'))
          )
        )
      }

      function ContinuePanel({ root, bookId, chapterId, metadata, currentFile, previousCount, notify, onApplied, onClose }) {
        const [instruction, setInstruction] = useState('')
        const [selected, setSelected] = useState(() => new Set())
        const [proposal, setProposal] = useState(null)
        const [generating, setGenerating] = useState(false)
        const [accepting, setAccepting] = useState(false)
        const [generateError, setGenerateError] = useState('')
        const abortRef = useRef(null)
        const busy = generating || accepting

        useEffect(() => () => { abortRef.current?.abort() }, [])

        const close = async () => {
          if (busy) return
          if (proposal) {
            try { await api('proposal.discard', { proposalId: proposal.proposalId }) } catch { /* expired results are fine */ }
          }
          onClose()
        }

        const generate = async () => {
          if (generating || accepting) return
          const controller = new AbortController()
          abortRef.current = controller
          setGenerating(true)
          setGenerateError('')
          setProposal(null)
          try {
            const result = await api('continue.generate', {
              root, bookId, chapterId, instruction, context: selectedContextPayload(selected),
            }, controller.signal)
            if (!controller.signal.aborted) setProposal(result)
          } catch (error) {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              setGenerateError('')
            } else {
              setGenerateError(errorText(error))
              notify(errorText(error), 'error')
            }
          } finally {
            if (abortRef.current === controller) abortRef.current = null
            setGenerating(false)
          }
        }

        const cancelGenerate = () => {
          abortRef.current?.abort()
        }

        const adopt = async () => {
          if (!proposal || generating || accepting) return
          setAccepting(true)
          try {
            const result = await api('continue.accept', { proposalId: proposal.proposalId })
            onApplied(result.chapterText, result.backupPath)
            onClose()
          } catch (error) {
            notify(errorText(error), 'error')
          } finally {
            setAccepting(false)
          }
        }

        return h(Modal, { title: t('continue'), onClose: close, busy },
          h('label', { className: 'mh-field' },
            h('span', { className: 'mh-label' }, t('instructionLabel')),
            h('textarea', { className: 'mh-textarea', value: instruction, onChange: (event) => setInstruction(event.target.value), placeholder: t('continueInstructionPlaceholder'), disabled: busy, rows: 2, 'data-autofocus': 'true' })
          ),
          h(ContextSelector, { metadata, selected, onChange: setSelected, currentFile, previousCount, allowCurrentTag: false, disabled: busy }),
          !proposal && h('div', { className: 'mh-form-actions', style: { justifyContent: 'flex-start' } },
            h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: generate, disabled: busy },
              h(Glyph, { name: 'spark', size: 16 }), generating ? t('generating') : t('generate')
            ),
            generating && h('button', { type: 'button', className: 'mh-btn', onClick: cancelGenerate, disabled: accepting }, t('cancelGeneration'))
          ),
          generateError && h('div', { className: 'mh-inline-error', role: 'alert' }, generateError),
          proposal && h('div', { className: 'mh-panel-section' },
            h('p', { className: 'mh-panel-label' }, t('continueResult')),
            h('pre', { className: 'mh-result-text' }, proposal.generatedText)
          ),
          proposal && h('div', { className: 'mh-form-actions' },
            h('button', { type: 'button', className: 'mh-btn', onClick: generate, disabled: busy }, h(Glyph, { name: 'refresh', size: 15 }), generating ? t('generating') : t('regenerate')),
            h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: adopt, disabled: busy }, accepting ? t('working') : t('adoptContinue'))
          )
        )
      }

      function WritePanel({ root, bookId, chapterId, metadata, currentFile, previousCount, notify, onApplied, onClose }) {
        const [outline, setOutline] = useState('')
        const [instruction, setInstruction] = useState('')
        const [selected, setSelected] = useState(() => new Set())
        const [proposal, setProposal] = useState(null)
        const [selectedOption, setSelectedOption] = useState('')
        const [generating, setGenerating] = useState(false)
        const [accepting, setAccepting] = useState(false)
        const [generateError, setGenerateError] = useState('')
        const abortRef = useRef(null)
        const busy = generating || accepting

        useEffect(() => () => { abortRef.current?.abort() }, [])

        const close = async () => {
          if (busy) return
          if (proposal) {
            try { await api('proposal.discard', { proposalId: proposal.proposalId }) } catch { /* expired results are fine */ }
          }
          onClose()
        }

        const generate = async () => {
          if (busy) return
          const text = outline.trim()
          if (!text) {
            setGenerateError(t('writeNeedOutline'))
            notify(t('writeNeedOutline'), 'error')
            return
          }
          const previousProposal = proposal
          const controller = new AbortController()
          abortRef.current = controller
          setGenerating(true)
          setGenerateError('')
          try {
            const result = await api('write.generate', {
              root, bookId, chapterId, outline: text, instruction,
              context: selectedContextPayload(selected),
            }, controller.signal)
            if (!controller.signal.aborted) {
              if (previousProposal) {
                void api('proposal.discard', { proposalId: previousProposal.proposalId }).catch(() => {})
              }
              setProposal(result)
              setSelectedOption('')
            }
          } catch (error) {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              setGenerateError('')
            } else {
              setGenerateError(errorText(error))
              notify(errorText(error), 'error')
            }
          } finally {
            if (abortRef.current === controller) abortRef.current = null
            setGenerating(false)
          }
        }

        const cancelGenerate = () => { abortRef.current?.abort() }

        const adopt = async () => {
          if (!proposal || !selectedOption || busy) return
          setAccepting(true)
          try {
            const result = await api('write.accept', { proposalId: proposal.proposalId, optionId: selectedOption })
            onApplied(result.chapterText, result.backupPath)
            onClose()
          } catch (error) {
            setGenerateError(errorText(error))
            notify(errorText(error), 'error')
          } finally {
            setAccepting(false)
          }
        }

        return h(Modal, { title: t('writeForMe'), onClose: close, busy, wide: true },
          h('label', { className: 'mh-field' },
            h('span', { className: 'mh-label' }, t('writeOutlineLabel')),
            h('textarea', {
              className: 'mh-textarea', value: outline, onChange: (event) => setOutline(event.target.value),
              placeholder: t('writeOutlinePlaceholder'), disabled: busy, rows: 3, 'data-autofocus': 'true',
            }),
            h('span', { className: 'mh-muted' }, t('writeOutlineHint'))
          ),
          h('label', { className: 'mh-field' },
            h('span', { className: 'mh-label' }, t('instructionLabel')),
            h('textarea', {
              className: 'mh-textarea', value: instruction, onChange: (event) => setInstruction(event.target.value),
              placeholder: t('continueInstructionPlaceholder'), disabled: busy, rows: 2,
            })
          ),
          h(ContextSelector, {
            metadata, selected, onChange: setSelected, currentFile, previousCount,
            allowCurrentTag: false, disabled: busy,
          }),
          generateError && h('div', { className: 'mh-inline-error', role: 'alert' }, generateError),
          !proposal && h('div', { className: 'mh-form-actions', style: { justifyContent: 'flex-start' } },
            h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: generate, disabled: busy || !outline.trim() },
              h(Glyph, { name: 'spark', size: 16 }), generating ? t('generating') : t('generate')
            ),
            generating && h('button', { type: 'button', className: 'mh-btn', onClick: cancelGenerate, disabled: accepting }, t('cancelGeneration'))
          ),
          proposal && h('div', { className: 'mh-panel-section' },
            h('p', { className: 'mh-panel-label' }, t('writeResultTitle')),
            h('p', { className: 'mh-muted', style: { margin: 0 } }, t('writeAcceptHint')),
            h('div', { className: 'mh-write-options', role: 'radiogroup', 'aria-label': t('writeResultTitle') },
              proposal.options.map((option, index) => h('label', {
                key: option.id,
                className: cx('mh-write-option', selectedOption === option.id && 'is-selected'),
              },
                h('input', {
                  type: 'radio', name: `mh-write-option-${proposal.proposalId}`, value: option.id,
                  checked: selectedOption === option.id, disabled: busy,
                  onChange: () => setSelectedOption(option.id),
                }),
                h('span', { className: 'mh-write-option-body' },
                  h('span', { className: 'mh-write-option-title' }, t('writeOption', { n: index + 1 })),
                  h('span', { className: 'mh-write-option-text' }, option.text)
                )
              ))
            ),
            h('div', { className: 'mh-form-actions' },
              h('button', { type: 'button', className: 'mh-btn', onClick: close, disabled: busy }, t('close')),
              h('button', { type: 'button', className: 'mh-btn', onClick: generate, disabled: busy }, h(Glyph, { name: 'refresh', size: 15 }), generating ? t('generating') : t('regenerate')),
              generating && h('button', { type: 'button', className: 'mh-btn', onClick: cancelGenerate, disabled: accepting }, t('cancelGeneration')),
              h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: adopt, disabled: busy || !selectedOption }, accepting ? t('working') : t('writeAdopt'))
            )
          )
        )
      }

      function LibraryPage({ root, onRootChange, onOpenBook, notify }) {
        const [rootInput, setRootInput] = useState(root || '')
        const [books, setBooks] = useState([])
        const [errors, setErrors] = useState([])
        const [loadError, setLoadError] = useState('')
        const [loading, setLoading] = useState(false)
        const [newTitle, setNewTitle] = useState('')
        const [creating, setCreating] = useState(false)
        const [reloadKey, setReloadKey] = useState(0)
        const [dialog, setDialog] = useState(null)

        useEffect(() => { setRootInput(root || '') }, [root])

        useEffect(() => {
          let cancelled = false
          if (!root) { setBooks([]); setErrors([]); setLoadError(''); setLoading(false); return }
          setBooks([])
          setErrors([])
          setLoadError('')
          setDialog(null)
          setLoading(true)
          api('library.list', { root }).then((result) => {
            if (cancelled) return
            setBooks(result.books || [])
            setErrors(result.errors || [])
            if (result.root && result.root !== root) { setRootInput(result.root); onRootChange(result.root) }
          }).catch((error) => {
            if (!cancelled) {
              setLoadError(errorText(error))
              notify(errorText(error), 'error')
            }
          }).finally(() => { if (!cancelled) setLoading(false) })
          return () => { cancelled = true }
        }, [root, reloadKey, notify, onRootChange])

        const chooseRoot = async () => {
          try {
            const picker = ctx.get('uiWorkspace')
            if (!picker || typeof picker.pickDirectory !== 'function') { notify(t('dirPickerUnavailable'), 'error'); return }
            const picked = await picker.pickDirectory()
            if (picked) {
              if (picked === root) setReloadKey(value => value + 1)
              else onRootChange(picked)
            }
          } catch (error) {
            notify(errorText(error), 'error')
          }
        }

        const applyRoot = () => {
          const value = rootInput.trim()
          if (!value) { notify(t('rootEmpty'), 'info'); return }
          if (value === root) setReloadKey(current => current + 1)
          else onRootChange(value)
        }

        const createBook = async () => {
          const title = newTitle.trim()
          if (!root || !title || creating) return
          setCreating(true)
          try {
            const result = await api('book.create', { root, title })
            setNewTitle('')
            notify(t('createdBook', { title: result.metadata.title }), 'success')
            onOpenBook(result.bookId)
          } catch (error) {
            notify(errorText(error), 'error')
          } finally {
            setCreating(false)
          }
        }

        const deleteBook = async (book) => {
          try {
            await api('book.delete', { root, bookId: book.bookId })
            setDialog(null)
            setReloadKey(value => value + 1)
            notify(t('bookDeleted'), 'success')
          } catch (error) {
            notify(errorText(error), 'error')
          }
        }

        return h('div', { className: 'mh-page' },
          h('header', { className: 'mh-header' },
            h('div', { className: 'mh-header-main' },
              h('div', { className: 'mh-brand' },
                h('span', { className: 'mh-brand-mark' }, h(WorkshopIcon, { size: 34 })),
                h('div', null,
                  h('h1', { className: 'mh-title' }, t('title')),
                  h('p', { className: 'mh-subtitle' }, t('subtitle'))
                )
              )
            ),
            h('div', { className: 'mh-header-actions' },
              h('button', { type: 'button', className: 'mh-btn mh-btn-ghost', onClick: () => setReloadKey(value => value + 1), disabled: !root || loading }, h(Glyph, { name: 'refresh', size: 15 }), t('refresh'))
            )
          ),
          h('main', { className: 'mh-container' },
            h('section', { className: 'mh-card' },
              h('div', { className: 'mh-section-head' },
                h('div', null,
                  h('h2', { className: 'mh-section-title' }, t('library')),
                  h('p', { className: 'mh-section-sub' }, t('libraryHint'))
                ),
                root && h('span', { className: 'mh-pill mh-pill--root', title: root }, root)
              ),
              h('div', { className: 'mh-inline-form', style: { marginTop: 12 } },
                h('input', { className: 'mh-input', value: rootInput, onChange: (event) => setRootInput(event.target.value), placeholder: t('rootPlaceholder'), 'aria-label': t('rootLabel'), onKeyDown: (event) => { if (event.key === 'Enter' && !isComposing(event)) applyRoot() } }),
                h('button', { type: 'button', className: 'mh-btn', onClick: chooseRoot }, h(Glyph, { name: 'folder', size: 15 }), t('chooseRoot')),
                h('button', { type: 'button', className: 'mh-btn', onClick: applyRoot }, t('loadRoot'))
              ),
              !root && h('p', { className: 'mh-muted', style: { margin: '10px 0 0' } }, t('rootEmpty'))
            ),
            root && h('section', { className: 'mh-card' },
              h('div', { className: 'mh-section-head' },
                h('h2', { className: 'mh-section-title' }, t('createBook')),
                h('span', { className: 'mh-pill mh-pill--root', title: root }, `${t('currentRoot')} · ${root}`)
              ),
              h('div', { className: 'mh-inline-form', style: { marginTop: 12 } },
                h('input', { className: 'mh-input', value: newTitle, onChange: (event) => setNewTitle(event.target.value), placeholder: t('bookTitlePlaceholder'), 'aria-label': t('bookTitlePlaceholder'), disabled: creating, onKeyDown: (event) => { if (event.key === 'Enter' && !isComposing(event)) createBook() } }),
                h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: createBook, disabled: creating || !newTitle.trim() }, h(Glyph, { name: 'plus', size: 15 }), creating ? t('creating') : t('create'))
              )
            ),
            errors.length > 0 && h('div', { className: 'mh-card mh-card--dashed' },
              h('div', { className: 'mh-muted' }, t('metadataErrors', { n: errors.length })),
              h('ul', { className: 'mh-errors' }, errors.map(error => h('li', { key: error.bookId }, `${error.bookId}: ${error.message}`)))
            ),
            h('section', null,
              h('div', { className: 'mh-section-head', style: { marginBottom: 10 } },
                h('h2', { className: 'mh-section-title' }, t('bookList')),
                h('span', { className: 'mh-muted' }, loading ? t('loading') : `${books.length}`)
              ),
              !root
                ? h('div', { className: 'mh-card mh-card--dashed mh-empty' }, t('rootEmpty'))
                : loadError
                  ? h('div', { className: 'mh-card mh-card--dashed mh-empty' },
                    h('p', { role: 'alert', style: { margin: '0 0 12px', color: 'var(--dsw-alias-state-error-primary)', overflowWrap: 'anywhere' } }, loadError),
                    h('button', { type: 'button', className: 'mh-btn', onClick: () => setReloadKey(value => value + 1) }, h(Glyph, { name: 'refresh', size: 15 }), t('refresh'))
                  )
                  : loading && books.length === 0
                    ? h('div', { className: 'mh-card mh-card--dashed mh-empty' }, t('loading'))
                    : books.length === 0
                      ? h('div', { className: 'mh-card mh-card--dashed mh-empty' }, t('noBooks'))
                    : h('div', { className: 'mh-grid' }, books.map(book => h('article', { className: 'mh-card mh-book-card', key: book.bookId },
                      h('div', { className: 'mh-title-row' },
                        h('h3', { style: { flex: 1, minWidth: 0 } }, book.title),
                        h('span', { className: 'mh-icon-btn', style: { cursor: 'default' }, 'aria-hidden': true }, h(Glyph, { name: 'book', size: 16 }))
                      ),
                      h('div', { className: 'mh-muted' }, t('booksCount', { volumes: book.volumes, chapters: book.chapters })),
                      h('div', { className: 'mh-muted' }, t('updated', { time: formatTime(book.updatedAt) })),
                      h('div', { className: 'mh-spacer' }),
                      h('div', { className: 'mh-card-actions' },
                        h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: () => onOpenBook(book.bookId) }, h(Glyph, { name: 'book', size: 15 }), t('openBook')),
                        h('button', { type: 'button', className: 'mh-btn mh-btn-danger mh-btn-small', onClick: () => setDialog(book) }, h(Glyph, { name: 'trash', size: 14 }), t('deleteBook'))
                      )
                    )))
            )
          ),
          dialog && h(ConfirmDialog, {
            title: t('deleteBook'), message: t('confirmDeleteBook', { title: dialog.title }),
            onConfirm: () => deleteBook(dialog), onClose: () => setDialog(null),
          })
        )
      }

      function BookPage({ root, bookId, onBack, onOpenChapter, onOpenSettings, onOpenOc, onBookRenamed, onDeleted, notify }) {
        const [metadata, setMetadata] = useState(null)
        const [loading, setLoading] = useState(true)
        const [dialog, setDialog] = useState(null)

        useEffect(() => {
          let cancelled = false
          setLoading(true)
          api('book.read', { root, bookId }).then((result) => {
            if (!cancelled) setMetadata(result.metadata)
          }).catch((error) => {
            if (!cancelled) notify(errorText(error), 'error')
          }).finally(() => { if (!cancelled) setLoading(false) })
          return () => { cancelled = true }
        }, [root, bookId, notify])

        const updateMeta = (result) => { if (result.metadata) setMetadata(result.metadata) }

        const renameBook = async (title) => {
          try {
            const result = await api('book.rename', { root, bookId, title })
            updateMeta(result)
            setDialog(null)
            notify(t('bookRenamed'), 'success')
            onBookRenamed(result.bookId)
          } catch (error) { notify(errorText(error), 'error') }
        }
        const deleteBook = async () => {
          try {
            await api('book.delete', { root, bookId })
            setDialog(null)
            notify(t('bookDeleted'), 'success')
            onDeleted()
          } catch (error) { notify(errorText(error), 'error') }
        }
        const createVolume = async (title) => {
          try {
            const result = await api('volume.create', { root, bookId, title })
            updateMeta(result); setDialog(null); notify(t('volumeCreated'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }
        const renameVolume = async (volumeId, title) => {
          try {
            const result = await api('volume.rename', { root, bookId, volumeId, title })
            updateMeta(result); setDialog(null); notify(t('volumeRenamed'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }
        const deleteVolume = async (volumeId) => {
          try {
            const result = await api('volume.delete', { root, bookId, volumeId })
            updateMeta(result); setDialog(null); notify(t('volumeDeleted'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }
        const createChapter = async (volumeId, title) => {
          try {
            const result = await api('chapter.create', { root, bookId, volumeId, title })
            updateMeta(result); setDialog(null); notify(t('chapterCreated'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }
        const renameChapter = async (chapterId, title) => {
          try {
            const result = await api('chapter.rename', { root, bookId, chapterId, title })
            updateMeta(result); setDialog(null); notify(t('chapterRenamed'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }
        const deleteChapter = async (chapterId) => {
          try {
            const result = await api('chapter.delete', { root, bookId, chapterId })
            updateMeta(result); setDialog(null); notify(t('chapterDeleted'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }

        if (loading) {
          return h('div', { className: 'mh-page' }, h('div', { className: 'mh-container' }, h('div', { className: 'mh-card mh-empty' }, t('loading'))))
        }
        if (!metadata) {
          return h('div', { className: 'mh-page' },
            h('div', { className: 'mh-container' },
              h('button', { type: 'button', className: 'mh-back', onClick: onBack }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backLibrary')),
              h('div', { className: 'mh-card mh-empty' }, t('noEntries'))
            )
          )
        }

        const stats = {
          volumes: metadata.volumes.length,
          chapters: metadata.volumes.reduce((count, volume) => count + volume.chapters.length, 0),
        }
        const tagsFor = (file) => Object.entries(metadata.chapterTags || {}).filter(([, value]) => value === file).map(([tag]) => tag)

        return h('div', { className: 'mh-page' },
          h('header', { className: 'mh-header' },
            h('div', { className: 'mh-header-main' },
              h('button', { type: 'button', className: 'mh-back', onClick: onBack }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backLibrary')),
              h('div', { className: 'mh-title-row' },
                h('h1', { className: 'mh-title' }, metadata.title),
                h('span', { className: 'mh-pill' }, t('booksCount', stats)),
                h('span', { className: 'mh-pill mh-pill--root', title: root }, root)
              )
            ),
            h('div', { className: 'mh-header-actions' },
              h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: onOpenSettings }, h(Glyph, { name: 'edit', size: 15 }), t('editSettings')),
              h('button', { type: 'button', className: 'mh-btn', onClick: onOpenOc }, h(Glyph, { name: 'chat', size: 15 }), t('ocTitle')),
              h('button', { type: 'button', className: 'mh-btn', onClick: () => setDialog({ type: 'renameBook' }) }, h(Glyph, { name: 'edit', size: 14 }), t('rename')),
              h('button', { type: 'button', className: 'mh-btn mh-btn-danger', onClick: () => setDialog({ type: 'deleteBook' }) }, h(Glyph, { name: 'trash', size: 14 }), t('delete'))
            )
          ),
          h('main', { className: 'mh-container' },
            metadata.volumes.length === 0 && h('div', { className: 'mh-card mh-card--dashed mh-empty' }, t('noVolumes')),
            metadata.volumes.map((volume) => h('section', { className: 'mh-card mh-volume', key: volume.id },
              h('div', { className: 'mh-volume-head' },
                h('h2', null, volume.title),
                h('span', { className: 'mh-pill' }, t('volumeCount', { n: volume.chapters.length })),
                h('div', { className: 'mh-volume-actions' },
                  h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-primary', onClick: () => setDialog({ type: 'newChapter', volumeId: volume.id }) }, h(Glyph, { name: 'plus', size: 14 }), t('addChapter')),
                  h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-ghost', onClick: () => setDialog({ type: 'renameVolume', volumeId: volume.id, title: volume.title }) }, h(Glyph, { name: 'edit', size: 14 }), t('rename')),
                  h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-danger', onClick: () => setDialog({ type: 'deleteVolume', volumeId: volume.id, title: volume.title }) }, h(Glyph, { name: 'trash', size: 14 }), t('delete'))
                )
              ),
              volume.chapters.length === 0
                ? h('div', { className: 'mh-empty' }, t('noChapters'))
                : h('div', { className: 'mh-chapter-list' }, volume.chapters.map((chapter, index) => h('div', { className: 'mh-chapter-row', key: chapter.id },
                  h('button', { type: 'button', className: 'mh-chapter-open', onClick: () => onOpenChapter(chapter.id), title: chapter.title },
                    h('span', { className: 'mh-chapter-index' }, String(index + 1).padStart(2, '0')),
                    h('span', { className: 'mh-chapter-title' }, chapter.title)
                  ),
                  h('div', { className: 'mh-chapter-tags' }, tagsFor(chapter.file).map(tag => h('span', { className: 'mh-chip', key: tag }, tag))),
                  h('div', { className: 'mh-row-actions' },
                    h('button', { type: 'button', className: 'mh-icon-btn', onClick: () => setDialog({ type: 'renameChapter', chapterId: chapter.id, title: chapter.title }), 'aria-label': t('renameChapter'), title: t('renameChapter') }, h(Glyph, { name: 'edit', size: 15 })),
                    h('button', { type: 'button', className: 'mh-icon-btn', onClick: () => setDialog({ type: 'deleteChapter', chapterId: chapter.id, title: chapter.title }), 'aria-label': t('deleteChapter'), title: t('deleteChapter') }, h(Glyph, { name: 'trash', size: 15 }))
                  )
                )))
            )),
            h('button', { type: 'button', className: 'mh-btn', style: { alignSelf: 'flex-start' }, onClick: () => setDialog({ type: 'newVolume' }) }, h(Glyph, { name: 'plus', size: 15 }), t('addVolume'))
          ),
          dialog && dialog.type === 'renameBook' && h(PromptDialog, {
            title: t('renameBook'), label: t('bookNameLabel'), initialValue: metadata.title, placeholder: t('bookTitlePlaceholder'), onConfirm: renameBook, onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'deleteBook' && h(ConfirmDialog, {
            title: t('deleteBook'), message: t('confirmDeleteBook', { title: metadata.title }), onConfirm: deleteBook, onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'newVolume' && h(PromptDialog, {
            title: t('addVolume'), label: t('volumeNameLabel'), placeholder: t('volumeNameLabel'), confirmLabel: t('create'), onConfirm: createVolume, onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'renameVolume' && h(PromptDialog, {
            title: t('renameVolume'), label: t('volumeNameLabel'), initialValue: dialog.title, onConfirm: (title) => renameVolume(dialog.volumeId, title), onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'deleteVolume' && h(ConfirmDialog, {
            title: t('deleteVolume'), message: t('confirmDeleteVolume', { title: dialog.title }), onConfirm: () => deleteVolume(dialog.volumeId), onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'newChapter' && h(PromptDialog, {
            title: t('addChapter'), label: t('chapterNameLabel'), placeholder: t('chapterNameLabel'), confirmLabel: t('create'), onConfirm: (title) => createChapter(dialog.volumeId, title), onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'renameChapter' && h(PromptDialog, {
            title: t('renameChapter'), label: t('chapterNameLabel'), initialValue: dialog.title, onConfirm: (title) => renameChapter(dialog.chapterId, title), onClose: () => setDialog(null),
          }),
          dialog && dialog.type === 'deleteChapter' && h(ConfirmDialog, {
            title: t('deleteChapter'), message: t('confirmDeleteChapter', { title: dialog.title }), onConfirm: () => deleteChapter(dialog.chapterId), onClose: () => setDialog(null),
          })
        )
      }

      function ChapterPage({ root, bookId, chapterId, onBack, notify }) {
        const [metadata, setMetadata] = useState(null)
        const [chapterInfo, setChapterInfo] = useState(null)
        const [content, setContent] = useState('')
        const [dirty, setDirty] = useState(false)
        const [saving, setSaving] = useState(false)
        const [loading, setLoading] = useState(true)
        const [selection, setSelection] = useState(null)
        const [panel, setPanel] = useState(null)
        const [tagsInput, setTagsInput] = useState('')
        const [tagBusy, setTagBusy] = useState(false)
        const editorRef = useRef(null)
        const contentRef = useRef('')
        const savedRef = useRef('')
        const savePromiseRef = useRef(null)
        const chapterKeyRef = useRef('')
        chapterKeyRef.current = `${root}|${bookId}|${chapterId}`

        const setServerContent = useCallback((value) => {
          removeDraft(chapterDraftKey(bookId, chapterId))
          contentRef.current = value
          savedRef.current = value
          setContent(value)
          setDirty(false)
          setSelection(null)
        }, [bookId, chapterId])

        useEffect(() => {
          let cancelled = false
          setLoading(true)
          api('chapter.read', { root, bookId, chapterId }).then((result) => {
            if (cancelled) return
            setMetadata(result.metadata)
            setChapterInfo({ title: result.title, file: result.file, volumeId: result.volumeId })
            const draft = readDraft(chapterDraftKey(bookId, chapterId))
            if (draft && typeof draft.content === 'string' && draft.base === result.content && draft.content !== result.content) {
              contentRef.current = draft.content
              savedRef.current = result.content
              setContent(draft.content)
              setDirty(true)
              setSelection(null)
              notify(t('draftRestored'), 'info')
            } else {
              if (draft) removeDraft(chapterDraftKey(bookId, chapterId))
              setServerContent(result.content)
            }
          }).catch((error) => {
            if (!cancelled) notify(errorText(error), 'error')
          }).finally(() => { if (!cancelled) setLoading(false) })
          return () => { cancelled = true }
        }, [root, bookId, chapterId, notify, setServerContent, t])

        const saveNow = useCallback(async (announce = false) => {
          if (savePromiseRef.current) {
            try { await savePromiseRef.current } catch { /* the previous attempt reported its failure */ }
          }
          const value = contentRef.current
          if (value === savedRef.current) {
            removeDraft(chapterDraftKey(bookId, chapterId))
            setDirty(false)
            if (announce) notify(t('saved'), 'success')
            return true
          }
          setSaving(true)
          const saveKey = `${root}|${bookId}|${chapterId}`
          const operation = api('chapter.save', { root, bookId, chapterId, content: value }).then(() => {
            if (chapterKeyRef.current === saveKey) {
              savedRef.current = value
              if (contentRef.current === value) {
                removeDraft(chapterDraftKey(bookId, chapterId))
                setDirty(false)
              }
              if (announce) notify(t('saved'), 'success')
            } else {
              // A background save from the previous chapter finished after navigation.
              removeDraft(chapterDraftKey(bookId, chapterId))
            }
            return true
          }).catch((error) => {
            if (chapterKeyRef.current === saveKey) notify(errorText(error), 'error')
            return false
          }).finally(() => {
            if (chapterKeyRef.current === saveKey) setSaving(false)
            if (savePromiseRef.current === operation) savePromiseRef.current = null
          })
          savePromiseRef.current = operation
          return operation
        }, [root, bookId, chapterId, notify, t])

        useEffect(() => {
          if (!dirty) return undefined
          const timer = setTimeout(() => { void saveNow(false) }, 1200)
          return () => clearTimeout(timer)
        }, [content, dirty, saveNow])

        useEffect(() => {
          const save = saveNow
          return () => {
            if (contentRef.current !== savedRef.current) void save(false)
          }
        }, [saveNow])

        useEffect(() => {
          if (!dirty) return undefined
          const handler = (event) => {
            event.preventDefault()
            event.returnValue = ''
          }
          window.addEventListener('beforeunload', handler)
          return () => window.removeEventListener('beforeunload', handler)
        }, [dirty])

        useEffect(() => {
          const handler = () => {
            if (document.visibilityState === 'hidden' && contentRef.current !== savedRef.current) {
              void saveNow(false)
            }
          }
          document.addEventListener('visibilitychange', handler)
          return () => document.removeEventListener('visibilitychange', handler)
        }, [saveNow])

        const captureSelection = () => {
          const editor = editorRef.current
          if (!editor) { setSelection(null); return }
          const start = editor.selectionStart
          const end = editor.selectionEnd
          if (start === end) { setSelection(null); return }
          const text = editor.value.slice(start, end)
          setSelection(text.trim() ? { start, end, text } : null)
        }

        const onChange = (event) => {
          const value = event.target.value
          contentRef.current = value
          setContent(value)
          if (value === savedRef.current) removeDraft(chapterDraftKey(bookId, chapterId))
          else writeDraft(chapterDraftKey(bookId, chapterId), { content: value, base: savedRef.current })
          setDirty(value !== savedRef.current)
          setSelection(null)
        }

        const applyServerContent = useCallback((value, backupPath) => {
          setServerContent(value)
          if (backupPath) notify(t('backupNote', { name: backupPath }), 'success')
        }, [notify, setServerContent, t])

        const openPanel = async (which) => {
          if (which === 'polish') {
            if (!selection || !selection.text.trim()) { notify(t('selectionNeeded'), 'error'); return }
            const current = contentRef.current
            if (current.slice(selection.start, selection.end) !== selection.text) {
              setSelection(null)
              notify(t('selectionChanged'), 'error')
              return
            }
          }
          const ok = await saveNow(false)
          if (!ok) return
          setPanel(which === 'polish' ? { type: 'polish', selection } : which === 'write' ? { type: 'write' } : { type: 'continue' })
        }

        const goBack = async () => {
          const ok = await saveNow(false)
          if (ok) onBack()
        }

        const addTag = async () => {
          const tag = tagsInput.trim()
          if (!tag || tagBusy || !metadata || !chapterInfo) return
          const tags = Object.entries(metadata.chapterTags || {}).filter(([, value]) => value === chapterInfo.file).map(([key]) => key)
          if (tags.includes(tag)) { setTagsInput(''); return }
          setTagBusy(true)
          try {
            const result = await api('chapter.tags', { root, bookId, chapterId, tags: [...tags, tag] })
            setMetadata(result.metadata)
            setTagsInput('')
            notify(t('tagAdded'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
          finally { setTagBusy(false) }
        }

        const removeTag = async (tag) => {
          if (tagBusy || !metadata || !chapterInfo) return
          const tags = Object.entries(metadata.chapterTags || {}).filter(([, value]) => value === chapterInfo.file).map(([key]) => key).filter(item => item !== tag)
          setTagBusy(true)
          try {
            const result = await api('chapter.tags', { root, bookId, chapterId, tags })
            setMetadata(result.metadata)
            notify(t('tagRemoved'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
          finally { setTagBusy(false) }
        }

        if (loading) {
          return h('div', { className: 'mh-page' }, h('div', { className: 'mh-container' }, h('div', { className: 'mh-card mh-empty' }, t('loading'))))
        }
        if (!metadata || !chapterInfo) {
          return h('div', { className: 'mh-page' },
            h('div', { className: 'mh-container' },
              h('button', { type: 'button', className: 'mh-back', onClick: onBack }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backBook')),
              h('div', { className: 'mh-card mh-empty' }, t('noEntries'))
            )
          )
        }

        const chapterTags = Object.entries(metadata.chapterTags || {}).filter(([, value]) => value === chapterInfo.file).map(([tag]) => tag)
        const flatFiles = metadata.volumes.flatMap(volume => volume.chapters.map(chapter => chapter.file))
        const previousCount = Math.max(0, Math.min(5, flatFiles.indexOf(chapterInfo.file)))
        const selectionText = selection && selection.text.trim() ? t('selectionLabel', { n: selection.text.length }) : t('selectHint')

        return h('div', { className: 'mh-page' },
          h('header', { className: 'mh-header' },
            h('div', { className: 'mh-header-main' },
              h('button', { type: 'button', className: 'mh-back', onClick: goBack }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backBook')),
              h('div', { className: 'mh-title-row' },
                h('h1', { className: 'mh-title' }, chapterInfo.title),
                h('span', { className: 'mh-pill' }, metadata.title),
                h('span', { className: 'mh-pill' }, t('charCount', { n: content.length }))
              )
            ),
            h('div', { className: 'mh-header-actions' },
              h('span', { className: cx('mh-status', dirty ? 'mh-status--dirty' : 'mh-status--saved') },
                h(Glyph, { name: dirty ? 'edit' : 'check', size: 14 }),
                saving ? t('saving') : dirty ? t('unsaved') : t('saved')
              )
            )
          ),
          h('main', { className: 'mh-container' },
            h('div', { className: 'mh-editor-shell' },
              h('div', { className: 'mh-editor-top' },
                h('span', { className: 'mh-muted' }, chapterInfo.file),
                h('button', { type: 'button', className: 'mh-btn mh-btn-small', onClick: () => void saveNow(true), disabled: saving || !dirty }, h(Glyph, { name: 'save', size: 14 }), saving ? t('saving') : t('saveChapter'))
              ),
              h('textarea', {
                className: 'mh-editor', ref: editorRef, value: content, onChange, onSelect: captureSelection, onKeyUp: captureSelection, onMouseUp: captureSelection,
                onKeyDown: (event) => {
                  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                    event.preventDefault()
                    void saveNow(true)
                  }
                },
                placeholder: t('editorPlaceholder'), 'aria-label': chapterInfo.title, spellCheck: false,
              })
            ),
            h('div', { className: 'mh-toolbar' },
              h('div', { className: 'mh-toolbar-left' }, h('span', null, selectionText)),
              h('div', { className: 'mh-toolbar-right' },
                h('button', { type: 'button', className: 'mh-btn', onClick: () => openPanel('polish'), disabled: saving }, h(Glyph, { name: 'spark', size: 15 }), t('polish')),
                h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: () => openPanel('continue'), disabled: saving }, h(Glyph, { name: 'pen', size: 15 }), t('continue')),
                h('button', { type: 'button', className: 'mh-btn', onClick: () => openPanel('write'), disabled: saving }, h(Glyph, { name: 'edit', size: 15 }), t('writeForMe'))
              )
            ),
            h('section', { className: 'mh-card mh-tag-editor' },
              h('div', { className: 'mh-section-head' },
                h('div', null,
                  h('h2', { className: 'mh-section-title' }, t('chapterTags')),
                  h('p', { className: 'mh-section-sub' }, t('tagHelp'))
                )
              ),
              h('div', { className: 'mh-tag-list' },
                chapterTags.length === 0
                  ? h('span', { className: 'mh-muted' }, t('noTags'))
                  : chapterTags.map(tag => h('span', { className: 'mh-chip', key: tag }, tag, h('button', { type: 'button', onClick: () => removeTag(tag), disabled: tagBusy, 'aria-label': `${t('removeTag')} ${tag}` }, '×'))),
                h('span', { className: 'mh-spacer' })
              ),
              h('div', { className: 'mh-inline-form' },
                h('input', { className: 'mh-input', value: tagsInput, onChange: (event) => setTagsInput(event.target.value), placeholder: t('tagPlaceholder'), 'aria-label': t('addTag'), disabled: tagBusy, onKeyDown: (event) => { if (event.key === 'Enter' && !isComposing(event)) { event.preventDefault(); void addTag() } } }),
                h('button', { type: 'button', className: 'mh-btn mh-btn-small', onClick: addTag, disabled: tagBusy || !tagsInput.trim() }, t('addTag'))
              )
            )
          ),
          panel && panel.type === 'polish' && h(PolishPanel, {
            root, bookId, chapterId, metadata, selection: panel.selection, currentFile: chapterInfo.file, previousCount, notify,
            onApplied: applyServerContent,
            onClose: () => setPanel(null),
          }),
          panel && panel.type === 'continue' && h(ContinuePanel, {
            root, bookId, chapterId, metadata, currentFile: chapterInfo.file, previousCount, notify,
            onApplied: applyServerContent,
            onClose: () => setPanel(null),
          }),
          panel && panel.type === 'write' && h(WritePanel, {
            root, bookId, chapterId, metadata, currentFile: chapterInfo.file, previousCount, notify,
            onApplied: applyServerContent,
            onClose: () => setPanel(null),
          })
        )
      }

      function OcPage({ root, bookId, onBack, onOpenSettings, notify }) {
        const [metadata, setMetadata] = useState(null)
        const [loading, setLoading] = useState(true)
        const [openingId, setOpeningId] = useState(null)
        const [character, setCharacter] = useState(null)
        const [record, setRecord] = useState(null)
        const [ocFile, setOcFile] = useState('')
        const [settingIds, setSettingIds] = useState(() => new Set())
        const [experience, setExperience] = useState('')
        const [message, setMessage] = useState('')
        const [sending, setSending] = useState(false)
        const [savingContext, setSavingContext] = useState(false)
        const [clearing, setClearing] = useState(false)
        const [clearDialog, setClearDialog] = useState(false)
        const [leaveAction, setLeaveAction] = useState(null)
        const [error, setError] = useState('')
        const [pendingUser, setPendingUser] = useState('')
        const [bgIndex, setBgIndex] = useState(-1)
        const abortRef = useRef(null)
        const messagesRef = useRef(null)

        useEffect(() => {
          let cancelled = false
          setLoading(true)
          api('book.read', { root, bookId }).then((result) => {
            if (!cancelled) setMetadata(result.metadata)
          }).catch((caught) => {
            if (!cancelled) {
              setError(errorText(caught))
              notify(errorText(caught), 'error')
            }
          }).finally(() => { if (!cancelled) setLoading(false) })
          return () => {
            cancelled = true
            abortRef.current?.abort()
          }
        }, [root, bookId, notify])

        useEffect(() => {
          const container = messagesRef.current
          if (container) container.scrollTop = container.scrollHeight
        }, [record, pendingUser, sending])

        const settingCards = metadata ? (metadata.settingCards || []).filter(card => card.kind === 'worldview' || card.kind === 'world') : []

        const openCharacter = async (characterId) => {
          if (openingId) return
          setOpeningId(characterId)
          setError('')
          try {
            const result = await api('oc.read', { root, bookId, characterId })
            setMetadata(result.metadata)
            setCharacter(result.character)
            setRecord(result.record)
            setOcFile(result.ocFile)
            const savedSettingIds = new Set(result.record.settingCardIds || [])
            let nextSettingIds = new Set(savedSettingIds)
            let nextExperience = result.character.experience || ''
            const draft = readDraft(ocDraftKey(bookId, characterId))
            if (draft && typeof draft === 'object'
              && typeof draft.experience === 'string' && Array.isArray(draft.settingCardIds)) {
              const validIds = new Set((result.metadata.settingCards || [])
                .filter(card => card.kind === 'worldview' || card.kind === 'world')
                .map(card => card.id))
              nextSettingIds = new Set(draft.settingCardIds.filter(id => typeof id === 'string' && validIds.has(id)))
              nextExperience = draft.experience
              const sameSettings = nextSettingIds.size === savedSettingIds.size
                && [...nextSettingIds].every(id => savedSettingIds.has(id))
              if (nextExperience !== (result.character.experience || '') || !sameSettings) {
                notify(t('draftRestored'), 'info')
              } else {
                removeDraft(ocDraftKey(bookId, characterId))
              }
            } else if (draft) {
              removeDraft(ocDraftKey(bookId, characterId))
            }
            setSettingIds(nextSettingIds)
            setExperience(nextExperience)
            setMessage('')
            setPendingUser('')
            const images = Array.isArray(result.character.images) ? result.character.images : []
            const savedBg = readOcBg(ocBgKey(bookId, characterId))
            setBgIndex(savedBg >= 0 && savedBg < images.length ? savedBg : -1)
          } catch (caught) {
            setError(errorText(caught))
            notify(errorText(caught), 'error')
          } finally {
            setOpeningId(null)
          }
        }

        const changeCharacter = () => {
          if (sending) return
          abortRef.current?.abort()
          setCharacter(null)
          setRecord(null)
          setOcFile('')
          setSettingIds(new Set())
          setExperience('')
          setMessage('')
          setPendingUser('')
          setError('')
          setBgIndex(-1)
        }

        const toggleSetting = (id, checked) => {
          const next = new Set(settingIds)
          if (checked) next.add(id)
          else next.delete(id)
          setSettingIds(next)
        }

        const saveContext = async () => {
          if (!character || savingContext || sending || clearing) return
          setSavingContext(true)
          setError('')
          try {
            const result = await api('oc.saveContext', {
              root, bookId, characterId: character.id,
              settingCardIds: [...settingIds], experience,
            })
            removeDraft(ocDraftKey(bookId, character.id))
            setCharacter(result.character)
            setMetadata(result.metadata)
            setRecord(result.record)
            setExperience(result.character.experience || '')
            notify(t('ocContextSaved'), 'success')
          } catch (caught) {
            setError(errorText(caught))
            notify(errorText(caught), 'error')
          } finally {
            setSavingContext(false)
          }
        }

        const send = async () => {
          if (!character || sending || clearing) return
          const text = message.trim()
          if (!text) return
          const controller = new AbortController()
          const beforeCount = record ? (record.messages || []).length : 0
          abortRef.current = controller
          setSending(true)
          setPendingUser(text)
          setError('')
          try {
            const result = await api('oc.chat', {
              root, bookId, characterId: character.id, message: text,
              settingCardIds: [...settingIds], experience,
            }, controller.signal)
            if (controller.signal.aborted) return
            removeDraft(ocDraftKey(bookId, character.id))
            setCharacter(result.character)
            setMetadata(result.metadata)
            setRecord(result.record)
            setExperience(result.character.experience || '')
            setMessage('')
            setPendingUser('')
          } catch (caught) {
            const aborted = controller.signal.aborted || caught?.name === 'AbortError'
            if (!aborted) {
              setError(errorText(caught))
              notify(errorText(caught), 'error')
            }
            // A cancelled or broken response may still have committed the turn
            // on the Host. Re-read the record so a retry does not duplicate it.
            try {
              const current = await api('oc.read', { root, bookId, characterId: character.id })
              const currentMessages = current.record.messages || []
              if (currentMessages.length > beforeCount) {
                setRecord(current.record)
                const lastUser = [...currentMessages].reverse().find(item => item.role === 'user')
                if (lastUser && lastUser.content === text) setMessage('')
              }
            } catch { /* keep local state when reconciliation also fails */ }
          } finally {
            setPendingUser('')
            setSending(false)
            if (abortRef.current === controller) abortRef.current = null
          }
        }

        const clearChat = async () => {
          if (!character || clearing) return
          setClearing(true)
          setError('')
          try {
            const result = await api('oc.clear', { root, bookId, characterId: character.id })
            setRecord(result.record)
            setCharacter(result.character || character)
            setMetadata(result.metadata || metadata)
            setClearDialog(false)
            notify(result.backupPath ? t('ocCleared', { name: result.backupPath }) : t('ocClearedNoBackup'), 'success')
          } catch (caught) {
            setError(errorText(caught))
            notify(errorText(caught), 'error')
          } finally {
            setClearing(false)
          }
        }

        const characters = metadata ? (metadata.characterCards || []) : []
        const messages = record ? (record.messages || []) : []
        const busy = sending || savingContext || clearing
        const characterImages = character && Array.isArray(character.images) ? character.images : []
        const bgImage = bgIndex >= 0 && bgIndex < characterImages.length ? characterImages[bgIndex] : ''
        const chatBackgroundStyle = bgImage
          ? {
            backgroundImage: `linear-gradient(color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent), color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent)), url(${JSON.stringify(bgImage)})`,
            backgroundSize: 'cover, cover',
            backgroundPosition: 'center, center',
            backgroundRepeat: 'no-repeat, no-repeat',
          }
          : undefined
        const chooseBackground = (index) => {
          if (!character) return
          setBgIndex(index)
          writeOcBg(ocBgKey(bookId, character.id), index)
        }
        const savedSettingIds = record ? (record.settingCardIds || []) : []
        const settingsDirty = Boolean(character)
          && (settingIds.size !== savedSettingIds.length || savedSettingIds.some(id => !settingIds.has(id)))
        const experienceDirty = Boolean(character) && experience !== (character.experience || '')
        const contextDirty = Boolean(character) && (settingsDirty || experienceDirty)

        useEffect(() => {
          if (!character) return
          const key = ocDraftKey(bookId, character.id)
          if (contextDirty) writeDraft(key, { experience, settingCardIds: [...settingIds] })
          else removeDraft(key)
        }, [character, bookId, contextDirty, experience, settingIds])

        useEffect(() => {
          if (!contextDirty) return undefined
          const handler = (event) => {
            event.preventDefault()
            event.returnValue = ''
          }
          window.addEventListener('beforeunload', handler)
          return () => window.removeEventListener('beforeunload', handler)
        }, [contextDirty])

        const guardContext = (run) => {
          if (busy) return
          if (contextDirty) setLeaveAction({ run })
          else run()
        }

        if (!character) {
          return h('div', { className: 'mh-page' },
            h('header', { className: 'mh-header' },
              h('div', { className: 'mh-header-main' },
                h('button', { type: 'button', className: 'mh-back', onClick: onBack }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backBook')),
                h('div', { className: 'mh-title-row' },
                  h('h1', { className: 'mh-title' }, t('ocTitle')),
                  h('span', { className: 'mh-pill' }, metadata ? metadata.title : bookId)
                )
              )
            ),
            h('main', { className: 'mh-container' },
              h('div', { className: 'mh-card' },
                h('div', { className: 'mh-section-head' },
                  h('div', null,
                    h('h2', { className: 'mh-section-title' }, t('ocChooseTitle')),
                    h('p', { className: 'mh-section-sub' }, t('ocChooseHint'))
                  )
                ),
                error && h('div', { className: 'mh-inline-error', role: 'alert', style: { marginTop: 12 } }, error),
                loading
                  ? h('div', { className: 'mh-empty' }, t('loading'))
                  : characters.length === 0
                    ? h('div', { className: 'mh-empty' },
                      h('p', { style: { margin: '0 0 12px' } }, t('ocNoCharacters')),
                      h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: onOpenSettings }, t('ocGoSettings'))
                    )
                    : h('div', { className: 'mh-grid', style: { marginTop: 14 } }, characters.map(card => h('button', {
                      type: 'button', key: card.id, className: 'mh-oc-char-card', disabled: Boolean(openingId),
                      onClick: () => openCharacter(card.id),
                    },
                      h('span', { className: 'mh-oc-char-name' }, card.name || t('unnamedCard')),
                      h('span', { className: 'mh-oc-char-snippet' }, card.personality || card.speechStyle || card.relations || card.experience || t('noEntries')),
                      h('span', { className: 'mh-link-btn', style: { marginTop: 'auto' } }, openingId === card.id ? t('loading') : t('ocStartChat', { name: card.name || t('unnamedCard') }))
                    )))
              )
            )
          )
        }

        return h('div', { className: 'mh-page' },
          h('header', { className: 'mh-header' },
            h('div', { className: 'mh-header-main' },
              h('button', { type: 'button', className: 'mh-back', onClick: () => guardContext(onBack), disabled: busy }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backBook')),
              h('div', { className: 'mh-title-row' },
                h('h1', { className: 'mh-title' }, character.name),
                h('span', { className: 'mh-pill' }, t('ocTitle')),
                metadata && h('span', { className: 'mh-pill' }, metadata.title)
              )
            ),
            h('div', { className: 'mh-header-actions' },
              h('button', { type: 'button', className: 'mh-btn', onClick: () => guardContext(changeCharacter), disabled: busy }, t('ocChangeCharacter')),
              h('button', { type: 'button', className: 'mh-btn mh-btn-danger', onClick: () => setClearDialog(true), disabled: busy }, h(Glyph, { name: 'trash', size: 14 }), t('ocClear'))
            )
          ),
          h('main', { className: 'mh-container' },
            h('div', { className: 'mh-oc-shell' },
              h('section', { className: 'mh-card mh-oc-context' },
                h('div', { className: 'mh-section-head' },
                  h('div', null,
                    h('h2', { className: 'mh-section-title' }, t('ocContextTitle')),
                    h('p', { className: 'mh-section-sub' }, t('ocContextHint'))
                  ),
                  ocFile && h('span', { className: 'mh-pill', title: ocFile }, t('ocRecordFile', { file: ocFile }))
                ),
                h('div', { className: 'mh-oc-required' },
                  h('span', { className: 'mh-label' }, t('ocCharacterRequired')),
                  h('span', { className: 'mh-oc-required-name' }, character.name)
                ),
                h('div', { className: 'mh-section-head' },
                  h('div', { className: 'mh-context-block-title' }, t('ocSettingCards')),
                  h('div', { className: 'mh-context-actions' },
                    h('span', { className: 'mh-muted' }, t('ocSettingsSelected', { n: settingIds.size })),
                    h('button', { type: 'button', className: 'mh-link-btn', onClick: () => setSettingIds(new Set(settingCards.map(card => card.id))), disabled: busy || settingCards.length === 0 }, t('selectAllSettings')),
                    h('button', { type: 'button', className: 'mh-link-btn', onClick: () => setSettingIds(new Set()), disabled: busy || settingIds.size === 0 }, t('clearSettings'))
                  )
                ),
                settingCards.length === 0
                  ? h('div', { className: 'mh-muted' }, t('ocNoSettingCards'))
                  : h('div', { className: 'mh-oc-setting-list' }, settingCards.map(card => h('label', { className: 'mh-check', key: card.id },
                    h('input', {
                      type: 'checkbox', checked: settingIds.has(card.id), disabled: busy,
                      onChange: (event) => toggleSetting(card.id, event.target.checked),
                    }),
                    h('span', { className: 'mh-check-text' }, `${card.kind === 'worldview' ? t('worldview') : t('world')} · ${card.title || t('unnamedCard')}`)
                  ))),
                h('label', { className: 'mh-field' },
                  h('span', { className: 'mh-label' }, t('ocExperienceLabel')),
                  h('textarea', {
                    className: 'mh-textarea', value: experience,
                    onChange: (event) => setExperience(event.target.value),
                    placeholder: t('ocExperiencePlaceholder'), rows: 5, disabled: busy,
                  }),
                  h('span', { className: 'mh-muted' }, t('ocExperienceHint'))
                ),
                h('div', { className: 'mh-form-actions' },
                  h('button', { type: 'button', className: 'mh-btn', onClick: saveContext, disabled: busy }, h(Glyph, { name: 'save', size: 14 }), savingContext ? t('saving') : t('ocSaveContext'))
                )
              ),
              error && h('div', { className: 'mh-inline-error', role: 'alert' }, error),
              h('section', { className: 'mh-card mh-oc-chat' },
                h('div', { className: 'mh-oc-bg-picker' },
                  h('span', { className: 'mh-label' }, t('ocBackground')),
                  h('div', { className: 'mh-oc-bg-options' },
                    h('button', {
                      type: 'button', className: cx('mh-oc-bg-option', bgIndex < 0 && 'is-active'), disabled: busy,
                      onClick: () => chooseBackground(-1),
                    }, t('ocBackgroundNone')),
                    characterImages.map((url, index) => h('button', {
                      type: 'button', key: index, className: cx('mh-oc-bg-option mh-oc-bg-thumb', bgIndex === index && 'is-active'),
                      disabled: busy, title: t('ocBackgroundUse', { n: index + 1 }), 'aria-label': t('ocBackgroundUse', { n: index + 1 }),
                      onClick: () => chooseBackground(index),
                    }, h('img', { src: url, alt: '' })))
                  ),
                  h('span', { className: 'mh-muted', style: { fontSize: 12 } }, characterImages.length === 0 ? t('ocBackgroundEmpty') : t('ocBackgroundHint'))
                ),
                h('div', { className: cx('mh-chat-messages', bgImage && 'mh-chat-messages--bg'), style: chatBackgroundStyle, ref: messagesRef, role: 'log', 'aria-live': 'polite' },
                  messages.length === 0 && !pendingUser && !sending && h('div', { className: 'mh-muted', style: { margin: 'auto', textAlign: 'center' } }, t('ocMessagesEmpty')),
                  messages.map((item, index) => h('div', {
                    key: `${item.at || ''}-${index}`, className: cx('mh-chat-msg', item.role === 'user' ? 'mh-chat-msg--user' : 'mh-chat-msg--assistant'),
                  },
                    h('span', { className: 'mh-chat-who' }, item.role === 'user' ? t('ocYou') : character.name),
                    h('div', { className: 'mh-chat-bubble' }, item.content)
                  )),
                  pendingUser && h('div', { className: 'mh-chat-msg mh-chat-msg--user' },
                    h('span', { className: 'mh-chat-who' }, t('ocYou')),
                    h('div', { className: 'mh-chat-bubble mh-chat-bubble--pending' }, pendingUser)
                  ),
                  sending && h('div', { className: 'mh-chat-msg mh-chat-msg--assistant' },
                    h('span', { className: 'mh-chat-who' }, character.name),
                    h('div', { className: 'mh-chat-bubble mh-chat-bubble--typing' }, t('ocThinking'))
                  )
                ),
                h('div', { className: 'mh-chat-composer' },
                  h('textarea', {
                    className: 'mh-textarea', value: message, onChange: (event) => setMessage(event.target.value),
                    placeholder: t('ocInputPlaceholder', { name: character.name }), 'aria-label': t('ocInputPlaceholder', { name: character.name }),
                    disabled: busy, rows: 2,
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' && !event.shiftKey && !isComposing(event)) {
                        event.preventDefault()
                        void send()
                      }
                    },
                  }),
                  h('div', { className: 'mh-chat-composer-actions' },
                    sending && h('button', { type: 'button', className: 'mh-btn', onClick: () => abortRef.current?.abort() }, t('cancel')),
                    h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: send, disabled: busy || !message.trim() }, h(Glyph, { name: 'send', size: 15 }), sending ? t('ocSending') : t('ocSend'))
                  )
                ),
                ocFile && h('div', { className: 'mh-muted' }, t('ocRecordFile', { file: ocFile }))
              )
            )
          ),
          clearDialog && h(ConfirmDialog, {
            title: t('ocClearConfirmTitle'), message: t('ocClearConfirm', { name: character.name }),
            confirmLabel: t('ocClear'), onConfirm: clearChat, onClose: () => setClearDialog(false),
          }),
          leaveAction && h(ConfirmDialog, {
            title: t('discardChanges'), message: t('confirmDiscardOc'), confirmLabel: t('discardChanges'),
            onConfirm: () => {
              const action = leaveAction
              removeDraft(ocDraftKey(bookId, character.id))
              setLeaveAction(null)
              action.run()
            },
            onClose: () => setLeaveAction(null),
          })
        )
      }

      function SettingsPage({ root, bookId, onBack, notify }) {
        const [metadata, setMetadata] = useState(null)
        const [loading, setLoading] = useState(true)
        const [kind, setKind] = useState('worldview')
        const [editing, setEditing] = useState(null)
        const [saving, setSaving] = useState(false)
        const [dialog, setDialog] = useState(null)
        const [baseline, setBaseline] = useState(null)
        const [leaveAction, setLeaveAction] = useState(null)
        const [draftBookId, setDraftBookId] = useState(null)
        const imageInputRef = useRef(null)
        const [addingImages, setAddingImages] = useState(false)
        const [previewIndex, setPreviewIndex] = useState(null)

        useEffect(() => {
          let cancelled = false
          setLoading(true)
          setDraftBookId(null)
          api('book.read', { root, bookId }).then((result) => {
            if (cancelled) return
            setMetadata(result.metadata)
            const draft = readDraft(settingsDraftKey(bookId))
            if (draft && typeof draft === 'object'
              && (draft.kind === 'worldview' || draft.kind === 'world' || draft.kind === 'character')
              && draft.editing && typeof draft.editing === 'object') {
              setKind(draft.kind)
              setEditing(draft.editing)
              setBaseline(draft.baseline && typeof draft.baseline === 'object' ? draft.baseline : { ...draft.editing })
              notify(t('draftRestored'), 'info')
            }
            setDraftBookId(bookId)
          }).catch((error) => { if (!cancelled) notify(errorText(error), 'error') })
            .finally(() => { if (!cancelled) setLoading(false) })
          return () => { cancelled = true }
        }, [root, bookId, notify, t])

        const cardsOf = (which) => {
          if (!metadata) return []
          if (which === 'character') return metadata.characterCards || []
          return (metadata.settingCards || []).filter(card => card.kind === which)
        }
        const cards = cardsOf(kind)

        const hasUnsaved = Boolean(editing) && JSON.stringify(editing) !== JSON.stringify(baseline)

        useEffect(() => {
          if (draftBookId !== bookId) return
          const key = settingsDraftKey(bookId)
          if (hasUnsaved) writeDraft(key, { kind, editing, baseline })
          else removeDraft(key)
        }, [draftBookId, bookId, hasUnsaved, kind, editing, baseline])

        useEffect(() => {
          if (!hasUnsaved) return undefined
          const handler = (event) => {
            event.preventDefault()
            event.returnValue = ''
          }
          window.addEventListener('beforeunload', handler)
          return () => window.removeEventListener('beforeunload', handler)
        }, [hasUnsaved])

        const guard = (run) => {
          if (saving) return
          if (hasUnsaved) setLeaveAction({ run })
          else run()
        }
        const beginEditing = (next) => {
          setPreviewIndex(null)
          setEditing(next)
          setBaseline({ ...next })
        }
        const clearEditing = () => {
          removeDraft(settingsDraftKey(bookId))
          setPreviewIndex(null)
          setEditing(null)
          setBaseline(null)
        }
        const startNew = () => {
          if (kind === 'character') beginEditing({ kind, name: '', personality: '', speechStyle: '', relations: '', experience: '', background: '', images: [] })
          else beginEditing({ kind, title: '', content: '' })
        }
        const startEdit = (card) => {
          if (kind === 'character') {
            beginEditing({ kind, id: card.id, name: card.name || '', personality: card.personality || '', speechStyle: card.speechStyle || '', relations: card.relations || '', experience: card.experience || '', background: card.background || '', images: Array.isArray(card.images) ? card.images : [] })
          } else {
            beginEditing({ kind, id: card.id, title: card.title || '', content: card.content || '' })
          }
        }
        const selectCard = (card) => {
          if (editing && editing.id === card.id) return
          guard(() => startEdit(card))
        }
        const switchKind = (next) => {
          if (next === kind) return
          guard(() => {
            setKind(next)
            clearEditing()
          })
        }

        const saveCard = async () => {
          if (!editing || saving) return
          if (editing.kind === 'character' ? !editing.name.trim() : !editing.title.trim()) return
          const snapshot = { ...editing }
          setSaving(true)
          try {
            const result = await api('card.save', { root, bookId, kind: snapshot.kind, card: snapshot })
            setMetadata(result.metadata)
            clearEditing()
            notify(t('cardSaved'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
          finally { setSaving(false) }
        }

        const addImages = async (files) => {
          if (!editing || editing.kind !== 'character' || !files || files.length === 0) return
          setAddingImages(true)
          try {
            const current = Array.isArray(editing.images) ? editing.images : []
            const next = current.slice()
            for (const file of Array.from(files)) {
              if (next.length >= 8) break
              try {
                const url = await readImageDataUrl(file)
                next.push(url)
              } catch {
                notify(t('imageAddFailed'), 'error')
              }
            }
            setEditing({ ...editing, images: next })
          } finally {
            setAddingImages(false)
            if (imageInputRef.current) imageInputRef.current.value = ''
          }
        }

        const deleteCard = async (id) => {
          try {
            const result = await api('card.delete', { root, bookId, kind, id })
            setMetadata(result.metadata)
            setDialog(null)
            clearEditing()
            notify(t('cardDeleted'), 'success')
          } catch (error) { notify(errorText(error), 'error') }
        }

        const cardTitle = (card) => kind === 'character' ? (card.name || t('unnamedCard')) : (card.title || t('unnamedCard'))
        const cardSnippet = (card) => {
          if (kind === 'character') return card.personality || card.speechStyle || card.relations || card.experience || t('noEntries')
          return card.content || t('noEntries')
        }

        return h('div', { className: 'mh-page' },
          h('header', { className: 'mh-header' },
            h('div', { className: 'mh-header-main' },
              h('button', { type: 'button', className: 'mh-back', onClick: () => guard(onBack), disabled: saving }, h(Glyph, { name: 'arrowLeft', size: 16 }), t('backBook')),
              h('div', { className: 'mh-title-row' },
                h('h1', { className: 'mh-title' }, t('settingsTitle')),
                h('span', { className: 'mh-pill' }, metadata ? metadata.title : bookId)
              )
            ),
            editing && h('div', { className: 'mh-header-actions' },
              h('span', { className: cx('mh-status', hasUnsaved ? 'mh-status--dirty' : 'mh-status--saved') },
                h(Glyph, { name: hasUnsaved ? 'edit' : 'check', size: 14 }),
                saving ? t('saving') : hasUnsaved ? t('unsaved') : t('saved')
              )
            )
          ),
          h('main', { className: 'mh-container' },
            h('p', { className: 'mh-muted', style: { margin: 0 } }, t('settingsSubtitle')),
            loading
              ? h('div', { className: 'mh-card mh-empty' }, t('loading'))
              : h('div', { className: 'mh-tabs', role: 'group', 'aria-label': t('settingsTitle') },
                [['worldview', t('worldview')], ['world', t('world')], ['character', t('character')]].map(([id, label]) => h('button', {
                  key: id, type: 'button', 'aria-pressed': kind === id, disabled: saving,
                  className: cx('mh-tab', kind === id && 'is-active'), onClick: () => switchKind(id),
                }, label))
              ),
            !loading && h('div', { className: 'mh-settings-layout' },
              h('section', { className: 'mh-card' },
                h('div', { className: 'mh-section-head' },
                  h('h2', { className: 'mh-section-title' }, kind === 'worldview' ? t('worldviewGroup') : kind === 'world' ? t('worldGroup') : t('characterGroup')),
                  h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-primary', onClick: () => guard(startNew), disabled: saving }, h(Glyph, { name: 'plus', size: 14 }), t('newCard'))
                ),
                cards.length === 0
                  ? h('div', { className: 'mh-empty' }, t('noCards'))
                  : h('div', { className: 'mh-settings-list' }, cards.map(card => h('button', {
                    type: 'button', key: card.id, className: cx('mh-card-pick', editing && editing.id === card.id && 'is-active'),
                    onClick: () => selectCard(card), disabled: saving,
                  },
                    h('span', { className: 'mh-card-pick-title' }, cardTitle(card)),
                    h('span', { className: 'mh-card-pick-snippet' }, cardSnippet(card))
                  )))
              ),
              h('section', { className: 'mh-card mh-settings-editor' },
                !editing
                  ? h('div', { className: 'mh-empty' }, cards.length > 0 ? t('editCard') : t('noCards'))
                  : editing.kind === 'character'
                    ? h('div', { className: 'mh-form' },
                      h('div', { className: 'mh-section-head' },
                        h('h2', { className: 'mh-section-title' }, t('editCard')),
                        editing.id && h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-danger', onClick: () => setDialog(true), disabled: saving }, t('deleteCard'))
                      ),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('charName')), h('input', { className: 'mh-input', value: editing.name, onChange: (event) => setEditing({ ...editing, name: event.target.value }), disabled: saving })),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('charPersonality')), h('textarea', { className: 'mh-textarea', value: editing.personality, onChange: (event) => setEditing({ ...editing, personality: event.target.value }), rows: 2, disabled: saving })),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('charSpeech')), h('textarea', { className: 'mh-textarea', value: editing.speechStyle, onChange: (event) => setEditing({ ...editing, speechStyle: event.target.value }), rows: 2, disabled: saving })),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('charRelations')), h('textarea', { className: 'mh-textarea', value: editing.relations, onChange: (event) => setEditing({ ...editing, relations: event.target.value }), rows: 3, disabled: saving })),
                      h('label', { className: 'mh-field' },
                        h('span', { className: 'mh-label' }, t('charExperience')),
                        h('textarea', {
                          className: 'mh-textarea', value: editing.experience,
                          onChange: (event) => setEditing({ ...editing, experience: event.target.value }),
                          placeholder: t('ocExperiencePlaceholder'), rows: 4, disabled: saving,
                        })
                      ),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('charBackground')), h('textarea', { className: 'mh-textarea', value: editing.background, onChange: (event) => setEditing({ ...editing, background: event.target.value }), rows: 4, disabled: saving })),
                      h('div', { className: 'mh-field' },
                        h('div', { className: 'mh-section-head' },
                          h('div', null,
                            h('span', { className: 'mh-label' }, t('charImages')),
                            h('span', { className: 'mh-section-sub', style: { display: 'block' } }, t('charImagesHint'))
                          ),
                          (Array.isArray(editing.images) && editing.images.length > 0) && h('button', {
                            type: 'button', className: 'mh-btn mh-btn-small', disabled: saving, title: t('viewPortraitHint'),
                            onClick: () => setPreviewIndex(0),
                          }, h(Glyph, { name: 'image', size: 14 }), t('viewPortrait'))
                        ),
                        h('div', { className: 'mh-char-images' },
                          (Array.isArray(editing.images) && editing.images.length > 0) && h('div', { className: 'mh-char-images-grid' },
                            editing.images.map((url, index) => h('div', { className: 'mh-char-image-tile', key: index },
                              h('button', {
                                type: 'button', className: 'mh-char-image-open', disabled: saving,
                                title: t('viewPortrait'), 'aria-label': `${t('viewPortrait')} ${index + 1}`,
                                onClick: () => setPreviewIndex(index),
                              }, h('img', { src: url, alt: `${t('charImages')} ${index + 1}` })),
                              h('button', {
                                type: 'button', className: 'mh-char-image-remove', disabled: saving,
                                'aria-label': t('removeImage'), title: t('removeImage'),
                                onClick: () => {
                                  setEditing({ ...editing, images: editing.images.filter((_, i) => i !== index) })
                                  setPreviewIndex(null)
                                },
                              }, h(Glyph, { name: 'close', size: 13 }))
                            ))
                          ),
                          h('input', {
                            ref: imageInputRef, type: 'file', multiple: true, accept: 'image/*',
                            style: { display: 'none' }, disabled: saving || addingImages,
                            onChange: (event) => addImages(event.target.files),
                          }),
                          h('button', {
                            type: 'button', className: 'mh-char-image-add',
                            disabled: saving || addingImages || (Array.isArray(editing.images) && editing.images.length >= 8),
                            onClick: () => { if (imageInputRef.current) imageInputRef.current.click() },
                          }, h(Glyph, { name: 'image', size: 15 }), addingImages ? t('working') : t('addImage'))
                        )
                      ),
                      h('div', { className: 'mh-form-actions' },
                        h('button', { type: 'button', className: 'mh-btn', onClick: () => guard(clearEditing), disabled: saving }, t('cancel')),
                        h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: saveCard, disabled: saving || !editing.name.trim() }, saving ? t('working') : t('saveCard'))
                      )
                    )
                    : h('div', { className: 'mh-form' },
                      h('div', { className: 'mh-section-head' },
                        h('h2', { className: 'mh-section-title' }, t('editCard')),
                        editing.id && h('button', { type: 'button', className: 'mh-btn mh-btn-small mh-btn-danger', onClick: () => setDialog(true), disabled: saving }, t('deleteCard'))
                      ),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('cardTitle')), h('input', { className: 'mh-input', value: editing.title, onChange: (event) => setEditing({ ...editing, title: event.target.value }), disabled: saving })),
                      h('label', { className: 'mh-field' }, h('span', { className: 'mh-label' }, t('cardContent')), h('textarea', { className: 'mh-textarea', value: editing.content, onChange: (event) => setEditing({ ...editing, content: event.target.value }), rows: 12, style: { minHeight: 240 }, disabled: saving })),
                      h('div', { className: 'mh-form-actions' },
                        h('button', { type: 'button', className: 'mh-btn', onClick: () => guard(clearEditing), disabled: saving }, t('cancel')),
                        h('button', { type: 'button', className: 'mh-btn mh-btn-primary', onClick: saveCard, disabled: saving || !editing.title.trim() }, saving ? t('working') : t('saveCard'))
                      )
                    )
              )
            )
          ),
          dialog && editing && editing.id && h(ConfirmDialog, {
            title: t('deleteCard'), message: t('confirmDeleteCard'), onConfirm: () => deleteCard(editing.id), onClose: () => setDialog(false),
          }),
          leaveAction && h(ConfirmDialog, {
            title: t('discardChanges'), message: t('confirmDiscardCard'), confirmLabel: t('discardChanges'),
            onConfirm: () => {
              const action = leaveAction
              removeDraft(settingsDraftKey(bookId))
              setLeaveAction(null)
              action.run()
            },
            onClose: () => setLeaveAction(null),
          }),
          previewIndex !== null && editing && Array.isArray(editing.images) && editing.images.length > 0 && h(ImageLightbox, {
            images: editing.images,
            index: Math.min(previewIndex, editing.images.length - 1),
            title: editing.name || t('unnamedCard'),
            onIndex: setPreviewIndex,
            onClose: () => setPreviewIndex(null),
          })
        )
      }

      function App() {
        const [root, setRoot] = useState(() => loadStoredRoot())
        const [view, setView] = useState({ name: 'library' })
        const [notice, setNoticeState] = useState(null)
        const timerRef = useRef(null)

        const notify = useCallback((text, kind = 'info') => {
          setNoticeState({ text, kind })
          if (timerRef.current) clearTimeout(timerRef.current)
          timerRef.current = setTimeout(() => setNoticeState(null), kind === 'error' ? 9000 : 5500)
        }, [])

        useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

        const changeRoot = useCallback((value) => {
          const next = String(value || '').trim()
          if (!next) return
          storeRoot(next)
          setRoot(next)
          setView({ name: 'library' })
        }, [])

        let page
        if (view.name === 'book') {
          page = h(BookPage, {
            root, bookId: view.bookId,
            onBack: () => setView({ name: 'library' }),
            onOpenChapter: (chapterId) => setView({ name: 'chapter', bookId: view.bookId, chapterId }),
            onOpenSettings: () => setView({ name: 'settings', bookId: view.bookId }),
            onOpenOc: () => setView({ name: 'oc', bookId: view.bookId }),
            onBookRenamed: (newBookId) => setView({ name: 'book', bookId: newBookId }),
            onDeleted: () => setView({ name: 'library' }),
            notify,
          })
        } else if (view.name === 'chapter') {
          page = h(ChapterPage, {
            root, bookId: view.bookId, chapterId: view.chapterId,
            onBack: () => setView({ name: 'book', bookId: view.bookId }),
            notify,
          })
        } else if (view.name === 'settings') {
          page = h(SettingsPage, {
            root, bookId: view.bookId,
            onBack: () => setView({ name: 'book', bookId: view.bookId }),
            notify,
          })
        } else if (view.name === 'oc') {
          page = h(OcPage, {
            root, bookId: view.bookId,
            onBack: () => setView({ name: 'book', bookId: view.bookId }),
            onOpenSettings: () => setView({ name: 'settings', bookId: view.bookId }),
            notify,
          })
        } else {
          page = h(LibraryPage, {
            root,
            onRootChange: changeRoot,
            onOpenBook: (bookId) => setView({ name: 'book', bookId }),
            notify,
          })
        }

        return h('div', { className: 'mh-root' },
          h('style', null, CSS),
          page,
          h(Notice, { notice, onClose: () => setNoticeState(null) })
        )
      }

      return { App }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'minghu-novel-workshop: locale')
        const t = ctx.locale.bind(NS)
        const { App } = createUi(ctx, t)
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'minghu-novel-workshop', order: 40, label: () => t('nav'),
        }, WorkshopIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: 'minghu-novel-workshop',
        }, App))
      },
    }
  },
})
