# Novilict

[中文](README.zh.md) · [English](../README.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

Novilict はサンプル文書から持ち運び可能な執筆ペルソナを学習し、新しい文章に活用します。小説、映画評、行政報告書などを扱う29の専門エージェントを備え、CLI から Codex で学習、執筆、推敲を行えます。

## はじめに

Node.js 22.18 以降と、ログイン済みの Codex CLI が必要です。npm 依存パッケージのインストールは不要です。

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## AI で始める3つの手順

ターミナルとローカルファイルを利用できる AI アシスタントを使います。各指示を個別にコピーし、パス、ペルソナ名、執筆要件を書き換えてください。

### 1. Novilict をインストールする

```text
Novilict をインストールしてください。https://github.com/Read7/Novilict.git をローカルにクローンし、すでにあればそのコピーを使ってください。AGENTS.md、bin/novilict.mjs、workflows/novilict.json を確認し、ルートで `node bin/novilict.mjs --help` を実行して、インストール先を教えてください。
```

### 2. サンプルから執筆ペルソナを学習する

```text
Novilict の AGENTS.md を読み、./samples に指定したファイル、またはそのディレクトリ内の対応ファイルすべてを読んでください。学習を実行して demo という執筆ペルソナを作成し、利用可能になったことを確認してください。
```

### 3. ペルソナで執筆する

```text
Novilict と demo ペルソナで約1500字の動画台本を書いてください。素材は ./notes.md、要件は [ここに記入] です。参考 URL があれば確認してください。[任意の URL] 執筆を実行し、完成ファイルのパスを教えてください。
```

## CLI の例

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn` は UTF-8 の `.md`、`.markdown`、`.txt` に対応し、ディレクトリも再帰的に読み込みます。`NOVILICT_CODEX` で実行ファイルを指定でき、`NOVILICT_RUNNER` で別のモデル用コマンドを接続できます。完了時に出力先が表示されます。

## リポジトリ構成

- CLI の入口 · [bin/](../bin/)
- モデル呼び出し、学習と執筆、テキスト分析、ペルソナの入出力 · [scripts/](../scripts/)
- 29の文体専門エージェントとスキル · [agents/](../agents/) · [skills/](../skills/)
- ワークフローと分析設定 · [workflows/](../workflows/) · [config/](../config/)
- テストとペルソナ交換形式 · [tests/](../tests/) · [docs/](../docs/)

## 個人データ

既定ではホームディレクトリの `.novilict/` に保存します。`NOVILICT_DATA_DIR` でリポジトリ外の場所を指定できます。`learning/` はサンプルのコピーと分析、`personas/` は版管理されたペルソナ、`jobs/` は中間結果、`products/` は完成原稿です。処理に必要な文章は使用するモデルに送られます。共有するペルソナは JSON として個別に書き出せます。

## ライセンス

[MIT](../LICENSE)
