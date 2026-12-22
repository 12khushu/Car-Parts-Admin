import { useState } from "react";
import { apiFetch } from "../api/client";
import { Button, Input } from "../components";

export default function LoginPage({ onLogin, sessionMessage }) {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState(sessionMessage || "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.includes("@") || password.length < 6) {
      setError("Enter a valid email and a password of at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.message || "Email or password is incorrect.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white border border-[#BEC9C7] p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#191C1C] mb-1">Sign In </h1>
        <p className="text-sm text-[#3F4947] mb-6">Car Parts Inventory Admin</p>

        {error && (
          <div role="alert" className="mb-4 p-3 rounded-lg bg-[#FFDAD6] text-[#93000A] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}