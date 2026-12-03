
"use client";

import { useState } from "react";

type CheckResult = {
  amount: number;
  actual_class: number;
  prediction: number;
  result: string;
  probability: number;
  threshold: number;
};

export default function Home() {
  const [data, setData] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkTransaction() {
    setLoading(true);
    setError("");
    setData(null);

    try {
      const sampleResponse = await fetch("http://127.0.0.1:8000/sample");

      if (!sampleResponse.ok) {
        throw new Error("Транзакцияны алу мүмкін болмады");
      }

      const sample = await sampleResponse.json();

      const predictResponse = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ features: sample.features })
      });

      if (!predictResponse.ok) {
        throw new Error("Модельмен байланыс орнатылмады");
      }

      const prediction = await predictResponse.json();

      setData({
        amount: sample.amount,
        actual_class: sample.actual_class,
        ...prediction
      });
    } catch {
      setError("Қате! Backend серверінің жұмыс істеп тұрғанын тексеріңіз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-[#0c1423] p-6 lg:block">
        <h1 className="text-2xl font-bold text-cyan-400">FRAUD GUARD</h1>
        <p className="mt-1 text-xs text-slate-500">ЖАСАНДЫ ИНТЕЛЛЕКТ ЖҮЙЕСІ</p>

        <nav className="mt-12 space-y-3">
          {["Басты бет", "Транзакцияны тексеру", "Модель нәтижелері", "SHAP талдауы", "Баптаулар"].map((item, i) => (
            <div key={item} className={`rounded-lg p-3 text-sm ${i === 0 ? "bg-cyan-500/10 text-cyan-400" : "text-slate-400"}`}>
              {item}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-8 text-xs text-slate-500">
          FRAUD GUARD AI v1.0
        </div>
      </aside>

      <section className="p-5 lg:ml-64 lg:p-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">ҚАУІПСІЗДІК ЖҮЙЕСІ / БАСТЫ БЕТ</p>
            <h2 className="mt-2 text-3xl font-bold">Басқару тақтасы</h2>
          </div>

          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">
            ● ЖҮЙЕ ЖҰМЫС ІСТЕП ТҰР
          </div>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Жалпы транзакциялар", "284 807", "Бастапқы деректер саны"],
            ["Алаяқтық транзакциялар", "473", "Тазартудан кейін"],
            ["ROC-AUC", "96.64%", "XGBoost нәтижесі"],
            ["Белсенді модель", "XGBoost", "Негізгі ML моделі"]
          ].map(([title, value, desc]) => (
            <div key={title} className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
              <p className="text-sm text-slate-400">{title}</p>
              <h3 className="mt-3 text-2xl font-bold">{value}</h3>
              <p className="mt-2 text-xs text-slate-500">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6 xl:col-span-2">
            <h3 className="text-lg font-semibold">Транзакцияны тексеру</h3>
            <p className="mt-1 text-sm text-slate-400">
              Датасеттен нақты тест транзакциясын таңдап, XGBoost арқылы тексеріңіз
            </p>

            <button
              onClick={checkTransaction}
              disabled={loading}
              className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              {loading ? "Тексерілуде..." : "Транзакцияны тексеру"}
            </button>

            {error && (
              <p className="mt-5 text-sm text-red-400">{error}</p>
            )}

            {data && (
              <div className="mt-6 rounded-xl border border-slate-700 bg-[#080d18] p-5">
                <h4 className="text-lg font-semibold">Тексеру нәтижесі</h4>

                <p className={`mt-4 text-2xl font-bold ${data.prediction ? "text-red-400" : "text-emerald-400"}`}>
                  {data.result}
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-400">Транзакция сомасы</p>
                    <p className="mt-1 text-xl">{data.amount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Алаяқтық ықтималдығы</p>
                    <p className="mt-1 text-xl text-cyan-400">{data.probability}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Нақты санаты</p>
                    <p className="mt-1">{data.actual_class === 1 ? "Алаяқтық" : "Қалыпты"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Threshold</p>
                    <p className="mt-1">{data.threshold}</p>
                  </div>
                </div>

                <p className="mt-5 border-t border-slate-700 pt-4 text-sm text-slate-400">
                  {data.prediction === data.actual_class
                    ? "Модельдің болжамы нақты нәтижемен сәйкес келді."
                    : "Модельдің болжамы нақты нәтижемен сәйкес келмеді."}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-6">
            <h3 className="text-lg font-semibold">Модель жағдайы</h3>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm text-slate-400">XGBoost</span>
              <span className="text-xs text-emerald-400">ДАЙЫН</span>
            </div>

            <div className="mt-4 h-2 rounded-full bg-slate-800">
              <div className="h-2 w-full rounded-full bg-cyan-400" />
            </div>

            <p className="mt-6 text-sm text-slate-400">Threshold мәні</p>
            <p className="mt-1 text-3xl font-bold text-cyan-400">0.9868</p>

            <p className="mt-5 text-xs text-slate-500">
              Модель Credit Card Fraud Detection деректерінде оқытылды.
            </p>
          </div>
        </div>

        <footer className="mt-10 border-t border-slate-800 pt-5 text-xs text-slate-500">
          FRAUD GUARD AI © 2026 | Алаяқтықты анықтау жүйесі
        </footer>
      </section>
    </main>
  );
}
