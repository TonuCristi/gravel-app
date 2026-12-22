import { HttpErrorResponse } from '@angular/common/http';

export function getErrorMessage(error: unknown): string {
  const fallback = 'Something went wrong!';

  if (error instanceof HttpErrorResponse) {
    return error.error.message ?? fallback;
  }

  return fallback;
}
