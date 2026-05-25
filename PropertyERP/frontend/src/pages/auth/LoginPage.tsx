import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../../api/authApi";
import { saveAuthData } from "../../utils/authStorage";

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const returnUrl = searchParams.get("returnUrl");

  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getDashboardPath = (accountType: "admin" | "seller" | "buyer") => {
    if (accountType === "admin") return "/admin/dashboard";
    if (accountType === "seller") return "/seller/dashboard";
    return "/buyer/dashboard";
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (!phoneOrEmail.trim()) {
      setError("Phone number or email is required.");
      toast.error("Phone number or email is required.");
      return;
    }

    if (!password.trim()) {
      setError("Password is required.");
      toast.error("Password is required.");
      return;
    }

    setLoading(true);

    try {
      const result = await loginUser({
        phoneOrEmail: phoneOrEmail.trim(),
        password,
      });

      if (!result.success) {
        const message = result.message || "Login failed.";
        setError(message);
        toast.error(message);
        return;
      }

      saveAuthData(result);

      if (rememberMe) {
        localStorage.setItem("property_erp_remember_login", "yes");
      } else {
        localStorage.removeItem("property_erp_remember_login");
      }

      toast.success(`Welcome back, ${result.fullName}`);

      if (returnUrl && returnUrl.startsWith("/")) {
        navigate(returnUrl);
        return;
      }

      navigate(getDashboardPath(result.accountType));
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Login failed. Please check your phone/email and password.";

      setError(apiMessage);
      toast.error(apiMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f3ea] text-slate-950">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_16%,rgba(34,197,94,0.22),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(250,204,21,0.24),transparent_28%),radial-gradient(circle_at_78%_86%,rgba(20,184,166,0.20),transparent_30%),linear-gradient(135deg,#f7f3ea_0%,#edf8ee_48%,#fff7d6_100%)]" />

        <div className="absolute left-[6%] top-[18%] h-56 w-56 animate-[loginFloat_9s_ease-in-out_infinite] rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute right-[8%] top-[12%] h-44 w-44 animate-[loginFloat2_11s_ease-in-out_infinite] rounded-full bg-yellow-300/40 blur-3xl" />
        <div className="absolute bottom-[8%] left-[38%] h-64 w-64 animate-[loginFloat3_13s_ease-in-out_infinite] rounded-full bg-teal-300/35 blur-3xl" />

        <div className="absolute left-[9%] top-[68%] h-5 w-5 animate-[loginDot_6s_ease-in-out_infinite] rounded-full bg-emerald-500/50" />
        <div className="absolute right-[15%] top-[32%] h-4 w-4 animate-[loginDot2_7s_ease-in-out_infinite] rounded-full bg-yellow-500/55" />
        <div className="absolute right-[36%] bottom-[16%] h-3 w-3 animate-[loginDot3_8s_ease-in-out_infinite] rounded-full bg-teal-600/45" />

        <svg
          className="absolute bottom-[-90px] left-0 h-[320px] w-full opacity-50"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            className="animate-[loginWave_10s_ease-in-out_infinite]"
            fill="rgba(34,197,94,0.18)"
            d="M0,224L60,213.3C120,203,240,181,360,170.7C480,160,600,160,720,176C840,192,960,224,1080,218.7C1200,213,1320,171,1380,149.3L1440,128L1440,320L0,320Z"
          />
          <path
            className="animate-[loginWave2_13s_ease-in-out_infinite]"
            fill="rgba(250,204,21,0.20)"
            d="M0,192L80,202.7C160,213,320,235,480,218.7C640,203,800,149,960,144C1120,139,1280,181,1360,202.7L1440,224L1440,320L0,320Z"
          />
        </svg>
      </div>

      <style>
        {`
          @keyframes loginFloat {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(26px, -30px, 0) scale(1.08); }
          }

          @keyframes loginFloat2 {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(-28px, 34px, 0) scale(1.1); }
          }

          @keyframes loginFloat3 {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(36px, 22px, 0) scale(1.06); }
          }

          @keyframes loginDot {
            0%, 100% { transform: translateY(0); opacity: .45; }
            50% { transform: translateY(-26px); opacity: .9; }
          }

          @keyframes loginDot2 {
            0%, 100% { transform: translateY(0) translateX(0); opacity: .45; }
            50% { transform: translateY(22px) translateX(-16px); opacity: .85; }
          }

          @keyframes loginDot3 {
            0%, 100% { transform: translateY(0) translateX(0); opacity: .35; }
            50% { transform: translateY(-20px) translateX(18px); opacity: .8; }
          }

          @keyframes loginWave {
            0%, 100% { transform: translateX(0); }
            50% { transform: translateX(-40px); }
          }

          @keyframes loginWave2 {
            0%, 100% { transform: translateX(-30px); }
            50% { transform: translateX(45px); }
          }
        `}
      </style>

      <header className="relative z-20 border-b border-white/70 bg-white/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-base font-bold text-white shadow-sm">
              P
            </div>

            <div>
              <p className="text-base font-bold tracking-tight text-slate-950">
                PropertyERP
              </p>
              <p className="text-xs text-slate-500">Rabwah property platform</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur hover:border-slate-950"
            >
              Back to website
            </Link>

            <Link
              to="/register"
              className="hidden rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 sm:inline-flex"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-77px)] max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="hidden lg:block">
          <div className="max-w-2xl">
            <h1 className="text-6xl font-semibold leading-[1.05] tracking-tight text-slate-950">
              Property buying, selling and renting made easy in Rabwah.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-9 text-slate-700">
              Find houses, plots, shops and rental homes by area. Sellers can
              list verified properties, and buyers can contact sellers quickly
              from one professional platform.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/"
                className="rounded-2xl bg-slate-950 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
              >
                Search properties
              </Link>

              <Link
                to="/register?type=seller"
                className="rounded-2xl border border-slate-300 bg-white/75 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm backdrop-blur hover:border-slate-950"
              >
                List your property
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full">
          <div className="mx-auto max-w-[510px] rounded-[34px] border border-white/80 bg-white/86 p-6 shadow-2xl shadow-slate-300/50 backdrop-blur-xl sm:p-8">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Secure login
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                Sign in to continue
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Access your buyer, seller or admin dashboard.
              </p>
            </div>

            {error ? (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            ) : null}

            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone or email
                </label>

                <input
                  type="text"
                  value={phoneOrEmail}
                  onChange={(event) => setPhoneOrEmail(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white/85 px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  placeholder="Enter phone number or email"
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-2xl border border-slate-300 bg-white/85 px-4 py-3.5 pr-24 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  className="text-sm font-semibold text-slate-700 hover:text-slate-950"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Link
                to="/register?type=buyer"
                className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-4 text-center text-sm font-bold text-slate-950 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-950 hover:bg-white hover:shadow-md"
              >
                Register as buyer
              </Link>

              <Link
                to="/register?type=seller"
                className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-4 text-center text-sm font-bold text-slate-950 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-950 hover:bg-white hover:shadow-md"
              >
                Register as seller
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}