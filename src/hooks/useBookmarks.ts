import { useState, useEffect, useCallback } from 'react';
import type { BookmarkItem } from '../types/domain';

const STORAGE_KEY = 'openature_bookmarks_v1';

function readStorage(): BookmarkItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  // Start empty so pre-rendered HTML and the first client render match (hydration),
  // then load saved bookmarks from localStorage after mount.
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setBookmarks(readStorage());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota issues in restricted iframes
    }
  }, [bookmarks, loaded]);

  const isBookmarked = useCallback(
    (type: BookmarkItem['type'], slug: string) =>
      bookmarks.some((b) => b.type === type && b.slug === slug),
    [bookmarks]
  );

  const toggleBookmark = useCallback((item: Omit<BookmarkItem, 'savedAt'>) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.type === item.type && b.slug === item.slug);
      if (exists) {
        return prev.filter((b) => !(b.type === item.type && b.slug === item.slug));
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
  }, []);

  return { bookmarks, isBookmarked, toggleBookmark, clearBookmarks };
}
