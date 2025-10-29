import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { FaTrash, FaPlus, FaChartPie } from 'react-icons/fa';
import './App.css';

function App() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('expense-tracker-transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [text, setText] = useState('');
  const [amount, setAmount] = useState('');
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('Other');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showInsights, setShowInsights] = useState(false);

  const categories = [
    'Food',
    'Travel',
    'Rent',
    'Bills',
    'Shopping',
    'Health',
    'Entertainment',
    'Education',
    'Savings',
    'Other',
  ];

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('expense-tracker-budgets');
    return saved
      ? JSON.parse(saved)
      : {
          Food: 8000,
          Travel: 3000,
          Rent: 15000,
          Bills: 5000,
          Shopping: 4000,
          Health: 3000,
          Entertainment: 2000,
          Education: 3000,
          Savings: 10000,
          Other: 2000,
        };
  });

  useEffect(() => {
    localStorage.setItem('expense-tracker-transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('expense-tracker-budgets', JSON.stringify(budgets));
  }, [budgets]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(value || 0));

  const addTransaction = (e) => {
    e.preventDefault();
    if (!text.trim() || !amount) return;

    const newTransaction = {
      id: uuidv4(),
      text: text.trim(),
      amount: +amount,
      date: new Date().toISOString(),
      category,
    };

    setTransactions([newTransaction, ...transactions]);
    setText('');
    setAmount('');
    setCategory('Other');
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const filteredTransactions = transactions.filter((t) => {
    if (filter === 'income') return t.amount > 0;
    if (filter === 'expense') return t.amount < 0;
    return true;
  });

  const categoryFilteredTransactions = filteredTransactions.filter((t) =>
    categoryFilter === 'all' ? true : t.category === categoryFilter
  );

  const balance = transactions.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2);
  const income = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, curr) => acc + curr.amount, 0)
    .toFixed(2);
  const expense = Math.abs(
    transactions.filter((t) => t.amount < 0).reduce((acc, curr) => acc + curr.amount, 0)
  ).toFixed(2);

  const now = new Date();
  const monthTx = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  const monthExpensesByCategory = categories.reduce((acc, cat) => {
    const total = monthTx
      .filter((t) => t.category === cat && t.amount < 0)
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    acc[cat] = total;
    return acc;
  }, {});

  const handleBudgetChange = (cat, value) => {
    setBudgets((b) => ({ ...b, [cat]: Number(value || 0) }));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Expense Tracker</h1>
        <button
          className="logout-btn"
          onClick={() => {
            localStorage.setItem('auth', 'false');
            navigate('/login', { replace: true });
          }}
        >
          Logout
        </button>
      </header>

      <section className="balance-card">
        <h3>Your Balance</h3>
        <h2>{formatCurrency(balance)}</h2>
        <div className="summary-row">
          <div className="summary-box income-box">
            <h4>Income</h4>
            <p>+{formatCurrency(income)}</p>
          </div>
          <div className="summary-box expense-box">
            <h4>Expense</h4>
            <p>-{formatCurrency(expense)}</p>
          </div>
        </div>
      </section>

      <section className="insights">
        <div className="insights-header">
          <h3>
            <FaChartPie /> Monthly Insights
          </h3>
          <button className="link-btn" onClick={() => setShowInsights((v) => !v)}>
            {showInsights ? 'Hide' : 'Show'}
          </button>
        </div>

        {showInsights && (
          <ul className="insights-list">
            {categories.map((cat) => {
              const spent = monthExpensesByCategory[cat] || 0;
              const budget = budgets[cat] || 0;
              const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
              return (
                <li key={cat} className="insight-item">
                  <div className="insight-row">
                    <span>{cat}</span>
                    <span>{formatCurrency(spent)}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: `${pct}%` }}></div>
                  </div>
                  <div className="budget-edit">
                    <small>{pct}% of {formatCurrency(budget)}</small>
                    <input
                      type="number"
                      value={budget}
                      min="0"
                      onChange={(e) => handleBudgetChange(cat, e.target.value)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="transaction-form">
        <h3>Add Transaction</h3>
        <form onSubmit={addTransaction}>
          <label>Description</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter description"
            required
          />
          <label>Amount (use - for expense)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            required
          />
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-add">
            <FaPlus /> Add
          </button>
        </form>
      </section>

      <section className="transaction-list">
        <div className="filter-bar">
          <h3>Transaction History</h3>
          <div className="filter-group">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {categoryFilteredTransactions.length === 0 ? (
          <p className="no-transactions">No transactions yet</p>
        ) : (
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categoryFilteredTransactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.text}</td>
                  <td>{t.category}</td>
                  <td className={t.amount < 0 ? 'minus' : 'plus'}>
                    {formatCurrency(Math.abs(t.amount))}
                  </td>
                  <td>
                    <button className="delete-btn" onClick={() => deleteTransaction(t.id)}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default App;
