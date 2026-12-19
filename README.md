[README.md](https://github.com/user-attachments/files/36579315/README.md)
# @local/minghu-novel-workshop
注：当前为实验性版本，可能存在一些恶性bug。随时会更新。
冥狐的小说工坊：DeepSeek Harness 的本地 TXT 小说写作前端插件。入口在左侧边栏。

## 安装

在 DeepSeek Harness 的插件页选择本地目录安装，或由 Harness 的插件管理器安装本目录。安装后左侧边栏会出现“小说工坊”入口。

## 文件布局

```text
<书库目录>/<书名>/metadata.json
<书库目录>/<书名>/<卷名>/<章节名>.txt
<书库目录>/<书名>/<卷名>/<章节名>.txt.bak
```

`metadata.json` 保存书名、卷章顺序、设定卡、人物卡与 `chapterTags`（标签 → 章节路径）。

## 验证

Host 逻辑测试不依赖 Harness 进程：

```sh
node --test test/host.test.mjs
```

测试覆盖文件结构、卷章/设定 CRUD、标签映射、统一上下文只注入勾选项、润色 diff 采纳/拒绝、选区外正文不变、续写单段，以及 `.bak` 备份。

## 说明

- 文本文件统一使用 UTF-8。
- 生成结果在内存中等待采纳；重启后需重新生成。
- 未勾选上下文时，提示词不包含设定、标签或前章内容。
- 模型调用使用当前 dsh 默认模型；不修改会话、预设或 dsh-purge 配置。
