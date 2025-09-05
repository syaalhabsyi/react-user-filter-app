import React, { useEffect, useMemo, useState } from "react";

/**
 * =============================
 * Types (TypeScript)
 * =============================
 * Matches the JSON structure from https://jsonplaceholder.typicode.com/users
 */
type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  address: { city: string };
  company: { name: string };
};

export default function App() {
  /**
   * ======================================
   * Local state (Functional components + hooks)
   * ======================================
   */
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);                // Requirement: loading state
  const [error, setError] = useState<string | null>(null);     // Requirement: error state

  // Filtering state
  const [search, setSearch] = useState("");                    // Requirement: real-time search by name
  const [cityFilter, setCityFilter] = useState("");            // Requirement: filter by city
  const [companyFilter, setCompanyFilter] = useState("");      // Requirement: filter by company

  // Optional: small UI niceties
  const [selected, setSelected] = useState<User | null>(null); // Click a row to view details in a modal

  /**
   * =========================
   * 1) API Integration (fetch)
   * =========================
   * - Fetch user data from public API
   * - Handle loading & error states
   */
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: User[] = await res.json();
      setUsers(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  /**
   * ==========================================
   * 2) Derived lists for filters (unique values)
   * ==========================================
   * - Build City and Company dropdowns from the loaded data
   */
  const cities = useMemo(
    () => Array.from(new Set(users.map((u) => u.address.city))).sort(),
    [users]
  );
  const companies = useMemo(
    () => Array.from(new Set(users.map((u) => u.company.name))).sort(),
    [users]
  );

  /**
   * ============================================
   * 3) Filtering (AND logic + real-time search)
   * ============================================
   * - Search by name (case-insensitive)
   * - Filter by city and company
   * - Combine multiple filters with AND logic
   */
  const filteredUsers = useMemo(() => {
    const s = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch = s ? u.name.toLowerCase().includes(s) : true;
      const matchesCity = cityFilter ? u.address.city === cityFilter : true;
      const matchesCompany = companyFilter ? u.company.name === companyFilter : true;
      // AND logic: ALL conditions must be true
      return matchesSearch && matchesCity && matchesCompany;
    });
  }, [users, search, cityFilter, companyFilter]);

  /**
   * =======================
   * 4) Clear all filters
   * =======================
   */
  const clearFilters = () => {
    setSearch("");
    setCityFilter("");
    setCompanyFilter("");
  };

  /**
   * ======================
   * 5) Render UI (Tailwind)
   * ======================
   * - Responsive, clean layout
   * - Show required fields: Name, Email, City, Company, Phone, Website
   * - Loading & error states handled gracefully
   */
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-6xl px-4 py-5 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">📊</span>
            User Directory
          </h1>
          <a
            href="https://jsonplaceholder.typicode.com/users"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-indigo-600 hover:underline"
            title="Data Source"
          >
            API: jsonplaceholder
          </a>
        </div>
      </header>

      {/* Content container */}
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="animate-spin h-8 w-8 mr-3 rounded-full border-2 border-indigo-600 border-t-transparent" />
            <p className="text-indigo-700 font-medium">Loading users…</p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-red-700 font-medium">Error: {error}</p>
            <button
              onClick={fetchUsers}
              className="mt-3 inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Filters + Table */}
        {!loading && !error && (
          <>
            {/* ======================== */}
            {/* Filter Controls (responsive) */}
            {/* ======================== */}
            <section className="rounded-2xl border bg-white p-4 md:p-5 shadow-sm">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* Search by name (real-time) */}
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Search by name</label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Type a name…"
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>


                {/* City filter */}
                <div>
                  <label
                    htmlFor="city-filter"
                    className="mb-1 block text-xs font-semibold text-gray-600"
                  >
                    City
                  </label>
                  <select
                    id="city-filter"
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Cities</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>


                {/* Company filter */}
                <div>
                  <label
                    htmlFor="company-filter"
                    className="mb-1 block text-xs font-semibold text-gray-600"
                  >
                    Company
                  </label>
                  <select
                    id="company-filter"
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Companies</option>
                    {companies.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Clear filters */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-semibold">{filteredUsers.length}</span> of{" "}
                  <span className="font-semibold">{users.length}</span> users
                </p>
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-black"
                  title="Clear all filters"
                >
                  <span>✖</span> Clear Filters
                </button>
              </div>
            </section>

            {/* =================== */}
            {/* Data Display (Table) */}
            {/* =================== */}
            <section className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-600 to-violet-600 text-left text-white">
                    <th className="p-4 text-sm font-semibold">Avatar</th>
                    <th className="p-4 text-sm font-semibold">Name</th>
                    <th className="p-4 text-sm font-semibold">Email</th>
                    <th className="p-4 text-sm font-semibold">City</th>
                    <th className="p-4 text-sm font-semibold">Company</th>
                    <th className="p-4 text-sm font-semibold">Phone</th>
                    <th className="p-4 text-sm font-semibold">Website</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, i) => (
                    <tr
                      key={u.id}
                      className={`cursor-pointer transition-colors ${
                        i % 2 === 0 ? "bg-gray-50" : "bg-white"
                      } hover:bg-indigo-50`}
                      onClick={() => setSelected(u)} // Click row to preview details
                    >
                      <td className="p-4">
                        {/* Fun cartoon avatar: Dicebear Bottts */}
                        <img
                          src={`https://api.dicebear.com/7.x/bottts/svg?seed=${u.id}`}
                          alt={`${u.name} avatar`}
                          className="h-10 w-10 rounded-full"
                        />
                      </td>
                      <td className="p-4 font-medium">{u.name}</td>
                      <td className="p-4">{u.email}</td>
                      <td className="p-4">{u.address.city}</td>
                      <td className="p-4">{u.company.name}</td>
                      <td className="p-4">{u.phone}</td>
                      <td className="p-4">
                        <a
                          href={`http://${u.website}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {u.website}
                        </a>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td className="p-6 text-center text-gray-500" colSpan={7}>
                        No users match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>

      {/* ===================== */}
      {/* Modal: User detail card */}
      {/* ===================== */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4">
              <img
                src={`https://api.dicebear.com/7.x/bottts/svg?seed=${selected.id}`}
                alt={`${selected.name} avatar`}
                className="h-16 w-16 rounded-full"
              />
              <div>
                <h3 className="text-xl font-bold">{selected.name}</h3>
                <p className="text-sm text-gray-500">{selected.company.name}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div>📧 <span className="font-medium">{selected.email}</span></div>
              <div>📞 <span className="font-medium">{selected.phone}</span></div>
              <div>🏙️ <span className="font-medium">{selected.address.city}</span></div>
              <div>🔗 <span className="font-medium">{selected.website}</span></div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
