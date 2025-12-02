import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

export default function CustomerLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ emailOrMobile: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setApiError("");
  };

  const validate = () => {
    const e = {};
    if (!form.emailOrMobile) e.emailOrMobile = "Email or mobile is required";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      setApiError("");

      const res = await fetch(`${API_BASE}/api/auth/customer/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setApiError(data.message || "Login failed");
        return;
      }

      // store token and basic user info (simple localStorage for now)
      localStorage.setItem("qs_token", data.token);
      localStorage.setItem("qs_user", JSON.stringify(data.user));

      navigate("/customer/services");
    } catch (err) {
      setApiError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF2D8] flex flex-col">
      <header className="w-full px-6 py-4 flex items-center justify-start">
        <img
          src={companyLogo}
          alt="Company logo"
          className="w-16 h-16 rounded-xl object-contain"
        />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-md bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl shadow-sm p-6">
          <h1 className="text-2xl font-bold text-[#113946] mb-1">
            Customer Login
          </h1>
          <p className="text-xs text-[#4b3a23] mb-4">
            Login to manage your bookings and view completed service invoices.
          </p>

          {apiError && (
            <p className="mb-2 text-xs text-red-600 font-semibold">
              {apiError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#113946] mb-1">
                Email or Mobile
              </label>
              <input
                name="emailOrMobile"
                value={form.emailOrMobile}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                placeholder="Enter email or mobile"
              />
              {errors.emailOrMobile && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.emailOrMobile}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#113946] mb-1">
                Password
              </label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#113946] py-2.5 text-sm font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-xs text-[#4b3a23] flex justify-between">
            <button
              type="button"
              onClick={() => navigate("/signup-customer")}
              className="underline"
            >
              Create customer account
            </button>
            <button
              type="button"
              onClick={() => navigate("/login-worker")}
              className="underline"
            >
              Worker login
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
