# Architecture Blueprint — `mcp-word-ar` (`v2.0.0`)

## Layered Architecture

```text
mcp-word-ar/
├── Word.md                           # Canonical Master Operating Charter (served via word://master/Word.md)
├── AGENTS.md                         # Concise workspace adapter referencing Word.md
├── .agents/skills/                   # 4 Deeply Learned Skills (SKILL.md + references/ + scripts/)
├── src/
│   ├── index.ts                      # Stdio transport CLI entrypoint (--version, --print-charter)
│   ├── server.ts                     # McpServer (SDK 1.32.x) factory
│   ├── config/index.ts               # Environment parsing + package root resolution
│   ├── core/                         # Error taxonomy, stderr logger, MCP result envelope
│   ├── security/workspace.ts         # Symlink-safe path boundary, subfolder, and ReDoS guards
│   ├── design/                       # 6 Editorial Themes, 8 Archetypes, Arabic/Latin typography math
│   ├── ooxml/                        # ECMA-376 XML utils, DocxPackage, Builder, BiDi Surgeon, Inspector, Split-Run Find/Replace
│   ├── domain/                       # Arabic Linguistics Repair, Template Engine, Multi-Backend Visual Auditor
│   ├── tools/                        # 16 tools organized strictly into Stage 1..Stage 6 modules
│   ├── resources/index.ts            # 6 live MCP Resources
│   └── prompts/index.ts              # 6 guided MCP Prompts
└── test/
    ├── unit/                         # XML ordering, Arabic repair, security, planner
    ├── integration/                  # Full 6-stage pipeline, in-place edits, Word COM + PyMuPDF QA, Python validator
    └── contract/                     # MCP InMemoryTransport protocol contract + dist/index.js CLI smoke test
```

## Core Design Principles
1. **Zero Data Loss on Existing Documents**: Every Stage 3–5 mutation opens the `.docx` archive via `DocxPackage`, mutates targeted XML parts while preserving all existing relationships/media/styles/footnotes, validates well-formedness, and writes back cleanly.
2. **Single Source of Truth Schemas**: Every tool uses `McpServer.registerTool()` with shared Zod v4 schemas so `inputSchema`, runtime validation, and `outputSchema` can never drift.
3. **ECMA-376 Strictness**: All `<w:pPr>` and `<w:rPr>` mutations serialize child elements in exact ECMA-376 XSD order and keep `[Content_Types].xml`, `word/_rels/document.xml.rels`, and `<w:sectPr>` synchronized.
