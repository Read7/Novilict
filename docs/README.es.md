# Novilict

[中文](README.zh.md) · [English](../README.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

Novilict aprende perfiles de escritura portátiles a partir de textos de muestra y los aplica a nuevos borradores. Sus 29 especialistas abarcan géneros como la narrativa, la crítica de cine y los informes gubernamentales. La CLI usa Codex para aprender, redactar y revisar.

## Primeros pasos

Se requiere Node.js 22.18 o posterior y una sesión iniciada en la CLI de Codex. No hace falta instalar dependencias de npm.

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## Empezar con una sola instrucción para la IA

Abre la raíz del repositorio en un asistente de programación con acceso al terminal y a archivos locales. Adapta las rutas y pega esta instrucción.

> Lee AGENTS.md. Usa Novilict para aprender un perfil llamado demo a partir de ./samples y luego redacta un guion de vídeo de unas 1500 palabras a partir de ./notes.md. Ejecuta los comandos e indica la ruta del resultado.

## Ejemplos de la CLI

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn` acepta archivos UTF-8 `.md`, `.markdown` y `.txt`, y recorre directorios de forma recursiva. Define `NOVILICT_CODEX` para elegir un ejecutable o `NOVILICT_RUNNER` para conectar otro comando de modelo. La CLI muestra la ruta del resultado al terminar.

## Estructura del repositorio

- Entrada de la CLI · [bin/](../bin/)
- Llamadas al modelo, aprendizaje, redacción, análisis y migración de perfiles · [scripts/](../scripts/)
- 29 especialistas por género y sus habilidades · [agents/](../agents/) · [skills/](../skills/)
- Configuración del flujo y del análisis · [workflows/](../workflows/) · [config/](../config/)
- Pruebas y formato de intercambio de perfiles · [tests/](../tests/) · [docs/](../docs/)

## Datos privados

Los datos se guardan por defecto en `.novilict/` dentro de tu carpeta personal. Usa `NOVILICT_DATA_DIR` para elegir otra ubicación fuera del repositorio. `learning/` guarda copias y análisis, `personas/` los perfiles por versión, `jobs/` los resultados intermedios y `products/` las obras finales. El modelo recibe el texto necesario para la tarea. Puedes compartir un perfil exportándolo por separado en JSON.

## Licencia

[MIT](../LICENSE)
