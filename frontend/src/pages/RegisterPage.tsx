import { ArrowRight, Ticket } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { ApiError } from "../services/api";

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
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
      await register({ name, email, password });
      toast.success("Account created", "Welcome to EventShift!");
      navigate("/");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to create account. Please check your details."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#111318] text-white shadow-sm">
            <Ticket className="h-5 w-5" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111318]">
            Create your EventShift account
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Join to discover concerts, conferences, sports, and theatre
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7E9EE] bg-white p-6 shadow-xs sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert tone="error" message={error} />}

            <Input
              id="register-name"
              label="Full name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              id="register-email"
              label="Email address"
              type="email"
              required
              autoComplete="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              id="register-password"
              label="Password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="violet"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              Create account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-[#6B7280]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#111318] hover:text-[#7C4DFF]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
