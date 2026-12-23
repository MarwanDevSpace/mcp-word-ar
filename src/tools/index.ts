import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerStage1Tools } from './stage1_plan_inspect.js';
import { registerStage2Tools } from './stage2_create_compose.js';
import { registerStage3Tools } from './stage3_author_inplace.js';
import { registerStage4Tools } from './stage4_linguistics_templates.js';
import { registerStage5Tools } from './stage5_ooxml_surgery.js';
import { registerStage6Tools } from './stage6_visual_qa.js';

/**
 * Registers all 16 mcp-word-ar tools in strict 6-stage sequential pipeline order:
 * Stage 1: Plan & Inspect (word_plan_document, word_inspect_document, word_extract_markdown)
 * Stage 2: Create & Compose (word_create_document, word_compose_document)
 * Stage 3: Author In-Place (word_append_content, word_add_table, word_add_image, word_configure_chrome, word_add_footnote)
 * Stage 4: Linguistics & Templates (word_repair_arabic_text, word_find_replace, word_fill_template)
 * Stage 5: OpenXML & BiDi Surgery (word_enforce_bidi, word_xml_surgery)
 * Stage 6: Visual QA Gate (word_audit_and_render)
 */
export function registerAllWordTools(server: McpServer): void {
  registerStage1Tools(server);
  registerStage2Tools(server);
  registerStage3Tools(server);
  registerStage4Tools(server);
  registerStage5Tools(server);
  registerStage6Tools(server);
}
