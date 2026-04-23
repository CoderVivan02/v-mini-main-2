import {
  AlertOctagon,
  Banknote,
  BarChart3,
  CarFront,
  CreditCard,
  Plus,
  ShieldCheck
} from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import ChartPanel from "../components/ChartPanel";
import PaymentModal from "../components/PaymentModal";
import RecentViolations from "../components/RecentViolations";
import SearchFilters from "../components/SearchFilters";
import Spinner from "../components/Spinner";
import StatCard from "../components/StatCard";
import ViolationFormModal from "../components/ViolationFormModal";
import ViolationTable from "../components/ViolationTable";
import {
  createPayment,
  createViolation,
  deleteViolation,
  exportViolationsCsv,
  fetchAnalytics,
  fetchPayments,
  fetchViolations,
  updateViolation
} from "../services/api";
import { formatCurrency } from "../services/constants";

const pieColors = ["#06b6d4", "#f97316", "#10b981", "#8b5cf6"];

const defaultAnalytics = {
  summary: {
    totalViolations: 0,
    totalFineAmount: 0,
    totalFinesCollected: 0,
    pendingFineAmount: 0,
    paidFineAmount: 0,
    pendingViolations: 0,
    paidViolations: 0,
    repeatOffendersCount: 0,
    mostCommonViolation: "No data"
  },
  charts: {
    dailyTrends: [],
    monthlyTrends: [],
    commonViolations: []
  },
  recentViolations: []
};

const defaultFilters = {
  search: "",
  status: "",
  violationType: "",
  startDate: "",
  endDate: "",
  page: 1,
  limit: 8
};

const DashboardPage = () => {
  const [analytics, setAnalytics] = useState(defaultAnalytics);
  const [payments, setPayments] = useState([]);
  const [violationsState, setViolationsState] = useState({
    violations: [],
    pagination: {
      page: 1,
      limit: 8,
      total: 0,
      totalPages: 1
    }
  });
  const [filters, setFilters] = useState(defaultFilters);
  const [tableLoading, setTableLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(true);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState(null);
  const [paymentViolation, setPaymentViolation] = useState(null);
  const deferredSearch = useDeferredValue(filters.search);

  const loadAnalytics = async () => {
    const response = await fetchAnalytics();
    setAnalytics(response);
  };

  const loadPayments = async () => {
    const response = await fetchPayments();
    setPayments(response.payments);
  };

  const loadViolations = async () => {
    setTableLoading(true);
    try {
      const response = await fetchViolations({
        ...filters,
        search: deferredSearch
      });
      setViolationsState({
        violations: response.violations,
        pagination: response.pagination
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load violations.");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    const loadPage = async () => {
      setPageLoading(true);
      try {
        await Promise.all([loadAnalytics(), loadPayments()]);
      } catch (error) {
        toast.error(error.response?.data?.message || "Unable to load dashboard analytics.");
      } finally {
        setPageLoading(false);
      }
    };

    loadPage();
  }, []);

  useEffect(() => {
    loadViolations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    deferredSearch,
    filters.status,
    filters.violationType,
    filters.startDate,
    filters.endDate,
    filters.page,
    filters.limit
  ]);

  const refreshAll = async () => {
    await Promise.all([loadAnalytics(), loadPayments(), loadViolations()]);
  };

  const handleFilterChange = (field, value) => {
    startTransition(() => {
      setFilters((currentFilters) => ({
        ...currentFilters,
        [field]: value,
        page: field === "page" ? value : 1
      }));
    });
  };

  const handleClearFilters = () => {
    startTransition(() => {
      setFilters(defaultFilters);
    });
  };

  const handleViolationSubmit = async (payload) => {
    setModalSubmitting(true);
    try {
      const response = selectedViolation
        ? await updateViolation(selectedViolation._id, payload)
        : await createViolation(payload);

      toast.success(response.message);
      setFormModalOpen(false);
      setSelectedViolation(null);
      await refreshAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save the violation.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteViolation = async (violation) => {
    const shouldDelete = window.confirm(
      `Delete violation for ${violation.vehicleNumber}? This also removes any linked payment record.`
    );

    if (!shouldDelete) {
      return;
    }

    try {
      const response = await deleteViolation(violation._id);
      toast.success(response.message);
      await refreshAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete the violation.");
    }
  };

  const handlePaymentSubmit = async (payload) => {
    setPaymentSubmitting(true);
    try {
      const response = await createPayment(payload);
      toast.success(response.message);
      if (response.receiptUrl) {
        window.open(response.receiptUrl, "_blank", "noopener,noreferrer");
      }
      setPaymentViolation(null);
      await refreshAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to complete the payment.");
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const handleExport = async () => {
    try {
      await exportViolationsCsv({
        search: deferredSearch,
        status: filters.status,
        violationType: filters.violationType,
        startDate: filters.startDate,
        endDate: filters.endDate
      });
      toast.success("CSV export downloaded.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to export CSV.");
    }
  };

  const openCreateModal = () => {
    setSelectedViolation(null);
    setFormModalOpen(true);
  };

  const openEditModal = (violation) => {
    setSelectedViolation(violation);
    setFormModalOpen(true);
  };

  if (pageLoading) {
    return (
      <div className="glass-panel rounded-[32px]">
        <Spinner label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section
        id="overview"
        className="relative overflow-hidden rounded-[32px] bg-slate-950 px-6 py-7 text-slate-100 shadow-glow sm:px-8"
      >
        <div className="absolute right-[-40px] top-[-60px] h-44 w-44 rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="absolute bottom-[-80px] left-[-20px] h-56 w-56 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-display text-sm uppercase tracking-[0.35em] text-cyan-300">
              Smart Traffic Violation Management System
            </p>
            <h1 className="section-title mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Monitor violations, collect fines, and surface repeat offenders from one command hub.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              This dashboard combines mock login, MongoDB-backed CRUD operations, analytics, CSV
              export, PDF receipts, and middleware-driven API workflows in a single responsive MERN
              build.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              <Plus size={16} />
              Add Violation
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <CreditCard size={16} />
              Export Report
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={CarFront}
          label="Total Violations"
          value={analytics.summary.totalViolations}
          helper="All recorded traffic violations in the system."
          accent="cyan"
        />
        <StatCard
          icon={Banknote}
          label="Fines Collected"
          value={formatCurrency(analytics.summary.totalFinesCollected)}
          helper="Mock payments successfully recorded."
          accent="emerald"
        />
        <StatCard
          icon={AlertOctagon}
          label="Pending Fines"
          value={formatCurrency(analytics.summary.pendingFineAmount)}
          helper={`${analytics.summary.pendingViolations} open cases still waiting for payment.`}
          accent="amber"
        />
        <StatCard
          icon={ShieldCheck}
          label="Paid Fines"
          value={formatCurrency(analytics.summary.paidFineAmount)}
          helper={`${analytics.summary.paidViolations} cases are already settled.`}
          accent="indigo"
        />
        <StatCard
          icon={BarChart3}
          label="Repeat Offenders"
          value={analytics.summary.repeatOffendersCount}
          helper={`Most common violation: ${analytics.summary.mostCommonViolation}`}
          accent="rose"
        />
      </section>

      <section id="analytics" className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <div className="grid gap-6">
          <ChartPanel
            title="Daily Trend"
            subtitle="Track recent violation volume and the daily amount collected."
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.charts.dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis yAxisId="left" stroke="#94a3b8" />
                <YAxis yAxisId="right" orientation="right" stroke="#14b8a6" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 18,
                    border: "1px solid rgba(148, 163, 184, 0.18)",
                    background: "rgba(15, 23, 42, 0.92)"
                  }}
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="count"
                  name="Violations"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="collected"
                  name="Collected"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            title="Monthly Collection"
            subtitle="Monitor case volume and payments over the last six months."
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.charts.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 18,
                    border: "1px solid rgba(148, 163, 184, 0.18)",
                    background: "rgba(15, 23, 42, 0.92)"
                  }}
                />
                <Legend />
                <Bar dataKey="count" name="Violations" fill="#0ea5e9" radius={[10, 10, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill="#f97316" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>

        <div className="grid gap-6">
          <ChartPanel
            title="Common Violations"
            subtitle="See which rule breaks happen most frequently."
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.charts.commonViolations}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {analytics.charts.commonViolations.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 18,
                    border: "1px solid rgba(148, 163, 184, 0.18)",
                    background: "rgba(15, 23, 42, 0.92)"
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartPanel>

          <RecentViolations violations={analytics.recentViolations} />
        </div>
      </section>

      <section id="payments" className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="glass-panel rounded-3xl p-5">
          <div className="mb-5">
            <h3 className="section-title text-lg font-semibold text-slate-900 dark:text-white">
              Payment Activity
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Recent fine payments with quick access to generated PDF receipts.
            </p>
          </div>

          <div className="space-y-3">
            {payments.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300/70 px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                No payments recorded yet.
              </p>
            ) : (
              payments.slice(0, 5).map((payment) => (
                <div
                  key={payment._id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/30 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-950/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-display font-semibold text-slate-900 dark:text-white">
                      {payment.violationId?.vehicleNumber || "Linked violation removed"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {payment.paymentMethod}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-300">
                      {formatCurrency(payment.amount)}
                    </span>
                    {payment.receiptUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          window.open(payment.receiptUrl, "_blank", "noopener,noreferrer")
                        }
                        className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-400/20 dark:text-emerald-300"
                      >
                        Download Receipt
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5">
          <div className="mb-5">
            <h3 className="section-title text-lg font-semibold text-slate-900 dark:text-white">
              Analytics Snapshot
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Fast metrics for reporting and decision-making.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/30 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Fine Value</p>
              <p className="section-title mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {formatCurrency(analytics.summary.totalFineAmount)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/30 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <p className="text-sm text-slate-500 dark:text-slate-400">Most Common Violation</p>
              <p className="section-title mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {analytics.summary.mostCommonViolation}
              </p>
            </div>
            <div className="rounded-2xl border border-white/30 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <p className="text-sm text-slate-500 dark:text-slate-400">Repeat Offender Count</p>
              <p className="section-title mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {analytics.summary.repeatOffendersCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="violations" className="space-y-6">
        <SearchFilters
          filters={filters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
          onExport={handleExport}
        />

        <ViolationTable
          violations={violationsState.violations}
          loading={tableLoading}
          pagination={violationsState.pagination}
          onPageChange={(page) => handleFilterChange("page", page)}
          onEdit={openEditModal}
          onDelete={handleDeleteViolation}
          onPay={(violation) => setPaymentViolation(violation)}
        />
      </section>

      <ViolationFormModal
        open={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setSelectedViolation(null);
        }}
        onSubmit={handleViolationSubmit}
        initialData={selectedViolation}
        submitting={modalSubmitting}
      />

      <PaymentModal
        open={Boolean(paymentViolation)}
        violation={paymentViolation}
        onClose={() => setPaymentViolation(null)}
        onSubmit={handlePaymentSubmit}
        submitting={paymentSubmitting}
      />
    </div>
  );
};

export default DashboardPage;
