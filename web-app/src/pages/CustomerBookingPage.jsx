// src/pages/CustomerBookingPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

const STATE_OPTIONS = ["Maharashtra", "Karnataka", "Delhi"];

const DISTRICT_OPTIONS = {
  Maharashtra: ["Mumbai", "Pune", "Nashik"],
  Karnataka: ["Bangalore", "Mysore", "Hubli"],
  Delhi: ["Central", "North", "South"],
};

const SERVICE_LABELS = {
  cleaning: "Cleaning",
  plumbing: "Plumbing",
  electrical: "Electrical",
  "pest-control": "Pest Control",
};

export default function CustomerBookingPage() {
  const { serviceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const serviceName =
    location.state?.serviceName || SERVICE_LABELS[serviceId] || "Service";

  const [values, setValues] = useState({
    date: "",
    time: "",
    address: "",
    city: "",
    state: "",
    district: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "state" ? { district: "" } : {}),
    }));
  };

  const validate = () => {
    const e = {};
    if (!values.date) e.date = "Date is required";
    if (!values.time) e.time = "Time is required";
    if (!values.address) e.address = "Address is required";
    if (!values.city) e.city = "City is required";
    if (!values.state) e.state = "State is required";
    if (!values.district) e.district = "District is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);

      const storedUser = localStorage.getItem("qs_user");
      const user = storedUser ? JSON.parse(storedUser) : null;
      const customerId = user?.id || user?._id || null;

      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          customerName: user?.name,
          serviceId,
          serviceName,
          ...values,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to create booking");
        return;
      }

      navigate("/customer/dashboard");
    } catch (err) {
      console.error("booking error", err);
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const districts =
    values.state && DISTRICT_OPTIONS[values.state]
      ? DISTRICT_OPTIONS[values.state]
      : [];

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
          <div>
            <h1 className="text-lg font-semibold text-[#113946]">
              Book {serviceName}
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              Fill the details to schedule your service.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate("/customer/services")}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Back to services
        </button>
      </header>

      {/* Form */}
      <main className="flex-1 flex justify-center px-4 pb-8">
        <div className="w-full max-w-xl bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl shadow-sm p-6">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={values.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                />
                {errors.date && (
                  <p className="mt-1 text-xs text-red-600">{errors.date}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  Time
                </label>
                <input
                  type="time"
                  name="time"
                  value={values.time}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                />
                {errors.time && (
                  <p className="mt-1 text-xs text-red-600">{errors.time}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#113946] mb-1">
                Address
              </label>
              <textarea
                name="address"
                value={values.address}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                placeholder="House / Street / Area"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-600">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  City
                </label>
                <input
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                  placeholder="City"
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  State
                </label>
                <select
                  name="state"
                  value={values.state}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                >
                  <option value="">Select state</option>
                  {STATE_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <p className="mt-1 text-xs text-red-600">{errors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  District
                </label>
                <select
                  name="district"
                  value={values.district}
                  onChange={handleChange}
                  disabled={!values.state}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] disabled:bg-[#EAD7BB]/60 disabled:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#113946]"
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p className="mt-1 text-xs text-red-600">{errors.district}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-lg bg-[#113946] py-2.5 text-sm font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors disabled:opacity-60"
            >
              {submitting ? "Booking..." : `Book ${serviceName}`}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
