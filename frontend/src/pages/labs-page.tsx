import { useMemo, useState } from "react";

const labs = [
  { title: "DC zanjir: lampani yoqish", subject: "Fizika", status: "Faol prototip", level: "O'rta" },
  { title: "Kislota-ishqor reaksiyasi", subject: "Kimyo", status: "Tez kunda", level: "Oson" },
  { title: "Hujayra kuzatuvi", subject: "Biologiya", status: "Tez kunda", level: "Oson" },
];

export function LabsPage() {
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("Barchasi");

  const filtered = useMemo(
    () =>
      labs.filter((lab) => {
        const bySubject = subject === "Barchasi" || lab.subject === subject;
        const byText = lab.title.toLowerCase().includes(q.toLowerCase());
        return bySubject && byText;
      }),
    [q, subject],
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white md:text-3xl">Laboratoriyalar</h1>
        <p className="mt-2 text-slate-300">Mavzu, fan va holat bo'yicha laboratoriya ishlarini tanlang.</p>
      </header>

      <div className="glass-card rounded-xl p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Laboratoriyani qidirish..."
            className="rounded-lg border border-white/15 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400/60"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-lg border border-white/15 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400/60"
          >
            <option>Barchasi</option>
            <option>Fizika</option>
            <option>Kimyo</option>
            <option>Biologiya</option>
          </select>
          <div className="rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2 text-sm text-slate-300">
            Natija: {filtered.length}
          </div>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {filtered.map((lab) => (
          <article key={lab.title} className="glass-card rounded-xl p-5">
            <p className="text-xs text-indigo-300">{lab.subject}</p>
            <h2 className="mt-2 text-lg font-semibold text-white">{lab.title}</h2>
            <p className="mt-2 text-xs text-slate-300">Daraja: {lab.level}</p>
            <p className="mt-3 inline-flex rounded-lg border border-white/15 px-2 py-1 text-xs text-slate-200">
              {lab.status}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
