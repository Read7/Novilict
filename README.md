# Novilict

[中文](docs/README.zh.md) · [English](README.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) · [Español](docs/README.es.md) · [Français](docs/README.fr.md)

Novilict learns portable writing personas from sample texts and uses them to draft new work. Its 29 genre specialists cover fiction, film criticism, government reports, and more. The CLI runs learning, drafting, and editing through Codex.

## Getting started

Use Node.js 22.18 or later and sign in to the Codex CLI. The checkout runs without installing npm dependencies.

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## Start with AI in three steps

Use an AI coding assistant with terminal and local file access. Copy each prompt separately and replace the example paths, persona name, and writing requirements.

### 1. Install Novilict

```text
Install Novilict for me. Clone https://github.com/Read7/Novilict.git into a local folder, or use the existing checkout if present. Verify that AGENTS.md, bin/novilict.mjs, and workflows/novilict.json exist. From the repository root, run `node bin/novilict.mjs --help` to verify the CLI and tell me where it is installed.
```

### 2. Read the samples and learn a persona

```text
Read Novilict’s AGENTS.md. Use Novilict to read and learn from the file or all supported text files in the directory I specify at ./samples. Create an author persona named demo. Run the learning workflow and confirm that the persona is available.
```

### 3. Write with the persona

```text
Use Novilict and the persona named demo to write a video script of about 1,500 words. Use ./notes.md as source material, follow these requirements: [insert your brief], and read any web references I provide: [optional URLs]. Run the writing workflow and give me the finished file path.
```

## CLI examples

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn` accepts UTF-8 `.md`, `.markdown`, and `.txt` files or walks a directory recursively. Set `NOVILICT_CODEX` to choose a Codex executable or `NOVILICT_RUNNER` to connect another model command. The CLI prints the result path on completion.

## Repository layout

- CLI entry point · [bin/](bin/)
- Model calls, learning and writing workflows, text analysis, and persona exchange · [scripts/](scripts/)
- 29 genre specialists and their skills · [agents/](agents/) · [skills/](skills/)
- Workflow and analysis settings · [workflows/](workflows/) · [config/](config/)
- Tests and persona exchange format · [tests/](tests/) · [docs/](docs/)

## Private data

The default data directory is `.novilict/` under your home directory. Set `NOVILICT_DATA_DIR` to use another location outside the checkout. `learning/` holds sample snapshots and analysis, `personas/` holds versioned personas, `jobs/` holds drafts and intermediate results, and `products/` holds final work. The model receives the text required for the job. Export a persona as JSON to share it separately.

## License

[MIT](LICENSE)
