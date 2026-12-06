# Novilict

[中文](README.zh.md) · [English](../README.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

Novilict는 예시 글에서 옮겨 쓸 수 있는 글쓰기 페르소나를 학습하고, 이를 새 원고에 적용합니다. 소설, 영화 평론, 정부 보고서 등을 담당하는 29개 전문 에이전트가 있으며, CLI에서 Codex로 학습, 집필, 교정을 실행합니다.

## 시작하기

Node.js 22.18 이상과 로그인된 Codex CLI가 필요합니다. npm 의존성 설치 없이 실행할 수 있습니다.

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## AI로 시작하는 세 단계

터미널과 로컬 파일에 접근할 수 있는 AI 도구를 사용하세요. 각 지시문을 따로 복사하고 경로, 페르소나 이름, 작성 조건을 바꾸세요.

### 1. Novilict 설치

```text
Novilict를 설치해 주세요. https://github.com/Read7/Novilict.git 을 로컬에 복제하고, 이미 복제했다면 기존 사본을 사용하세요. AGENTS.md, bin/novilict.mjs, workflows/novilict.json이 있는지 확인하세요. 저장소 루트에서 `node bin/novilict.mjs --help`를 실행하고 설치 위치를 알려 주세요.
```

### 2. 샘플을 읽고 페르소나 학습

```text
Novilict의 AGENTS.md를 읽으세요. ./samples로 지정한 파일 하나 또는 해당 디렉터리의 지원되는 모든 텍스트를 읽고, demo라는 작가 페르소나를 학습시켜 주세요. 학습을 실행하고 사용할 수 있는지 확인해 주세요.
```

### 3. 페르소나로 글쓰기

```text
Novilict와 demo 페르소나로 약 1,500자 분량의 영상 대본을 작성해 주세요. ./notes.md를 자료로 사용하고 [작성 조건 입력]을 따르세요. 참고 링크도 제공하면 읽어 주세요. [선택 사항: URL] 작업을 실행하고 완성 파일 경로를 알려 주세요.
```

## CLI 예시

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn`은 UTF-8 `.md`, `.markdown`, `.txt` 파일을 지원하며 디렉터리를 재귀적으로 읽습니다. `NOVILICT_CODEX`로 Codex 실행 파일을 지정하거나 `NOVILICT_RUNNER`로 다른 모델 명령을 연결할 수 있습니다. 완료 시 결과 경로를 표시합니다.

## 저장소 구조

- CLI 진입점 · [bin/](../bin/)
- 모델 호출, 학습과 집필, 텍스트 분석, 페르소나 가져오기 및 내보내기 · [scripts/](../scripts/)
- 29개 장르 전문가와 스킬 · [agents/](../agents/) · [skills/](../skills/)
- 워크플로와 분석 설정 · [workflows/](../workflows/) · [config/](../config/)
- 테스트와 페르소나 교환 형식 · [tests/](../tests/) · [docs/](../docs/)

## 개인 데이터

기본 저장 위치는 홈 디렉터리의 `.novilict/`입니다. `NOVILICT_DATA_DIR`로 저장소 밖의 경로를 지정할 수 있습니다. `learning/`은 샘플 사본과 분석, `personas/`는 버전별 페르소나, `jobs/`는 중간 결과, `products/`는 완성본을 보관합니다. 작업에 필요한 텍스트는 모델에 전달됩니다. 공유할 페르소나는 JSON으로 별도 내보낼 수 있습니다.

## 라이선스

[MIT](../LICENSE)
