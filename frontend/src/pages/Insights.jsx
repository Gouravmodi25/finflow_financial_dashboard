import React, { useEffect, useState } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Award,
  AlertCircle,
  Target,
  Calendar,
  Zap,
  PiggyBank,
  Download,
  FileText,
  FileJson,
  ChevronDown,
} from "lucide-react";
import { insightAPI, transactionAPI } from "../services/api";
import { useTransactions } from "../context/TransactionContext";
import { exportCSV, exportJSON, exportSummaryCSV } from "../services/exportUtils";
import toast from "react-hot-toast";

const COLORS = ["#22c55e","#3b82f6","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#ec4899","#84cc16","#f97316","#6366f1"];

function fmt(n) {
  const abs = Math.abs(n || 0);
  if (abs >= 100000) return `₹${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `₹${(abs / 1000).toFixed(1)}K`;
  return `₹${abs.toFixed(0)}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p style={{ color: "#94a3b8", fontSize: 11, marginBottom: 6 }}>{label}</p>
      {payload.map((e, i) => (
        <div key={i} style={{ display: "flex", gap: 8, fontSize: 13 }}>
          <span style={{ color: "#94a3b8" }}>{e.name}:</span>
          <span style={{ color: "#f1f5f9", fontFamily: "JetBrains Mono, monospace" }}>
            {fmt(e.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ── NO hover:shadow-lg or transition-all — they create stacking contexts ──────
function InsightCard({ icon: Icon, title, value, subtitle, bg, badge, delay = 0 }) {
  return (
    <div
      className="card p-5"
      style={{ animationDelay: `${delay}ms`, animation: 'slideUp 0.4s ease-out both' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${bg} shadow-lg`}>
          <Icon size={15} className="text-white" />
        </div>
        {badge && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              badge === "good"
                ? "bg-green-500/10 text-green-500 border border-green-500/20"
                : badge === "bad"
                ? "bg-red-500/10 text-red-500 border border-red-500/20"
                : "bg-slate-500/10 border border-slate-500/20"
            }`}
            style={badge === "neutral" ? { color: "var(--text-muted)" } : {}}
          >
            {badge === "good" ? "↑ Good" : badge === "bad" ? "↓ High" : "— Neutral"}
          </span>
        )}
      </div>
      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
        {title}
      </p>
      <p className="text-xl font-bold mt-1" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>
        {value}
      </p>
      {subtitle && (
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ── ExportMenu — dropdown uses absolute inside a z-index:9999 wrapper ─────────
function ExportMenu({ data, categories, transactions }) {
  const [open, setOpen] = useState(false);

  const doExport = (type) => {
    try {
      if (type === "summary-csv") { exportSummaryCSV(data, categories); toast.success("Summary exported as CSV!"); }
      if (type === "txn-csv") { exportCSV(transactions); toast.success("Transactions exported as CSV!"); }
      if (type === "txn-json") { exportJSON(transactions); toast.success("Transactions exported as JSON!"); }
    } catch { toast.error("Export failed"); }
    setOpen(false);
  };

  const items = [
    { type: "summary-csv", icon: FileText, label: "Summary CSV", color: "text-green-500" },
    { type: "txn-csv", icon: FileText, label: "Transactions CSV", color: "text-blue-500" },
    { type: "txn-json", icon: FileJson, label: "Transactions JSON", color: "text-violet-500" },
  ];

  return (
    <>
      {/* Backdrop to close on outside click */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 9998 }}
        />
      )}

      {/* Wrapper with very high z-index so dropdown is ALWAYS on top */}
      <div style={{ position: "relative", zIndex: 9999, display: "inline-block" }}>
        <button
          onClick={() => setOpen(!open)}
          className="btn-secondary flex items-center gap-2 text-sm whitespace-nowrap"
        >
          <Download size={14} /> Export Report
          <ChevronDown
            size={12}
            style={{
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          />
        </button>

        {open && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 8px)",
              right: 0,
              width: 210,
              zIndex: 9999,
              background: "var(--card-bg)",
              border: "1px solid var(--border-color)",
              borderRadius: 12,
              boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
              overflow: "hidden",
            }}
          >
            {items.map((item, i) => (
              <button
                key={item.type}
                onClick={() => doExport(item.type)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 16px",
                  fontSize: 14,
                  textAlign: "left",
                  background: "transparent",
                  border: "none",
                  borderTop: i > 0 ? "1px solid var(--border-color)" : "none",
                  color: "var(--text-primary)",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--input-bg)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <item.icon size={14} className={item.color} />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default function Insights() {
  const { transactions } = useTransactions();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [ins, cat, tr] = await Promise.all([
          insightAPI.get(),
          transactionAPI.getCategoryBreakdown({ type: "expense", year: new Date().getFullYear() }),
          transactionAPI.getMonthlyTrends({ months: 6 }),
        ]);
        setData(ins.data);
        setCategories(cat.data);
        setTrends(tr.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const mc = data?.monthlyComparison;
  const savingsRate = mc ? ((mc.thisMonthIncome - mc.thisMonthExpenses) / (mc.thisMonthIncome || 1)) * 100 : 0;
  const radarData = categories.slice(0, 8).map((c) => ({ category: c.category.split(" ")[0], amount: c.total }));
  const axisStyle = { fill: "var(--text-muted)", fontSize: 11 };
  const gridStyle = { stroke: "var(--border-color)" };

  if (loading) {
    return (
      <div className="p-5 space-y-5 max-w-7xl mx-auto">
        <div className="skeleton h-8 w-36 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
        <div className="skeleton h-40 rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2].map((i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 max-w-7xl mx-auto page-content" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Header — overflow:visible so dropdown is never clipped ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, overflow: 'visible' }}>
        <div>
          <h1 className="font-bold text-2xl" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>
            Insights
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            Your financial health at a glance
          </p>
        </div>
        <ExportMenu data={data} categories={categories} transactions={transactions} />
      </div>

      {/* ── Key metric cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <InsightCard icon={Award} title="Top Expense" value={data?.topExpenseCategory?.name || "N/A"}
          subtitle={data?.topExpenseCategory ? `${data.topExpenseCategory.count} txns · ${fmt(data.topExpenseCategory.total)}` : "No data"}
          bg="bg-orange-500" badge={data?.topExpenseCategory ? "bad" : "neutral"} delay={0} />
        <InsightCard icon={Calendar} title="Avg Daily Spend" value={fmt(parseFloat(data?.avgDailyExpense || 0))}
          subtitle="This month so far" bg="bg-blue-500" delay={50} />
        <InsightCard icon={PiggyBank} title="Savings This Month"
          value={data?.savingsThisMonth >= 0 ? fmt(data.savingsThisMonth) : `-${fmt(Math.abs(data?.savingsThisMonth || 0))}`}
          subtitle={data?.savingsThisMonth >= 0 ? "Positive savings 🎉" : "Exceeds income"}
          bg={data?.savingsThisMonth >= 0 ? "bg-green-500" : "bg-red-500"}
          badge={data?.savingsThisMonth >= 0 ? "good" : "bad"} delay={100} />
        <InsightCard icon={Target} title="Savings Rate" value={`${Math.max(0, savingsRate).toFixed(1)}%`}
          subtitle="Of income saved this month" bg="bg-violet-500"
          badge={savingsRate >= 20 ? "good" : savingsRate >= 0 ? "neutral" : "bad"} delay={150} />
      </div>

      {/* ── Month-over-month ── */}
      <div className="card p-5">
        <h3 className="font-bold text-base mb-1" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>
          Month-over-Month Comparison
        </h3>
        <p className="text-xs mb-5" style={{ color: "var(--text-muted)" }}>This month vs last month</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {[
            { label: "Income", current: mc?.thisMonthIncome || 0, prev: mc?.lastMonthIncome || 0, change: mc?.incomeChange || 0, goodWhenPos: true, bar: "#22c55e", prevBar: "#94a3b8" },
            { label: "Expenses", current: mc?.thisMonthExpenses || 0, prev: mc?.lastMonthExpenses || 0, change: mc?.expenseChange || 0, goodWhenPos: false, bar: "#ef4444", prevBar: "#94a3b8" },
          ].map(({ label, current, prev, change, goodWhenPos, bar, prevBar }) => {
            const isGood = goodWhenPos ? change >= 0 : change <= 0;
            const maxVal = Math.max(current, prev, 1);
            return (
              <div key={label}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{label}</span>
                  <div className={`flex items-center gap-1 text-xs font-medium ${isGood ? "text-green-500" : "text-red-500"}`}>
                    {isGood ? <TrendingDown size={11} /> : <TrendingUp size={11} />}
                    {Math.abs(change)}%
                  </div>
                </div>
                <div className="space-y-3">
                  {[{ name: "This month", val: current, color: bar }, { name: "Last month", val: prev, color: prevBar }].map((row) => (
                    <div key={row.name}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span style={{ color: "var(--text-muted)" }}>{row.name}</span>
                        <span className="font-mono font-medium" style={{ color: "var(--text-secondary)" }}>{fmt(row.val)}</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--input-bg)" }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, (row.val / maxVal) * 100)}%`, background: row.color, opacity: row.name === "Last month" ? 0.4 : 1, transition: 'width 0.7s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 6-Month Line Chart ── */}
      <div className="card p-5">
        <h3 className="font-bold text-base mb-1" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>6-Month Trend</h3>
        <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>Income, Expense & Net savings</p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trends.map((t) => ({ ...t, net: t.income - t.expense }))} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} {...gridStyle} strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-muted)", paddingTop: 8 }} />
            <Line type="monotone" dataKey="income" name="Income" stroke="#22c55e" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="net" name="Net Savings" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 3" dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Bottom Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="font-bold text-base mb-1" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>Expense Breakdown</h3>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>By category this year</p>
          {categories.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categories.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 15, bottom: 0, left: 5 }}>
                <CartesianGrid horizontal={false} {...gridStyle} strokeDasharray="3 3" />
                <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <YAxis dataKey="category" type="category" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={false} tickLine={false} width={88} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" name="Amount" radius={[0, 4, 4, 0]} maxBarSize={18}>
                  {categories.slice(0, 8).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-sm" style={{ color: "var(--text-muted)" }}>No data available</div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-bold text-base mb-1" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>Spending Radar</h3>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>Category distribution pattern</p>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis dataKey="category" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                <Radar name="Spending" dataKey="amount" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
                <Tooltip formatter={(v) => [fmt(v), "Amount"]} contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-sm" style={{ color: "var(--text-muted)" }}>No data available</div>
          )}
        </div>
      </div>

      {/* ── Smart Observations ── */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
            <Zap size={14} className="text-green-500" />
          </div>
          <h3 className="font-bold text-base" style={{ fontFamily: "Syne, sans-serif", color: "var(--text-primary)" }}>Smart Observations</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              Icon: data?.topExpenseCategory ? AlertCircle : Award,
              color: "text-orange-500", bg: "rgba(249,115,22,0.08)", border: "rgba(249,115,22,0.2)",
              text: data?.topExpenseCategory
                ? `Your biggest spending category is ${data.topExpenseCategory.name} with ${fmt(data.topExpenseCategory.total)} spent across ${data.topExpenseCategory.count} transactions this year.`
                : "No expense data recorded yet. Start adding transactions to see insights.",
            },
            {
              Icon: (mc?.expenseChange || 0) > 0 ? TrendingUp : TrendingDown,
              color: (mc?.expenseChange || 0) > 0 ? "text-red-500" : "text-green-500",
              bg: (mc?.expenseChange || 0) > 0 ? "rgba(239,68,68,0.08)" : "rgba(34,197,94,0.08)",
              border: (mc?.expenseChange || 0) > 0 ? "rgba(239,68,68,0.2)" : "rgba(34,197,94,0.2)",
              text: (mc?.expenseChange || 0) > 0
                ? `Expenses increased by ${mc.expenseChange}% compared to last month. Consider reviewing your ${data?.topExpenseCategory?.name || "spending"}.`
                : `Expenses decreased by ${Math.abs(mc?.expenseChange || 0)}% vs last month — great financial discipline!`,
            },
            {
              Icon: savingsRate >= 20 ? Award : AlertCircle,
              color: savingsRate >= 20 ? "text-green-500" : "text-yellow-500",
              bg: savingsRate >= 20 ? "rgba(34,197,94,0.08)" : "rgba(234,179,8,0.08)",
              border: savingsRate >= 20 ? "rgba(34,197,94,0.2)" : "rgba(234,179,8,0.2)",
              text: savingsRate >= 20
                ? `Excellent! You're saving ${savingsRate.toFixed(0)}% of income this month, well above the recommended 20%.`
                : `Try to save at least 20% of your income. Your current savings rate is ${Math.max(0, savingsRate).toFixed(0)}%.`,
            },
          ].map((obs, i) => (
            <div key={i} className="flex gap-3 p-4 rounded-xl" style={{ background: obs.bg, border: `1px solid ${obs.border}` }}>
              <obs.Icon size={15} className={`${obs.color} flex-shrink-0 mt-0.5`} />
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{obs.text}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
