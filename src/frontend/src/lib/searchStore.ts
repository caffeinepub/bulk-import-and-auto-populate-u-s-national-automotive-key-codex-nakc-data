import { create } from 'zustand';
import type { KeyBlankType, KeyBrand } from '../backend';

interface SearchState {
  searchTerm: string;
  keyType: KeyBlankType | null;
  brand: KeyBrand | null;
  setSearchTerm: (term: string) => void;
  setKeyType: (type: KeyBlankType | null) => void;
  setBrand: (brand: KeyBrand | null) => void;
  clearFilters: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  searchTerm: '',
  keyType: null,
  brand: null,
  setSearchTerm: (term) => set({ searchTerm: term }),
  setKeyType: (type) => set({ keyType: type }),
  setBrand: (brand) => set({ brand: brand }),
  clearFilters: () => set({ searchTerm: '', keyType: null, brand: null }),
}));
