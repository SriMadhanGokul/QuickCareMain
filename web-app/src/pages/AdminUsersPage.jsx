// src/pages/AdminUsersPage.jsx
import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:5000";

const TABS = [
  { key: "customer", label: "Customers" },
  { key: "worker", label: "Workers" },
];

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState("customer");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("");

  const [stateOptions, setStateOptions] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [serviceTypeOptions, setServiceTypeOptions] = useState([]);

  // load filter options once
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/filters`);
        const data = await res.json();
        if (!res.ok) {
          console.error("Failed to load filter options:", data.message);
          return;
        }
        setStateOptions(data.states || []);
        setDistrictOptions(data.districts || []);
        setServiceTypeOptions(data.serviceTypes || []);
      } catch (err) {
        console.error("load filter options error", err);
      }
    };

    loadFilters();
  }, []);

  // load list when tab or filters change
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();
        params.set("type", activeTab);
        if (search.trim()) params.set("search", search.trim());
        if (stateFilter) params.set("state", stateFilter);
        if (districtFilter) params.set("district", districtFilter);
        if (activeTab === "worker" && serviceTypeFilter) {
          params.set("serviceType", serviceTypeFilter);
        }

        const res = await fetch(`${API_BASE}/api/admin/users?${params}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to load users");
          setUsers([]);
          return;
        }

        setUsers(data);
      } catch (err) {
        console.error("load users error", err);
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [activeTab, search, stateFilter, districtFilter, serviceTypeFilter]);

  const handleDelete = async (id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this user?"
    );
    if (!confirm) return;

    try {
      const res = await fetch(
        `${API_BASE}/api/admin/users/${id}?type=${activeTab}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to delete user");
        return;
      }
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.error("delete user error", err);
      alert("Network error. Please try again.");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStateFilter("");
    setDistrictFilter("");
    setServiceTypeFilter("");
  };

  return (
    <div className="min-h-screen bg-[#FFF2D8] flex flex-col">
      {/* Header */}
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-[#BCA37F] bg-[#EAD7BB]">
        <h1 className="text-lg font-semibold text-[#113946]">
          Admin - User Management
        </h1>
      </header>

      {/* Tabs */}
      <div className="px-6 py-3 flex gap-3">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              resetFilters();
            }}
            className={`px-4 py-2 rounded-full text-sm font-semibold border ${
              activeTab === tab.key
                ? "bg-[#113946] text-[#FFF2D8] border-[#113946]"
                : "bg-[#EAD7BB] text-[#113946] border-[#BCA37F]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="px-6 pb-3 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Search name / email / mobile"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#BCA37F] bg-[#FFF2D8] text-sm text-[#113946] min-w-[220px]"
        />

        {/* State select */}
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#BCA37F] bg-[#FFF2D8] text-sm text-[#113946] min-w-[150px]"
        >
          <option value="">All states</option>
          {stateOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* District select */}
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#BCA37F] bg-[#FFF2D8] text-sm text-[#113946] min-w-[150px]"
        >
          <option value="">All districts</option>
          {districtOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Service type select for workers */}
        {activeTab === "worker" && (
          <select
            value={serviceTypeFilter}
            onChange={(e) => setServiceTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#BCA37F] bg-[#FFF2D8] text-sm text-[#113946] min-w-[160px]"
          >
            <option value="">All service types</option>
            {serviceTypeOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={resetFilters}
          className="px-3 py-2 rounded-full text-xs font-semibold text-[#113946] border border-[#BCA37F] bg-[#EAD7BB]"
        >
          Clear filters
        </button>
      </div>

      {/* Table */}
      <main className="flex-1 px-6 pb-6">
        <div className="bg-[#EAD7BB] border border-[#BCA37F] rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-2 border-b border-[#BCA37F] flex items-center justify-between">
            <p className="text-xs text-[#4b3a23]">
              Showing {users.length}{" "}
              {activeTab === "customer" ? "customers" : "workers"}
            </p>
            {loading && <p className="text-xs text-[#6b5b40]">Loading...</p>}
          </div>

          {error ? (
            <div className="p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-4">
              <p className="text-sm text-[#6b5b40] italic">
                No {activeTab === "customer" ? "customers" : "workers"} found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs bg-[#FFF2D8]">
                <thead className="bg-[#EAD7BB] text-[#113946]">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                      Name
                    </th>
                    <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                      Email
                    </th>
                    <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                      Mobile
                    </th>
                    <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                      State
                    </th>
                    <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                      District
                    </th>
                    {activeTab === "worker" && (
                      <th className="px-3 py-2 text-left border-b border-[#BCA37F]">
                        Service Type
                      </th>
                    )}
                    <th className="px-3 py-2 text-center border-b border-[#BCA37F]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="text-[#113946]">
                      <td className="px-3 py-2 border-b border-[#EAD7BB]">
                        {u.name || "—"}
                      </td>
                      <td className="px-3 py-2 border-b border-[#EAD7BB]">
                        {u.email || "—"}
                      </td>
                      <td className="px-3 py-2 border-b border-[#EAD7BB]">
                        {u.mobile || "—"}
                      </td>
                      <td className="px-3 py-2 border-b border-[#EAD7BB]">
                        {u.state || "—"}
                      </td>
                      <td className="px-3 py-2 border-b border-[#EAD7BB]">
                        {u.district || "—"}
                      </td>
                      {activeTab === "worker" && (
                        <td className="px-3 py-2 border-b border-[#EAD7BB]">
                          {u.serviceType || "—"}
                        </td>
                      )}
                      <td className="px-3 py-2 border-b border-[#EAD7BB] text-center">
                        <button
                          onClick={() => handleDelete(u._id)}
                          className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

