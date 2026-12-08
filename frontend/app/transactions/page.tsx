
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://fraud-guard-api-3hqd.onrender.com";

const PAGE_SIZE = 20;

type Transaction = {
  id: number;
  amount: number;
  actual_class: number;
};

type TransactionDetails = {
  id: number;
  features: number[];
  amount: number;
  actual_class: number;
};

type Prediction = {
  prediction: number;
  result: string;
  probability: number;
  threshold: number;
  raw_score?: number;
};

type ShapFeature = {
  name: string;
  value: number;
  shap_value: number;
  direction?: string;
};

type TreeNode = {
  node_id: number;
  feature: string;
  feature_value: number;
  condition: string;
  threshold: number;
  decision: string;
  next_node: number;
};

type DecisionTree = {
  tree_index: number;
  path: TreeNode[];
  leaf_id: number;
  leaf_value: number;
};

type Explanation = {
  transaction_id: number;
  actual_class: number;
  prediction: number;
  result: string;
  probability: number;
  threshold: number;
  raw_score: number;
  calculated_probability: number;
  formula: {
    raw_score: number;
    expression: string;
    calculated_probability: number;
  };
  tree_count: number;
  trees: DecisionTree[];
  base_value: number;
  shap_sum: number;
  shap_output: number;
  output_type: string;
  features: ShapFeature[];
};

const money = (value: number) =>
  new Intl.NumberFormat("kk-KZ", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const number = (value: number, digits = 6) =>
  Number(value).toFixed(digits);

const featureName = (index: number) => {
  if (index === 0) return "Time";
  if (index === 1) return "Amount";
  return `V${index - 1}`;
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);

  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [filter, setFilter] = useState("all");

  const [selected, setSelected] =
    useState<TransactionDetails | null>(null);

  const [prediction, setPrediction] =
    useState<Prediction | null>(null);

  const [explanation, setExplanation] =
    useState<Explanation | null>(null);

  const [selectedTreeIndex, setSelectedTreeIndex] = useState(1);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadTransactions = useCallback(
    async (requestedPage: number, requestedFilter: string) => {
      setLoadingList(true);
      setError("");

      const offset = (requestedPage - 1) * PAGE_SIZE;

      const classParameter =
        requestedFilter === "all"
          ? ""
          : `&actual_class=${requestedFilter}`;

      try {
        const response = await fetch(
          `${API}/transactions?skip=${offset}&limit=${PAGE_SIZE}${classParameter}`
        );

        if (!response.ok) {
          throw new Error("Транзакциялар тізімін жүктеу мүмкін болмады.");
        }

        const data = await response.json();

        setTransactions(data.items);
        setTotal(data.total);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Сервермен байланыс жоқ."
        );

        setTransactions([]);
        setTotal(0);
      } finally {
        setLoadingList(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTransactions(1, "all");
  }, [loadTransactions]);

  function resetAnalysis() {
    setSelected(null);
    setPrediction(null);
    setExplanation(null);
    setSelectedTreeIndex(1);
  }

  async function changeFilter(value: string) {
    setFilter(value);
    setPage(1);
    setPageInput("1");
    resetAnalysis();
    await loadTransactions(1, value);
  }

  async function goToPage(value: string) {
    const requested = Number(value);

    if (
      !Number.isInteger(requested) ||
      requested < 1 ||
      requested > totalPages
    ) {
      setPageInput(String(page));
      return;
    }

    setPage(requested);
    setPageInput(String(requested));
    resetAnalysis();

    await loadTransactions(requested, filter);
  }

  async function selectTransaction(transaction: Transaction) {
    setError("");
    resetAnalysis();
    setLoadingDetails(true);

    try {
      const response = await fetch(
        `${API}/transactions/${transaction.id}`
      );

      if (!response.ok) {
        throw new Error("Транзакция деректерін алу мүмкін болмады.");
      }

      const data: TransactionDetails = await response.json();
      setSelected(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Транзакцияны жүктеу қатесі."
      );
    } finally {
      setLoadingDetails(false);
    }
  }

  async function checkTransaction() {
    if (!selected || checking) return;

    setError("");
    setPrediction(null);
    setExplanation(null);
    setSelectedTreeIndex(1);
    setChecking(true);

    try {
      const predictionResponse = await fetch(`${API}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          features: selected.features,
        }),
      });

      if (!predictionResponse.ok) {
        const data = await predictionResponse.json().catch(() => null);
        throw new Error(
          data?.detail || "Модель тексеру жүргізе алмады."
        );
      }

      const predictionData: Prediction =
        await predictionResponse.json();

      setPrediction(predictionData);

      const explainResponse = await fetch(
        `${API}/explain/${selected.id}`
      );

      if (!explainResponse.ok) {
        const data = await explainResponse.json().catch(() => null);
        throw new Error(
          data?.detail || "Модель түсіндірмесін алу мүмкін болмады."
        );
      }

      const explainData: Explanation =
        await explainResponse.json();

      setExplanation(explainData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Тексеру кезінде қате пайда болды."
      );
    } finally {
      setChecking(false);
    }
  }

  const isFraud = prediction?.prediction === 1;

  const visibleStart =
    total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;

  const visibleEnd = Math.min(page * PAGE_SIZE, total);

  const selectedTree = useMemo(() => {
    if (!explanation) return null;

    return (
      explanation.trees.find(
        (tree) => tree.tree_index === selectedTreeIndex
      ) ?? explanation.trees[0] ?? null
    );
  }, [explanation, selectedTreeIndex]);

  const leafSum = useMemo(() => {
    if (!explanation) return 0;

    return explanation.trees.reduce(
      (sum, tree) => sum + tree.leaf_value,
      0
    );
  }, [explanation]);

  const baseOffset = explanation
    ? explanation.raw_score - leafSum
    : 0;

  const maxShap = explanation
    ? Math.max(
        ...explanation.features.map((item) =>
          Math.abs(item.shap_value)
        ),
        0.000001
      )
    : 1;

  const positiveFeatures =
    explanation?.features.filter(
      (item) => item.shap_value > 0
    ) ?? [];

  const negativeFeatures =
    explanation?.features.filter(
      (item) => item.shap_value < 0
    ) ?? [];

  // API calculated_probability мәні бөлшек ықтималдық ретінде келеді.
  const calculatedPercent = explanation
    ? explanation.calculated_probability * 100
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar active="transactions" />

      <main className="min-h-screen px-5 py-8 md:ml-64 md:px-10">
        <div className="mx-auto w-full max-w-[1800px]">

          {/* HEADER */}
          <header className="mb-8">
            <div className="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              FRAUD DETECTION SYSTEM
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Транзакцияларды тексеру
            </h1>

            <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-500">
              XGBoost моделінің нақты шешім қабылдау жолын,
              300 Decision Tree нәтижесін, математикалық есептеуін
              және SHAP талдауын қараңыз.
            </p>
          </header>

          {/* STATISTICS */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs text-slate-500">
                Тест транзакциялары
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {total.toLocaleString("en-US")}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs text-slate-500">
                Қолданылатын модель
              </div>
              <div className="mt-2 text-2xl font-bold text-emerald-700">
                XGBoost
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs text-slate-500">
                Decision Threshold
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                98.68%
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* TRANSACTION LIST */}
          <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Транзакциялар тізімі
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Тексеру үшін қажетті транзакцияны таңдаңыз
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Транзакция түрі
                    </label>

                    <select
                      value={filter}
                      onChange={(e) => changeFilter(e.target.value)}
                      className="min-w-[190px] rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-600"
                    >
                      <option value="all">Барлық транзакциялар</option>
                      <option value="0">Қалыпты</option>
                      <option value="1">Алаяқтық</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Бет нөмірі
                    </label>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            goToPage(pageInput);
                          }
                        }}
                        className="w-24 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-600"
                      />

                      <button
                        onClick={() => goToPage(pageInput)}
                        disabled={loadingList || total === 0}
                        className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
                      >
                        Өту
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Барлығы {totalPages} бет · {total} транзакция
              </p>
            </div>

            <div className="overflow-x-auto">
              {loadingList ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Транзакциялар жүктелуде...
                </div>
              ) : transactions.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Транзакциялар табылмады.
                </div>
              ) : (
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500">
                        ID
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500">
                        Нақты Class
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500">
                        Әрекет
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((transaction) => {
                      const active = selected?.id === transaction.id;

                      return (
                        <tr
                          key={transaction.id}
                          className={`border-t border-slate-100 transition ${
                            active ? "bg-emerald-50" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                            #{transaction.id}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {money(transaction.amount)}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                transaction.actual_class === 1
                                  ? "bg-red-50 text-red-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {transaction.actual_class === 1
                                ? "Алаяқтық"
                                : "Қалыпты"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <button
                              onClick={() =>
                                selectTransaction(transaction)
                              }
                              disabled={loadingDetails}
                              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                active
                                  ? "bg-emerald-700 text-white"
                                  : "border border-slate-200 text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
                              }`}
                            >
                              {active ? "Таңдалды" : "Таңдау"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
              {visibleStart}–{visibleEnd} / {total} транзакция
            </div>
          </section>

          {/* SELECTED TRANSACTION */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-lg font-bold text-slate-900">
              Таңдалған транзакция
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Модельге жіберілетін бастапқы деректер
            </p>

            {loadingDetails ? (
              <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                Транзакция деректері жүктелуде...
              </div>
            ) : selected ? (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <div className="text-xs text-slate-500">
                      Transaction ID
                    </div>
                    <div className="mt-2 text-xl font-bold text-slate-900">
                      #{selected.id}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <div className="text-xs text-slate-500">Amount</div>
                    <div className="mt-2 text-xl font-bold text-slate-900">
                      {money(selected.amount)}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <div className="text-xs text-slate-500">
                      Нақты Class
                    </div>
                    <div className="mt-2 text-xl font-bold text-slate-900">
                      {selected.actual_class === 1
                        ? "1 — Алаяқтық"
                        : "0 — Қалыпты"}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-3 text-sm font-semibold text-slate-700">
                    Транзакцияның бастапқы белгілері
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                    {selected.features.map((value, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="text-xs text-slate-400">
                          {featureName(index)}
                        </div>

                        <div className="mt-1 break-all text-sm font-semibold text-slate-800">
                          {Number(value).toFixed(4)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                  <p className="max-w-2xl text-xs leading-6 text-slate-500">
                    Тексеру кезінде XGBoost болжамы, нақты 300 ағаштың
                    шешім жолдары және жеке SHAP талдауы есептеледі.
                  </p>

                  <button
                    onClick={checkTransaction}
                    disabled={checking}
                    className="rounded-xl bg-emerald-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {checking
                      ? "Модель талдап жатыр..."
                      : prediction
                        ? "Қайта тексеру"
                        : "Модельмен тексеру"}
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Транзакция таңдалмаған
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Жоғарыдағы тізімнен транзакцияны таңдаңыз.
                </p>
              </div>
            )}
          </section>

          {/* LOADING */}
          {checking && (
            <section className="mb-6 rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />

                <div>
                  <div className="text-sm font-semibold text-slate-800">
                    Транзакция талданып жатыр
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    XGBoost ағаштары, ықтималдық және SHAP көрсеткіштері есептелуде.
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* RESULTS */}
          {prediction && selected && (
            <>
              {/* PREDICTION RESULT */}
              <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-6 md:p-8">
                  <div className="text-xs font-semibold tracking-wider text-emerald-700">
                    TRANSACTION ANALYSIS RESULT
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Тексеру нәтижесі
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        Транзакция #{selected.id} бойынша XGBoost болжамы
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold ${
                        isFraud
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {prediction.result}
                    </span>
                  </div>
                </div>

                <div className="p-6 md:p-8">
                  <div className="grid gap-5 md:grid-cols-3">
                    <div
                      className={`rounded-2xl p-6 ${
                        isFraud ? "bg-red-50" : "bg-emerald-50"
                      }`}
                    >
                      <div className="text-xs text-slate-500">
                        Модель шешімі
                      </div>

                      <div
                        className={`mt-3 text-2xl font-bold ${
                          isFraud ? "text-red-700" : "text-emerald-700"
                        }`}
                      >
                        {prediction.result}
                      </div>

                      <div className="mt-2 text-xs text-slate-500">
                        Class {prediction.prediction}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-6">
                      <div className="text-xs text-slate-500">
                        Fraud Probability
                      </div>

                      <div className="mt-3 text-3xl font-bold text-slate-900">
                        {prediction.probability.toFixed(4)}%
                      </div>

                      <div className="mt-2 text-xs text-slate-500">
                        Алаяқтық ықтималдығы
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-6">
                      <div className="text-xs text-slate-500">
                        Decision Threshold
                      </div>

                      <div className="mt-3 text-3xl font-bold text-slate-900">
                        {(prediction.threshold * 100).toFixed(2)}%
                      </div>

                      <div className="mt-2 text-xs text-slate-500">
                        Алаяқтық деп белгілеу шегі
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <div className="mb-3 flex flex-wrap justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        Ықтималдық пен Threshold салыстыруы
                      </span>

                      <span className="text-xs text-slate-500">
                        {prediction.probability.toFixed(4)}%
                      </span>
                    </div>

                    <div className="relative h-4 rounded-full bg-slate-100">
                      <div
                        className={`absolute left-0 top-0 h-4 rounded-full ${
                          isFraud ? "bg-red-500" : "bg-emerald-600"
                        }`}
                        style={{
                          width: `${Math.min(prediction.probability, 100)}%`,
                        }}
                      />

                      <div
                        className="absolute -top-1 h-6 w-0.5 bg-slate-900"
                        style={{
                          left: `${prediction.threshold * 100}%`,
                        }}
                        title="Threshold"
                      />
                    </div>

                    <div className="mt-3 flex justify-between text-[10px] text-slate-400">
                      <span>0%</span>
                      <span>
                        Threshold: {(prediction.threshold * 100).toFixed(2)}%
                      </span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div className="mt-8 grid gap-5 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="text-xs text-slate-500">
                        Нақты нәтиже (Actual Class)
                      </div>

                      <div className="mt-2 text-lg font-bold text-slate-900">
                        {selected.actual_class === 1
                          ? "1 — Алаяқтық"
                          : "0 — Қалыпты"}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="text-xs text-slate-500">
                        Модель болжамы (Predicted Class)
                      </div>

                      <div className="mt-2 text-lg font-bold text-slate-900">
                        {prediction.prediction === 1
                          ? "1 — Алаяқтық"
                          : "0 — Қалыпты"}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl bg-slate-50 p-6">
                    <h3 className="font-bold text-slate-900">
                      Модель шешімінің түсіндірмесі
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      XGBoost моделі бұл транзакция үшін алаяқтық
                      ықтималдығын {prediction.probability.toFixed(4)}%
                      деп есептеді. Бұл{" "}
                      {(prediction.threshold * 100).toFixed(2)}%
                      шекті мәннен{" "}
                      {prediction.probability >= prediction.threshold * 100
                        ? "жоғары немесе тең"
                        : "төмен"}
                      . Сондықтан модель транзакцияны{" "}
                      {prediction.result.toLowerCase()} деп жіктеді.
                    </p>

                    <div
                      className={`mt-4 rounded-lg p-4 text-sm ${
                        selected.actual_class === prediction.prediction
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {selected.actual_class === prediction.prediction
                        ? "Модель болжамы нақты Class мәнімен сәйкес келді."
                        : "Модель болжамы нақты Class мәнінен өзгеше. Бұл — модельдің қате жіктеу жағдайы."}
                    </div>
                  </div>
                </div>
              </section>

              {/* XGBOOST TREE ANALYSIS */}
              {explanation && (
                <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 p-6 md:p-8">
                    <div className="text-xs font-semibold tracking-wider text-blue-700">
                      XGBOOST · DECISION TREE ANALYSIS
                    </div>

                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      Модельдің ағаш арқылы шешім қабылдауы
                    </h2>

                    <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-500">
                      Әр ағаш таңдалған транзакцияның белгілерін
                      тексеріп, нақты бір Leaf түйініне жетеді.
                      Төменде модель өткен нақты жол көрсетілген.
                    </p>

                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          Ағаштар саны
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900">
                          {explanation.tree_count}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          Raw Score
                        </div>
                        <div className="mt-2 break-all text-xl font-bold text-slate-900">
                          {number(explanation.raw_score, 6)}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          Есептелген ықтималдық
                        </div>
                        <div className="mt-2 text-2xl font-bold text-emerald-700">
                          {calculatedPercent.toFixed(6)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    {/* TREE SELECTOR */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <label className="mb-2 block text-sm font-bold text-slate-800">
                          Ағашты таңдау
                        </label>

                        <select
                          value={selectedTreeIndex}
                          onChange={(e) =>
                            setSelectedTreeIndex(Number(e.target.value))
                          }
                          className="min-w-[220px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-600"
                        >
                          {explanation.trees.map((tree) => (
                            <option
                              key={tree.tree_index}
                              value={tree.tree_index}
                            >
                              Decision Tree #{tree.tree_index}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            setSelectedTreeIndex((current) =>
                              Math.max(1, current - 1)
                            )
                          }
                          disabled={selectedTreeIndex <= 1}
                          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                        >
                          ← Алдыңғы ағаш
                        </button>

                        <button
                          onClick={() =>
                            setSelectedTreeIndex((current) =>
                              Math.min(explanation.tree_count, current + 1)
                            )
                          }
                          disabled={
                            selectedTreeIndex >= explanation.tree_count
                          }
                          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                        >
                          Келесі ағаш →
                        </button>
                      </div>
                    </div>

                    {/* TREE VISUALIZATION */}
                    {selectedTree && (
                      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/50 p-5 md:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold tracking-wider text-blue-700">
                              DECISION TREE
                            </div>

                            <h3 className="mt-1 text-xl font-bold text-slate-900">
                              Ағаш №{selectedTree.tree_index}
                            </h3>
                          </div>

                          <div className="rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                            {selectedTree.path.length} шешім түйіні
                          </div>
                        </div>

                        <div className="mt-8 overflow-x-auto pb-4">
                          <div
                            className="mx-auto flex min-w-[290px] max-w-[620px] flex-col items-center"
                            style={{ perspective: "1000px" }}
                          >
                            {selectedTree.path.map((node, index) => (
                              <div
                                key={`${node.node_id}-${index}`}
                                className="flex w-full flex-col items-center"
                              >
                                {/* DECISION NODE */}
                                <div
                                  className="w-full max-w-[440px] rounded-2xl border border-blue-200 bg-white p-5 shadow-lg shadow-blue-100/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                  style={{
                                    transform: "rotateX(2deg)",
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold tracking-wider text-blue-700">
                                      NODE {node.node_id}
                                    </span>

                                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                                      {node.feature}
                                    </span>
                                  </div>

                                  <div className="mt-4 text-center">
                                    <div className="text-xl font-bold text-slate-900">
                                      {node.condition}
                                    </div>

                                    <div className="mt-3 text-sm text-slate-600">
                                      Нақты мәні:{" "}
                                      {number(node.feature_value, 6)}
                                    </div>

                                    <div className="mt-1 text-xs text-slate-400">
                                      Шарт шегі:{" "}
                                      {number(node.threshold, 6)}
                                    </div>
                                  </div>
                                </div>

                                {/* CONNECTION */}
                                <div className="flex h-12 flex-col items-center justify-center">
                                  <div className="h-5 w-px bg-blue-300" />

                                  <span
                                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                                      node.decision === "Иә"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : node.decision === "Жоқ"
                                          ? "bg-amber-100 text-amber-800"
                                          : "bg-slate-100 text-slate-700"
                                    }`}
                                  >
                                    {node.decision}
                                  </span>
                                </div>

                                {index < selectedTree.path.length - 1 && (
                                  <div className="mb-1 text-[10px] font-medium text-slate-500">
                                    Келесі түйін: {node.next_node}
                                  </div>
                                )}
                              </div>
                            ))}

                            {/* LEAF */}
                            <div className="mt-1 w-full max-w-[440px] rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 text-center shadow-lg shadow-emerald-100/70">
                              <div className="text-xs font-bold tracking-wider text-emerald-700">
                                LEAF NODE · {selectedTree.leaf_id}
                              </div>

                              <div className="mt-2 text-sm font-semibold text-slate-800">
                                Ағаштың соңғы нәтижесі
                              </div>

                              <div className="mt-2 text-3xl font-bold text-emerald-700">
                                {number(selectedTree.leaf_value, 8)}
                              </div>

                              <div className="mt-1 text-xs text-slate-500">
                                Leaf Value
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-blue-100 bg-white p-5">
                          <div className="text-xs font-semibold text-slate-700">
                            Осы ағаштың нәтижесі
                          </div>

                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            Транзакция {selectedTree.path.length} шарт
                            түйінінен өтті. Соңында Leaf{" "}
                            {selectedTree.leaf_id} түйініне жетті.
                            Ағаштың модельге қосқан үлесі{" "}
                            <span className="font-bold text-emerald-700">
                              {number(selectedTree.leaf_value, 8)}
                            </span>
                            .
                          </p>
                        </div>
                      </div>
                    )}

                    {/* TREE SUMMARY */}
                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">
                          Таңдалған ағаш
                        </div>

                        <div className="mt-2 text-xl font-bold text-slate-900">
                          #{selectedTree?.tree_index ?? "-"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">
                          Leaf Value
                        </div>

                        <div className="mt-2 break-all text-lg font-bold text-slate-900">
                          {selectedTree
                            ? number(selectedTree.leaf_value, 8)
                            : "-"}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">
                          Шешім түйіндері
                        </div>

                        <div className="mt-2 text-xl font-bold text-slate-900">
                          {selectedTree?.path.length ?? 0}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* MATHEMATICAL FORMULA */}
              {explanation && (
                <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 p-6 md:p-8">
                    <div className="text-xs font-semibold tracking-wider text-purple-700">
                      XGBOOST · MATHEMATICAL CALCULATION
                    </div>

                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      Ықтималдықтың математикалық есептелуі
                    </h2>

                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      XGBoost ағаштардың нәтижелерін біріктіріп,
                      Raw Score есептейді. Содан кейін Sigmoid функциясы
                      оны ықтималдыққа айналдырады.
                    </p>
                  </div>

                  <div className="space-y-6 p-6 md:p-8">
                    {/* GRADIENT BOOSTING */}
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
                      <div className="text-xs font-semibold tracking-wider text-indigo-700">
                        1 · GRADIENT BOOSTING
                      </div>

                      <div className="mt-4 rounded-xl border border-indigo-100 bg-white p-5">
                        <div className="overflow-x-auto text-center">
                          <div className="min-w-[320px] text-lg font-bold text-slate-900">
                            F(x) = F₀(x) + Σ fₜ(x)
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 text-center text-xs leading-6 text-slate-600">
                        Бастапқы мәнге ағаштардың үлестері қосылады.
                      </p>

                      <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-indigo-100 bg-white p-4">
                          <div className="text-xs text-slate-500">
                            Ағаштардың Leaf қосындысы
                          </div>
                          <div className="mt-2 break-all text-sm font-bold text-slate-900">
                            {number(leafSum, 8)}
                          </div>
                        </div>

                        <div className="rounded-xl border border-indigo-100 bg-white p-4">
                          <div className="text-xs text-slate-500">
                            Бастапқы offset
                          </div>
                          <div className="mt-2 break-all text-sm font-bold text-slate-900">
                            {number(baseOffset, 8)}
                          </div>
                        </div>

                        <div className="rounded-xl border border-indigo-100 bg-white p-4">
                          <div className="text-xs text-slate-500">
                            Нақты Raw Score
                          </div>
                          <div className="mt-2 break-all text-sm font-bold text-emerald-700">
                            {number(explanation.raw_score, 8)}
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-xs leading-6 text-slate-600">
                        Raw Score = бастапқы offset + ағаштардың Leaf
                        Value қосындысы. Offset модельдің бастапқы
                        bias мәнін қамтиды.
                      </p>
                    </div>

                    {/* SIGMOID */}
                    <div className="rounded-2xl border border-purple-100 bg-purple-50 p-6">
                      <div className="text-xs font-bold tracking-wider text-purple-700">
                        2 · SIGMOID FUNCTION
                      </div>

                      <div className="mt-5 rounded-xl border border-purple-100 bg-white p-5 text-center">
                        <div className="text-xl font-bold text-slate-900">
                          P = 1 / (1 + e<sup>-F(x)</sup>)
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 text-sm">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="text-slate-600">Raw Score</span>
                          <span className="font-bold text-slate-900">
                            {number(explanation.raw_score, 8)}
                          </span>
                        </div>

                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="text-slate-600">
                            Sigmoid арқылы есептелген ықтималдық
                          </span>
                          <span className="font-bold text-purple-800">
                            {calculatedPercent.toFixed(6)}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 rounded-xl border border-purple-100 bg-white p-4">
                        <div className="text-xs text-slate-500">
                          Есептеуге қойылған өрнек
                        </div>

                        <div className="mt-2 break-all text-sm font-semibold text-slate-800">
                          P = 1 / (1 + e^(
                          {number(-explanation.raw_score, 8)}))
                        </div>

                        <div className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
                          Нәтиже:{" "}
                          <span className="font-bold text-purple-800">
                            {calculatedPercent.toFixed(8)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* FINAL DECISION */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6">
                      <div className="text-xs font-bold tracking-wider text-slate-500">
                        3 · FINAL DECISION
                      </div>

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 p-5">
                          <div className="text-xs text-slate-500">
                            Есептелген ықтималдық
                          </div>

                          <div className="mt-2 text-2xl font-bold text-slate-900">
                            {calculatedPercent.toFixed(6)}%
                          </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-5">
                          <div className="text-xs text-slate-500">
                            Threshold
                          </div>

                          <div className="mt-2 text-2xl font-bold text-slate-900">
                            {explanation.threshold.toFixed(4)}%
                          </div>
                        </div>
                      </div>

                      <div
                        className={`mt-5 rounded-xl p-5 text-sm font-semibold ${
                          explanation.prediction === 1
                            ? "bg-red-50 text-red-800"
                            : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {calculatedPercent >= explanation.threshold
                          ? "Ықтималдық Threshold мәнінен жоғары немесе тең. Модель: Алаяқтық."
                          : "Ықтималдық Threshold мәнінен төмен. Модель: Қалыпты."}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* SHAP EXPLANATION */}
              {explanation && (
                <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 p-6 md:p-8">
                    <div className="text-xs font-semibold tracking-wider text-emerald-700">
                      SHAP · FEATURE CONTRIBUTION
                    </div>

                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      Модель шешіміне әсер еткен белгілер
                    </h2>

                    <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-500">
                      SHAP әр белгінің модельдің raw output мәніне
                      қосқан үлесін көрсетеді. Оң мән алаяқтық бағытына,
                      теріс мән қалыпты бағытына әсер етеді.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-red-500" />
                        <span className="text-slate-600">
                          Алаяқтық бағыты
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-emerald-600" />
                        <span className="text-slate-600">
                          Қалыпты бағыты
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          SHAP Base Value
                        </div>
                        <div className="mt-2 break-all text-lg font-bold text-slate-900">
                          {number(explanation.base_value, 6)}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          SHAP қосындысы
                        </div>
                        <div className="mt-2 break-all text-lg font-bold text-slate-900">
                          {number(explanation.shap_sum, 6)}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-5">
                        <div className="text-xs text-slate-500">
                          Белгілер саны
                        </div>
                        <div className="mt-2 text-lg font-bold text-slate-900">
                          {explanation.features.length}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {explanation.features.map((item, index) => {
                        const positive = item.shap_value > 0;

                        const width =
                          (Math.abs(item.shap_value) / maxShap) * 100;

                        return (
                          <div
                            key={item.name}
                            className="border-b border-slate-100 pb-5 last:border-0"
                          >
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <span className="w-7 text-xs text-slate-400">
                                  {index + 1}.
                                </span>

                                <span className="text-sm font-bold text-slate-900">
                                  {item.name}
                                </span>

                                <span className="text-xs text-slate-400">
                                  Мәні: {item.value.toFixed(5)}
                                </span>
                              </div>

                              <span
                                className={`text-sm font-bold ${
                                  positive
                                    ? "text-red-600"
                                    : item.shap_value < 0
                                      ? "text-emerald-700"
                                      : "text-slate-500"
                                }`}
                              >
                                {item.shap_value > 0 ? "+" : ""}
                                {item.shap_value.toFixed(6)}
                              </span>
                            </div>

                            <div className="ml-10 h-3 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  positive
                                    ? "bg-red-500"
                                    : item.shap_value < 0
                                      ? "bg-emerald-600"
                                      : "bg-slate-300"
                                }`}
                                style={{ width: `${width}%` }}
                              />
                            </div>

                            <div className="ml-10 mt-2 text-xs text-slate-500">
                              {positive
                                ? "Raw Score мәнін арттырды — алаяқтық бағыты"
                                : item.shap_value < 0
                                  ? "Raw Score мәнін азайтты — қалыпты бағыты"
                                  : "Әсері өте аз"}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-8 grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-red-100 bg-red-50 p-5">
                        <div className="text-xs font-semibold text-red-700">
                          Алаяқтық бағытына әсер еткен белгілер
                        </div>

                        <div className="mt-2 text-2xl font-bold text-red-800">
                          {positiveFeatures.length}
                        </div>

                        <div className="mt-1 text-xs text-red-700">
                          Оң SHAP мәндері
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
                        <div className="text-xs font-semibold text-emerald-700">
                          Қалыпты бағытына әсер еткен белгілер
                        </div>

                        <div className="mt-2 text-2xl font-bold text-emerald-800">
                          {negativeFeatures.length}
                        </div>

                        <div className="mt-1 text-xs text-emerald-700">
                          Теріс SHAP мәндері
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 rounded-xl bg-slate-50 p-5">
                      <h3 className="font-bold text-slate-900">
                        SHAP нәтижесін түсіндіру
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {explanation.features[0]
                          ? `${explanation.features[0].name} белгісі осы транзакцияда ең үлкен абсолюттік SHAP әсерін көрсетті. Оның мәні ${explanation.features[0].shap_value.toFixed(6)}. `
                          : ""}
                        SHAP мәндері пайыз емес. Олар модельдің raw
                        output көрсеткішіне қосылатын үлестерді білдіреді.
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
