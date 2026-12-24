import fs from 'node:fs';
import path from 'node:path';
import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getConfig, getPackageRoot } from '../config/index.js';
import { DOCUMENT_ARCHETYPES } from '../design/archetypes.js';
import { CORPUS_BENCHMARKS } from '../design/corpus_benchmarks.js';
import { DISCIPLINE_REGISTERS } from '../design/discipline_registers.js';
import { listThemes } from '../design/themes.js';
import { ARABIC_FONT_REGISTRY, PAGE_SIZES_DXA } from '../design/typography.js';

function scanWorkspaceDocuments(rootDir: string): Array<{ name: string; relativePath: string; sizeBytes: number; modifiedAt: string }> {
  const results: Array<{ name: string; relativePath: string; sizeBytes: number; modifiedAt: string }> = [];
  const skipDirs = new Set(['node_modules', 'dist', '.git', '.tmp']);

  const walk = (dir: string, depth: number) => {
    if (depth > 4 || !fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!skipDirs.has(entry.name) && !entry.name.startsWith('.')) {
          walk(full, depth + 1);
        }
      } else if (entry.isFile() && /\.(docx|pdf)$/i.test(entry.name) && !entry.name.startsWith('~$')) {
        const stats = fs.statSync(full);
        results.push({
          name: entry.name,
          relativePath: path.relative(rootDir, full).replace(/\\/g, '/'),
          sizeBytes: stats.size,
          modifiedAt: stats.mtime.toISOString(),
        });
      }
    }
  };

  walk(rootDir, 0);
  return results;
}

function loadBundledSkills(): Array<{ name: string; path: string; references: string[]; scripts: string[]; content: string }> {
  const skillsRoot = path.join(getPackageRoot(), '.agents', 'skills');
  if (!fs.existsSync(skillsRoot)) return [];

  const skills: Array<{ name: string; path: string; references: string[]; scripts: string[]; content: string }> = [];
  for (const entry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillDir = path.join(skillsRoot, entry.name);
    const skillMd = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillMd)) continue;

    const refsDir = path.join(skillDir, 'references');
    const scriptsDir = path.join(skillDir, 'scripts');

    skills.push({
      name: entry.name,
      path: `.agents/skills/${entry.name}/SKILL.md`,
      references: fs.existsSync(refsDir)
        ? fs.readdirSync(refsDir).map((f) => `.agents/skills/${entry.name}/references/${f}`)
        : [],
      scripts: fs.existsSync(scriptsDir)
        ? fs.readdirSync(scriptsDir).map((f) => `.agents/skills/${entry.name}/scripts/${f}`)
        : [],
      content: fs.readFileSync(skillMd, 'utf8'),
    });
  }
  return skills;
}

export function registerAllWordResources(server: McpServer): void {
  // 1. Master Charter Word.md
  server.registerResource(
    'master-word-charter',
    'word://master/Word.md',
    {
      title: 'Word.md — Master Operating Charter & Tool Routing Link',
      description: 'Authoritative bilingual operating charter (Word.md) unifying all 17 mcp-word-ar v2.3.0 tools, 10 WCAG-hardened themes, real theme1.xml, compatibilityMode="15", TOC1-3 styles, 4 table aesthetics, dual-sided tab-stopped chrome, Python Visual Studio, Nano Banana art direction, and visual QA workflow.',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const charterPath = path.join(getPackageRoot(), 'Word.md');
      const text = fs.existsSync(charterPath)
        ? fs.readFileSync(charterPath, 'utf8')
        : '# Word.md not found in package root.';
      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text }],
      };
    }
  );

  // 2. Live Workspace Documents Catalog
  server.registerResource(
    'workspace-documents',
    'word://workspace/documents',
    {
      title: 'Workspace Word & PDF Documents Catalog',
      description: 'Live JSON inventory of .docx and .pdf files inside the active WORKSPACE_ROOT.',
      mimeType: 'application/json',
    },
    async (uri) => {
      const config = getConfig();
      const docs = scanWorkspaceDocuments(config.workspaceRoot);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                workspaceRoot: config.workspaceRoot,
                count: docs.length,
                documents: docs,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 3. Page Design Themes, Fonts & Page Sizes
  server.registerResource(
    'design-themes-and-palettes',
    'word://design/themes-and-palettes',
    {
      title: 'Publication-Grade Arabic Page Design System (10 Themes, Fonts & Geometry)',
      description: 'All 10 editorial WCAG-hardened page design themes (including malzama_modern, journal_springer_ar, consulting_mckinsey, heritage_manuscript), curated palettes, installed-safe Arabic-Latin font pairings, typographic scales, and exact ECMA-376 page dimensions.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              themes: listThemes(),
              arabicFonts: ARABIC_FONT_REGISTRY,
              pageSizes: PAGE_SIZES_DXA,
            },
            null,
            2
          ),
        },
      ],
    })
  );

  // 4. Document Archetypes Blueprints
  server.registerResource(
    'design-archetypes',
    'word://design/archetypes',
    {
      title: 'Arabic & Bilingual Document Archetypes (9 Blueprints)',
      description: 'Structural blueprints, writing registers, cover layout variants, margin conventions, and section hierarchies for 9 Arabic & bilingual document genres (including study_malzama).',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              count: DOCUMENT_ARCHETYPES.length,
              archetypes: DOCUMENT_ARCHETYPES,
            },
            null,
            2
          ),
        },
      ],
    })
  );

  // 5. ECMA-376 OpenXML Arabic/BiDi Engineering Spec
  server.registerResource(
    'ooxml-arabic-bidi-spec',
    'word://ooxml/arabic-bidi-spec',
    {
      title: 'ECMA-376 OpenXML Arabic & BiDi Engineering Specification',
      description: 'Verified OOXML rules for Arabic RTL documents: pPr/rPr element ordering, start vs right heading BiDi behavior, Complex Script w:cs/w:szCs/w:lang, RTL footnote separator, and table bidiVisual.',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const refPath = path.join(getPackageRoot(), '.agents', 'skills', 'ooxml-bidi-engineering', 'references', 'ecma376-arabic-ooxml.md');
      const text = fs.existsSync(refPath)
        ? fs.readFileSync(refPath, 'utf8')
        : 'ECMA-376 reference document not found.';
      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text }],
      };
    }
  );

  // 6. Bundled Deeply Learned Skills Catalog
  server.registerResource(
    'skills-catalog',
    'word://skills/catalog',
    {
      title: 'Deeply Learned Skills Catalog (mcp-word-ar)',
      description: 'Index and full instructions of all bundled deeply learned skills, references, and verification scripts.',
      mimeType: 'application/json',
    },
    async (uri) => {
      const skills = loadBundledSkills();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify({ count: skills.length, skills }, null, 2),
          },
        ],
      };
    }
  );

  // 7. 12-Discipline Multilingual Eloquence Registers
  server.registerResource(
    'discipline-registers',
    'word://linguistics/discipline-registers',
    {
      title: '12-Discipline Multilingual Eloquence & Palette Harmony Registers',
      description: 'Specialized Arabic, English, French/European, and bilingual eloquence rules, forbidden AI clichés, numeral conventions, WCAG-safe color harmonies, and recommended OOXML/Python visual elements across 12 academic and professional disciplines.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              count: DISCIPLINE_REGISTERS.length,
              disciplines: DISCIPLINE_REGISTERS,
            },
            null,
            2
          ),
        },
      ],
    })
  );

  // 8. Empirical Reference Corpus Benchmarks (178 Real-World Assets)
  server.registerResource(
    'corpus-benchmarks',
    'word://design/corpus-benchmarks',
    {
      title: 'Empirical Word Design Benchmarks (178 Real-World Reference Assets)',
      description: 'Distilled typography, margin, table aesthetic, theme1.xml, compatibilityMode, TOC1-3, and Arabic skill consensus metrics analyzed from 116 validated .docx/.dotx files, 40 official Microsoft Office .thmx themes, and 22 Arabic Word skill notes.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(CORPUS_BENCHMARKS, null, 2),
        },
      ],
    })
  );
}
