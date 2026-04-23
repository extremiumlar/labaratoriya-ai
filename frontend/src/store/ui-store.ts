import { create } from "zustand";
import { persist } from "zustand/middleware";

type ThemeMode = "dark" | "light";

interface UiState {
  theme: ThemeMode;
  navOpen: boolean;
  toggleTheme: () => void;
  setNavOpen: (value: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      navOpen: false,
      toggleTheme: () => set({ theme: get().theme === "dark" ? "light" : "dark" }),
      setNavOpen: (value) => set({ navOpen: value }),
    }),
    { name: "labaratoriya-ai-ui" },
  ),
);
