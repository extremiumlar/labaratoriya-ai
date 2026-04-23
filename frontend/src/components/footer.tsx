export function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 bg-[#060f1f] py-8">
      <div className="container-shell grid gap-6 md:grid-cols-3">
        <div>
          <p className="text-sm font-semibold text-white">Labaratoriya-AI.uz</p>
          <p className="mt-2 text-sm text-slate-400">
            Fizika, kimyo va biologiya uchun interaktiv laboratoriya platformasi.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Platforma</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-400">
            <li>AI tahlil</li>
            <li>Shaffof baholash</li>
            <li>Reyting va statistika</li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Aloqa</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-400">
            <li>info@labaratoriya-ai.uz</li>
            <li>+998 XX XXX XX XX</li>
            <li>Telegram: @labaratoriya_ai</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
