import { ArrowRight, Sparkles, Ticket } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { ApiError } from "../services/api";

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email, password });
      toast.success("Signed in", "Welcome back to EventShift.");
      navigate("/");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to sign in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#111318] text-white shadow-sm">
            <Ticket className="h-5 w-5" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111318]">
            Welcome back to EventShift
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Sign in to browse upcoming events and manage your tickets
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-[#E7E9EE] bg-white p-6 shadow-xs sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert tone="error" message={error} />}

            <Input
              id="login-email"
              label="Email address"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              id="login-password"
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              Sign in
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#111318]">
              <Sparkles className="h-3.5 w-3.5 text-[#7C4DFF]" />
              <span>Demo Accounts</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials("user@eventhub.com", "User@123")}
                className="rounded-lg border border-[#E7E9EE] bg-white px-2.5 py-1.5 text-left text-xs transition-colors hover:border-[#7C4DFF]/50"
              >
                <span className="block font-semibold text-[#111318]">Customer</span>
                <span className="block truncate text-[11px] text-[#6B7280]">
                  user@eventhub.com
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials("admin@eventhub.com", "Admin@123")}
                className="rounded-lg border border-[#E7E9EE] bg-white px-2.5 py-1.5 text-left text-xs transition-colors hover:border-[#7C4DFF]/50"
              >
                <span className="block font-semibold text-[#111318]">Admin</span>
                <span className="block truncate text-[11px] text-[#6B7280]">
                  admin@eventhub.com
                </span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-[#6B7280]">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#7C4DFF] hover:text-[#6A3BF2]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
