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

## AI에 한 번 지시해서 실행하기

터미널과 로컬 파일에 접근할 수 있는 AI 코딩 도구에서 저장소 루트를 열고, 아래 지시문의 경로를 바꿔 붙여 넣으세요.

> AGENTS.md를 읽으세요. Novilict로 ./samples에서 demo라는 페르소나를 학습한 뒤, ./notes.md를 바탕으로 약 1,500자 분량의 영상 대본을 작성하세요. 명령을 실행하고 완성 파일의 경로를 알려 주세요.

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
