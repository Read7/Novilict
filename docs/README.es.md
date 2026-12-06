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

## Empieza con la IA en tres pasos

Usa un asistente con acceso al terminal y a los archivos locales. Copia cada instrucción por separado y adapta las rutas, el nombre del perfil y los requisitos.

### 1. Instalar Novilict

```text
Instala Novilict. Clona https://github.com/Read7/Novilict.git en una carpeta local o usa la copia existente. Comprueba que estén AGENTS.md, bin/novilict.mjs y workflows/novilict.json. Ejecuta `node bin/novilict.mjs --help` desde la raíz del repositorio y dime dónde quedó instalado.
```

### 2. Leer muestras y aprender un perfil

```text
Lee el archivo AGENTS.md de Novilict. Analiza el archivo que indique en ./samples o todos los archivos compatibles si esa ruta es una carpeta. Ejecuta el aprendizaje, crea un perfil de autor llamado demo y confirma que está disponible.
```

### 3. Escribir con el perfil

```text
Usa Novilict con el perfil demo para redactar un guion de vídeo de unas 1500 palabras. Usa ./notes.md como material, sigue [requisitos de escritura] y consulta las referencias web que te facilite [URL opcionales]. Ejecuta el flujo de escritura e indica la ruta del archivo final.
```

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
