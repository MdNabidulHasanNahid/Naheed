"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail]     = useState("");
  const [password, setPass]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      <div className="flex items-center justify-center px-8 py-16 bg-white">
        <div className="w-full max-w-sm">
          <Link href="/" className="font-serif text-2xl font-bold mb-8 block">
            Naheed<span className="text-brand">.</span>
          </Link>
          <h1 className="font-serif text-2xl font-medium mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-8">Sign in to your account</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wide">Email</label>
              <input className="input-field" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wide">Password</label>
              <input className="input-field" type="password" value={password} onChange={e => setPass(e.target.value)} placeholder="Your password" required/>
            </div>
            <div className="flex justify-between items-center">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
                <input type="checkbox" className="accent-brand"/> Remember me
              </label>
              <Link href="/auth/forgot" className="text-sm text-brand hover:underline">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
            <div className="flex-1 h-px bg-gray-100"/><span>or</span><div className="flex-1 h-px bg-gray-100"/>
          </div>
          <button className="w-full btn-outline justify-center" onClick={() => toast("Redirecting to Google...")}>
            Continue with Google
          </button>
          <p className="text-sm text-gray-500 text-center mt-6">
            No account? <Link href="/auth/register" className="text-brand font-medium hover:underline">Create one free</Link>
          </p>
        </div>
      </div>
      <div className="hidden md:flex bg-dark items-center justify-center p-12">
        <div className="max-w-xs text-white">
          <p className="text-xs text-brand uppercase tracking-widest mb-4 font-medium">Welcome back</p>
          <h2 className="font-serif text-3xl font-bold leading-tight mb-4">Your fashion journey continues here.</h2>
          <p className="text-gray-400 text-sm leading-relaxed">Sign in to track orders, manage your wishlist, and enjoy a personalised shopping experience.</p>
        </div>
      </div>
    </div>
  );
}
