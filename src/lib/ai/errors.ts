export type AiErrorCode = 'NO_KEY' | 'INVALID_JSON' | 'IMAGE_FAILED' | 'UPSTREAM';

export class AiError extends Error {
  constructor(
    public code: AiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'AiError';
  }
}
