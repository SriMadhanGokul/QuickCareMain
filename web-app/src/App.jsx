import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import { useState } from 'react'
import './App.css'
import CustomerLogin from "./pages/CustomerLogin";
import WorkerLogin from "./pages/WorkerLogin";
import CustomerSignupForm from "./pages/CustomerSignupForm";
import WorkerSignupForm from "./pages/WorkerSignupForm";
import CustomerLandingPage from "./pages/CustomerLandingPage";
import CustomerBookingPage from "./pages/CustomerBookingPage";
import CustomerDashboard from "./pages/CustomerDashboard";
import WorkerDashboard from "./pages/WorkerDashboard";
import WorkerPaymentPage from "./pages/WorkerPaymentPage";
import CustomerInvoicePage from "./pages/CustomerInvoicePage";
import WorkerInvoicePage from "./pages/WorkerInvoicePage";
import CustomerFeedbackPage from "./pages/CustomerFeedbackPage";
import AdminUsersPage from "./pages/AdminUsersPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<LandingPage />} />
        {/* Login pages */}
        <Route path="/login-customer" element={<CustomerLogin />} />
        <Route path="/login-worker" element={<WorkerLogin />} />
        {/* Simple signup routes for now */}
        <Route
          path="/signup-customer"
          element={
            <CustomerSignupForm
              onSubmit={(v) => console.log("customer signup", v)}
            />
          }
        />
        <Route
          path="/signup-worker"
          element={
            <WorkerSignupForm
              onSubmit={(v) => console.log("worker signup", v)}
            />
          }
        />
        <Route path="/customer/services" element={<CustomerLandingPage />} />
        <Route
          path="/customer/booking/:serviceId"
          element={<CustomerBookingPage />}
        />
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/worker/dashboard" element={<WorkerDashboard />} />
        <Route path="/worker/payment/:jobId" element={<WorkerPaymentPage />} />
        <Route
          path="/customer/invoice/:jobId"
          element={<CustomerInvoicePage />}
        />
        // in your main router
        <Route path="/worker/invoice/:jobId" element={<WorkerInvoicePage />} />
        // example in App.jsx / routes file
        <Route
          path="/customer/feedback/:bookingId"
          element={<CustomerFeedbackPage />}
        />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        {/* Later you will add:
          /customer/dashboard
          /worker/dashboard
          etc.
      */}
      </Routes>
    </BrowserRouter>
  );
}
