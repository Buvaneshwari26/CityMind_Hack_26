"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) { setError("Please enter your email"); return; }
    if (!password) { setError("Please enter your password"); return; }
    setLoading(true);
    try {
      const { signIn } = await import("@/firebase/authService");
      await signIn(email.trim(), password);
      router.push("/dashboard");
    } catch (err: any) {
      const code = err?.code || "";
      if (code === "auth/user-not-found") setError("No account found with this email. Please sign up first.");
      else if (code === "auth/wrong-password") setError("Incorrect password. Please try again.");
      else setError("Login failed: " + (err?.message || "Unknown error"));
    } finally { setLoading(false); }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      const { signInGoogle } = await import("@/firebase/authService");
      await signInGoogle();
      router.push("/dashboard");
    } catch (err: any) {
      setError("Google sign-in failed: " + (err?.message || "Unknown error"));
    } finally { setLoading(false); }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetEmail.trim()) { setError("Enter your email"); return; }
    try {
      const { resetPassword } = await import("@/firebase/authService");
      await resetPassword(resetEmail.trim());
      setResetSent(true);
      setError("");
    } catch (err: any) {
      setError("Could not reset: " + (err?.message || "Email not found"));
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F7FF] via-[#E8EDFF] to-[#F5F7FF] flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200 rounded-full blur-[100px] opacity-30" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-200 rounded-full blur-[100px] opacity-30" />
      </div>
      <div className="w-full max-w-md relative z-10">
        <Link href="/" className="block text-center mb-6">
          <span className="font-[var(--font-heading)] font-extrabold text-2xl text-[#08111F]">🌆 CityMind</span>
        </Link>
        <div className="glass rounded-2xl p-8">
          {!showForgot ? (
            <>
              <h1 className="font-[var(--font-heading)] font-bold text-2xl text-center text-[#08111F] mb-1">Welcome back</h1>
              <p className="text-center text-[#3D4F6B] text-sm mb-6">Sign in to access your city intelligence</p>
              {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</div>}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#08111F] mb-1">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#08111F] mb-1">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
                </div>
                <button type="button" onClick={() => { setShowForgot(true); setError(""); }} className="text-sm text-[#1A5CFF] hover:underline">
                  Forgot password?
                </button>
                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-[#1A5CFF] text-white font-bold rounded-xl hover:bg-[#1653d6] transition disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                <div className="relative flex justify-center"><span className="px-3 bg-white/80 text-sm text-[#3D4F6B]">or</span></div>
              </div>
              <button onClick={handleGoogle} disabled={loading}
                className="w-full py-3 border border-gray-200 rounded-xl font-semibold text-[#08111F] hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                <span className="text-lg">G</span> Sign in with Google
              </button>
              <button onClick={() => router.push("/dashboard")}
                className="w-full mt-3 py-3 border border-dashed border-gray-300 rounded-xl text-sm text-[#3D4F6B] hover:bg-gray-50 transition font-medium">
                Continue as Guest →
              </button>
              <p className="text-center text-sm text-[#3D4F6B] mt-6">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="text-[#1A5CFF] font-semibold hover:underline">Sign up</Link>
              </p>
            </>
          ) : (
            <>
              <h2 className="font-bold text-xl text-center mb-2 text-[#08111F]">Reset Password</h2>
              {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</div>}
              {resetSent ? (
                <div className="text-center py-4">
                  <div className="text-4xl mb-3">✅</div>
                  <p className="text-green-600 font-semibold mb-4">Password reset acknowledged!</p>
                  <p className="text-sm text-[#3D4F6B] mb-4">(In demo mode, passwords are stored locally)</p>
                  <button onClick={() => { setShowForgot(false); setResetSent(false); setError(""); }}
                    className="text-[#1A5CFF] font-semibold hover:underline">Back to login</button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4 mt-4">
                  <input type="email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} placeholder="Enter your email"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF] text-sm" />
                  <button type="submit" className="w-full py-3 bg-[#1A5CFF] text-white font-bold rounded-xl hover:bg-[#1653d6] transition">
                    Send Reset Link
                  </button>
                  <button type="button" onClick={() => { setShowForgot(false); setError(""); }}
                    className="w-full text-center text-sm text-[#3D4F6B] hover:underline">Back to login</button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
