import { useState, useReducer, useCallback } from "react";

// ─── Color palette & theme ────────────────────────────────────────────
const theme = {
  bg: "#0F0F13",
  card: "#1A1A24",
  cardBorder: "#2A2A3A",
  accent: "#6C63FF",
  accentLight: "#8B84FF",
  green: "#2DD4BF",
  red: "#F87171",
  yellow: "#FBBF24",
  text: "#F0F0F8",
  textMuted: "#8888AA",
  inputBg: "#22223A",
};

const CATEGORIES = [
  { id: "food", label: "🍔 Food", color: theme.yellow },
  { id: "transport", label: "🚗 Transport", color: "#60A5FA" },
  { id: "entertainment", label: "🎬 Entertainment", color: "#A78BFA" },
  { id: "health", label: "💊 Health", color: theme.green },
  { id: "shopping", label: "🛍️ Shopping", color: "#F472B6" },
  { id: "other", label: "📦 Other", color: theme.textMuted },
];

// ─── Reducer ──────────────────────────────────────────────────────────
const initialState = {
  expenses: [
    { id: 1, title: "Grocery Shopping", amount: 45.5, category: "food", date: "2026-04-25", note: "" },
    { id: 2, title: "Bus Pass", amount: 30.0, category: "transport", date: "2026-04-24", note: "Monthly" },
    { id: 3, title: "Netflix", amount: 15.99, category: "entertainment", date: "2026-04-22", note: "" },
    { id: 4, title: "Pharmacy", amount: 12.4, category: "health", date: "2026-04-20", note: "Vitamins" },
  ],
  nextId: 5,
  budget: 500,
};

function reducer(state, action) {
  switch (action.type) {
    case "ADD_EXPENSE":
      return {
        ...state,
        expenses: [{ ...action.payload, id: state.nextId }, ...state.expenses],
        nextId: state.nextId + 1,
      };
    case "DELETE_EXPENSE":
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) };
    case "SET_BUDGET":
      return { ...state, budget: action.budget };
    default:
      return state;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────
const fmt = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const getCat = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[5];
const today = () => new Date().toISOString().slice(0, 10);

// ─── Small components ─────────────────────────────────────────────────
function StatusBar({ total, budget }) {
  const pct = Math.min((total / budget) * 100, 100);
  const color = pct > 85 ? theme.red : pct > 60 ? theme.yellow : theme.green;
  return (
    <div style={{ padding: "20px 24px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ color: theme.textMuted, fontSize: 12, fontFamily: "monospace" }}>
          MONTHLY BUDGET
        </span>
        <span style={{ color, fontSize: 12, fontFamily: "monospace", fontWeight: 700 }}>
          {Math.round(pct)}% USED
        </span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 99,
          background: theme.inputBg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: 99,
            background: `linear-gradient(90deg, ${theme.accent}, ${color})`,
            transition: "width 0.5s ease",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ color: theme.textMuted, fontSize: 11 }}>Spent: {fmt(total)}</span>
        <span style={{ color: theme.textMuted, fontSize: 11 }}>Budget: {fmt(budget)}</span>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color, icon }) {
  return (
    <div
      style={{
        flex: 1,
        background: theme.card,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 14,
        padding: "14px 12px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
      <div style={{ color, fontSize: 15, fontWeight: 700 }}>{value}</div>
      <div style={{ color: theme.textMuted, fontSize: 10, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function ExpenseItem({ expense, onDelete }) {
  const cat = getCat(expense.category);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        background: theme.card,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 12,
        marginBottom: 8,
        transition: "transform 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateX(3px)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateX(0)")}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: cat.color + "22",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          flexShrink: 0,
        }}
      >
        {cat.label.split(" ")[0]}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: 600,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {expense.title}
        </div>
        <div style={{ color: theme.textMuted, fontSize: 11, marginTop: 1 }}>
          {expense.date} · {cat.label.split(" ").slice(1).join(" ")}
          {expense.note ? ` · ${expense.note}` : ""}
        </div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ color: theme.red, fontSize: 15, fontWeight: 700 }}>
          -{fmt(expense.amount)}
        </div>
        <button
          onClick={() => onDelete(expense.id)}
          style={{
            background: "none",
            border: "none",
            color: theme.textMuted,
            cursor: "pointer",
            fontSize: 11,
            marginTop: 2,
            padding: 0,
          }}
        >
          remove
        </button>
      </div>
    </div>
  );
}

// ─── Add Expense Modal ────────────────────────────────────────────────
function AddModal({ onAdd, onClose }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "food",
    date: today(),
    note: "",
  });
  const [error, setError] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.title.trim()) return setError("Title is required");
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return setError("Enter a valid amount");
    setError("");
    onAdd({ ...form, amount: amt });
    onClose();
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    background: theme.inputBg,
    border: `1px solid ${theme.cardBorder}`,
    borderRadius: 10,
    color: theme.text,
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle = { color: theme.textMuted, fontSize: 11, marginBottom: 4, display: "block" };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 16,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: theme.card,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 20,
          padding: 24,
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <span style={{ color: theme.text, fontSize: 17, fontWeight: 700 }}>
            Add Expense
          </span>
          <button
            onClick={onClose}
            style={{
              background: theme.inputBg,
              border: "none",
              borderRadius: 8,
              color: theme.textMuted,
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>TITLE</label>
            <input
              style={inputStyle}
              placeholder="e.g. Coffee"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div>
            <label style={labelStyle}>AMOUNT ($)</label>
            <input
              style={inputStyle}
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
            />
          </div>
          <div>
            <label style={labelStyle}>CATEGORY</label>
            <select
              style={{ ...inputStyle, cursor: "pointer" }}
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>DATE</label>
            <input
              style={inputStyle}
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </div>
          <div>
            <label style={labelStyle}>NOTE (optional)</label>
            <input
              style={inputStyle}
              placeholder="Extra info..."
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
            />
          </div>
          {error && (
            <div
              style={{
                color: theme.red,
                fontSize: 12,
                background: theme.red + "22",
                padding: "8px 12px",
                borderRadius: 8,
              }}
            >
              ⚠ {error}
            </div>
          )}
          <button
            onClick={handleSubmit}
            style={{
              background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`,
              border: "none",
              borderRadius: 12,
              color: "#fff",
              padding: "13px",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            Add Expense
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Budget Modal ─────────────────────────────────────────────────────
function BudgetModal({ current, onSave, onClose }) {
  const [val, setVal] = useState(String(current));
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 16,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: theme.card,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 20,
          padding: 24,
          width: "100%",
          maxWidth: 300,
        }}
      >
        <div style={{ color: theme.text, fontSize: 17, fontWeight: 700, marginBottom: 16 }}>
          Set Monthly Budget
        </div>
        <input
          style={{
            width: "100%",
            padding: "10px 12px",
            background: theme.inputBg,
            border: `1px solid ${theme.cardBorder}`,
            borderRadius: 10,
            color: theme.text,
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            marginBottom: 14,
          }}
          type="number"
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              background: theme.inputBg,
              border: `1px solid ${theme.cardBorder}`,
              borderRadius: 10,
              color: theme.textMuted,
              padding: "10px",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              const n = parseFloat(val);
              if (n > 0) { onSave(n); onClose(); }
            }}
            style={{
              flex: 1,
              background: theme.accent,
              border: "none",
              borderRadius: 10,
              color: "#fff",
              padding: "10px",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────
function HomeScreen({ state, dispatch, navigate }) {
  const [showAdd, setShowAdd] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [filter, setFilter] = useState("all");

  const total = state.expenses.reduce((s, e) => s + e.amount, 0);
  const remaining = state.budget - total;

  const filtered =
    filter === "all" ? state.expenses : state.expenses.filter((e) => e.category === filter);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div
        style={{
          padding: "20px 24px 16px",
          background: `linear-gradient(180deg, ${theme.accent}18 0%, transparent 100%)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ color: theme.textMuted, fontSize: 12, letterSpacing: 2 }}>
              TOTAL SPENT
            </div>
            <div
              style={{
                color: theme.text,
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: -1,
                lineHeight: 1.1,
              }}
            >
              {fmt(total)}
            </div>
            <div
              style={{
                color: remaining >= 0 ? theme.green : theme.red,
                fontSize: 13,
                marginTop: 2,
              }}
            >
              {remaining >= 0
                ? `${fmt(remaining)} remaining`
                : `${fmt(Math.abs(remaining))} over budget`}
            </div>
          </div>
          <button
            onClick={() => setShowBudget(true)}
            style={{
              background: theme.inputBg,
              border: `1px solid ${theme.cardBorder}`,
              borderRadius: 10,
              color: theme.textMuted,
              padding: "6px 12px",
              cursor: "pointer",
              fontSize: 11,
            }}
          >
            ⚙ Budget
          </button>
        </div>
      </div>

      {/* Budget bar */}
      <StatusBar total={total} budget={state.budget} />

      {/* Summary row */}
      <div style={{ display: "flex", gap: 8, padding: "16px 24px 8px" }}>
        <SummaryCard
          label="TRANSACTIONS"
          value={state.expenses.length}
          color={theme.accentLight}
          icon="📊"
        />
        <SummaryCard
          label="HIGHEST"
          value={
            state.expenses.length
              ? fmt(Math.max(...state.expenses.map((e) => e.amount)))
              : "$0"
          }
          color={theme.yellow}
          icon="🔺"
        />
        <SummaryCard
          label="AVG / ITEM"
          value={
            state.expenses.length
              ? fmt(total / state.expenses.length)
              : "$0"
          }
          color={theme.green}
          icon="〜"
        />
      </div>

      {/* Category filter */}
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "4px 24px 12px",
          overflowX: "auto",
        }}
      >
        {[{ id: "all", label: "All", color: theme.accent }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            style={{
              background: filter === c.id ? c.color + "33" : theme.inputBg,
              border: `1px solid ${filter === c.id ? c.color : theme.cardBorder}`,
              borderRadius: 99,
              color: filter === c.id ? c.color : theme.textMuted,
              padding: "5px 12px",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: filter === c.id ? 700 : 400,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Expense list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 24px" }}>
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              color: theme.textMuted,
              padding: "40px 0",
              fontSize: 14,
            }}
          >
            No expenses yet. Add one below!
          </div>
        ) : (
          filtered.map((exp) => (
            <ExpenseItem
              key={exp.id}
              expense={exp}
              onDelete={(id) => dispatch({ type: "DELETE_EXPENSE", id })}
            />
          ))
        )}
      </div>

      {/* Add button */}
      <div style={{ padding: "16px 24px" }}>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            width: "100%",
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`,
            border: "none",
            borderRadius: 14,
            color: "#fff",
            padding: "15px",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: 0.5,
            boxShadow: `0 4px 20px ${theme.accent}44`,
          }}
        >
          + Add Expense
        </button>
      </div>

      {showAdd && (
        <AddModal
          onAdd={(exp) => dispatch({ type: "ADD_EXPENSE", payload: exp })}
          onClose={() => setShowAdd(false)}
        />
      )}
      {showBudget && (
        <BudgetModal
          current={state.budget}
          onSave={(b) => dispatch({ type: "SET_BUDGET", budget: b })}
          onClose={() => setShowBudget(false)}
        />
      )}
    </div>
  );
}

function StatsScreen({ state }) {
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);

  const byCategory = CATEGORIES.map((cat) => {
    const sum = state.expenses
      .filter((e) => e.category === cat.id)
      .reduce((s, e) => s + e.amount, 0);
    return { ...cat, sum, pct: total > 0 ? (sum / total) * 100 : 0 };
  }).filter((c) => c.sum > 0);

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "20px 24px" }}>
      <div style={{ color: theme.text, fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
        Spending Breakdown
      </div>
      <div style={{ color: theme.textMuted, fontSize: 13, marginBottom: 24 }}>
        Where your money goes
      </div>

      {byCategory.length === 0 ? (
        <div style={{ color: theme.textMuted, textAlign: "center", padding: "40px 0" }}>
          No spending data yet.
        </div>
      ) : (
        byCategory.map((cat) => (
          <div
            key={cat.id}
            style={{
              background: theme.card,
              border: `1px solid ${theme.cardBorder}`,
              borderRadius: 14,
              padding: "14px 16px",
              marginBottom: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
                alignItems: "center",
              }}
            >
              <span style={{ color: theme.text, fontSize: 14 }}>{cat.label}</span>
              <span style={{ color: cat.color, fontSize: 14, fontWeight: 700 }}>
                {fmt(cat.sum)}
              </span>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 99,
                background: theme.inputBg,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${cat.pct}%`,
                  borderRadius: 99,
                  background: cat.color,
                  transition: "width 0.6s ease",
                }}
              />
            </div>
            <div
              style={{ color: theme.textMuted, fontSize: 11, marginTop: 4, textAlign: "right" }}
            >
              {cat.pct.toFixed(1)}% of total
            </div>
          </div>
        ))
      )}

      {/* Budget overview box */}
      <div
        style={{
          background: `linear-gradient(135deg, ${theme.accent}22, ${theme.card})`,
          border: `1px solid ${theme.accent}44`,
          borderRadius: 14,
          padding: 16,
          marginTop: 8,
        }}
      >
        <div style={{ color: theme.accentLight, fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
          BUDGET OVERVIEW
        </div>
        {[
          ["Monthly Budget", fmt(state.budget), theme.text],
          ["Total Spent", fmt(total), theme.red],
          [
            "Remaining",
            fmt(state.budget - total),
            state.budget - total >= 0 ? theme.green : theme.red,
          ],
        ].map(([label, value, color]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
              fontSize: 13,
            }}
          >
            <span style={{ color: theme.textMuted }}>{label}</span>
            <span style={{ color, fontWeight: 600 }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [tab, setTab] = useState("home");

  const tabs = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "stats", icon: "📈", label: "Stats" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        padding: "20px 0",
      }}
    >
      {/* Phone frame */}
      <div
        style={{
          width: 390,
          height: 720,
          background: theme.bg,
          borderRadius: 40,
          border: `2px solid ${theme.cardBorder}`,
          boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 0 6px ${theme.card}, inset 0 1px 0 rgba(255,255,255,0.05)`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        {/* Status notch */}
        <div
          style={{
            height: 36,
            background: theme.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            flexShrink: 0,
          }}
        >
          <span style={{ color: theme.textMuted, fontSize: 11, fontWeight: 600 }}>9:41</span>
          <div
            style={{
              width: 100,
              height: 18,
              background: "#000",
              borderRadius: 99,
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
            }}
          />
          <span style={{ color: theme.textMuted, fontSize: 11 }}>▪▪▪ 🔋</span>
        </div>

        {/* Screen content */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {tab === "home" && (
            <HomeScreen state={state} dispatch={dispatch} navigate={setTab} />
          )}
          {tab === "stats" && <StatsScreen state={state} />}
        </div>

        {/* Bottom navigation */}
        <div
          style={{
            display: "flex",
            background: theme.card,
            borderTop: `1px solid ${theme.cardBorder}`,
            flexShrink: 0,
          }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                padding: "10px 0 14px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
              }}
            >
              <span style={{ fontSize: 20 }}>{t.icon}</span>
              <span
                style={{
                  fontSize: 10,
                  color: tab === t.id ? theme.accent : theme.textMuted,
                  fontWeight: tab === t.id ? 700 : 400,
                  letterSpacing: 0.5,
                }}
              >
                {t.label.toUpperCase()}
              </span>
              {tab === t.id && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 30,
                    height: 3,
                    background: theme.accent,
                    borderRadius: "3px 3px 0 0",
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
