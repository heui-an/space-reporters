import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { defaultContent } from '../data/defaultContent';

const DRAFT_KEY = 'space-reporters-draft';
const PUBLISHED_KEY = 'space-reporters-published';
const CHANNEL_NAME = 'space-reporters-sync';

function mergeDeep(base, override) {
  const result = { ...base };
  for (const key of Object.keys(override)) {
    if (
      override[key] !== null &&
      typeof override[key] === 'object' &&
      !Array.isArray(override[key]) &&
      base[key] !== null &&
      typeof base[key] === 'object' &&
      !Array.isArray(base[key])
    ) {
      result[key] = mergeDeep(base[key], override[key]);
    } else {
      result[key] = override[key];
    }
  }
  return result;
}

function loadFromStorage(key) {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return mergeDeep(defaultContent, JSON.parse(stored));
  } catch { /* ignore */ }
  return defaultContent;
}

function saveToStorage(key, content) {
  try {
    localStorage.setItem(key, JSON.stringify(content));
  } catch (e) {
    console.warn('localStorage 저장 실패:', e.message);
  }
}

const ContentStoreContext = createContext(null);
const ActiveContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [draft, setDraft] = useState(() => loadFromStorage(DRAFT_KEY));
  const [published, setPublished] = useState(() => loadFromStorage(PUBLISHED_KEY));
  const [isPublished, setIsPublished] = useState(() => !!localStorage.getItem(PUBLISHED_KEY));
  const channelRef = useRef(null);

  useEffect(() => {
    channelRef.current = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current.onmessage = (event) => {
      if (event.data.type === 'DRAFT_UPDATE') {
        setDraft(event.data.content);
      } else if (event.data.type === 'PUBLISHED_UPDATE') {
        setPublished(event.data.content);
        setIsPublished(true);
      }
    };
    return () => channelRef.current?.close();
  }, []);

  const updateDraft = useCallback((newContent) => {
    setDraft(newContent);
    saveToStorage(DRAFT_KEY, newContent);
    channelRef.current?.postMessage({ type: 'DRAFT_UPDATE', content: newContent });
  }, []);

  const publish = useCallback((draftContent) => {
    setPublished(draftContent);
    saveToStorage(PUBLISHED_KEY, draftContent);
    setIsPublished(true);
    channelRef.current?.postMessage({ type: 'PUBLISHED_UPDATE', content: draftContent });
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(defaultContent);
    localStorage.removeItem(DRAFT_KEY);
    channelRef.current?.postMessage({ type: 'DRAFT_UPDATE', content: defaultContent });
  }, []);

  return (
    <ContentStoreContext.Provider value={{ draft, published, updateDraft, publish, resetDraft, isPublished }}>
      {children}
    </ContentStoreContext.Provider>
  );
}

export function useContentStore() {
  return useContext(ContentStoreContext);
}

export function useContent() {
  return useContext(ActiveContentContext);
}

export function ActiveContentProvider({ mode, children }) {
  const { draft, published } = useContext(ContentStoreContext);
  const content = mode === 'draft' ? draft : published;
  return (
    <ActiveContentContext.Provider value={{ content }}>
      {children}
    </ActiveContentContext.Provider>
  );
}
