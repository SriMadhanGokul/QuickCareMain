// src/pages/CustomerDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("pending");
  const [bookingsByStatus, setBookingsByStatus] = useState({
    pending: [],
    accepted: [],
    completed: [],
    cancelled: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const storedUser = localStorage.getItem("qs_user");
      if (!storedUser) {
        setError("User not found. Please login again.");
        return;
      }

      const user = JSON.parse(storedUser);
      const customerId = user.id || user._id;
      if (!customerId) {
        setError("Invalid user data. Please login again.");
        return;
      }

      const res = await fetch(
        `${API_BASE}/api/bookings/customer/${customerId}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to load bookings");
        return;
      }

      const grouped = {
        pending: [],
        accepted: [],
        completed: [],
        cancelled: [],
      };

      data.forEach((b) => {
        // fallback to pending if backend status is missing or unexpected
        const status = [
          "pending",
          "accepted",
          "completed",
          "cancelled",
        ].includes(b.status)
          ? b.status
          : "pending";

        if (!grouped[status]) grouped[status] = [];

        grouped[status].push({
          id: b._id,
          service: b.serviceName,
          date: b.date,
          time: b.time,
          address: b.address,
          worker: b.workerName || null,
          hasPayment: !!b.hasPayment,
          paid: !!b.paid,
        });
      });

      setBookingsByStatus(grouped);
    } catch (err) {
      console.error("load bookings error", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const bookings = bookingsByStatus[activeTab] || [];

  const openInvoice = (booking, canPay) => {
    navigate(`/customer/invoice/${booking.id}`, {
      state: { canPay: !!canPay },
    });
  };

  const handleMakePaymentClick = (booking) => {
    if (!booking.hasPayment) {
      alert(
        "Worker has not submitted payment details yet. Please try again later."
      );
      return;
    }
    openInvoice(booking, true);
  };

  const handleCardClick = (booking) => {
    // Only open invoice automatically when there is payment data
    if (
      (activeTab === "accepted" || activeTab === "completed") &&
      booking.hasPayment
    ) {
      openInvoice(booking, activeTab === "accepted");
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
              Customer Dashboard
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              View all your service bookings and status.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate("/customer/services")}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Book new service
        </button>
      </header>

      {/* Tabs + content */}
      <main className="flex-1 px-4 pb-8 flex justify-center">
        <div className="w-full max-w-4xl">
          <div className="flex justify-center gap-3 mb-5">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  activeTab === tab.key
                    ? "bg-[#113946] text-[#FFF2D8]"
                    : "bg-[#EAD7BB] text-[#113946] border border-[#BCA37F]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-center text-[#6b5b40]">
              Loading bookings...
            </p>
          ) : error ? (
            <p className="mt-6 text-sm text-center text-red-600">{error}</p>
          ) : bookings.length === 0 ? (
            <p className="mt-6 text-sm text-center text-[#6b5b40] italic">
              No {activeTab} bookings right now.
            </p>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-4 shadow-sm flex justify-between gap-4 cursor-pointer"
                  onClick={() => handleCardClick(b)}
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#113946]">
                      {b.service}
                    </h3>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      Date: {b.date} &nbsp; | &nbsp; Time: {b.time}
                    </p>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      Address: {b.address}
                    </p>
                    {b.worker && (
                      <p className="text-xs text-[#4b3a23] mt-1">
                        Worker: {b.worker}
                      </p>
                    )}
                    <p className="text-xs font-semibold text-[#6b5b40] mt-2 capitalize">
                      Status: {activeTab}
                    </p>

                    {activeTab === "accepted" && (
                      <p className="text-[11px] text-[#4b3a23] mt-1">
                        {b.hasPayment
                          ? "Payment details ready. You can make payment now."
                          : "Worker has not submitted payment details yet."}
                      </p>
                    )}

                    {activeTab === "completed" && (
                      <p className="text-[11px] text-[#2e7d32] mt-1 font-semibold">
                        {b.paid
                          ? "Payment completed."
                          : "Completed, but payment status not confirmed."}
                      </p>
                    )}
                  </div>

                  <div
                    className="flex flex-col items-end justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {activeTab === "accepted" && (
                      <button
                        onClick={() => handleMakePaymentClick(b)}
                        className="px-3 py-1.5 rounded-full bg-[#113946] text-[11px] font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors"
                      >
                        Make Payment
                      </button>
                    )}

                    {activeTab === "completed" && (
                      <button
                        onClick={() => openInvoice(b, false)}
                        className="px-3 py-1.5 rounded-full bg-[#113946] text-[11px] font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors"
                      >
                        View Invoice
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
