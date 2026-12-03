
"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";
export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        });

        if (error) throw error;

        alert("Account created! Please check your email for confirmation.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        alert("Login successful!");
        window.location.href = "/";
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-orange-50 flex items-center justify-center p-5">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-orange-600 text-center">
          🍽️ DineDesk
        </h1>

        <h2 className="text-2xl font-bold text-center mt-6">
          {isSignup ? "Create Account" : "Welcome Back"}
        </h2>

        <p className="text-gray-500 text-center mt-2 mb-6">
          {isSignup ? "Join DineDesk today!" : "Login to your account"}
        </p>

        <form onSubmit={handleAuth} className="space-y-4">
          {isSignup && (
            <input
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />
          )}

          <input
            required
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-3 rounded-lg"
          />

          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-3 rounded-lg"
          />

          <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50"
        >
          {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
        </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          {isSignup ? "Already have an account?" : "New to DineDesk?"}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-orange-600 font-bold ml-2"
          >
            {isSignup ? "Login" : "Sign Up"}
          </button>
        </p>

        <a href="/" className="block text-center mt-5 text-gray-500">
          ← Back to Home
        </a>
      </div>
    </main>
  );
}
