
import Sidebar from "./components/Sidebar";

const statistics = [
  {
    title: "Жалпы транзакциялар",
    value: "283 726",
    description: "Тазартылған деректер саны",
    icon: "database",
  },
  {
    title: "Алаяқтық транзакциялар",
    value: "473",
    description: "Датасеттегі Fraud жағдайлары",
    icon: "alert",
  },
  {
    title: "XGBoost Precision",
    value: "98.55%",
    description: "Тест деректеріндегі нәтиже",
    icon: "target",
  },
  {
    title: "Қолданылатын модель",
    value: "XGBoost",
    description: "Негізгі Machine Learning моделі",
    icon: "cpu",
  },
];

function StatIcon({ type }: { type: string }) {
  if (type === "database") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>
    );
  }

  if (type === "alert") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
        <path d="m12 3 9 16H3L12 3Z" />
        <path d="M12 9v4M12 16h.01" />
      </svg>
    );
  }

  if (type === "target") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8faf8] text-[#202b24]">
      <Sidebar active="home" />

      <section className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e5ebe6] bg-white/95 px-5 py-4 backdrop-blur-md lg:px-10">
          <div>
            <p className="text-[10px] font-medium tracking-wider text-[#89958d]">
              FRAUD GUARD AI / DASHBOARD
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#202b24]">
              Басқару тақтасы
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#dce9df] bg-[#f2f7f3] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-[#26834f]" />
            <span className="text-[11px] font-semibold text-[#286447]">
              Жүйе белсенді
            </span>
          </div>
        </header>

        <div className="p-5 lg:p-10">
          <section className="mb-9">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="text-sm font-semibold text-[#286447]">
                  MACHINE LEARNING PROJECT
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202b24] lg:text-4xl">
                  FRAUD GUARD AI
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#78857d]">
                  Банк карталары бойынша транзакцияларды талдап, ықтимал
                  алаяқтық операцияларды анықтауға арналған интеллектуалды
                  жүйе.
                </p>
              </div>

              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#174d38] text-white shadow-lg shadow-[#174d38]/10">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-11 w-11">
                  <path d="M12 2.8 20 6v5.2c0 5.3-3.5 8.7-8 10.5-4.5-1.8-8-5.2-8-10.5V6l8-3.2Z" />
                  <path d="m8.5 12 2.3 2.3 4.8-5" />
                </svg>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#202b24]">
                Жүйенің негізгі көрсеткіштері
              </h2>
              <p className="mt-1 text-xs text-[#89958d]">
                Датасет және модельдің тест нәтижелері
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statistics.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#e5ebe6] bg-white p-5 shadow-[0_2px_12px_rgba(20,50,30,0.03)] transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#78857d]">
                      {item.title}
                    </p>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ef] text-[#286447]">
                      <StatIcon type={item.icon} />
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#174d38]">
                    {item.value}
                  </h3>
                  <p className="mt-2 text-[11px] text-[#99a39c]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-9 grid gap-5 xl:grid-cols-3">
            <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6 xl:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#286447]">
                PROJECT OVERVIEW
              </p>
              <h2 className="mt-3 text-xl font-bold text-[#202b24]">
                Жоба мақсаты
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#78857d]">
                Қаржылық операциялар арасында кездесетін алаяқтық әрекеттерді
                Machine Learning алгоритмдері арқылы анықтау. Жүйе транзакция
                белгілерін талдап, оның қалыпты немесе алаяқтық болуы
                ықтималдығын есептейді.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f5f8f5] p-4">
                  <p className="text-xs font-semibold text-[#286447]">
                    Деректер жиынтығы
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#26352b]">
                    Credit Card Fraud Detection
                  </p>
                  <p className="mt-1 text-xs text-[#89958d]">
                    30 белгі және Class нысаналы айнымалысы
                  </p>
                </div>

                <div className="rounded-xl bg-[#f5f8f5] p-4">
                  <p className="text-xs font-semibold text-[#286447]">
                    Негізгі алгоритм
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#26352b]">
                    XGBoost Classifier
                  </p>
                  <p className="mt-1 text-xs text-[#89958d]">
                    Алаяқтықты бинарлық жіктеу
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#286447]">
                MODEL STATUS
              </p>
              <h2 className="mt-3 text-xl font-bold text-[#202b24]">
                XGBoost моделі
              </h2>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#34443a]">
                  Модель күйі
                </span>
                <span className="rounded-full bg-[#e5f2e9] px-3 py-1 text-[10px] font-bold text-[#21623d]">
                  ДАЙЫН
                </span>
              </div>

              <div className="mt-4 border-t border-[#e9eee9] pt-5">
                <p className="text-xs text-[#89958d]">Precision</p>
                <p className="mt-1 text-2xl font-bold text-[#174d38]">
                  98.55%
                </p>
              </div>

              <div className="mt-5">
                <p className="text-xs text-[#89958d]">F1-score</p>
                <p className="mt-1 text-2xl font-bold text-[#174d38]">
                  82.93%
                </p>
              </div>

              <div className="mt-5">
                <p className="text-xs text-[#89958d]">Threshold</p>
                <p className="mt-1 text-2xl font-bold text-[#174d38]">
                  0.9868
                </p>
              </div>
            </div>
          </section>

          <section className="mt-9 rounded-2xl border border-[#e5ebe6] bg-white p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#286447]">
                  DEVELOPMENT TEAM
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#202b24]">
                  Жоба авторлары
                </h2>
                <p className="mt-2 text-sm text-[#78857d]">
                  FRAUD GUARD AI жобасын әзірлеуші студенттер
                </p>
              </div>

              <div className="rounded-xl bg-[#edf4ef] p-3 text-[#286447]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-7 w-7">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20c0-3.5 2.8-6 6.5-6s6.5 2.5 6.5 6M16 5.5a3.5 3.5 0 0 1 0 6.8M17 14c2.7.5 4.5 2.5 4.5 5" />
                </svg>
              </div>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="flex items-center gap-4 rounded-xl border border-[#e5ebe6] p-5 transition hover:border-[#b9d2c1] hover:bg-[#fbfdfb]">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf4ef] text-[#286447]">
                  <UserIcon />
                </div>
                <div>
                  <p className="text-sm font-bold leading-6 text-[#26352b]">
                    Зейнелқабденов Ералы Дастанұлы
                  </p>
                  <p className="mt-1 text-xs text-[#89958d]">
                    Студент · Жоба құрастырушы
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-[#e5ebe6] p-5 transition hover:border-[#b9d2c1] hover:bg-[#fbfdfb]">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf4ef] text-[#286447]">
                  <UserIcon />
                </div>
                <div>
                  <p className="text-sm font-bold leading-6 text-[#26352b]">
                    Кенхан Расұл Ғалымжанұлы
                  </p>
                  <p className="mt-1 text-xs text-[#89958d]">
                    Студент · Жоба құрастырушы
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-[#e5ebe6] p-5 transition hover:border-[#b9d2c1] hover:bg-[#fbfdfb]">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf4ef] text-[#286447]">
                  <UserIcon />
                </div>
                <div>
                  <p className="text-sm font-bold leading-6 text-[#26352b]">
                    Жалғасов Нұрбек
                  </p>
                  <p className="mt-1 text-xs text-[#89958d]">
                    Студент · Жоба құрастырушы
                  </p>
                </div>
              </div>
            </div>
          </section>

          <footer className="mt-10 border-t border-[#e5ebe6] py-6 text-center">
            <p className="text-xs text-[#99a39c]">
              FRAUD GUARD AI © 2026. Барлық құқықтар қорғалған.
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
