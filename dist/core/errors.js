export class McpWordError extends Error {
    code;
    details;
    constructor(message, code = 'INTERNAL_ERROR', details) {
        super(message);
        this.name = 'McpWordError';
        this.code = code;
        this.details = details;
    }
}
export class ValidationError extends McpWordError {
    constructor(message, details) {
        super(message, 'INVALID_INPUT', details);
        this.name = 'ValidationError';
    }
}
export class SecurityError extends McpWordError {
    constructor(message, details) {
        super(message, 'SECURITY_VIOLATION', details);
        this.name = 'SecurityError';
    }
}
export class FileOperationError extends McpWordError {
    constructor(message, details) {
        super(message, 'FILE_OPERATION_FAILED', details);
        this.name = 'FileOperationError';
    }
}
export class OoxmlError extends McpWordError {
    constructor(message, details) {
        super(message, 'OOXML_ERROR', details);
        this.name = 'OoxmlError';
    }
}
export class TemplateError extends McpWordError {
    constructor(message, details) {
        super(message, 'TEMPLATE_ERROR', details);
        this.name = 'TemplateError';
    }
}
export class RenderError extends McpWordError {
    constructor(message, details) {
        super(message, 'RENDER_ERROR', details);
        this.name = 'RenderError';
    }
}
//# sourceMappingURL=errors.js.map