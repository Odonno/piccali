<p align="center">
  <img alt="header" src="https://shieldcn.dev/header/gradient.svg?title=Piccali&amp;subtitle=Living+documentation+from+gherkin+files&amp;mode=dark" />
</p>

<p align="center">
  <a href="https://github.com/Odonno/piccali/actions"><img alt="CI status" src="https://shieldcn.dev/github/ci/Odonno/piccali.svg?workflow=ci.yml&branch=main&variant=secondary" /></a>
  <a href="https://crates.io/crates/piccali-cli"><img alt="crates.io version" src="https://shieldcn.dev/crates/piccali-cli.svg?variant=secondary" /></a>
  <a href="https://github.com/Odonno/piccali/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/Odonno/piccali.svg?variant=secondary" /></a>
  <a href="./LICENSE"><img alt="License" src="https://shieldcn.dev/github/license/Odonno/piccali.svg?variant=secondary" /></a>
  <a href="https://github.com/Odonno/piccali/commits/main"><img alt="Last commit" src="https://shieldcn.dev/github/last-commit/Odonno/piccali.svg?variant=secondary" /></a>
</p>

<p align="center">
  <a href="https://www.rust-lang.org/"><img alt="Rust 2024 edition" src="https://shieldcn.dev/badge/rust-2024-f74c00.svg?logo=rust&logoColor=ffffff" /></a>
  <a href="https://bun.sh/"><img alt="Bun 1.3" src="https://shieldcn.dev/badge/bun-1.3-F59E0B.svg?logo=bun&logoColor=ffffff" /></a>
  <a href="https://solidjs.com/"><img alt="Solid 2" src="https://shieldcn.dev/badge/solid-2-2C4F7C.svg?logo=solid&logoColor=ffffff" /></a>
  <a href="https://biomejs.dev/"><img alt="Biome 2" src="https://shieldcn.dev/badge/biome-2-60A5FA.svg?logo=biome&logoColor=ffffff" /></a>
  <a href="https://cucumber.io/docs/gherkin/"><img alt="Gherkin" src="https://shieldcn.dev/badge/gherkin-23D96C.svg?logo=cucumber&logoColor=ffffff" /></a>
</p>

**Piccali** turns your Gherkin `.feature` files into living documentation — either as a static JSON/HTML artifact or as a locally-served interactive viewer you can open in any browser.

**Live demo here** — <https://piccali-cli.vercel.app/>

---

## Features

- **JSON output** — Export your full feature tree as structured JSON, ready to integrate with any pipeline or documentation system
- **HTML output** — Generate a static site (SPA + data files) you can host anywhere, no server required — or a single self-contained `index.html` that opens straight from disk
- **Interactive viewer** — Serve the documentation locally with a single command; your browser becomes a fully functional feature explorer
- **Folder-aware tree** — Mirrors your feature file hierarchy in the sidebar, with collapsible folders and scenario count badges
- **Feature pages** — Browse individual feature files with keyword, description, tags, background steps, rules, and scenarios
- **Scenario Outlines** — Preview variable substitution row-by-row directly in the UI; selected rows highlight their resolved step text live
- **Full-text search** — Search across feature names, scenario names, step text, and tags from the header bar; supports `@tag` prefix syntax
- **Tag hyperlinks** — Map tag prefixes to external URLs (e.g. Jira, Linear) so every tag becomes a clickable link to your issue tracker
- **Keyboard-first** — Trigger global search with `Ctrl+K` / `Cmd+K`, navigate results with arrow keys, and confirm with `Enter`

---

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/viewer-overview.png" alt="Viewer overview" width="420" /><br/>
      <sub>Interactive viewer — feature tree sidebar</sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/feature-page.png" alt="Feature page" width="420" /><br/>
      <sub>Feature page with tags, steps, and background</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/search.png" alt="Search" width="420" /><br/>
      <sub>Global search across features, scenarios, steps, and tags</sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/scenario-outline.png" alt="Scenario Outline preview" width="420" /><br/>
      <sub>Scenario Outline with live variable substitution</sub>
    </td>
  </tr>
</table>

---

## Getting Started

### Installation

**From npm (recommended):**

```bash
npx piccali-cli
```

**From crates.io:**

```bash
cargo install piccali-cli
```

**Build from source:**

```bash
git clone https://github.com/Odonno/piccali
cd piccali
cd template
bun install
bun run build:spa
bun run build:inlined
cd ..
cargo build --release
# binary is at ./target/release/piccali-cli
```

> **Prerequisites:** Rust (edition 2024), and [bun](https://bun.sh/) (required to build the frontend template).

---

### Serve the interactive viewer

Run from any directory containing `.feature` files:

```bash
piccali-cli
```

Opens the viewer at `http://localhost:3000`. Change the port with `-p`:

```bash
piccali-cli -p 8080
```

---

### Export to HTML (static site)

```bash
piccali-cli --format html --output ./docs/features
```

The output directory contains the full Solid SPA, two data files (`data.json`, `metadata.json`), and `vercel.json` + `404.html` for hosts without an SPA fallback. Drop it on any static host (GitHub Pages, Netlify, S3, etc.); under a subpath, pass `--base-url /<repo>/`.

#### Single file that opens from disk

```bash
piccali-cli --format html --self-contained --output ./docs
```

Writes one `./docs/index.html` with the app, fonts, data and images inlined: double-click it, mail it, put it on a USB stick — it needs no server and no other file. Links inside the document go through the URL hash (`index.html#/features/...`), so the file can live anywhere. `--assets` and `--base-url` do not apply to this mode.

---

### Export to JSON

```bash
# Write to a file
piccali-cli --format json --output features.json

# Print to stdout
piccali-cli --format json --dry-run
```

---

### Hyperlink tags to an issue tracker

Use `--tag-prefix` and `--tag-url-template` (repeatable) to turn tags like `@feat:ABC-123` into clickable links:

```bash
piccali-cli \
  --tag-prefix "feat:" \
  --tag-url-template "https://linear.app/my-team/issue/{id}"
```

The `{id}` placeholder is replaced by the part of the tag after the prefix.

## Formatting feature files

`piccali-cli format` normalizes feature-file layout: one indentation level per
nesting block, consistent blank lines, and aligned data-table pipes. It is
layout-only — keywords, comments, descriptions and docstring contents are
never modified, and the formatted file parses to the exact same document.

```bash
# Readonly: print a unified diff per unformatted file.
# Exits non-zero when anything would change — CI-friendly as-is.
piccali-cli format

# Apply the formatting in place (--write is an alias).
piccali-cli format --fix
```

All files are parsed first; if any fails to parse, nothing is written.

### Style configuration via `.editorconfig`

Style is read from [`.editorconfig`](https://editorconfig.org/) files
(`[*.feature]` sections apply), so your editor and piccali agree:

| Key                                              | Effect                                           | Default |
| ------------------------------------------------ | ------------------------------------------------ | ------- |
| `indent_style`                                   | `space` or `tab`                                 | `space` |
| `indent_size` (or `tab_width`)                   | Spaces per nesting level                         | `2`     |
| `piccali_table_cell_right_align_numeric_content` | Right-align numeric table cells (Reqnroll-style) | `true`  |

Example:

```ini
[*.feature]
indent_style = space
indent_size = 2
piccali_table_cell_right_align_numeric_content = true
```

### Editor integration (Zed)

Zed runs external formatters over stdin, so `format` plugs in natively —
format-on-save with the same `.editorconfig` style as the CLI. Add to your
Zed `settings.json`:

```json
"languages": {
  "Gherkin": {
    "formatter": {
      "external": {
        "command": "piccali",
        "arguments": ["format", "--stdin-file-path", "{buffer_path}"]
      }
    },
    "format_on_save": "on"
  }
}
```

(`Gherkin` is the language name registered by a Gherkin syntax extension —
install one from Zed's extension registry first.)

`check` and `fix` don't need an extension either — Zed [tasks](https://zed.dev/docs/tasks)
run them on the current file. Add to your project's `.zed/tasks.json`:

```json
[
  {
    "label": "piccali: check",
    "command": "piccali",
    "args": ["check", "$ZED_FILE"],
    "use_new_terminal": true,
    "allow_concurrent_runs": false
  },
  {
    "label": "piccali: fix",
    "command": "piccali",
    "args": ["fix", "$ZED_FILE"],
    "use_new_terminal": true,
    "allow_concurrent_runs": false
  }
]
```

---

### Custom glob for feature files

By default, piccali-cli discovers all `**/*.feature` files under the current directory. Override with `-i`:

```bash
piccali-cli -i "src/tests/**/*.feature" --format json --dry-run
```

---

## CLI Reference

```
Usage: piccali-cli [OPTIONS] [COMMAND]

Commands:
  check   Check feature files for silently-swallowed Gherkin mistakes: a typo'd keyword (e.g. `Senario:`) is legal description text, so it never fails parsing — the block just disappears from the docs. Reports misspelled keywords and steps swallowed into Feature/Rule descriptions, plus parse failures. Exits 1 if anything is found; writes nothing
  fix     Fix scenario keywords in Gherkin feature files so they match the presence of Examples blocks (in the file's `# language:` dialect). All files are parsed first; if any fails to parse, nothing is written
  format  Format feature files to a consistent layout: indentation, blank lines and table alignment. Layout only — keywords, comments, descriptions and docstring contents are never modified. Readonly by default: prints a unified diff and exits non-zero when files need formatting. With --fix, files are rewritten in place (alias: --write). All files are parsed first; if any fails to parse, nothing is written. Style is read from .editorconfig ([*.feature]: indent_style, indent_size, piccali_table_cell_right_align_numeric_content); without one, 2-space indentation is used
  lsp     Run the language server (LSP over stdio) for editor integration. Diagnostics from `check`, formatting from `format`, on the open buffers
  help    Print this message or the help of the given subcommand(s)

Options:
  -i, --input <INPUT>
          Glob pattern for input feature files [default: **/*.feature]
  -f, --format <FORMAT>
          Output format to use. If omitted (along with --output and --dry-run), starts a local web server to browse the documentation interactively [possible values: json, html, markdown]
  -o, --output <OUTPUT>
          Path to the output file/folder
      --dry-run
          Print formatted output to stdout instead of writing to a file
  -t, --title <TITLE>
          Title of the generated document
  -p, --port <PORT>
          Port for the web server (only used when no formatter is specified) [default: 3000]
      --assets <ASSETS>
          Glob pattern for additional asset files to include in the output. Only supported with --format html or the built-in HTTP server. Files are served/copied with the glob base directory stripped (e.g. --assets "static/**/*" copies static/icons/logo.png as icons/logo.png). Can be specified multiple times to include assets from multiple patterns
      --base-url <BASE_URL>
          Base URL to embed as a `<base href="...">` tag in the generated `index.html`. Only supported with --format html
      --self-contained
          Write one self-contained index.html (scripts, styles, fonts, data and images inlined) that can be opened directly from disk, without a web server. Only supported with --format html
      --lang <LANG>
          Language code to set as the `lang` attribute on the `<html>` element (e.g. "en", "fr"). Only supported with --format html
      --tag-prefix <PREFIX>
          Tag prefix to match (e.g. "feat:"). Repeat for multiple prefixes. Each --tag-prefix must be paired with a corresponding --tag-url-template
      --tag-url-template <URL_TEMPLATE>
          URL template for tagged links. Use {id} as placeholder for the part after the prefix (e.g. "https://jira.example.com/browse/{id}"). Repeat to match each --tag-prefix in order
      --features <FEATURE>
          Feature flag to enable in the viewer (e.g. "scenario-outline-improvements"). Written to metadata.json. Repeat for multiple features. Off by default [possible values: scenario-outline-improvements]
      --disable-branding
          Hide the piccali-cli branding (repository link and version) in the viewer's sidebar. Only supported with --format html or the built-in HTTP server
  -h, --help
          Print help (see more with '--help')
  -V, --version
          Print version
```
