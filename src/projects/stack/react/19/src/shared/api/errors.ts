import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

interface ErrorPayload {
  message?: string | string[];
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error && 'data' in error;
}

/** Maps RTK Query / fetch errors to a human-readable message for the UI. */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Что-то пошло не так. Попробуйте ещё раз.',
): string {
  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR') {
      return 'Сервер авторизации недоступен. Проверьте, что backend запущен на порту 3001.';
    }

    if (error.status === 'PARSING_ERROR') {
      return 'Сервер вернул неожиданный ответ.';
    }

    if (error.status === 401) {
      return 'Неверный логин или пароль.';
    }

    if (error.status === 403) {
      return 'Недостаточно прав для этого действия.';
    }

    if (error.status === 429) {
      return 'Слишком много попыток. Подождите минуту и попробуйте снова.';
    }

    const payload = error.data as ErrorPayload | undefined;

    if (payload?.message) {
      return Array.isArray(payload.message) ? payload.message.join(' ') : payload.message;
    }

    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
