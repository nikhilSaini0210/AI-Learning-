export class ApiError extends Error {
  public code?: string;
  public details?: unknown;
  public status?: number;

  constructor(
    message: string,
    code?: string,
    details?: unknown,
    status?: number
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.details = details;
    this.status = status;
  }
}
