
import Sidebar from "../components/Sidebar";

const models = [
  {
    name: "Logistic Regression",
    precision: 88.61,
    recall: 73.68,
    f1: 80.46,
    prAuc: 68.65,
    rocAuc: 96.46,
    threshold: "1.0000",
  },
  {
    name: "Random Forest",
    precision: 93.24,
    recall: 72.63,
    f1: 81.66,
    prAuc: 81.13,
    rocAuc: 93.74,
    threshold: "0.4193",
  },
  {
    name: "XGBoost",
    precision: 98.55,
    recall: 71.58,
    f1: 82.93,
    prAuc: 82.56,
    rocAuc: 96.64,
    threshold: "0.9868",
  },
  {
    name: "CatBoost",
    precision: 95.83,
    recall: 72.63,
    f1: 82.63,
    prAuc: 81.29,
    rocAuc: 97.01,
    threshold: "0.9890",
  },
];

const metrics = [
  { label: "Precision", key: "precision" as const, best: "XGBoost" },
  { label: "Recall", key: "recall" as const, best: "Logistic Regression" },
  { label: "F1-score", key: "f1" as const, best: "XGBoost" },
  { label: "PR-AUC", key: "prAuc" as const, best: "XGBoost" },
];

function SectionTitle({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <div className="mb-2 text-sm font-semibold text-emerald-700">
        {number} / FRAUD GUARD AI
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function GraphCard({
  title,
  description,
  src,
  alt,
}: {
  title: string;
  description: string;
  src: string;
  alt: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
      <div className="flex min-h-[230px] items-center justify-center bg-white p-3">
        <img
          src={src}
          alt={alt}
          className="h-auto max-h-[430px] w-full object-contain"
        />
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar active="about" />

      <main className="min-h-screen px-5 py-8 md:ml-64 md:px-10">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-10">
            <div className="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              MACHINE LEARNING PROJECT
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Жоба туралы
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">
              FRAUD GUARD AI — банк транзакцияларындағы ықтимал алаяқтық
              әрекеттерді машиналық оқыту алгоритмдері арқылы анықтауға
              арналған жүйе.
            </p>
          </div>

          {/* Project goal */}
          <section className="mb-12 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <SectionTitle
              number="01"
              title="Жобаның мақсаты"
              description="Жүйенің негізгі міндеті және жұмыс істеу принципі."
            />
            <p className="max-w-4xl text-sm leading-7 text-slate-600">
              Жобаның мақсаты — транзакция деректерін талдау арқылы
              алаяқтық операцияларды автоматты түрде анықтау. Жүйе
              транзакцияның белгілерін XGBoost моделіне береді. Модель
              алаяқтық ықтималдығын есептеп, белгіленген Threshold
              мәнімен салыстырады. Нәтижесінде транзакция қалыпты немесе
              алаяқтық деп жіктеледі.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { value: "283,726", label: "Тазартылған транзакция" },
                { value: "473", label: "Алаяқтық транзакция" },
                { value: "4", label: "Салыстырылған модель" },
                { value: "30", label: "Кіріс белгілері" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-slate-50 p-4"
                >
                  <div className="text-2xl font-bold text-emerald-700">
                    {item.value}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Dataset */}
          <section className="mb-12">
            <SectionTitle
              number="02"
              title="Деректер жиыны (Dataset)"
              description="Модельді оқыту және тексеру үшін пайдаланылған Credit Card Fraud Detection деректер жиыны."
            />

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                <div className="p-6">
                  <div className="text-sm font-semibold text-slate-900">
                    Деректер туралы
                  </div>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Бастапқы жазбалар</span>
                      <span className="font-semibold text-slate-800">284,807</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Жойылған дубликаттар</span>
                      <span className="font-semibold text-slate-800">1,081</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Қалған жазбалар</span>
                      <span className="font-semibold text-slate-800">283,726</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Қалыпты транзакция</span>
                      <span className="font-semibold text-slate-800">283,253</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Алаяқтық транзакция</span>
                      <span className="font-semibold text-slate-800">473</span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="text-sm font-semibold text-slate-900">
                    Деректер жиынының ерекшелігі
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Dataset ішінде қалыпты операциялар саны алаяқтық
                    операциялардан әлдеқайда көп. Бұл Class Imbalance
                    деп аталады. Сондықтан модельді бағалау кезінде
                    Accuracy көрсеткішіне ғана сүйенбей, Precision,
                    Recall, F1-score және PR-AUC көрсеткіштері де
                    пайдаланылды.
                  </p>
                  <div className="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-800">
                    Алаяқтық транзакциялардың үлесі шамамен 0.17%.
                    Бұл модель үшін сирек кездесетін класты анықтау
                    міндетін қиындатады.
                  </div>
                </div>
              </div>
            </div>

            <h3 className="mb-4 mt-7 text-lg font-bold text-slate-900">
              Dataset белгілерінің түсіндірмесі
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-bold text-emerald-700">Time</div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Транзакцияның деректер жиынындағы алғашқы операциядан
                  бастап қанша секунд өткеннен кейін жасалғанын көрсетеді.
                  Бұл нақты күн мен сағат емес, уақыт аралығы.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-bold text-emerald-700">Amount</div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Транзакция сомасы. Яғни банк картасымен жасалған
                  операцияның ақшалай мөлшерін көрсетеді.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-bold text-emerald-700">V1 – V28</div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Бұл — бастапқы деректерге PCA (Principal Component
                  Analysis) әдісі қолданылғаннан кейін алынған 28
                  анонимделген компонент. Олар бастапқы құпия белгілердің
                  түрлендірілген комбинациялары. Сондықтан V1, V2 немесе
                  басқа компоненттердің нақты бастапқы мағынасын тікелей
                  анықтау мүмкін емес.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-bold text-emerald-700">Class</div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Транзакцияның нақты класын көрсететін мақсатты белгі
                  (Target). 0 — қалыпты транзакция, 1 — алаяқтық
                  транзакция.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-sm font-semibold text-slate-900">
                Қысқаша қорытынды
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Модельге 30 кіріс белгісі беріледі: Time, Amount және
                V1–V28. Ал Class — модель болжауы тиіс мақсатты белгі.
                Class модельге кіріс белгісі ретінде берілмейді.
              </p>
            </div>
          </section>

          {/* Preprocessing */}
          <section className="mb-12">
            <SectionTitle
              number="03"
              title="Деректерді өңдеу"
              description="Модельдерді оқытуға дейін орындалған негізгі дайындық кезеңдері."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Деректерді жүктеу",
                  text: "Credit Card Fraud Detection датасеті жүктелді.",
                },
                {
                  step: "02",
                  title: "Тазалау",
                  text: "1,081 қайталанатын жазба жойылды.",
                },
                {
                  step: "03",
                  title: "Бөлу",
                  text: "Деректер Stratified әдісімен 60/20/20 үлесіне бөлінді.",
                },
                {
                  step: "04",
                  title: "Оқыту және бағалау",
                  text: "Төрт модель оқытылып, тест деректерінде салыстырылды.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="text-xs font-bold text-emerald-700">
                    STEP {item.step}
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Model comparison */}
          <section className="mb-12">
            <SectionTitle
              number="04"
              title="Модельдерді салыстыру"
              description="Төрт машиналық оқыту алгоритмінің тест жиынындағы нәтижелері."
            />

            <div className="mb-6 grid gap-4 md:grid-cols-2">
              {metrics.map((metric) => (
                <div
                  key={metric.key}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">
                      {metric.label}
                    </h3>
                    <span className="text-xs text-slate-500">
                      Ең жоғары: {metric.best}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {models.map((model) => {
                      const value = model[metric.key];
                      const isBest = model.name === metric.best;

                      return (
                        <div key={model.name}>
                          <div className="mb-1.5 flex justify-between gap-3 text-xs">
                            <span
                              className={
                                isBest
                                  ? "font-semibold text-emerald-700"
                                  : "text-slate-600"
                              }
                            >
                              {model.name}
                            </span>
                            <span className="font-semibold tabular-nums text-slate-700">
                              {value.toFixed(2)}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                isBest ? "bg-emerald-600" : "bg-slate-400"
                              }`}
                              style={{ width: `${value}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="font-semibold text-slate-900">
                  Модельдердің толық нәтижелері
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Көрсеткіштер пайызбен берілген, Threshold — жеке шек мәні.
                </p>
              </div>

              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Модель</th>
                    <th className="px-4 py-3 font-semibold">Precision</th>
                    <th className="px-4 py-3 font-semibold">Recall</th>
                    <th className="px-4 py-3 font-semibold">F1-score</th>
                    <th className="px-4 py-3 font-semibold">PR-AUC</th>
                    <th className="px-4 py-3 font-semibold">ROC-AUC</th>
                    <th className="px-4 py-3 font-semibold">Threshold</th>
                  </tr>
                </thead>
                <tbody>
                  {models.map((model) => (
                    <tr
                      key={model.name}
                      className={`border-t border-slate-100 ${
                        model.name === "XGBoost" ? "bg-emerald-50/70" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                        {model.name}
                        {model.name === "XGBoost" && (
                          <span className="ml-2 rounded-full bg-emerald-100 px-2 py-1 text-[10px] text-emerald-700">
                            Таңдалды
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {model.precision.toFixed(2)}%
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {model.recall.toFixed(2)}%
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {model.f1.toFixed(2)}%
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {model.prAuc.toFixed(2)}%
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {model.rocAuc.toFixed(2)}%
                      </td>
                      <td className="px-4 py-4 font-mono text-slate-700">
                        {model.threshold}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6">
              <GraphCard
                title="Төрт модельдің салыстырмалы графигі"
                description="Модельдердің негізгі метрикаларының визуалды салыстырмасы."
                src="/graphs/model_comparison.png"
                alt="Model comparison графигі"
              />
            </div>
          </section>

          {/* Evaluation graphs */}
          <section className="mb-12">
            <SectionTitle
              number="05"
              title="XGBoost моделінің нәтижелері"
              description="Таңдалған модельдің тест деректеріндегі нақты нәтижелері."
            />

            <div className="grid gap-5 lg:grid-cols-2">
              <GraphCard
                title="Confusion Matrix"
                description="Модельдің дұрыс және қате жіктеген транзакциялары."
                src="/graphs/confusion_matrix.png"
                alt="XGBoost confusion matrix"
              />

              <GraphCard
                title="Precision-Recall Curve"
                description="Precision мен Recall арасындағы байланысты көрсетеді."
                src="/graphs/precision_recall.png"
                alt="Precision Recall curve"
              />
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h3 className="font-semibold text-slate-900">
                Confusion Matrix көрсеткіштері
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                XGBoost тест нәтижесінде қалыпты транзакциялардың 56,650-ін
                дұрыс анықтады, 1 қалыпты транзакцияны алаяқтық деп белгіледі.
                Сонымен қатар 68 алаяқтық транзакцияны дұрыс анықтап,
                27 алаяқтық операцияны өткізіп алды.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: "TN", value: "56,650", text: "Дұрыс қалыпты" },
                  { label: "FP", value: "1", text: "Қате дабыл" },
                  { label: "FN", value: "27", text: "Өткізіп алған" },
                  { label: "TP", value: "68", text: "Дұрыс алаяқтық" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <div className="text-xs font-semibold text-slate-500">
                      {item.label}
                    </div>
                    <div className="mt-1 text-xl font-bold text-slate-900">
                      {item.value}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {item.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SHAP */}
          <section className="mb-12">
            <SectionTitle
              number="06"
              title="SHAP талдауы"
              description="Модель шешіміне қандай белгілер көбірек әсер ететінін түсіндіру."
            />

            <div className="grid gap-5 lg:grid-cols-2">
              <GraphCard
                title="SHAP Summary Plot"
                description="Белгілердің модель болжамына әсерін және әсер ету бағытын көрсетеді."
                src="/graphs/shap_summary.png"
                alt="SHAP summary plot"
              />

              <GraphCard
                title="SHAP Feature Importance"
                description="Белгілердің орташа абсолютті SHAP мәні бойынша маңыздылық рейтингі."
                src="/graphs/shap_importance.png"
                alt="SHAP feature importance"
              />
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-semibold text-slate-900">
                Ең маңызды белгілер
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                SHAP талдауы бойынша V14 белгісі модель шешіміне ең үлкен
                орташа абсолютті әсер көрсеткен. Одан кейін V4, V12, V11
                және V3 белгілері орналасқан.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  ["V14", "2.4914"],
                  ["V4", "1.8081"],
                  ["V12", "0.9423"],
                  ["V11", "0.7633"],
                  ["V3", "0.7241"],
                ].map(([name, value], index) => (
                  <div
                    key={name}
                    className="flex items-center gap-4 text-sm"
                  >
                    <span className="w-8 font-semibold text-slate-700">
                      {index + 1}.
                    </span>
                    <span className="w-12 font-semibold text-emerald-700">
                      {name}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{
                          width: `${(Number(value) / 2.491359) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-xs text-slate-600">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-xs leading-6 text-slate-500">
                Ескерту: SHAP Importance мәні белгінің әсер ету күшін
                көрсетеді. Ол белгінің алаяқтық ықтималдығын міндетті
                түрде арттыратынын немесе төмендететінін білдірмейді.
              </p>
            </div>
          </section>

          {/* Why XGBoost */}
          <section className="mb-12">
            <SectionTitle
              number="07"
              title="Неліктен XGBoost таңдалды?"
              description="Жоба үшін негізгі модельді таңдаудың негіздемесі."
            />

            <div className="rounded-2xl border border-emerald-200 bg-white p-6 md:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-bold text-emerald-700">
                  X
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900">
                    XGBoost — негізгі таңдалған модель
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    XGBoost моделі тест жиынында ең жоғары Precision,
                    F1-score және PR-AUC көрсеткіштерін көрсетті.
                    Сонымен қатар модель тек 1 қалыпты транзакцияны
                    алаяқтық деп қате жіктеді. Осы нәтижелерге байланысты
                    жоба үшін XGBoost негізгі модель ретінде таңдалды.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {[
                      { value: "98.55%", label: "Precision" },
                      { value: "82.93%", label: "F1-score" },
                      { value: "82.56%", label: "PR-AUC" },
                      { value: "0.9868", label: "Threshold" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-emerald-50 p-4"
                      >
                        <div className="text-xl font-bold text-emerald-800">
                          {item.value}
                        </div>
                        <div className="mt-1 text-xs text-emerald-700">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <p className="text-sm leading-6 text-slate-600">
                      <strong>Маңызды:</strong> XGBoost Recall бойынша
                      ең жоғары нәтиже көрсеткен жоқ. Logistic Regression
                      моделінің Recall көрсеткіші 73.68%, ал XGBoost
                      көрсеткіші 71.58%. Дегенмен XGBoost Precision,
                      F1-score және PR-AUC бойынша үздік нәтиже көрсетті.
                      Сондықтан таңдау осы көрсеткіштердің жиынтығына
                      негізделді.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-slate-200 py-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="font-bold text-slate-900">
                  FRAUD GUARD AI
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Machine Learning негізіндегі алаяқтықты анықтау жүйесі
                </p>
              </div>
              <p className="text-xs text-slate-400">
                Astana International University · 2026
              </p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
