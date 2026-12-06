# Novilict

[中文](README.zh.md) · [English](../README.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

从样本文本提炼可携带的作者人格，再用它写新作品。Novilict 通过 29 个文体专家处理小说、影评、公文等材料。终端工作流调用 Codex 完成学习、写作与审稿。

## 开始使用

需要 Node.js 22.18 或更新版本，以及已登录的 Codex CLI。克隆后无需安装 npm 依赖。

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## 在 AI 中分三步使用

使用能操作终端和访问本地文件的 AI 助手。逐条复制下面的指令，替换示例中的路径、人格名称和写作要求。

### 1. 安装 Novilict

```text
帮我安装 Novilict。请把 https://github.com/Read7/Novilict.git 克隆到本地目录，如果已经克隆就使用现有副本。检查 AGENTS.md、bin/novilict.mjs 和 workflows/novilict.json 是否存在。从仓库根目录运行 `node bin/novilict.mjs --help` 验证 CLI，并告诉我安装位置。
```

### 2. 阅读样本并学习作者人格

```text
阅读 Novilict 的 AGENTS.md。用 Novilict 阅读并理解 ./samples 指定的单个文件或目录里所有受支持的文本，学习并创建一个名为「示例作者」的人格。请执行学习流程，完成后确认该人格可以使用。
```

### 3. 使用人格写作

```text
用 Novilict 和「示例作者」人格写一篇约 1500 字的口播稿。以 ./notes.md 为素材，遵循以下写作要求：[填写题目、用途和限制]。如我提供网页链接，也请读取并参考：[可选链接]。执行写作流程，并告诉我成品路径。
```

## 命令行示例

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn` 接受 UTF-8 `.md`、`.markdown` 或 `.txt` 文件，也支持递归读取目录。默认使用 Codex，可用 `NOVILICT_CODEX` 指定可执行文件，或用 `NOVILICT_RUNNER` 接入其他模型命令。命令完成后会显示结果路径。

## 目录结构

- CLI 入口 · [bin/](../bin/)
- 模型调用、学习与写作流程、文本统计和人格导入导出 · [scripts/](../scripts/)
- 29 个文体专家及其技能 · [agents/](../agents/) · [skills/](../skills/)
- 工作流和分析参数 · [workflows/](../workflows/) · [config/](../config/)
- 测试与人格交换格式 · [tests/](../tests/) · [docs/](../docs/)

## 私人资料

默认保存在用户主目录的 `.novilict/`，可通过 `NOVILICT_DATA_DIR` 指向仓库外的位置。`learning/` 保存样本快照和分析，`personas/` 保存版本化人格，`jobs/` 保存写作中间结果，`products/` 保存最终成品。模型会收到任务所需的文本。分享人格时可单独导出 JSON。

## 许可证

[MIT](../LICENSE)
