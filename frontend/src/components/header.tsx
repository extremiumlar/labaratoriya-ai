import { Atom, FlaskConical, Menu, Trophy, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "../lib/cn";
import { useUiStore } from "../store/ui-store";

const navItems = [
  { to: "/", label: "Bosh sahifa", icon: Atom },
  { to: "/labs", label: "Laboratoriyalar", icon: FlaskConical },
  { to: "/rankings", label: "Reyting", icon: Trophy },
];

export function Header() {
  const navOpen = useUiStore((s) => s.navOpen);
  const setNavOpen = useUiStore((s) => s.setNavOpen);
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#071124]/80 backdrop-blur">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-white md:text-base">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
            ⚡
          </span>
          Labaratoriya-AI.uz
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                  isActive ? "bg-indigo-500/20 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="hidden rounded-lg border border-white/10 px-2 py-1 text-xs text-slate-200 md:inline-flex"
            onClick={toggleTheme}
          >
            {theme === "dark" ? "Kunduzgi" : "Tungi"}
          </button>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-100 md:hidden"
            onClick={() => setNavOpen(!navOpen)}
            aria-label="Menyuni ochish"
          >
            {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {navOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-white/10 bg-[#09162d] md:hidden"
        >
          <div className="container-shell py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setNavOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
