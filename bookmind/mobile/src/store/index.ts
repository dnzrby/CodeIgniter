import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'bookmind-store' });

const zustandStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => storage.set(name, value),
  removeItem: (name: string) => storage.delete(name),
};

export interface User {
  id: string;
  firebase_uid: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  plan: 'free' | 'premium';
  reading_goal_yearly: number;
  reading_goal_weekly_pages: number;
}

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  isbn?: string;
  cover_url?: string;
  cover_color?: string;
  category: string;
  status: 'okunacak' | 'okunuyor' | 'tamamlandi' | 'yarida_birakildi';
  total_pages?: number;
  current_page: number;
  rating?: number;
  started_at?: string;
  finished_at?: string;
  is_favorite: boolean;
  quote_count?: number;
  note_count?: number;
  created_at: string;
}

interface AppState {
  theme: 'light' | 'dark';
  user: User | null;
  authToken: string | null;
  books: Book[];
  isOnboarded: boolean;

  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setUser: (user: User | null) => void;
  setAuthToken: (token: string | null) => void;
  setBooks: (books: Book[]) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  removeBook: (id: string) => void;
  addBook: (book: Book) => void;
  setOnboarded: (value: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      user: null,
      authToken: null,
      books: [],
      isOnboarded: false,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setUser: (user) => set({ user }),
      setAuthToken: (authToken) => set({ authToken }),
      setBooks: (books) => set({ books }),
      updateBook: (id, updates) =>
        set((s) => ({ books: s.books.map((b) => (b.id === id ? { ...b, ...updates } : b)) })),
      removeBook: (id) => set((s) => ({ books: s.books.filter((b) => b.id !== id) })),
      addBook: (book) => set((s) => ({ books: [book, ...s.books] })),
      setOnboarded: (isOnboarded) => set({ isOnboarded }),
      logout: () => set({ user: null, authToken: null, books: [] }),
    }),
    {
      name: 'bookmind-app-state',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({
        theme: state.theme,
        isOnboarded: state.isOnboarded,
      }),
    }
  )
);
