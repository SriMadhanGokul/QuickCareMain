// src/pages/CustomerLandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const SERVICES = [
  {
    id: "cleaning",
    name: "Cleaning",
    description: "Home and office cleaning by trained professionals.",
  },
  {
    id: "plumbing",
    name: "Plumbing",
    description: "Leak fixes, pipe installations, bathroom fittings.",
  },
  {
    id: "electrical",
    name: "Electrical",
    description: "Wiring, switches, fans, lights and small repairs.",
  },
  {
    id: "pest-control",
    name: "Pest Control",
    description: "Safe, effective treatment for cockroaches, ants, etc.",
  },
];

export default function CustomerLandingPage() {
  const navigate = useNavigate();

  const handleBook = (service) => {
    navigate(`/customer/booking/${service.id}`, {
      state: { serviceName: service.name },
    });
  };

  return (
    <div className="min-h-screen bg-[#FFF2D8] flex flex-col">
      {/* Header */}
      <header className="w-full px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={companyLogo}
            alt="Company logo"
            className="w-14 h-14 rounded-xl object-contain"
          />
          <h1 className="text-lg font-semibold text-[#113946]">
            Welcome, Customer
          </h1>
        </div>
        <button
          onClick={() => navigate("/customer/dashboard")}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Go to Dashboard
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 pb-8 flex justify-center">
        <div className="w-full max-w-4xl">
          <h2 className="text-2xl font-bold text-[#113946] mb-4">
            Choose a Service
          </h2>
          <p className="text-sm text-[#4b3a23] mb-6">
            Select a service to continue to the booking page and schedule your
            appointment.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {SERVICES.map((service) => (
              <div
                key={service.id}
                className="bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-4 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <h3 className="text-lg font-semibold text-[#113946]">
                    {service.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#4b3a23]">
                    {service.description}
                  </p>
                </div>
                <button
                  onClick={() => handleBook(service)}
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-[#113946] px-4 py-2 text-xs font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors"
                >
                  Book {service.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
