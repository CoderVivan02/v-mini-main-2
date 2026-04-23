import { AlertCircle, UserPlus } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import { registerUser } from "../services/api";
import { setStoredUser } from "../services/session";

const buildFallbackUser = ({ name, email }) => ({
  name: name.trim() || "Demo User",
  email: email.trim().toLowerCase()
});

const SignupPage = () => {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState({
    name: "",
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
      const response = await registerUser(formValues);
      toast.success(response.message);
      setStoredUser(response.user);
      navigate("/dashboard");
    } catch (error) {
      const message = error.response?.data?.message;

      if (message === "A user with this email already exists.") {
        setErrorMessage(message);
        toast.error(message);
      } else {
        setStoredUser(buildFallbackUser(formValues));
        toast.success("Signup service unavailable. Opened dashboard in demo mode.");
        navigate("/dashboard");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Signup"
      title="Create a demo account"
      subtitle="This lightweight signup stores the officer profile in MongoDB when the API is available. If the server is unreachable, the app still opens the dashboard in demo mode so you are not blocked."
      alternateLabel="Already have an account?"
      alternateTo="/login"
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
            Name
          </span>
          <input
            type="text"
            required
            value={formValues.name}
            onChange={(event) => handleChange("name", event.target.value)}
            placeholder="Traffic Officer Name"
            className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
          />
        </label>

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
            placeholder="Create a password"
            className="w-full rounded-2xl border border-white/40 bg-white/60 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
        >
          <UserPlus size={16} />
          <span>{submitting ? "Creating account..." : "Create Account"}</span>
        </button>
      </form>
    </AuthShell>
  );
};

export default SignupPage;
