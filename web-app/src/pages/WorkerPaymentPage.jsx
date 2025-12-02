// src/pages/WorkerPaymentPage.jsx
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

const MATERIAL_SUGGESTIONS = {
  Plumbing: ["PVC Pipe", "GI Pipe", "Elbow Joint", "Valve", "Teflon Tape"],
  Electrical: ["Wire", "Switch", "Socket", "MCB", "Insulation Tape"],
  Cleaning: ["Cleaning Liquid", "Phenyl", "Brush", "Mop", "Garbage Bag"],
  "Pest Control": ["Spray Chemical", "Gel Bait", "Trap", "Mask", "Gloves"],
  General: ["PVC Pipe", "Wire", "Cleaning Liquid", "Spray Chemical"],
};

export default function WorkerPaymentPage() {
  const { jobId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const jobInfo = {
    service: location.state?.service || "",
    customer: location.state?.customer || "",
    date: location.state?.date || "",
    time: location.state?.time || "",
    address: location.state?.address || "",
    workType: location.state?.service || "General",
  };

  const [hoursWorked, setHoursWorked] = useState("");
  const [labourCharge, setLabourCharge] = useState("");
  const [materials, setMaterials] = useState([
    {
      id: "m1",
      selectedName: "",
      isOther: false,
      customName: "",
      quantity: "1",
      rate: "",
      showPicker: false,
    },
  ]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const baseSuggestions =
    MATERIAL_SUGGESTIONS[jobInfo.workType] || MATERIAL_SUGGESTIONS.General;
  const materialSuggestions = [...baseSuggestions, "Other"];

  const handleMaterialField = (id, field, value) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const togglePicker = (id) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, showPicker: !m.showPicker } : m))
    );
  };

  const handleSelectMaterial = (row, value) => {
    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id !== row.id) return m;
        if (value === "Other") {
          return {
            ...m,
            selectedName: "Other",
            isOther: true,
            customName: "",
            showPicker: false,
          };
        }
        return {
          ...m,
          selectedName: value,
          isOther: false,
          customName: "",
          showPicker: false,
        };
      })
    );
  };

  const handleAddMaterialRow = () => {
    setMaterials((prev) => [
      ...prev,
      {
        id: `m${prev.length + 1}`,
        selectedName: "",
        isOther: false,
        customName: "",
        quantity: "1",
        rate: "",
        showPicker: false,
      },
    ]);
  };

  const handleRemoveMaterialRow = (id) => {
    setMaterials((prev) =>
      prev.length === 1 ? prev : prev.filter((m) => m.id !== id)
    );
  };

  const validate = () => {
    const e = {};
    if (!hoursWorked) e.hoursWorked = "Enter hours worked";
    if (!labourCharge) e.labourCharge = "Enter labour charge";

    let hasAtLeastOneMaterial = false;
    materials.forEach((m, index) => {
      const row = index + 1;
      const nameValue = m.isOther ? m.customName : m.selectedName;
      if (nameValue || m.rate || m.quantity) {
        hasAtLeastOneMaterial = true;
        if (!nameValue)
          e[`material_name_${m.id}`] = `Select / enter material for row ${row}`;
        if (!m.quantity) e[`material_qty_${m.id}`] = `Enter qty for row ${row}`;
        if (!m.rate) e[`material_rate_${m.id}`] = `Enter rate for row ${row}`;
      }
    });
    if (!hasAtLeastOneMaterial) {
      e.materials = "Add at least one material item";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const materialsTotal = useMemo(
    () =>
      materials.reduce((sum, m) => {
        const qty = Number(m.quantity || 0);
        const rate = Number(m.rate || 0);
        return sum + qty * rate;
      }, 0),
    [materials]
  );

  const labourTotal = Number(labourCharge || 0);
  const totalAmount = labourTotal + materialsTotal;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      jobId,
      ...jobInfo,
      hoursWorked: Number(hoursWorked),
      labourCharge: labourTotal,
      materials: materials
        .map((m) => {
          const name = m.isOther ? m.customName : m.selectedName;
          if (!name || !m.quantity || !m.rate) return null;
          return {
            name,
            quantity: Number(m.quantity),
            rate: Number(m.rate),
            lineTotal: Number(m.quantity) * Number(m.rate),
          };
        })
        .filter(Boolean),
      materialsTotal,
      total: totalAmount,
    };

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE}/api/payments/worker`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to save payment details");
        return;
      }

      // Do NOT mark booking completed here.
      // Just go back to worker dashboard; booking stays in 'accepted'
      // and customer will pay from their side.
      navigate("/worker/dashboard");
    } catch (err) {
      console.error("Worker payment submit error", err);
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
          <div>
            <h1 className="text-lg font-semibold text-[#113946]">
              Job Payment Details
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              Fill work hours, labour and materials for this job.
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-8 flex justify-center">
        <div className="w-full max-w-4xl bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl shadow-sm p-6">
          {/* Job summary */}
          <div className="mb-4 bg-[#FFF2D8] border border-[#BCA37F] rounded-xl p-4 text-sm text-[#113946]">
            <p>
              <span className="font-semibold">Service:</span> {jobInfo.service}
            </p>
            <p>
              <span className="font-semibold">Customer:</span>{" "}
              {jobInfo.customer}
            </p>
            <p>
              <span className="font-semibold">Date:</span> {jobInfo.date} &nbsp;
              | &nbsp;
              <span className="font-semibold">Time:</span> {jobInfo.time}
            </p>
            <p>
              <span className="font-semibold">Address:</span> {jobInfo.address}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Hours and labour */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  Hours Worked
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                  placeholder="e.g., 3.5"
                />
                {errors.hoursWorked && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.hoursWorked}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#113946] mb-1">
                  Labour Charge (₹)
                </label>
                <input
                  type="number"
                  value={labourCharge}
                  onChange={(e) => setLabourCharge(e.target.value)}
                  className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                  placeholder="Total labour charge"
                />
                {errors.labourCharge && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.labourCharge}
                  </p>
                )}
              </div>
            </div>

            {/* Materials section */}
            <div>
              <h2 className="text-base font-semibold text-[#113946] mt-3 mb-1">
                Materials Used
              </h2>
              <p className="text-[11px] text-[#4b3a23] mb-2">
                Click “Select Material” to choose from suggestions, or use
                “Other” to type a custom item.
              </p>
              {errors.materials && (
                <p className="mb-1 text-xs text-red-600">{errors.materials}</p>
              )}

              {materials.map((m, index) => {
                const nameValue = m.isOther ? m.customName : m.selectedName;
                const displayName = nameValue || "No material selected yet";
                const lineTotal = Number(m.quantity || 0) * Number(m.rate || 0);

                return (
                  <div
                    key={m.id}
                    className="mb-3 bg-[#FFF2D8] border border-[#BCA37F] rounded-xl p-3"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-[#113946]">
                        Item {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMaterialRow(m.id)}
                        disabled={materials.length === 1}
                        className={`text-[11px] font-semibold ${
                          materials.length === 1
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-red-600"
                        }`}
                      >
                        Remove
                      </button>
                    </div>

                    <button
                      type="button"
                      className="mb-2 inline-flex items-center rounded-full bg-[#113946] px-3 py-1.5 text-[11px] font-semibold text-[#FFF2D8]"
                      onClick={() => togglePicker(m.id)}
                    >
                      Select Material
                    </button>

                    {m.showPicker && (
                      <div className="mb-2 rounded-lg border border-[#BCA37F] bg-[#EAD7BB] overflow-hidden text-sm">
                        {materialSuggestions.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectMaterial(m, opt)}
                            className="w-full text-left px-3 py-2 hover:bg-[#FFF2D8] text-[#113946] border-b border-[#BCA37F]/40 last:border-b-0"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center text-xs mb-2">
                      <span className="text-[#4b3a23] mr-1">Selected:</span>
                      <span className="font-semibold text-[#113946]">
                        {displayName}
                      </span>
                    </div>

                    {m.isOther && (
                      <div className="mb-2">
                        <input
                          name="customName"
                          value={m.customName}
                          onChange={(e) =>
                            handleMaterialField(
                              m.id,
                              "customName",
                              e.target.value
                            )
                          }
                          placeholder="Enter material name"
                          className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                        />
                        {errors[`material_name_${m.id}`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors[`material_name_${m.id}`]}
                          </p>
                        )}
                      </div>
                    )}
                    {!m.isOther && errors[`material_name_${m.id}`] && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors[`material_name_${m.id}`]}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-3 mt-1">
                      <div>
                        <label className="block text-[11px] font-medium text-[#113946] mb-1">
                          Qty
                        </label>
                        <input
                          value={m.quantity}
                          onChange={(e) =>
                            handleMaterialField(
                              m.id,
                              "quantity",
                              e.target.value
                            )
                          }
                          type="number"
                          className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-1.5 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                        />
                        {errors[`material_qty_${m.id}`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors[`material_qty_${m.id}`]}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#113946] mb-1">
                          Rate (₹)
                        </label>
                        <input
                          value={m.rate}
                          onChange={(e) =>
                            handleMaterialField(m.id, "rate", e.target.value)
                          }
                          type="number"
                          className="w-full rounded-lg border border-[#BCA37F] bg-[#FFF2D8] px-3 py-1.5 text-sm text-[#113946] focus:outline-none focus:ring-2 focus:ring-[#113946]"
                        />
                        {errors[`material_rate_${m.id}`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors[`material_rate_${m.id}`]}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between rounded-lg bg-[#EAD7BB] px-3 py-2 text-sm">
                      <span className="font-semibold text-[#113946]">
                        Line Total
                      </span>
                      <span className="font-semibold text-[#113946]">
                        ₹{lineTotal || 0}
                      </span>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddMaterialRow}
                className="mt-1 inline-flex items-center rounded-full border border-[#113946] bg-[#FFF2D8] px-4 py-1.5 text-xs font-semibold text-[#113946] hover:bg-[#EAD7BB] transition-colors"
              >
                + Add Another Material
              </button>
            </div>

            {/* Totals */}
            <div className="space-y-2 mt-4">
              <div className="flex items-center justify-between rounded-lg bg-[#FFF2D8] border border-[#BCA37F] px-4 py-2 text-sm">
                <span className="font-semibold text-[#113946]">
                  Materials Total
                </span>
                <span className="font-semibold text-[#113946]">
                  ₹{materialsTotal || 0}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#EAD7BB] border border-[#BCA37F] px-4 py-2 text-sm">
                <span className="font-semibold text-[#113946]">
                  Grand Total
                </span>
                <span className="font-semibold text-[#113946]">
                  ₹{totalAmount || 0}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 w-full rounded-lg bg-[#113946] py-2.5 text-sm font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Submit Payment Details"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
