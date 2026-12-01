import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AtSign,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import AuthShell from "../components/AuthShell";
import { Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../api/client";

export default function RegisterPage() {
  useDocumentTitle("Create account");
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.username.trim().length < 3) {
      setError("Username must be at least 3 characters");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    setBusy(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      addToast("Account created — welcome to AniShelf!", "success");
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your shelf"
      subtitle="Save anime, track progress and join the community. It takes less than a minute."
      footer={
        <p>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <label className="field field--icon">
          <span>Username</span>
          <div className="field__control">
            <User size={17} />
            <input
              value={form.username}
              onChange={(event) => update("username", event.target.value)}
              placeholder="sakura_dev"
              autoComplete="username"
              minLength={3}
              maxLength={24}
              required
            />
          </div>
        </label>

        <label className="field field--icon">
          <span>Email</span>
          <div className="field__control">
            <AtSign size={17} />
            <input
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>
        </label>

        <div className="form__grid form__grid--2">
          <label className="field field--icon">
            <span>Password</span>
            <div className="field__control">
              <LockKeyhole size={17} />
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                placeholder="6+ characters"
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="button"
                className="field__eye"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <label className="field">
            <span>Confirm password</span>
            <div className="field__control">
              <input
                type={showPassword ? "text" : "password"}
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                placeholder="Repeat password"
                autoComplete="new-password"
                required
              />
            </div>
          </label>
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--lg btn--block"
          disabled={busy}
        >
          {busy ? <Spinner size={17} /> : <UserPlus size={17} />}
          Create account
        </button>
      </form>

      <div className="auth-perks">
        <Sparkles size={16} />
        <span>Free forever. No credit card. Demo data included.</span>
      </div>
    </AuthShell>
  );
}
