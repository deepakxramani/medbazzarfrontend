import { useEffect } from 'react';
import { STORE_INFO } from '@/lib/constants';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${STORE_INFO.name}` : `${STORE_INFO.name} — Online Pharmacy & Healthcare Store`;
  }, [title]);
}
