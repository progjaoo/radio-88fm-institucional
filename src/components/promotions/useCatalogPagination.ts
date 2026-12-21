import { useRef } from 'react';
import { useSearchParams } from 'react-router';
import { journeyPage } from './journey-format';

// Six items in every viewport keeps the current record and URL stable on resize.
export const CATALOG_BATCH_SIZE = 12;
export function useCatalogPagination() {
  const [search] = useSearchParams();
  const page = journeyPage(search);
  const size = 6;
  const resizeFocus = useRef<{ index: number; page: number } | null>(null);
  const offset = (page - 1) * size;
  return { page, size, resizeFocus, batchPage: Math.floor(offset / CATALOG_BATCH_SIZE) + 1, batchOffset: offset % CATALOG_BATCH_SIZE };
}
