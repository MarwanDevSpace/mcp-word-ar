# Operational Guide — `mcp-word-ar` (`v2.0.0`)

## Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `WORKSPACE_ROOT` | Absolute path confining all file reads/writes | `process.cwd()` |
| `DEFAULT_FONT` | Default Arabic Complex Script font | `Amiri` |
| `DEFAULT_LATIN_FONT` | Default Latin font pairing | `Georgia` |
| `DEFAULT_THEME` | Default page design theme ID | `editorial_classic` |
| `DEFAULT_PAGE_SIZE` | Default paper size (`A4`, `Letter`, `A3`, `B5`, `Royal`) | `A4` |
| `DEFAULT_MARGIN_CM` | Default page margin in centimeters | `2.54` |
| `LOG_LEVEL` | Stderr log verbosity (`debug`, `info`, `warn`, `error`) | `info` |
| `MAX_ARCHIVE_BYTES` | Maximum allowed `.docx` archive size (Zip Bomb guard) | `52428800` (50 MB) |
| `MAX_ARCHIVE_ENTRIES` | Maximum allowed entries inside a `.docx` ZIP | `1000` |

## CLI & Verification Commands

```bash
# Print version
node dist/index.js --version

# Export the canonical Word.md charter for any desktop environment
npx -y mcp-word-ar --print-charter > Word.md

# Full local verification (typecheck + ESLint + clean build + Vitest)
npm run verify

# Inspect npm release tarball
npm pack --dry-run
```

## Visual Rendering Backends (`word_audit_and_render`)
1. **Windows**: Microsoft Word COM → PDF → Python `pymupdf` (`fitz`) or `pypdfium2` + `PIL` ink-coverage metrics (or `pdftoppm`).
2. **Linux / macOS / Headless**: LibreOffice (`soffice --headless --convert-to pdf`) → `pymupdf` or `pdftoppm`.
3. **No Renderer Available**: Returns `status: "partial"` (`renderBackend: "ooxml_only"`) with complete OOXML structural forensics and zero fake placeholder images.
