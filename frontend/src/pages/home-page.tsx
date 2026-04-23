import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, FlaskConical, Sparkles, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

const features = [
  {
    title: "Interaktiv tajriba",
    text: "Virtual muhitda laboratoriya ishlarini bosqichma-bosqich bajarish.",
    icon: FlaskConical,
  },
  {
    title: "AI tahlil",
    text: "Xulosa va javoblar bo'yicha tushuntirishli avtomatik tahlil.",
    icon: Sparkles,
  },
  {
    title: "Reyting tizimi",
    text: "Shaxsiy o'sish, guruh va sinf kesimidagi natijalarni kuzatish.",
    icon: Trophy,
  },
];

const steps = [
  "Laboratoriyani tanlang",
  "Simulyatsiyada tajribani bajaring",
  "Savollarga javob bering",
  "AI tahlil va natijani oling",
];

const testimonials = [
  {
    quote: "Laboratoriya ishlari ancha tushunarli bo‘ldi, har bir bosqich bo‘yicha feedback olaman.",
    author: "Aziza, 10-sinf",
  },
  {
    quote: "Baholash formulasi shaffofligi sababli o‘quvchilar bilan ishlash osonlashdi.",
    author: "Murod aka, fizika o‘qituvchisi",
  },
  {
    quote: "Interaktiv ko‘rinish va ranking tizimi motivatsiyani sezilarli oshirdi.",
    author: "Shahzod, 9-sinf",
  },
];

export function HomePage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveTestimonial((p) => (p + 1) % testimonials.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-2xl p-6 md:p-10">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="hero-title font-bold text-white"
        >
          Labaratoriya-AI.uz
        </motion.h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          Fanlararo laboratoriya platformasi: fizika, kimyo va biologiya uchun interaktiv tajriba,
          avtomatik baholash va shaxsiy analitika.
        </p>
        <div className="mt-6 badge-pill">
          Prototip: fizika laboratoriyasi faol
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button>
            Boshlash <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline">Demo ko'rish</Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((feature, idx) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card>
              <feature.icon className="h-5 w-5 text-indigo-300" />
              <h2 className="mt-3 text-lg font-semibold text-white">{feature.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{feature.text}</p>
            </Card>
          </motion.div>
        ))}
      </section>

      <section className="glass-card rounded-2xl p-6 md:p-8">
        <h2 className="section-title font-bold text-white">Qanday ishlaydi?</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {steps.map((step, idx) => (
            <Card key={step} className="relative overflow-hidden border border-indigo-300/20 bg-indigo-950/20">
              <div className="absolute -right-2 -top-2 rounded-full bg-indigo-500/30 px-2 py-1 text-xs text-indigo-100">
                {idx + 1}
              </div>
              <p className="text-sm text-slate-200">{step}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 md:p-8">
        <h2 className="section-title font-bold text-white">Foydalanuvchi fikrlari</h2>
        <div className="mt-4 overflow-hidden">
          <motion.div
            key={activeTestimonial}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-white/10 bg-slate-900/50 p-5"
          >
            <p className="text-base italic text-slate-100">“{testimonials[activeTestimonial].quote}”</p>
            <p className="mt-3 text-sm text-slate-400">{testimonials[activeTestimonial].author}</p>
          </motion.div>
          <div className="mt-3 flex items-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveTestimonial(idx)}
                className={`h-2.5 w-2.5 rounded-full ${idx === activeTestimonial ? "bg-indigo-400" : "bg-slate-600"}`}
                aria-label={`Fikr ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-indigo-300/30 bg-gradient-to-r from-indigo-950/60 via-slate-900/60 to-cyan-950/60 p-6 md:p-8">
        <h2 className="section-title font-bold text-white">Bugunoq boshlang</h2>
        <p className="mt-3 max-w-2xl text-slate-200">
          Interaktiv tajriba, AI tahlil va reyting tizimi bilan laboratoriya jarayonini yangi bosqichga olib chiqing.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button>
            Boshlash <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
          <Button variant="outline">Laboratoriyalar katalogi</Button>
        </div>
      </section>
    </div>
  );
}
