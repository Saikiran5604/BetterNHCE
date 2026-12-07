"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export function useBookmarks() {
  const { user } = useAuth();
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const latestRef = useRef(bookmarkedIds);
  latestRef.current = bookmarkedIds;

  useEffect(() => {
    if (!user) {
      setBookmarkedIds(new Set());
      return;
    }
    setLoading(true);
    const db = getFirebaseDb();
    getDoc(doc(db, "bookmarks", user.uid))
      .then((snap) => {
        if (snap.exists()) {
          setBookmarkedIds(new Set(snap.data().items || []));
        }
      })
      .catch((err) => console.error("Failed to load bookmarks:", err))
      .finally(() => setLoading(false));
  }, [user]);

  const toggle = useCallback(
    async (contentId: string) => {
      if (!user) return;
      const prev = latestRef.current;
      const next = new Set(prev);
      if (next.has(contentId)) {
        next.delete(contentId);
      } else {
        next.add(contentId);
      }
      setBookmarkedIds(next);
      try {
        await setDoc(doc(getFirebaseDb(), "bookmarks", user.uid), {
          items: Array.from(next),
        });
      } catch (err) {
        console.error("Bookmark error:", err);
        setBookmarkedIds(prev);
      }
    },
    [user],
  );

  const isBookmarked = useCallback(
    (contentId: string) => bookmarkedIds.has(contentId),
    [bookmarkedIds],
  );

  return { bookmarkedIds, toggle, isBookmarked, loading, signedIn: !!user };
}
