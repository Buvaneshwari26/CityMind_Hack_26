"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["", "#EF4444", "#F59E0B", "#10B981", "#1A5CFF"];

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) { setError("Please enter your name"); return; }
    if (!email.trim()) { setError("Please enter your email"); return; }
    if (!email.includes("@")) { setError("Please enter a valid email"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (password !== confirm) { setError("Passwords do not match"); return; }

    setLoading(true);
    try {
      const { signUp } = await import("@/firebase/authService");
      await signUp(name.trim(), email.trim(), password);
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1000);
    } catch (err: any) {
      if (err?.code === "auth/email-already-in-use") {
        setError("This email is already registered. Try logging in instead.");
      } else {
        setError("Signup failed: " + (err?.message || "Unknown error"));
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setLoading(true);
    try {
      const { signInGoogle } = await import("@/firebase/authService");
      await signInGoogle();
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 500);
    } catch (err: any) {
      setError("Google sign-up failed: " + (err?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F7FF] via-[#E8EDFF] to-[#F5F7FF] flex items-center justify-center p-4">
        <div className="glass rounded-2xl p-8 text-center max-w-md">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="font-[var(--font-heading)] font-bold text-2xl text-[#08111F] mb-2">Account Created!</h2>
          <p className="text-[#3D4F6B]">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F7FF] via-[#E8EDFF] to-[#F5F7FF] flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-indigo-200 rounded-full blur-[100px] opacity-30" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-200 rounded-full blur-[100px] opacity-30" />
      </div>
      <div className="w-full max-w-md relative z-10">
        <Link href="/" className="block text-center mb-6">
          <span className="font-[var(--font-heading)] font-extrabold text-2xl text-[#08111F]">🌆 CityMind</span>
        </Link>
        <div className="glass rounded-2xl p-8">
          <h1 className="font-[var(--font-heading)] font-bold text-2xl text-center text-[#08111F] mb-1">Create account</h1>
          <p className="text-center text-[#3D4F6B] text-sm mb-6">Join CityMind for personalized city intelligence</p>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</div>}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#08111F] mb-1">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#08111F] mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#08111F] mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
              {password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${strength * 25}%`, backgroundColor: strengthColors[strength] }} />
                  </div>
                  <span className="text-xs font-semibold" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#08111F] mb-1">Confirm Password</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Re-enter password"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
              {confirm && password && confirm !== password && (
                <p className="text-xs text-red-500 mt-1">Passwords don&apos;t match</p>
              )}
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-[#1A5CFF] text-white font-bold rounded-xl hover:bg-[#1653d6] transition disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
            <div className="relative flex justify-center"><span className="px-3 bg-white/80 text-sm text-[#3D4F6B]">or</span></div>
          </div>

          <button onClick={handleGoogleSignup} disabled={loading}
            className="w-full py-3 border border-gray-200 rounded-xl font-semibold text-[#08111F] hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50">
            <span className="text-lg">G</span> Sign up with Google
          </button>

          <p className="text-center text-sm text-[#3D4F6B] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#1A5CFF] font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
