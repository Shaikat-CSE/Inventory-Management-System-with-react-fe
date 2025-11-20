import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import apiService from '../services/api';

interface StoreInfo {
  id: number | null;
  name: string | null;
}

interface StoreContextType {
  store: StoreInfo;
  setStore: (store: StoreInfo) => void;
  clearStore: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [store, setStoreState] = useState<StoreInfo>({ id: null, name: null });

  useEffect(() => {
    const id = localStorage.getItem('store_id');
    const name = localStorage.getItem('store_name');
    if (id) setStoreState({ id: Number(id), name: name || null });
  }, []);

  const setStore = (next: StoreInfo) => {
    const previousStoreId = store.id;
    setStoreState(next);
    if (next.id) localStorage.setItem('store_id', String(next.id));
    else localStorage.removeItem('store_id');
    if (next.name) localStorage.setItem('store_name', next.name);
    else localStorage.removeItem('store_name');
    
    // Clear API cache when store changes
    if (previousStoreId !== next.id) {
      apiService.clearStoreCache();
    }
  };

  const clearStore = () => setStore({ id: null, name: null });

  return (
    <StoreContext.Provider value={{ store, setStore, clearStore }}>
      {children}
    </StoreContext.Provider>
  );
};
