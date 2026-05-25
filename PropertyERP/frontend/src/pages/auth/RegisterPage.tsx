import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { registerUser } from "../../api/authApi";
import { createSellerProfile, uploadSellerDocument } from "../../api/sellerApi";
import { saveAuthData } from "../../utils/authStorage";

type AccountType = "buyer" | "seller";
type SellerStep = 1 | 2 | 3 | 4;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const startType = searchParams.get("type") === "seller" ? "seller" : "buyer";

  const [accountType, setAccountType] = useState<AccountType>(startType);
  const [sellerStep, setSellerStep] = useState<SellerStep>(1);

  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [cnicNumber, setCnicNumber] = useState("");
  const [muhalla, setMuhalla] = useState("");
  const [city, setCity] = useState("");
  const [simNumber, setSimNumber] = useState("");

  const [cnicFrontFile, setCnicFrontFile] = useState<File | null>(null);
  const [cnicBackFile, setCnicBackFile] = useState<File | null>(null);
  const [sellerPhotoFile, setSellerPhotoFile] = useState<File | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const progress = useMemo(() => {
    if (accountType === "buyer") return 100;
    return sellerStep * 25;
  }, [accountType, sellerStep]);

  const getDashboardPath = (type: "admin" | "seller" | "buyer") => {
    if (type === "admin") return "/admin/dashboard";
    if (type === "seller") return "/seller/dashboard";
    return "/buyer/dashboard";
  };

  const validateCommonFields = () => {
    if (!fullName.trim()) return "Full name is required.";
    if (!phone.trim()) return "Phone number is required.";
    if (!password.trim()) return "Password is required.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    if (!termsAccepted) return "Please accept the terms and privacy policy.";
    return "";
  };

  const validateSellerStep = () => {
    if (sellerStep === 1) {
      if (!fullName.trim()) return "Full name is required.";
      if (!fatherName.trim()) return "Father name is required.";
      if (!dateOfBirth) return "Date of birth is required.";
      if (!gender) return "Gender is required.";
      if (!phone.trim()) return "Phone number is required.";
    }

    if (sellerStep === 2) {
      if (!cnicNumber.trim()) return "CNIC number is required.";
      if (!muhalla.trim()) return "Muhalla is required.";
      if (!city.trim()) return "City is required.";
    }

    if (sellerStep === 3) {
      if (!cnicFrontFile) return "CNIC front photo is required.";
      if (!cnicBackFile) return "CNIC back photo is required.";
      if (!sellerPhotoFile) return "Seller photo is required.";
    }

    return "";
  };

  const nextSellerStep = () => {
    const message = validateSellerStep();

    if (message) {
      toast.error(message);
      setError(message);
      return;
    }

    setError("");
    setSellerStep((current) => Math.min(current + 1, 4) as SellerStep);
  };

  const previousSellerStep = () => {
    setError("");
    setSellerStep((current) => Math.max(current - 1, 1) as SellerStep);
  };

  const uploadSellerDocuments = async () => {
    const cnicFrontImageUrl = cnicFrontFile
      ? (await uploadSellerDocument(cnicFrontFile)).fileUrl
      : "";

    const cnicBackImageUrl = cnicBackFile
      ? (await uploadSellerDocument(cnicBackFile)).fileUrl
      : "";

    const sellerPhotoUrl = sellerPhotoFile
      ? (await uploadSellerDocument(sellerPhotoFile)).fileUrl
      : "";

    return {
      cnicFrontImageUrl,
      cnicBackImageUrl,
      sellerPhotoUrl,
    };
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const commonError = validateCommonFields();

    if (commonError) {
      setError(commonError);
      toast.error(commonError);
      return;
    }

    if (accountType === "seller") {
      const sellerError = validateSellerStep();

      if (sellerError) {
        setError(sellerError);
        toast.error(sellerError);
        return;
      }
    }

    setLoading(true);

    try {
      const registerResult = await registerUser({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
        accountType,
      });

      if (!registerResult.success) {
        const message = registerResult.message || "Registration failed.";
        setError(message);
        toast.error(message);
        return;
      }

      saveAuthData(registerResult);

      if (accountType === "seller") {
        const uploadedDocs = await uploadSellerDocuments();

        const profileResult = await createSellerProfile({
          fullName: fullName.trim(),
          fatherName: fatherName.trim(),
          cnicNumber: cnicNumber.trim(),
          dateOfBirth,
          muhalla: muhalla.trim(),
          city: city.trim(),
          phoneNumber: phone.trim(),
          gender,
          whatsappNumber: whatsappNumber.trim() || undefined,
          simNumber: simNumber.trim() || undefined,
          cnicFrontImageUrl: uploadedDocs.cnicFrontImageUrl,
          cnicBackImageUrl: uploadedDocs.cnicBackImageUrl,
          sellerPhotoUrl: uploadedDocs.sellerPhotoUrl,
          termsAccepted,
        });

        if (!profileResult.success) {
          const message =
            profileResult.message ||
            "Seller account created, but profile verification was not submitted.";
          setError(message);
          toast.error(message);
          navigate("/seller/dashboard");
          return;
        }

        toast.success("Seller registration submitted.");
        navigate("/seller/dashboard");
        return;
      }

      toast.success(`Welcome, ${registerResult.fullName}`);
      navigate(getDashboardPath(registerResult.accountType));
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Registration failed. Please try again.";

      setError(apiMessage);
      toast.error(apiMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f3ea] text-slate-950">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_16%,rgba(34,197,94,0.23),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(250,204,21,0.27),transparent_28%),radial-gradient(circle_at_78%_86%,rgba(20,184,166,0.22),transparent_30%),linear-gradient(135deg,#f8f4e9_0%,#eaf8ec_44%,#fff3bd_100%)]" />

        <div className="absolute left-[7%] top-[18%] h-56 w-56 animate-[registerFloat_9s_ease-in-out_infinite] rounded-full bg-emerald-300/40 blur-3xl" />
        <div className="absolute right-[10%] top-[10%] h-44 w-44 animate-[registerFloat2_11s_ease-in-out_infinite] rounded-full bg-yellow-300/45 blur-3xl" />
        <div className="absolute bottom-[10%] left-[40%] h-64 w-64 animate-[registerFloat3_13s_ease-in-out_infinite] rounded-full bg-teal-300/40 blur-3xl" />

        <div className="absolute left-[11%] top-[70%] h-5 w-5 animate-[registerDot_6s_ease-in-out_infinite] rounded-full bg-emerald-500/45" />
        <div className="absolute right-[16%] top-[34%] h-4 w-4 animate-[registerDot2_7s_ease-in-out_infinite] rounded-full bg-yellow-500/50" />
        <div className="absolute right-[38%] bottom-[15%] h-3 w-3 animate-[registerDot3_8s_ease-in-out_infinite] rounded-full bg-teal-600/45" />

        <svg
          className="absolute bottom-[-90px] left-0 h-[320px] w-full opacity-50"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            className="animate-[registerWave_10s_ease-in-out_infinite]"
            fill="rgba(34,197,94,0.18)"
            d="M0,224L60,213.3C120,203,240,181,360,170.7C480,160,600,160,720,176C840,192,960,224,1080,218.7C1200,213,1320,171,1380,149.3L1440,128L1440,320L0,320Z"
          />
          <path
            className="animate-[registerWave2_13s_ease-in-out_infinite]"
            fill="rgba(250,204,21,0.20)"
            d="M0,192L80,202.7C160,213,320,235,480,218.7C640,203,800,149,960,144C1120,139,1280,181,1360,202.7L1440,224L1440,320L0,320Z"
          />
        </svg>
      </div>

      <style>
        {`
          @keyframes registerFloat {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(26px, -30px, 0) scale(1.08); }
          }

          @keyframes registerFloat2 {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(-28px, 34px, 0) scale(1.1); }
          }

          @keyframes registerFloat3 {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(36px, 22px, 0) scale(1.06); }
          }

          @keyframes registerDot {
            0%, 100% { transform: translateY(0); opacity: .45; }
            50% { transform: translateY(-26px); opacity: .9; }
          }

          @keyframes registerDot2 {
            0%, 100% { transform: translateY(0) translateX(0); opacity: .45; }
            50% { transform: translateY(22px) translateX(-16px); opacity: .85; }
          }

          @keyframes registerDot3 {
            0%, 100% { transform: translateY(0) translateX(0); opacity: .35; }
            50% { transform: translateY(-20px) translateX(18px); opacity: .8; }
          }

          @keyframes registerWave {
            0%, 100% { transform: translateX(0); }
            50% { transform: translateX(-40px); }
          }

          @keyframes registerWave2 {
            0%, 100% { transform: translateX(-30px); }
            50% { transform: translateX(45px); }
          }

          @keyframes registerPanelIn {
            0% { transform: translateY(18px) scale(.985); opacity: 0; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
        `}
      </style>

      <header className="relative z-20 border-b border-white/70 bg-white/70 backdrop-blur-xl">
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
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-950"
            >
              Back to website
            </Link>

            <Link
              to="/login"
              className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-77px)] max-w-7xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <section className="w-full max-w-4xl animate-[registerPanelIn_.55s_ease-out_both]">
          <div className="relative overflow-hidden rounded-[34px] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-300/50 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Create account
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  {accountType === "seller"
                    ? "Seller registration"
                    : "Buyer registration"}
                </h1>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAccountType("buyer");
                    setSellerStep(1);
                    setError("");
                  }}
                  className={[
                    "rounded-xl px-5 py-2.5 text-sm font-bold transition",
                    accountType === "buyer"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-950",
                  ].join(" ")}
                >
                  Buyer
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountType("seller");
                    setError("");
                  }}
                  className={[
                    "rounded-xl px-5 py-2.5 text-sm font-bold transition",
                    accountType === "seller"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-950",
                  ].join(" ")}
                >
                  Seller
                </button>
              </div>
            </div>

            {error ? (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            ) : null}

            {accountType === "seller" ? (
              <div className="mt-6">
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-slate-950 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 text-xs font-semibold text-slate-500">
                  <span className={sellerStep >= 1 ? "text-slate-950" : ""}>
                    Account
                  </span>
                  <span className={sellerStep >= 2 ? "text-slate-950" : ""}>
                    CNIC
                  </span>
                  <span className={sellerStep >= 3 ? "text-slate-950" : ""}>
                    Photos
                  </span>
                  <span className={sellerStep >= 4 ? "text-slate-950" : ""}>
                    Password
                  </span>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleRegister} className="mt-7">
              {accountType === "buyer" ? (
                <BuyerFields
                  fullName={fullName}
                  setFullName={setFullName}
                  phone={phone}
                  setPhone={setPhone}
                  email={email}
                  setEmail={setEmail}
                  password={password}
                  setPassword={setPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  termsAccepted={termsAccepted}
                  setTermsAccepted={setTermsAccepted}
                />
              ) : (
                <>
                  {sellerStep === 1 ? (
                    <SellerPersonalFields
                      fullName={fullName}
                      setFullName={setFullName}
                      fatherName={fatherName}
                      setFatherName={setFatherName}
                      dateOfBirth={dateOfBirth}
                      setDateOfBirth={setDateOfBirth}
                      gender={gender}
                      setGender={setGender}
                      phone={phone}
                      setPhone={setPhone}
                      whatsappNumber={whatsappNumber}
                      setWhatsappNumber={setWhatsappNumber}
                      email={email}
                      setEmail={setEmail}
                    />
                  ) : null}

                  {sellerStep === 2 ? (
                    <SellerCnicFields
                      cnicNumber={cnicNumber}
                      setCnicNumber={setCnicNumber}
                      muhalla={muhalla}
                      setMuhalla={setMuhalla}
                      city={city}
                      setCity={setCity}
                      simNumber={simNumber}
                      setSimNumber={setSimNumber}
                    />
                  ) : null}

                  {sellerStep === 3 ? (
                    <SellerPhotoFields
                      cnicFrontFile={cnicFrontFile}
                      setCnicFrontFile={setCnicFrontFile}
                      cnicBackFile={cnicBackFile}
                      setCnicBackFile={setCnicBackFile}
                      sellerPhotoFile={sellerPhotoFile}
                      setSellerPhotoFile={setSellerPhotoFile}
                    />
                  ) : null}

                  {sellerStep === 4 ? (
                    <SellerPasswordFields
                      password={password}
                      setPassword={setPassword}
                      confirmPassword={confirmPassword}
                      setConfirmPassword={setConfirmPassword}
                      termsAccepted={termsAccepted}
                      setTermsAccepted={setTermsAccepted}
                    />
                  ) : null}
                </>
              )}

              {accountType === "seller" ? (
                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={previousSellerStep}
                    disabled={sellerStep === 1 || loading}
                    className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm hover:border-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Back
                  </button>

                  {sellerStep < 4 ? (
                    <button
                      type="button"
                      onClick={nextSellerStep}
                      className="rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? "Submitting..." : "Submit registration"}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 w-full rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Create buyer account"}
                </button>
              )}
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-slate-950 hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

function BuyerFields(props: any) {
  return (
    <div className="grid gap-5">
      <Input
        label="Full name"
        value={props.fullName}
        onChange={props.setFullName}
        placeholder="Your full name"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Phone number"
          value={props.phone}
          onChange={props.setPhone}
          placeholder="03001234567"
        />
        <Input
          label="Email optional"
          type="email"
          value={props.email}
          onChange={props.setEmail}
          placeholder="name@example.com"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Password"
          type="password"
          value={props.password}
          onChange={props.setPassword}
          placeholder="Minimum 6 characters"
        />
        <Input
          label="Confirm password"
          type="password"
          value={props.confirmPassword}
          onChange={props.setConfirmPassword}
          placeholder="Repeat password"
        />
      </div>

      <Terms checked={props.termsAccepted} onChange={props.setTermsAccepted} />
    </div>
  );
}

function SellerPersonalFields(props: any) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Full name"
          value={props.fullName}
          onChange={props.setFullName}
          placeholder="Seller full name"
        />
        <Input
          label="Father name"
          value={props.fatherName}
          onChange={props.setFatherName}
          placeholder="Father name"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Date of birth"
          type="date"
          value={props.dateOfBirth}
          onChange={props.setDateOfBirth}
        />
        <Select label="Gender" value={props.gender} onChange={props.setGender}>
          <option value="">Select gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </Select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Phone number"
          value={props.phone}
          onChange={props.setPhone}
          placeholder="03001234567"
        />
        <Input
          label="WhatsApp optional"
          value={props.whatsappNumber}
          onChange={props.setWhatsappNumber}
          placeholder="WhatsApp number"
        />
      </div>

      <Input
        label="Email optional"
        type="email"
        value={props.email}
        onChange={props.setEmail}
        placeholder="name@example.com"
      />
    </div>
  );
}

function SellerCnicFields(props: any) {
  return (
    <div className="grid gap-5">
      <Input
        label="CNIC number"
        value={props.cnicNumber}
        onChange={props.setCnicNumber}
        placeholder="35202-1234567-1"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Muhalla / Area"
          value={props.muhalla}
          onChange={props.setMuhalla}
          placeholder="Muhalla"
        />
        <Input
          label="City"
          value={props.city}
          onChange={props.setCity}
          placeholder="City"
        />
      </div>

      <Input
        label="SIM number optional"
        value={props.simNumber}
        onChange={props.setSimNumber}
        placeholder="SIM registered number"
      />
    </div>
  );
}

function SellerPhotoFields(props: any) {
  return (
    <div className="grid gap-5">
      <UploadBox
        label="CNIC front photo"
        file={props.cnicFrontFile}
        onChange={props.setCnicFrontFile}
      />

      <UploadBox
        label="CNIC back photo"
        file={props.cnicBackFile}
        onChange={props.setCnicBackFile}
      />

      <UploadBox
        label="Seller photo"
        file={props.sellerPhotoFile}
        onChange={props.setSellerPhotoFile}
      />
    </div>
  );
}

function SellerPasswordFields(props: any) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Password"
          type="password"
          value={props.password}
          onChange={props.setPassword}
          placeholder="Minimum 6 characters"
        />
        <Input
          label="Confirm password"
          type="password"
          value={props.confirmPassword}
          onChange={props.setConfirmPassword}
          placeholder="Repeat password"
        />
      </div>

      <Terms checked={props.termsAccepted} onChange={props.setTermsAccepted} />
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:ring-4 focus:ring-emerald-100"
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-sm shadow-sm outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-emerald-100"
      >
        {children}
      </select>
    </div>
  );
}

function UploadBox({
  label,
  file,
  onChange,
}: {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  return (
    <label className="block cursor-pointer rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-950 hover:bg-white hover:shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-950">{label}</p>
          <p className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP</p>
        </div>

        <div className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white">
          Choose file
        </div>
      </div>

      {file ? (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          Selected: {file.name}
        </p>
      ) : null}

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => onChange(event.target.files?.[0] || null)}
      />
    </label>
  );
}

function Terms({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 accent-emerald-600"
      />

      <span className="text-sm leading-6 text-slate-600">
        I confirm the information is correct and agree to the terms and privacy
        policy.
      </span>
    </label>
  );
}