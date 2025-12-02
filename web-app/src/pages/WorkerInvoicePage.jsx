// src/pages/WorkerInvoicePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

export default function WorkerInvoicePage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    const loadInvoice = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const res = await fetch(`${API_BASE}/api/invoices/${jobId}`);
        const data = await res.json();

        if (!res.ok) {
          setLoadError(data.message || "Failed to load invoice details");
          return;
        }

        setInvoice(data);
      } catch (err) {
        console.error("worker invoice load error", err);
        setLoadError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadInvoice();
  }, [jobId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF2D8] flex items-center justify-center">
        <p className="text-sm text-[#6b5b40]">Loading invoice...</p>
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <div className="min-h-screen bg-[#FFF2D8] flex items-center justify-center flex-col">
        <p className="text-sm text-red-600 mb-2">
          {loadError || "Invoice not found."}
        </p>
        <button
          onClick={() => navigate("/worker/dashboard")}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  const {
    service,
    customer,
    date,
    time,
    address,
    hoursWorked,
    labourCharge,
    materials = [],
    materialsTotal = 0,
    total = 0,
  } = invoice;

  return (
    <div className="min-h-screen bg-[#FFF2D8] flex flex-col">
      {/* Header */}
      <header className="w-full px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={companyLogo}
            alt="Company logo"
            className="w-16 h-16 rounded-xl object-contain"
          />
          <div>
            <h1 className="text-lg font-semibold text-[#113946]">
              Job Invoice (Worker View)
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              Details for job #{jobId}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate("/worker/dashboard")}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Back to dashboard
        </button>
      </header>

      {/* Invoice card */}
      <main className="flex-1 flex justify-center px-4 pb-8">
        <div className="w-full max-w-3xl bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl shadow-sm p-6">
          {/* Top section: parties + meta */}
          <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#113946] mb-1">
                Customer
              </h2>
              <p className="text-sm text-[#113946]">{customer || "Customer"}</p>
              <p className="text-xs text-[#4b3a23] max-w-xs">
                {address || "Address as per booking"}
              </p>
            </div>
            <div className="text-right text-xs text-[#4b3a23]">
              <p>
                <span className="font-semibold text-[#113946]">Service:</span>{" "}
                {service || "Service"}
              </p>
              <p>
                <span className="font-semibold text-[#113946]">Date:</span>{" "}
                {date || "-"}
              </p>
              <p>
                <span className="font-semibold text-[#113946]">Time:</span>{" "}
                {time || "-"}
              </p>
            </div>
          </div>

          {/* Labour summary */}
          <div className="mb-4 rounded-xl bg-[#FFF2D8] border border-[#BCA37F] px-4 py-3 text-sm text-[#113946] flex justify-between">
            <div>
              <p className="font-semibold">Labour</p>
              <p className="text-xs text-[#4b3a23]">
                Hours worked: {hoursWorked || "-"}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">₹{labourCharge || 0}</p>
            </div>
          </div>

          {/* Materials table */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#113946] mb-2">
              Materials Used
            </h3>
            {!materials || materials.length === 0 ? (
              <p className="text-xs text-[#4b3a23] italic">
                No materials recorded for this job.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs border border-[#BCA37F] bg-[#FFF2D8] rounded-lg overflow-hidden">
                  <thead className="bg-[#EAD7BB] text-[#113946]">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold border-b border-[#BCA37F]">
                        Item
                      </th>
                      <th className="px-3 py-2 text-right font-semibold border-b border-[#BCA37F]">
                        Qty
                      </th>
                      <th className="px-3 py-2 text-right font-semibold border-b border-[#BCA37F]">
                        Rate (₹)
                      </th>
                      <th className="px-3 py-2 text-right font-semibold border-b border-[#BCA37F]">
                        Line Total (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map((m, idx) => (
                      <tr key={idx} className="text-[#113946]">
                        <td className="px-3 py-2 border-b border-[#EAD7BB]">
                          {m.name}
                        </td>
                        <td className="px-3 py-2 text-right border-b border-[#EAD7BB]">
                          {m.quantity}
                        </td>
                        <td className="px-3 py-2 text-right border-b border-[#EAD7BB]">
                          {m.rate}
                        </td>
                        <td className="px-3 py-2 text-right border-b border-[#EAD7BB]">
                          {m.lineTotal}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-1 text-sm text-[#113946]">
            <div className="flex justify-between">
              <span>Labour Charge</span>
              <span>₹{labourCharge || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Materials Total</span>
              <span>₹{materialsTotal || 0}</span>
            </div>
            <div className="flex justify-between border-t border-[#BCA37F] pt-2 mt-1">
              <span className="font-semibold">Grand Total</span>
              <span className="font-semibold">₹{total || 0}</span>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-[#4b3a23]">
            This is your job-wise invoice view. Use it for your own tracking or
            to discuss with the customer if required.
          </p>
        </div>
      </main>
    </div>
  );
}
