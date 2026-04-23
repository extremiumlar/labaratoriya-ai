import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from "recharts";

const progress = [
  { week: "1-hafta", score: 54 },
  { week: "2-hafta", score: 61 },
  { week: "3-hafta", score: 73 },
  { week: "4-hafta", score: 82 },
  { week: "5-hafta", score: 88 },
];

export function RankingsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white md:text-3xl">Reyting va statistika</h1>
        <p className="mt-2 text-slate-300">
          O'quvchining shaxsiy o'sishi hamda guruh/sinf kesimidagi natijalar bir joyda.
        </p>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        <article className="glass-card rounded-xl p-5">
          <p className="text-xs text-slate-400">Guruhdagi o‘rin</p>
          <p className="mt-2 text-3xl font-bold text-white">#3</p>
        </article>
        <article className="glass-card rounded-xl p-5">
          <p className="text-xs text-slate-400">O‘rtacha ball</p>
          <p className="mt-2 text-3xl font-bold text-white">84%</p>
        </article>
        <article className="glass-card rounded-xl p-5">
          <p className="text-xs text-slate-400">Topshirilgan ishlar</p>
          <p className="mt-2 text-3xl font-bold text-white">12</p>
        </article>
      </section>

      <div className="glass-card rounded-xl p-5">
        <h2 className="text-lg font-semibold text-white">Haftalik progress</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={progress}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" stroke="#9ca3af" />
              <Tooltip />
              <Area type="monotone" dataKey="score" stroke="#818cf8" fill="url(#scoreGradient)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
