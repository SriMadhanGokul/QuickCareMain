import React, { useState } from "react";

const API_BASE = "http://localhost:5000";

const STATE_OPTIONS = ["Maharashtra", "Karnataka", "Delhi"];

const DISTRICT_OPTIONS = {
  Maharashtra: ["Mumbai", "Pune", "Nashik"],
  Karnataka: ["Bangalore", "Mysore", "Hubli"],
  Delhi: ["Central", "North", "South"],
};

const SERVICE_TYPES = ["Cleaning", "Plumbing", "Electrical", "Pest Control"];

export default function WorkerSignupForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    district: "",
    aadhar: "",
    pan: "",
    serviceType: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [apiSuccess, setApiSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "state" ? { district: "" } : {}),
    }));
    setApiError("");
    setApiSuccess("");
  };

  const validate = () => {
    const e = {};
    if (!values.name) e.name = "Name is required";
    if (!values.email || !/\S+@\S+\.\S+/.test(values.email))
      e.email = "Valid email is required";
    if (!values.mobile || !/^\d{10}$/.test(values.mobile))
      e.mobile = "Valid 10‑digit mobile is required";
    if (!values.address) e.address = "Address is required";
    if (!values.city) e.city = "City is required";
    if (!values.state) e.state = "State is required";
    if (!values.district) e.district = "District is required";
    if (!values.aadhar || !/^\d{12}$/.test(values.aadhar))
      e.aadhar = "Valid 12‑digit Aadhaar is required";
    if (!values.pan || !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(values.pan))
      e.pan = "Valid PAN is required";
    if (!values.serviceType) e.serviceType = "Select service type";
    if (!values.password || values.password.length < 6)
      e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      setApiError("");
      setApiSuccess("");

      const res = await fetch(`${API_BASE}/api/auth/worker/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        setApiError(data.message || "Signup failed");
        return;
      }

      setApiSuccess("Worker registered successfully. You can login now.");
    } catch (err) {
      setApiError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const districts =
    values.state && DISTRICT_OPTIONS[values.state]
      ? DISTRICT_OPTIONS[values.state]
      : [];

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-[#113946] mb-2">
        Worker Sign Up
      </h2>

      {apiError && (
        <p className="text-xs text-red-600 font-semibold">{apiError}</p>
      )}
      {apiSuccess && (
        <p className="text-xs text-green-700 font-semibold">{apiSuccess}</p>
      )}

      <div>
        <label className="block text-sm font-medium text-[#113946] mb-1">
          Full Name
        </label>
        <input
          name="name"
          value={values.name}
          onChange={handleChange}
          className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
          placeholder="Enter your full name"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-600">{errors.name}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#113946] mb-1">
            Email
          </label>
          <input
            name="email"
            value={values.email}
            onChange={handleChange}
            type="email"
            className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
            placeholder="example@email.com"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#113946] mb-1">
            Mobile Number
          </label>
          <input
            name="mobile"
            value={values.mobile}
            onChange={handleChange}
            maxLength={10}
            className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
            placeholder="10‑digit mobile"
          />
          {errors.mobile && (
            <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#113946] mb-1">
            Aadhaar Number
          </label>
          <input
            name="aadhar"
            value={values.aadhar}
            onChange={handleChange}
            maxLength={12}
            className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
            placeholder="12‑digit Aadhaar"
          />
          {errors.aadhar && (
            <p className="mt-1 text-xs text-red-600">{errors.aadhar}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#113946] mb-1">
            PAN Card
          </label>
          <input
            name="pan"
            value={values.pan}
            onChange={handleChange}
            maxLength={10}
            className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] uppercase focus:outline-none focus:ring-2 focus:ring-[#113946]"
            placeholder="ABCDE1234F"
          />
          {errors.pan && (
            <p className="mt-1 text-xs text-red-600">{errors.pan}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#113946] mb-1">
            Service Type
          </label>
          <select
            name="serviceType"
            value={values.serviceType}
            onChange={handleChange}
            className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
          >
            <option value="">Select service</option>
            {SERVICE_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.serviceType && (
            <p className="mt-1 text-xs text-red-600">{errors.serviceType}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#113946] mb-1">
          Password
        </label>
        <input
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
          placeholder="Minimum 6 characters"
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 w-full rounded-lg bg-[#113946] py-2.5 text-sm font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors disabled:opacity-60"
      >
        {loading ? "Signing up..." : "Sign Up as Worker"}
      </button>
    </form>
  );
}
