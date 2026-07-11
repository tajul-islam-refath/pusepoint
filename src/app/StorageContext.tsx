/**
 * Pausepoint storage context.
 * Provides a single StoragePort to the tree. On a real device this is SQLite;
 * in environments without the native driver (tests) it falls back to in-memory.
 */

import React, {createContext, useContext, useEffect, useState} from 'react';
import {StoragePort, InMemoryStorage, SqliteStorage} from '../core/storage/localDb';

let singleton: StoragePort | null = null;

export function getStorage(): StoragePort {
  if (singleton) return singleton;
  try {
    (require as any).resolve('react-native-quick-sqlite');
    singleton = new SqliteStorage();
  } catch {
    singleton = new InMemoryStorage();
  }
  return singleton;
}

const StorageContext = createContext<StoragePort | null>(null);

export function StorageProvider({children}: {children: React.ReactNode}) {
  const [storage] = useState<StoragePort>(() => getStorage());
  useEffect(() => {
    storage.init().catch(e => console.warn('storage init failed', e));
  }, [storage]);
  return (
    <StorageContext.Provider value={storage}>{children}</StorageContext.Provider>
  );
}

export function useStorage(): StoragePort {
  const ctx = useContext(StorageContext);
  if (!ctx) throw new Error('useStorage must be used within <StorageProvider>');
  return ctx;
}
