/** An error whose message is safe to show to the client. Anything else is reported as a plain 500. */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
