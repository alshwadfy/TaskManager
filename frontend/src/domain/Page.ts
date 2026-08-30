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

export function parsePage<T>(data: any, fallbackSize: number): PageState<T> {
  if (!data) {
    return emptyPage(fallbackSize);
  }

  if (Array.isArray(data)) {
    return {
      items: data,
      page: 0,
      size: fallbackSize,
      totalPages: 1,
      totalElements: data.length,
    };
  }

  const pageInfo = data.page || data;
  const items = data.content ?? [];
  const size = pageInfo.size ?? fallbackSize;
  const totalElements = pageInfo.totalElements ?? items.length;
  const calculatedPages = size > 0 ? Math.ceil(totalElements / size) : 1;
  const totalPages = pageInfo.totalPages ?? Math.max(1, calculatedPages);

  return {
    items,
    page: pageInfo.number ?? 0,
    size,
    totalPages: Math.max(1, totalPages),
    totalElements,
  };
}
