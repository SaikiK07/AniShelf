import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import AuthShell from "../components/AuthShell";
import { Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../api/client";

export default function LoginPage() {
  useDocumentTitle("Sign in");
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(nextIdentifier, nextPassword) {
    setBusy(true);
    setError("");

    try {
      await login(nextIdentifier, nextPassword);
      addToast("Welcome back to AniShelf", "success");
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    signIn(identifier.trim(), password);
  }

  function useDemo(role) {
    const credentials =
      role === "admin"
        ? { identifier: "admin@anishelf.dev", password: "Admin123!" }
        : { identifier: "demo@anishelf.dev", password: "Demo123!" };

    setIdentifier(credentials.identifier);
    setPassword(credentials.password);
    signIn(credentials.identifier, credentials.password);
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your watchlist, history and conversations."
      footer={
        <p>
          New to AniShelf? <Link to="/register">Create a free account</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <label className="field field--icon">
          <span>Email or username</span>
          <div className="field__control">
            <User size={17} />
            <input
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="demo@anishelf.dev"
              autoComplete="username"
              required
            />
          </div>
        </label>

        <label className="field field--icon">
          <span>Password</span>
          <div className="field__control">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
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

        <button
          type="submit"
          className="btn btn--primary btn--lg btn--block"
          disabled={busy}
        >
          {busy ? <Spinner size={17} /> : <LogIn size={17} />}
          Sign in
        </button>
      </form>

      <div className="demo-login">
        <div className="demo-login__head">
          <Sparkles size={15} />
          <strong>Try the demo accounts</strong>
        </div>
        <div className="demo-login__actions">
          <button
            type="button"
            className="demo-login__btn"
            onClick={() => useDemo("user")}
            disabled={busy}
          >
            <User size={16} />
            <span>
              <strong>Demo user</strong>
              <small>demo@anishelf.dev / Demo123!</small>
            </span>
          </button>
          <button
            type="button"
            className="demo-login__btn"
            onClick={() => useDemo("admin")}
            disabled={busy}
          >
            <ShieldCheck size={16} />
            <span>
              <strong>Admin</strong>
              <small>admin@anishelf.dev / Admin123!</small>
            </span>
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
