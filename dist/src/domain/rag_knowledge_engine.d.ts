/**
 * RAG Knowledge & Reasoning Engine for Arabic Microsoft Word (mcp-arabic-ms-word)
 *
 * Provides structured semantic retrieval, archetype knowledge, OpenXML BiDi rules,
 * typography constraints, and cognitive execution plans for autonomous document generation.
 */
export interface DocumentArchetypeKnowledge {
    id: string;
    nameAr: string;
    nameEn: string;
    keywords: string[];
    defaultFont: string;
    primaryColorHex: string;
    heading1SizePt: number;
    heading2SizePt: number;
    bodySizePt: number;
    lineSpacing: number;
    structure: {
        hasHeader: boolean;
        headerTemplate?: string;
        hasBasmala: boolean;
        hasMetadataBlock: boolean;
        hasPreamble: boolean;
        sections: Array<{
            title: string;
            level: 1 | 2 | 3;
            description: string;
            sampleContent?: string;
        }>;
        hasTable: boolean;
        tableColumns?: Array<{
            header: string;
            widthPercent: number;
        }>;
        hasSignoff: boolean;
        hasFooter: boolean;
        footerTemplate?: string;
    };
    openXmlRules: {
        headingKeepNext: boolean;
        headingPhysicalRight: boolean;
        bodyBidiJustify: boolean;
        verseKeepLines: boolean;
        isolateEnglish: boolean;
    };
}
export interface RagRetrievalResult {
    query: string;
    matchedArchetype: DocumentArchetypeKnowledge;
    confidenceScore: number;
    reasoningPlan: string[];
    recommendedToolChain: Array<{
        tool: string;
        action: string;
        parametersSummary: string;
    }>;
    typographyRules: {
        fontFamily: string;
        lineSpacing: number;
        direction: 'rtl';
        justification: 'both' | 'kashida';
    };
}
export declare class RAGKnowledgeEngine {
    private static archetypes;
    /**
     * Retrieves semantic archetype knowledge and constructs a step-by-step reasoning plan
     */
    static retrieveContext(query: string): RagRetrievalResult;
    static getAllArchetypes(): DocumentArchetypeKnowledge[];
}
//# sourceMappingURL=rag_knowledge_engine.d.ts.map