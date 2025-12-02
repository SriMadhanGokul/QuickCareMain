// src/pages/LandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FFF2D8] flex flex-col">
      {/* Header with logo only */}
      <header className="w-full px-6 py-4 flex items-center justify-start">
        <img
          src={companyLogo}
          alt="Company logo"
          className="w-16 h-16 rounded-xl object-contain"
        />
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-3xl flex flex-col md:flex-row gap-8 items-center">
          {/* Left: text */}
          <div className="flex-1 space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold text-[#113946]">
              Hassle‑free home services,
              <span className="block text-lg md:text-2xl font-semibold text-[#BCA37F]">
                right at your doorstep.
              </span>
            </h1>
            <p className="text-sm md:text-base text-[#4b3a23] max-w-md">
              Book trusted workers for cleaning, plumbing, electrical,
              pest‑control and more. Track your bookings and payments in one
              simple dashboard.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => navigate("/login-customer")}
                className="px-5 py-2.5 rounded-full bg-[#113946] text-[#FFF2D8] text-sm font-semibold hover:bg-[#0b2734] transition-colors"
              >
                Customer Login
              </button>
              <button
                onClick={() => navigate("/login-worker")}
                className="px-5 py-2.5 rounded-full bg-[#EAD7BB] text-[#113946] text-sm font-semibold border border-[#BCA37F] hover:bg-[#BCA37F] hover:text-[#FFF2D8] transition-colors"
              >
                Worker Login
              </button>
            </div>
          </div>

          {/* Right: role cards */}
          <div className="flex-1 w-full space-y-4">
            <div className="bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-4 shadow-sm">
              <h2 className="text-lg font-semibold text-[#113946] mb-1">
                For Customers
              </h2>
              <p className="text-xs text-[#4b3a23] mb-3">
                Browse services, book workers, and see invoices for every
                completed job.
              </p>
              <button
                onClick={() => navigate("/signup-customer")}
                className="text-xs font-semibold text-[#113946] underline"
              >
                Sign up as Customer
              </button>
            </div>

            <div className="bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-4 shadow-sm">
              <h2 className="text-lg font-semibold text-[#113946] mb-1">
                For Workers
              </h2>
              <p className="text-xs text-[#4b3a23] mb-3">
                Accept nearby jobs, track your work hours and materials, and
                share payment details with customers.
              </p>
              <button
                onClick={() => navigate("/signup-worker")}
                className="text-xs font-semibold text-[#113946] underline"
              >
                Sign up as Worker
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-3 text-center text-[11px] text-[#6b5b40]">
        © {new Date().getFullYear()} Quick Service. All rights reserved.
      </footer>
    </div>
  );
}
