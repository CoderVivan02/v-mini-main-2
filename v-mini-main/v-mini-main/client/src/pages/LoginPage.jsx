import { AlertCircle, ArrowRight } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import { setStoredUser } from "../services/session";

const buildDemoUser = (email) => {
  const localPart = (email || "demo.user").split("@")[0];
  const displayName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");

  return {
    name: displayName || "Demo User",
    email: email.trim().toLowerCase()
  };
};

const LoginPage = () => {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState({
    email: "",
    password: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (field, value) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [field]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    try {
      const demoUser = buildDemoUser(formValues.email);
      setStoredUser(demoUser);
      toast.success("Demo access granted. Redirecting to dashboard.");
      navigate("/dashboard");
    } catch (error) {
      const message = "Unable to open the dashboard right now.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Login"
      title="Welcome back"
      subtitle="Open-access demo login is enabled. Enter any email and password and the app will redirect you straight to the dashboard without JWT, sessions, or cookies."
      alternateLabel="Need an account?"
      alternateTo="/signup"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {errorMessage && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Email
          </span>
          <input
          type="email"
          required
          value={formValues.email}
          onChange={(event) => handleChange("email", event.target.value)}
          placeholder="officer@trafficdemo.com"
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        />
      </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Password
          </span>
          <input
          type="password"
          required
          value={formValues.password}
          onChange={(event) => handleChange("password", event.target.value)}
          placeholder="Enter any password"
          className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
        />
      </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
        >
          <span>{submitting ? "Signing in..." : "Login to Dashboard"}</span>
          <ArrowRight size={16} />
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
