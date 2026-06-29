"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useToast } from "@/context/ToastContext";
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  Sparkles,
  PieChart,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Mail,
  User,
  ArrowDownLeft,
  ArrowUpRight,
  Target,
  Menu,
  X,
} from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Mockup Interactive States
  const [demoExpenses, setDemoExpenses] = useState([
    { id: 1, name: "Rent & Bills", amount: 1200, category: "Bills" },
    { id: 2, name: "Groceries", amount: 450, category: "Food" },
    { id: 3, name: "Transport Commute", amount: 150, category: "Transport" },
    { id: 4, name: "Weekend Outing", amount: 200, category: "Entertainment" },
  ]);
  const [newDemoName, setNewDemoName] = useState("");
  const [newDemoAmount, setNewDemoAmount] = useState("");
  const [newDemoCategory, setNewDemoCategory] = useState("Food");

  const totalDemoExpenses = demoExpenses.reduce((sum, e) => sum + e.amount, 0);
  const demoIncome = 3500;
  const demoSavings = demoIncome - totalDemoExpenses;
  const demoSavingsRate = Math.round((demoSavings / demoIncome) * 100);

  const addDemoExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDemoName || !newDemoAmount) return;
    const amount = parseFloat(newDemoAmount);
    if (isNaN(amount) || amount <= 0) return;

    setDemoExpenses([
      ...demoExpenses,
      {
        id: demoExpenses.length + 1,
        name: newDemoName,
        amount,
        category: newDemoCategory,
      },
    ]);
    setNewDemoName("");
    setNewDemoAmount("");
  };

  const deleteDemoExpense = (id: number) => {
    setDemoExpenses(demoExpenses.filter((e) => e.id !== id));
  };

  const faqs = [
    {
      q: "Is my financial data secure with ExpenseWise?",
      a: "Yes, security is our top priority. We use bcrypt hashing for all passwords, secure JSON Web Tokens for auth sessions, and connect to secured MongoDB Atlas databases.",
    },
    {
      q: "How does the AI Financial Insights engine work?",
      a: "Our system runs smart rule-based aggregation over your monthly spending. It tracks MoM increases, flags high spending velocities, checks budget limits, and estimates savings completion forecasts.",
    },
    {
      q: "Is ExpenseWise free to use?",
      a: "Absolutely! ExpenseWise is 100% free to use. All features, including budget management, income/expense logging, savings tracking, and AI insights, are completely free without any restrictions or hidden costs.",
    },

  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-border transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="ExpenseWise Logo"
              className="h-8 w-8 rounded-full object-cover shadow-md"
            />
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
              ExpenseWise
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#demo" className="hover:text-foreground transition-colors">Live Demo</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-semibold hover:text-primary transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-xl transition-all shadow-md shadow-primary/10 hover:shadow-lg"
            >
              Get Started Free
            </Link>
          </div>

          {/* Mobile Hamburguer */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden px-6 py-4 border-b border-border bg-card flex flex-col gap-4 animate-in slide-in-from-top-4 duration-200">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              Live Demo
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="font-medium text-muted-foreground hover:text-foreground"
            >
              Contact
            </a>
            <hr className="border-border" />
            <div className="flex flex-col gap-2.5">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center font-semibold border border-border px-4 py-2.5 rounded-xl hover:bg-muted"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center font-semibold bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-xl"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-background">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="flex-1 flex flex-col text-center lg:text-left items-center lg:items-start max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Smart AI Insights Engine
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6">
              Take Control of Your Finances with{" "}
              <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
                ExpenseWise
              </span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Track expenses, manage budgets, achieve savings goals, and receive
              AI-powered financial insights. Experience a stunning fintech dashboard
              designed for the future.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link
                href="/register"
                className="flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 rounded-xl text-base font-semibold transition-all shadow-lg shadow-primary/15 hover:shadow-xl hover:shadow-primary/25"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="#demo"
                className="flex items-center justify-center gap-2 border border-border bg-card hover:bg-muted px-8 py-4 rounded-xl text-base font-semibold transition-colors"
              >
                View Live Demo
              </a>
            </div>
          </div>

          {/* Premium Mockup Graphic */}
          <div className="flex-1 w-full max-w-xl lg:max-w-none relative animate-in fade-in zoom-in-95 duration-700">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-indigo-600 rounded-3xl opacity-10 blur-2xl -z-10" />
            <div className="bg-card border border-border rounded-3xl shadow-2xl p-6 glass relative">
              <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs text-muted-foreground font-mono">expensewise.com/demo</span>
              </div>

              {/* Stats Widgets Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background/60 dark:bg-slate-900/60 p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground block mb-1">Current Balance</span>
                  <span className="text-xl sm:text-2xl font-bold">₹12,450.00</span>
                  <span className="text-[10px] text-emerald-500 font-semibold block mt-1">+14.2% MoM</span>
                </div>
                <div className="bg-background/60 dark:bg-slate-900/60 p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground block mb-1">Monthly Saving Rate</span>
                  <span className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">42%</span>
                  <span className="text-[10px] text-indigo-500 font-semibold block mt-1">On Track 🎯</span>
                </div>
              </div>

              {/* Expense Breakdown List preview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground border-b border-border pb-1.5">
                  <span>Category</span>
                  <span>Spent</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Food & Dining
                  </span>
                  <span className="font-semibold">₹450.00</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" /> Bills & Utilities
                  </span>
                  <span className="font-semibold">₹1,200.00</span>
                </div>
                {/* Insights alert card */}
                <div className="mt-4 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-indigo-500" />
                  <div>
                    <span className="font-bold block">AI Recommendation</span>
                    Investments yield 8% higher returns this cycle. Move ₹500 of idle savings to portfolio.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 lg:py-28 max-w-7xl mx-auto px-6 transition-colors">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Everything You Need to Master Your Money
          </h2>
          <p className="text-lg text-muted-foreground">
            Experience premium fintech capabilities crafted with an elegant design layout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center mb-6">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Smart Transactions</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Track your incomes and expenses easily with filters, search, and category tags.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-6">
              <PieChart className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Dynamic Budgets</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Create monthly budgets per category and get system alerts when you reach 80% or 90% utilization.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center mb-6">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">AI-Powered Insights</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Receive smart notifications comparing MoM growth, and evaluating budget velocities.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-6">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Savings Goals & Forecasts</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Set savings goals and watch completion forecasts adapt to your actual monthly savings rate.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center mb-6">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Secure JWT Auth</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Log in with secure cookie-based tokens. Encrypted passwords guarantee account safety.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-6">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Receipt Management</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Upload and store transaction receipts directly. View previews in a responsive built-in receipt gallery.
            </p>
          </div>
        </div>
      </section>

      {/* Live Demo Sandbox */}
      <section id="demo" className="py-20 lg:py-28 bg-slate-50/50 dark:bg-slate-900/30 border-y border-border transition-colors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Try It Out: Interactive Playground
            </h2>
            <p className="text-lg text-muted-foreground">
              Add transactions below to see how our stats and savings rate recalculate instantly.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 max-w-4xl mx-auto">
            {/* Input Form */}
            <div className="flex-1 bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-rose-500" /> Log Demo Expense
              </h3>
              <form onSubmit={addDemoExpense} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                    Description
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Starbucks Coffee"
                    value={newDemoName}
                    onChange={(e) => setNewDemoName(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      placeholder="12.50"
                      value={newDemoAmount}
                      onChange={(e) => setNewDemoAmount(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      Category
                    </label>
                    <select
                      value={newDemoCategory}
                      onChange={(e) => setNewDemoCategory(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    >
                      <option value="Food">Food</option>
                      <option value="Transport">Transport</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Bills">Bills</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl text-sm font-semibold transition-colors mt-2"
                >
                  Log Expense
                </button>
              </form>
            </div>

            {/* Calculations Dashboard View */}
            <div className="flex-1 bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base mb-4 flex items-center justify-between">
                  <span>Interactive Preview</span>
                  <span className="text-xs bg-emerald-500/10 text-primary px-2.5 py-1 rounded-full">
                    Income: ₹3,500
                  </span>
                </h3>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-muted/40 p-4 rounded-xl border border-border">
                    <span className="text-xs text-muted-foreground block mb-1">Spent</span>
                    <span className="text-lg font-bold">₹{totalDemoExpenses.toFixed(2)}</span>
                  </div>
                  <div className="bg-muted/40 p-4 rounded-xl border border-border">
                    <span className="text-xs text-muted-foreground block mb-1">Savings Rate</span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {demoSavingsRate}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Logged Expenses
                  </span>
                  <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                    {demoExpenses.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex items-center justify-between text-xs bg-background p-2.5 rounded-lg border border-border"
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold">{exp.name}</span>
                          <span className="text-[10px] text-muted-foreground">{exp.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-rose-500">-₹{exp.amount}</span>
                          <button
                            onClick={() => deleteDemoExpense(exp.id)}
                            className="text-muted-foreground hover:text-rose-500 p-0.5"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/30 border-y border-border transition-colors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Loved by Thousands of Smart Savers
            </h2>
            <p className="text-lg text-muted-foreground">
              Here is how our users took control of their financial goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-card border border-border p-6 rounded-2xl">
              <p className="text-sm italic text-muted-foreground mb-4 leading-relaxed">
                "ExpenseWise completely changed the way I track my salary. The savings goal forecasted completion date is uncannily accurate, forcing me to curb shopping habits!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                  S
                </div>
                <div>
                  <h4 className="text-xs font-bold">Sarah Jenkins</h4>
                  <span className="text-[10px] text-muted-foreground">Freelance Designer</span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border p-6 rounded-2xl">
              <p className="text-sm italic text-muted-foreground mb-4 leading-relaxed">
                "The budget warnings are life-saving. Exceeding my food budget triggers immediate system notifications, keeping me accountable. Design looks extremely clean."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-500">
                  M
                </div>
                <div>
                  <h4 className="text-xs font-bold">Marcus Chen</h4>
                  <span className="text-[10px] text-muted-foreground">Software Engineer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 lg:py-28 max-w-3xl mx-auto px-6 transition-colors">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground">
            Clear up any questions you have about setting up your ExpenseWise account.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-muted/40 font-semibold text-sm"
                >
                  <span>{faq.q}</span>
                  <HelpCircle className={`h-4.5 w-4.5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180 text-primary" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 pt-1 text-xs text-muted-foreground leading-relaxed border-t border-border/40 animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 lg:py-28 bg-slate-50/50 dark:bg-slate-900/30 border-t border-border transition-colors">
        <div className="max-w-md mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight mb-3">Get in Touch</h2>
            <p className="text-sm text-muted-foreground">
              Have questions or feedback? Drop us a message below.
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const target = e.target as HTMLFormElement;
              const formData = new FormData(target);
              const data = {
                name: formData.get("name"),
                email: formData.get("email"),
                message: formData.get("message"),
              };

              const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID;
              const submitUrl = formspreeId
                ? `https://formspree.io/f/${formspreeId}`
                : "/api/contact";

              setSubmitting(true);
              try {
                const res = await fetch(submitUrl, {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify(data),
                });

                if (res.ok) {
                  target.reset();
                  toast({
                    title: "Message Sent",
                    description: "Thank you for reaching out! We will get back to you shortly.",
                    variant: "success",
                  });
                } else {
                  const errData = await res.json().catch(() => ({}));
                  toast({
                    title: "Submission Failed",
                    description: errData.error || "Failed to deliver message. Please try again.",
                    variant: "destructive",
                  });
                }
              } catch (err) {
                toast({
                  title: "Connection Error",
                  description: "Unable to connect to the server. Please check your network.",
                  variant: "destructive",
                });
              } finally {
                setSubmitting(false);
              }
            }}
            className="space-y-4 bg-card border border-border p-6 rounded-2xl shadow-sm"
          >
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                disabled={submitting}
                placeholder="Jane Doe"
                className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                disabled={submitting}
                placeholder="jane@example.com"
                className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                Message
              </label>
              <textarea
                name="message"
                required
                disabled={submitting}
                rows={4}
                placeholder="How can we help?"
                className="w-full p-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl text-sm font-semibold transition-colors mt-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="ExpenseWise Logo"
              className="h-6 w-6 rounded-full object-cover shadow-sm"
            />
            <span className="font-bold text-base tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
              ExpenseWise
            </span>
          </div>

          <p className="text-xs text-muted-foreground text-center md:text-left">
            &copy; {new Date().getFullYear()} ExpenseWise. Built with Next.js, Tailwind v4 and Mongoose. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#features" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
