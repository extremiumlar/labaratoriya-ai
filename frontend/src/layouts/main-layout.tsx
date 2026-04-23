import { Outlet } from "react-router-dom";
import { Footer } from "../components/footer";
import { Header } from "../components/header";
import { useUiStore } from "../store/ui-store";
import { useEffect } from "react";

export function MainLayout() {
  const theme = useUiStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", theme === "light");
  }, [theme]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container-shell py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
