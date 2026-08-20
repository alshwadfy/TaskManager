export interface SpringPage<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface PageState<T> {
  items: T[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
}

export const DEFAULT_PAGE_SIZE = 8;
export const DEFAULT_TASK_PAGE_SIZE = 10;

export function emptyPage<T>(size: number): PageState<T> {
  return {
    items: [],
    page: 0,
    size,
    totalPages: 0,
    totalElements: 0,
  };
}

export function parsePage<T>(data: SpringPage<T> | T[], fallbackSize: number): PageState<T> {
  if (Array.isArray(data)) {
    return {
      items: data,
      page: 0,
      size: fallbackSize,
      totalPages: 1,
      totalElements: data.length,
    };
  }

  return {
    items: data.content ?? [],
    page: data.number ?? 0,
    size: data.size ?? fallbackSize,
    totalPages: data.totalPages ?? 0,
    totalElements: data.totalElements ?? 0,
  };
}
