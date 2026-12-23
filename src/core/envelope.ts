import { ZodError } from 'zod';
import { McpWordError } from './errors.js';

export type ResultStatus = 'success' | 'partial' | 'blocked' | 'failed';

export interface ArtifactRef {
  label: string;
  uri: string;
  mimeType?: string;
}

export interface StandardResultEnvelope<T extends Record<string, unknown> = Record<string, unknown>> {
  [key: string]: unknown;
  status: ResultStatus;
  summary: string;
  data?: T;
  warnings: string[];
  artifacts?: ArtifactRef[];
  nextActions?: string[];
  errorCode?: string;
}

export function createSuccessEnvelope<T extends Record<string, unknown>>(
  summary: string,
  data: T,
  options: {
    status?: 'success' | 'partial';
    warnings?: string[];
    artifacts?: ArtifactRef[];
    nextActions?: string[];
  } = {}
): StandardResultEnvelope<T> {
  return {
    status: options.status ?? 'success',
    summary,
    data,
    warnings: options.warnings ?? [],
    ...(options.artifacts && options.artifacts.length > 0 ? { artifacts: options.artifacts } : {}),
    ...(options.nextActions && options.nextActions.length > 0 ? { nextActions: options.nextActions } : {}),
  };
}

export function createErrorEnvelope(
  err: unknown,
  context: string,
  nextActions?: string[]
): StandardResultEnvelope<Record<string, unknown>> {
  if (err instanceof ZodError) {
    const details = err.issues
      .map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`)
      .join('; ');
    return {
      status: 'failed',
      summary: `${context}: Validation failed — ${details}`,
      errorCode: 'INVALID_INPUT',
      warnings: err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`),
      nextActions,
    };
  }

  if (err instanceof McpWordError) {
    return {
      status: 'failed',
      summary: `${context}: ${err.message}`,
      errorCode: err.code,
      warnings: [err.message],
      nextActions,
    };
  }

  const msg = err instanceof Error ? err.message : String(err);
  return {
    status: 'failed',
    summary: `${context}: ${msg}`,
    errorCode: 'INTERNAL_ERROR',
    warnings: [msg],
    nextActions,
  };
}

export function toMcpToolResult<T extends Record<string, unknown>>(
  envelope: StandardResultEnvelope<T>
): {
  content: Array<{ type: 'text'; text: string }>;
  structuredContent: StandardResultEnvelope<T>;
  isError?: boolean;
} {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(envelope, null, 2),
      },
    ],
    structuredContent: envelope,
    ...(envelope.status === 'failed' ? { isError: true } : {}),
  };
}
