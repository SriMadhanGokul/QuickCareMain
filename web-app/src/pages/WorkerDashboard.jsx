// src/pages/WorkerDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

const TABS = [
  { key: "available", label: "Available Jobs" },
  { key: "accepted", label: "Accepted" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function WorkerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("available");
  const [jobsByStatus, setJobsByStatus] = useState({
    available: [],
    accepted: [],
    completed: [],
    cancelled: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const storedUser = localStorage.getItem("qs_user");
        if (!storedUser) {
          setError("Worker not found. Please login again.");
          return;
        }
        const user = JSON.parse(storedUser);
        const workerId = user.id || user._id;
        const serviceType = user.serviceType;
        const district = user.district;

        if (!workerId || !serviceType || !district) {
          setError("Worker profile incomplete (service type / district).");
          return;
        }

        const res = await fetch(
          `${API_BASE}/api/bookings/worker/${workerId}?serviceType=${encodeURIComponent(
            serviceType
          )}&district=${encodeURIComponent(district)}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to load jobs");
          return;
        }

        const grouped = {
          available: [],
          accepted: [],
          completed: [],
          cancelled: [],
        };

        data.forEach((job) => {
          const status = job.status || "available";
          if (!grouped[status]) grouped[status] = [];
          grouped[status].push({
            id: job._id,
            service: job.serviceName,
            customer: job.customerName,
            date: job.date,
            time: job.time,
            address: job.address,
            district: job.district,
            paid: !!job.paid, // from Booking.paid
            total: job.total || 0, // optional, from WorkerPayment.total
          });
        });

        setJobsByStatus(grouped);
      } catch (err) {
        console.error("load worker jobs error", err);
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const jobs = jobsByStatus[activeTab] || [];

  const handleAcceptJob = async (job) => {
    try {
      const storedUser = localStorage.getItem("qs_user");
      const user = storedUser ? JSON.parse(storedUser) : null;
      const workerId = user?.id || user?._id || null;
      const serviceType = user?.serviceType;

      const res = await fetch(`${API_BASE}/api/bookings/${job.id}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId, serviceType }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to accept job");
        return;
      }

      setJobsByStatus((prev) => {
        const updatedAvailable = prev.available.filter((j) => j.id !== job.id);
        const updatedAccepted = [...prev.accepted, { ...job }];
        return {
          ...prev,
          available: updatedAvailable,
          accepted: updatedAccepted,
        };
      });
      setActiveTab("accepted");
    } catch (err) {
      console.error("accept job error", err);
      alert("Network error. Please try again.");
    }
  };

  const handleEnterPaymentDetails = (job) => {
    navigate(`/worker/payment/${job.id}`, {
      state: {
        service: job.service,
        customer: job.customer,
        date: job.date,
        time: job.time,
        address: job.address,
      },
    });
  };

  const handleViewDetails = (job) => {
    navigate(`/worker/invoice/${job.id}`);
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
              Worker Dashboard
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              Manage your jobs and payment details.
            </p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <main className="flex-1 px-4 pb-8 flex justify-center">
        <div className="w-full max-w-4xl">
          <div className="flex flex-wrap justify-center gap-3 mb-5">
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
              Loading jobs...
            </p>
          ) : error ? (
            <p className="mt-6 text-sm text-center text-red-600">{error}</p>
          ) : jobs.length === 0 ? (
            <p className="mt-6 text-sm text-center text-[#6b5b40] italic">
              No jobs in {activeTab} right now.
            </p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-[#EAD7BB] border border-[#BCA37F] rounded-xl p-4 shadow-sm flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-[#113946]">
                      {job.service}
                    </h3>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      Customer: {job.customer}
                    </p>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      Date: {job.date} &nbsp; | &nbsp; Time: {job.time}
                    </p>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      Address: {job.address}
                    </p>
                    <p className="text-xs text-[#4b3a23] mt-1">
                      District: {job.district}
                    </p>

                    {/* Payment status shown for ALL jobs (worker's own and available) */}
                    <p className="text-[11px] mt-2">
                      <span className="font-semibold text-[#113946]">
                        Payment Status:
                      </span>{" "}
                      <span
                        className={
                          job.paid
                            ? "text-[#2e7d32] font-semibold"
                            : "text-[#b71c1c] font-semibold"
                        }
                      >
                        {job.paid ? "Completed" : "Not completed"}
                      </span>
                    </p>

                    {activeTab === "completed" && (
                      <p className="text-xs text-[#113946] mt-1 font-semibold">
                        Total Amount: ₹{job.total || 0}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {activeTab === "available" && (
                      <button
                        onClick={() => handleAcceptJob(job)}
                        className="px-4 py-2 rounded-full bg-[#2e7d32] text-xs font-semibold text-[#FFF2D8] hover:bg-[#1b5e20] transition-colors"
                      >
                        Accept Job
                      </button>
                    )}

                    {activeTab === "accepted" && (
                      <button
                        onClick={() => handleEnterPaymentDetails(job)}
                        className="px-4 py-2 rounded-full bg-[#113946] text-xs font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors"
                      >
                        Enter Payment Details
                      </button>
                    )}

                    {activeTab === "completed" && (
                      <button
                        onClick={() => handleViewDetails(job)}
                        className="px-4 py-2 rounded-full bg-[#113946] text-xs font-semibold text-[#FFF2D8] hover:bg-[#0b2734] transition-colors"
                      >
                        View Details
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
