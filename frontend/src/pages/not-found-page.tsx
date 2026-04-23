import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="glass-card rounded-2xl p-8 text-center">
      <p className="text-sm text-slate-400">404</p>
      <h1 className="mt-2 text-2xl font-bold text-white">Sahifa topilmadi</h1>
      <p className="mt-2 text-slate-300">Manzil noto'g'ri yoki sahifa ko'chirilgan bo'lishi mumkin.</p>
      <Link to="/" className="mt-5 inline-flex rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
