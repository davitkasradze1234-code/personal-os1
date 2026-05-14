import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  Eye,
  Dumbbell,
  Flame,
  Brain,
  Users,
  BookOpen,
  Zap,
  Check,
  Plus,
  X,
  Download,
  Activity,
  TrendingUp,
  Terminal,
} from "lucide-react";

/* ─── Safe localStorage wrapper ────────────────────────────── */
const store = {
  get: (k, fb) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fb;
    } catch {
      return fb;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};

/* ─── Constants ─────────────────────────────────────────────── */
const COMMANDMENTS = [
  {
    id: "noscreen",
    label: "No Screen — 1st Hour",
    icon: Eye,
    desc: "Morning starts analog",
  },
  {
    id: "exercise",
    label: "Minimum Exercise",
    icon: Dumbbell,
    desc: "Move without negotiation",
  },
  {
    id: "smoking",
    label: "5-Min Smoking Rule",
    icon: Flame,
    desc: "Pause. Resist. Count.",
    counter: true,
  },
  {
    id: "focus",
    label: "20 Min Deep Focus",
    icon: Brain,
    desc: "Undivided attention block",
  },
  {
    id: "family",
    label: "Family Interaction",
    icon: Users,
    desc: "Present, not scrolling",
  },
  {
    id: "braindump",
    label: "Evening Brain Dump",
    icon: BookOpen,
    desc: "Flush the mental cache",
  },
  {
    id: "twomin",
    label: "2-Min Rule Followed",
    icon: Zap,
    desc: "If it takes <2min, do it now",
  },
];

const CATEGORIES = [
  "Food",
  "Transport",
  "Utilities",
  "Debt",
  "Health",
  "Entertainment",
  "Other",
];

const CAT_COLOR = {
  Food: "#3b82f6",
  Transport: "#8b5cf6",
  Utilities: "#f97316",
  Debt: "#ef4444",
  Health: "#10b981",
  Entertainment: "#f59e0b",
  Other: "#64748b",
};

const todayStr = () => new Date().toISOString().split("T")[0];

/* ─── Score label ────────────────────────────────────────────── */
const scoreLabel = (s) => {
  if (s <= 3)
    return {
      text: "Rough Day — Log it & Learn",
      color: "#ef4444",
      bg: "rgba(239, 68, 68, 0.1)",
    };
  if (s <= 5)
    return {
      text: "Baseline — Stay the course",
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
    };
  if (s <= 7)
    return {
      text: "Decent — Build the streak",
      color: "#3b82f6",
      bg: "rgba(59, 130, 246, 0.1)",
    };
  if (s <= 9)
    return {
      text: "Strong — Momentum locked",
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
    };
  return {
    text: "Elite Execution — Perfect Day",
    color: "#059669",
    bg: "rgba(5, 150, 105, 0.1)",
  };
};

/* ─── Custom Tooltip ─────────────────────────────────────────── */
const ModernTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "#18181b",
        border: "1px solid #27272a",
        borderRadius: 12,
        padding: "12px 16px",
        fontSize: 13,
        color: "#f4f4f5",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)",
      }}
    >
      <div style={{ color: "#a1a1aa", marginBottom: 6, fontWeight: 500 }}>
        {label}
      </div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

export default function PersonalOS() {
  const today = todayStr();

  const [checks, setChecks] = useState(() => store.get(`chk_${today}`, {}));
  const [resists, setResists] = useState(() => store.get(`res_${today}`, 0));
  const [score, setScore] = useState(() => store.get(`scr_${today}`, 5));
  const [expenses, setExpenses] = useState(() => store.get(`exp_${today}`, []));
  const [history, setHistory] = useState(() => store.get("ph_history", []));
  const [form, setForm] = useState({ amount: "", category: "Food", notes: "" });
  const [formErr, setFormErr] = useState(false);
  const [tab, setTab] = useState("habits");

  useEffect(() => store.set(`chk_${today}`, checks), [checks]);
  useEffect(() => store.set(`res_${today}`, resists), [resists]);
  useEffect(() => store.set(`scr_${today}`, score), [score]);
  useEffect(() => store.set(`exp_${today}`, expenses), [expenses]);

  useEffect(() => {
    const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
    const done = Object.values(checks).filter(Boolean).length;
    setHistory((prev) => {
      const idx = prev.findIndex((d) => d.date === today);
      const entry = {
        date: today,
        score,
        total: +total.toFixed(2),
        habits: done,
        resists,
      };
      const next =
        idx >= 0
          ? [...prev.slice(0, idx), entry, ...prev.slice(idx + 1)]
          : [...prev, entry];
      const trimmed = next.slice(-30);
      store.set("ph_history", trimmed);
      return trimmed;
    });
  }, [score, expenses, checks, resists]);

  const checkedCount = Object.values(checks).filter(Boolean).length;
  const completion = Math.round((checkedCount / COMMANDMENTS.length) * 100);
  const totalToday = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const pieData = CATEGORIES.map((c) => ({
    name: c,
    value: expenses
      .filter((e) => e.category === c)
      .reduce((s, e) => s + Number(e.amount), 0),
  })).filter((d) => d.value > 0);

  const chartData = history
    .slice(-14)
    .map((d) => ({ date: d.date.slice(5), score: d.score, spent: d.total }));

  const toggle = (id) => setChecks((p) => ({ ...p, [id]: !p[id] }));

  const addExpense = () => {
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setFormErr(true);
      return;
    }
    setFormErr(false);
    setExpenses((p) => [
      ...p,
      {
        ...form,
        id: Date.now(),
        ts: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setForm((p) => ({ ...p, amount: "", notes: "" }));
  };

  const removeExpense = (id) =>
    setExpenses((p) => p.filter((e) => e.id !== id));

  const exportCSV = () => {
    /* Same CSV Logic */
    const rows = [
      ["=== DAILY HISTORY ==="],
      ["Date", "Score", "Habits", "Resists", "Total Spent"],
      ...history.map((d) => [d.date, d.score, d.habits, d.resists, d.total]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `pos-${today}.csv`;
    a.click();
  };

  const sl = scoreLabel(score);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; }
    body { background: #09090b; color: #f4f4f5; font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; }
    ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 4px; }
    .bento-card { background: #18181b; border: 1px solid #27272a; border-radius: 20px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    .heading { font-size: 13px; font-weight: 600; color: #a1a1aa; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px; }
    
    .habit-row { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 12px; cursor: pointer; transition: all 0.2s ease; margin-bottom: 6px; background: #09090b; border: 1px solid transparent; }
    .habit-row:hover { background: #27272a; }
    .habit-row.done { background: rgba(16, 185, 129, 0.05); border-color: rgba(16, 185, 129, 0.2); }
    
    .checkbox { width: 22px; height: 22px; border-radius: 6px; border: 2px solid #3f3f46; display: flex; align-items: center; justify-content: center; transition: 0.2s; }
    .habit-row.done .checkbox { background: #10b981; border-color: #10b981; }
    
    .btn { display: flex; align-items: center; gap: 8px; font-family: inherit; font-size: 13px; font-weight: 600; border-radius: 10px; padding: 10px 16px; cursor: pointer; transition: 0.2s; border: none; }
    .btn-primary { background: #ffffff; color: #000000; }
    .btn-primary:hover { opacity: 0.9; }
    
    .inp { background: #09090b; border: 1px solid #27272a; color: #fff; border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 14px; width: 100%; outline: none; transition: 0.2s; }
    .inp:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
    .inp.err { border-color: #ef4444; }
    select.inp option { background: #18181b; }
    
    .tabs { display: inline-flex; background: #18181b; padding: 6px; border-radius: 14px; border: 1px solid #27272a; gap: 4px; }
    .tab { font-family: inherit; font-size: 13px; font-weight: 600; padding: 8px 20px; border-radius: 10px; cursor: pointer; transition: 0.2s; border: none; background: transparent; color: #a1a1aa; }
    .tab.active { background: #27272a; color: #fff; }
    
    .stat-box { background: #09090b; border-radius: 16px; padding: 16px; border: 1px solid #27272a; display: flex; flex-direction: column; gap: 8px; }
    
    input[type=range] { -webkit-appearance: none; width: 100%; height: 6px; border-radius: 3px; background: #27272a; outline: none; margin: 15px 0; }
    input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
    
    .fade-in { animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `;

  return (
    <div style={{ minHeight: "100vh" }}>
      <style>{css}</style>

      {/* ══ HEADER ══ */}
      <header
        style={{
          padding: "20px 32px",
          borderBottom: "1px solid #27272a",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          background: "rgba(9,9,11,0.8)",
          backdropFilter: "blur(12px)",
          zIndex: 50,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ background: "#fff", padding: 8, borderRadius: 10 }}>
            <Terminal size={18} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
              OS Overview
            </h1>
            <p style={{ fontSize: 13, color: "#a1a1aa", margin: 0 }}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#a1a1aa", fontWeight: 500 }}>
              Habits
            </div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {checkedCount}/{COMMANDMENTS.length}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#a1a1aa", fontWeight: 500 }}>
              Score
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: sl.color }}>
              {score}/10
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#a1a1aa", fontWeight: 500 }}>
              Spent
            </div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              ₾{totalToday.toFixed(2)}
            </div>
          </div>
          <button className="btn btn-primary" onClick={exportCSV}>
            <Download size={14} /> Export
          </button>
        </div>
      </header>

      {/* ══ MAIN LAYOUT ══ */}
      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 32,
          }}
        >
          <div className="tabs">
            <button
              className={`tab ${tab === "habits" ? "active" : ""}`}
              onClick={() => setTab("habits")}
            >
              Daily Flow
            </button>
            <button
              className={`tab ${tab === "finance" ? "active" : ""}`}
              onClick={() => setTab("finance")}
            >
              Finance
            </button>
            <button
              className={`tab ${tab === "analytics" ? "active" : ""}`}
              onClick={() => setTab("analytics")}
            >
              Analytics
            </button>
          </div>
        </div>

        {tab === "habits" && (
          <div
            className="fade-in"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 360px",
              gap: 24,
            }}
          >
            <div className="bento-card">
              <div className="heading">Core Habits</div>
              {COMMANDMENTS.map((cmd) => {
                const Icon = cmd.icon;
                const done = !!checks[cmd.id];
                return (
                  <div
                    key={cmd.id}
                    className={`habit-row ${done ? "done" : ""}`}
                    onClick={() => toggle(cmd.id)}
                  >
                    <div className="checkbox">
                      {done && <Check size={14} color="#fff" strokeWidth={3} />}
                    </div>
                    <div
                      style={{
                        background: done ? "#10b981" : "#27272a",
                        padding: 8,
                        borderRadius: 8,
                        display: "flex",
                        transition: "0.2s",
                      }}
                    >
                      <Icon size={16} color="#fff" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: done ? "#fff" : "#e4e4e7",
                        }}
                      >
                        {cmd.label}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: done ? "#a1a1aa" : "#71717a",
                          marginTop: 2,
                        }}
                      >
                        {cmd.desc}
                      </div>
                    </div>
                    {cmd.counter && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          background: "#18181b",
                          padding: "4px 8px",
                          borderRadius: 8,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          style={{
                            background: "none",
                            border: "none",
                            color: "#a1a1aa",
                            cursor: "pointer",
                            fontSize: 16,
                          }}
                          onClick={() => setResists((p) => Math.max(0, p - 1))}
                        >
                          −
                        </button>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#10b981",
                            minWidth: 20,
                            textAlign: "center",
                          }}
                        >
                          {resists}
                        </span>
                        <button
                          style={{
                            background: "none",
                            border: "none",
                            color: "#a1a1aa",
                            cursor: "pointer",
                            fontSize: 16,
                          }}
                          onClick={() => setResists((p) => p + 1)}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              <div style={{ marginTop: 24 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#a1a1aa",
                  }}
                >
                  <span>Daily Progress</span>
                  <span>{completion}%</span>
                </div>
                <div
                  style={{
                    height: 6,
                    background: "#27272a",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${completion}%`,
                      background: "#fff",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div
                className="bento-card"
                style={{ background: sl.bg, borderColor: sl.color }}
              >
                <div className="heading" style={{ color: sl.color }}>
                  Daily Rating
                </div>
                <div
                  style={{
                    fontSize: 56,
                    fontWeight: 800,
                    color: sl.color,
                    lineHeight: 1,
                    textAlign: "center",
                  }}
                >
                  {score}
                </div>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 13,
                    fontWeight: 600,
                    color: sl.color,
                    marginTop: 8,
                  }}
                >
                  {sl.text}
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                {[
                  { l: "Resists", v: resists, icon: Flame, color: "#f97316" },
                  {
                    l: "Logged",
                    v: `${history.length}d`,
                    icon: BookOpen,
                    color: "#8b5cf6",
                  },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.l} className="stat-box">
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          alignItems: "center",
                          color: "#a1a1aa",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        <Icon size={14} color={s.color} /> {s.l}
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 700 }}>{s.v}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── FINANCE & ANALYTICS TABS CAN FOLLOW THE SAME BENTO STRUCTURE ── */}
        {/* Using similar classes: 'bento-card', 'inp', 'stat-box' for a unified UI */}
        {tab === "finance" && (
          <div className="fade-in bento-card">
            <div className="heading">Log Transaction</div>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                className="inp"
                style={{ flex: 1 }}
                type="number"
                placeholder="Amount (₾)"
                value={form.amount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, amount: e.target.value }))
                }
              />
              <select
                className="inp"
                style={{ flex: 1 }}
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                className="inp"
                style={{ flex: 2 }}
                placeholder="Notes..."
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
                onKeyDown={(e) => e.key === "Enter" && addExpense()}
              />
              <button className="btn btn-primary" onClick={addExpense}>
                <Plus size={16} /> Add
              </button>
            </div>
            <div
              style={{
                borderTop: "1px solid #27272a",
                paddingTop: 16,
                marginTop: 16,
              }}
            >
              {expenses.map((e) => (
                <div
                  key={e.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderBottom: "1px solid #27272a",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: CAT_COLOR[e.category],
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>
                        {e.category}
                      </div>
                      <div style={{ fontSize: 12, color: "#a1a1aa" }}>
                        {e.notes || "No notes"}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 16 }}
                  >
                    <div style={{ fontWeight: 700 }}>₾{e.amount}</div>
                    <button
                      onClick={() => removeExpense(e.id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#71717a",
                        cursor: "pointer",
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "analytics" && (
          <div
            className="fade-in"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}
          >
            <div className="bento-card">
              <div className="heading">Performance Trend</div>
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="#27272a"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="#71717a"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#71717a"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 10]}
                    />
                    <Tooltip content={<ModernTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: "#10b981", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bento-card">
              <div className="heading">Spend Trend</div>
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="#27272a"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="#71717a"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#71717a"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<ModernTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="spent"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: "#3b82f6", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
