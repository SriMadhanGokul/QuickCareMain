// src/pages/CustomerFeedbackPage.jsx
import React, { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import companyLogo from "../assets/companylogo.png";

const API_BASE = "http://localhost:5000";

const STAR_VALUES = [1, 2, 3, 4, 5];

export default function CustomerFeedbackPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // optional: service name / amount passed via state when navigating
  const serviceName = location.state?.service || "Service";
  const amount = location.state?.amount || null;

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError("Please select a star rating.");
      return;
    }
    if (!bookingId) {
      setError("Missing booking id for feedback.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const res = await fetch(`${API_BASE}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          rating,
          comment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to submit feedback.");
        setSubmitting(false);
        return;
      }

      alert("Thank you! Your feedback has been submitted.");
      navigate("/customer/dashboard");
    } catch (err) {
      console.error("feedback submit error", err);
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    navigate("/customer/dashboard");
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
              Rate Your Service
            </h1>
            <p className="text-[11px] text-[#4b3a23]">
              Share your experience to help improve our services.
            </p>
          </div>
        </div>
        <button
          onClick={handleSkip}
          className="text-xs font-semibold text-[#113946] underline"
        >
          Skip and go to dashboard
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex justify-center px-4 pb-8">
        <div className="w-full max-w-xl bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl p-6 shadow-sm">
          <div className="mb-4">
            <p className="text-sm text-[#113946] font-semibold">
              Booking: <span className="font-normal">{bookingId}</span>
            </p>
            <p className="text-sm text-[#113946] mt-1">
              Service: <span className="font-semibold">{serviceName}</span>
            </p>
            {amount !== null && (
              <p className="text-sm text-[#113946] mt-1">
                Amount Paid: <span className="font-semibold">₹{amount}</span>
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-[#113946] mb-2">
                How was your experience?
              </label>
              <div className="flex items-center gap-2">
                {STAR_VALUES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onMouseEnter={() => setHover(value)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(value)}
                    className="text-3xl focus:outline-none"
                  >
                    <span
                      className={
                        value <= (hover || rating)
                          ? "text-[#fbbf24]"
                          : "text-[#BCA37F]"
                      }
                    >
                      ★
                    </span>
                  </button>
                ))}
                <span className="ml-2 text-xs text-[#4b3a23]">
                  {rating ? `You rated ${rating} / 5` : "Click a star to rate"}
                </span>
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-semibold text-[#113946] mb-2">
                Additional comments (optional)
              </label>
              <textarea
                className="w-full min-h-[80px] text-sm rounded-xl border border-[#BCA37F] bg-[#FFF2D8] px-3 py-2 text-[#113946] focus:outline-none focus:ring-1 focus:ring-[#113946]"
                placeholder="Write something about the worker / service..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}

            <div className="flex items-center justify-between mt-4">
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-semibold text-[#113946] underline"
              >
                Skip for now
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-full bg-[#113946] text-xs font-semibold text-[#FFF2D8] hover:bg-[#0b2734] disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
