
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  CalendarDays,
  Filter,
  ArrowUpDown,
  X,
  Building2,
  Users,
  IndianRupee,
  Landmark,
  AlertTriangle,
  CheckCircle2,
  Eye,
  RotateCcw,
} from "lucide-react";

const categories = [
  "All records",
  "Accounts",
  "Annual return",
  "Directors",
  "Loans",
  "Capital & incorporation",
];

function parseDate(value) {
  if (!value) return null;

  const text = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const date = new Date(`${text}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (match) {
    const date = new Date(
      Number(match[3]),
      Number(match[2]) - 1,
      Number(match[1])
    );

    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

function displayDate(value) {
  const date = parseDate(value);

  if (!date) return value || "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function categoryFor(form) {
  const value = String(form || "").toLowerCase();

  if (value.includes("account")) return "Accounts";
  if (value.includes("annual return")) return "Annual return";
  if (value.includes("director")) return "Directors";
  if (value.includes("loan")) return "Loans";

  if (
    value.includes("incorporation") ||
    value.includes("share allotment")
  ) {
    return "Capital & incorporation";
  }

  return "Other";
}

function formatIndianNumber(value) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  return Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatMoney(value, unit = "rupees") {
  if (value === null || value === undefined) {
    return "Not available";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "Not available";

  if (unit === "lakhs") {
    return `₹${formatIndianNumber(number)} lakh`;
  }

  if (unit === "crores") {
    return `₹${formatIndianNumber(number)} crore`;
  }

  return `₹${formatIndianNumber(number)}`;
}

function getDetails(filing) {
  const fields = [];

  const excluded = new Set([
    "id",
    "form",
    "filed",
    "financial_year",
  ]);

  Object.entries(filing).forEach(([key, value]) => {
    if (excluded.has(key)) return;
    if (value === null || value === undefined) return;

    const label = key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    let displayValue;

    if (Array.isArray(value)) {
      displayValue = value.join(", ");
    } else if (typeof value === "object") {
      displayValue = JSON.stringify(value, null, 2);
    } else if (
      ["revenue", "profit"].includes(key)
    ) {
      displayValue = formatMoney(value, filing.unit);
    } else if (
      key.includes("inr") ||
      key === "amount"
    ) {
      displayValue = `₹${formatIndianNumber(value)}`;
    } else {
      displayValue = String(value);
    }

    fields.push({ label, value: displayValue });
  });

  return fields;
}

function FilingHistory() {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All records");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedFiling, setSelectedFiling] = useState(null);

  useEffect(() => {
    async function loadFilings() {
      try {
        const response = await fetch("/data/filings.json");

        if (!response.ok) {
          throw new Error("Could not load the supplied filing data.");
        }

        const data = await response.json();

        if (!Array.isArray(data.filings)) {
          throw new Error(
            "The source file does not contain a valid filings list."
          );
        }

        setFilings(data.filings);
      } catch (err) {
        setError(
          err.message || "Unable to load company filing records."
        );
      } finally {
        setLoading(false);
      }
    }

    loadFilings();
  }, []);

  const duplicateIds = useMemo(() => {
    const counts = {};

    filings.forEach((filing) => {
      counts[filing.id] = (counts[filing.id] || 0) + 1;
    });

    return new Set(
      Object.keys(counts).filter((id) => counts[id] > 1)
    );
  }, [filings]);

  const filteredFilings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return filings
      .map((filing, index) => ({
        ...filing,
        originalIndex: index,
      }))
      .filter((filing) => {
        const matchesCategory =
          category === "All records" ||
          categoryFor(filing.form) === category;

        const searchable = [
          filing.id,
          filing.form,
          filing.filed,
          filing.financial_year,
          filing.note,
          filing.name,
          filing.lender,
          filing.unit,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch = searchable.includes(query);

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        const dateA = parseDate(a.filed)?.getTime() ?? 0;
        const dateB = parseDate(b.filed)?.getTime() ?? 0;

        if (sortOrder === "newest") {
          return dateB - dateA || b.originalIndex - a.originalIndex;
        }

        return dateA - dateB || a.originalIndex - b.originalIndex;
      });
  }, [filings, search, category, sortOrder]);

  const counts = useMemo(() => {
    return {
      total: filings.length,
      accounts: filings.filter(
        (item) => item.form === "Accounts"
      ).length,
      corporate: filings.filter(
        (item) => item.form !== "Accounts"
      ).length,
      duplicates: duplicateIds.size,
    };
  }, [filings, duplicateIds]);

  function resetFilters() {
    setSearch("");
    setCategory("All records");
    setSortOrder("newest");
  }

  if (loading) {
    return (
      <div className="filing-loading">
        <div className="filing-spinner" />
        Loading original company filings...
      </div>
    );
  }

  if (error) {
    return (
      <div className="filing-error">
        <AlertTriangle size={24} />
        <div>
          <h2>Filing history unavailable</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="filing-page">
      <style>{`
        .filing-page {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          color: #172033;
        }

        .filing-page * {
          box-sizing: border-box;
        }

        .filing-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .filing-eyebrow {
          color: #64748b;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 9px;
        }

        .filing-heading h1 {
          margin: 0;
          font-size: clamp(27px, 2.5vw, 35px);
          letter-spacing: -.8px;
        }

        .filing-heading p {
          color: #64748b;
          margin: 10px 0 0;
          line-height: 1.7;
          font-size: 14px;
          max-width: 850px;
        }

        .filing-original-tag {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          border-radius: 9px;
          border: 1px solid #bbf7d0;
          background: #f0fdf4;
          color: #15803d;
          font-size: 13px;
          font-weight: 650;
          white-space: nowrap;
        }

        .filing-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .filing-stat {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 13px;
          padding: 20px;
          min-width: 0;
        }

        .filing-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
        }

        .filing-stat-icon {
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          border-radius: 9px;
          color: #2563eb;
          background: #eff6ff;
        }

        .filing-stat-value {
          font-size: 29px;
          font-weight: 750;
          margin-top: 13px;
          letter-spacing: -.6px;
        }

        .filing-stat-caption {
          color: #94a3b8;
          font-size: 12px;
          margin-top: 6px;
        }

        .filing-register {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 23px;
          min-width: 0;
        }

        .filing-register-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 17px;
        }

        .filing-register-heading h2 {
          font-size: 19px;
          margin: 0;
        }

        .filing-register-heading p {
          color: #64748b;
          font-size: 13px;
          margin: 6px 0 0;
        }

        .filing-result-count {
          color: #64748b;
          font-size: 13px;
          white-space: nowrap;
        }

        .filing-controls {
          display: grid;
          grid-template-columns: minmax(220px, 1fr) 220px 190px auto;
          gap: 11px;
          margin-bottom: 17px;
        }

        .filing-search {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #dbe3ed;
          border-radius: 9px;
          padding: 0 13px;
          min-width: 0;
          height: 45px;
          color: #94a3b8;
          background: white;
        }

        .filing-search:focus-within {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59,130,246,.10);
        }

        .filing-search input {
          border: 0;
          outline: 0;
          width: 100%;
          min-width: 0;
          font-size: 13px;
          color: #172033;
          background: transparent;
        }

        .filing-select {
          height: 45px;
          border: 1px solid #dbe3ed;
          border-radius: 9px;
          padding: 0 12px;
          background: white;
          color: #334155;
          font-size: 13px;
          width: 100%;
          cursor: pointer;
        }

        .filing-reset {
          height: 45px;
          border: 1px solid #dbe3ed;
          border-radius: 9px;
          background: white;
          color: #475569;
          padding: 0 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .filing-reset:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .filing-table-wrap {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #e8edf4;
          border-radius: 10px;
        }

        .filing-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
          font-size: 13px;
        }

        .filing-table th {
          background: #f8fafc;
          color: #64748b;
          font-size: 11px;
          font-weight: 750;
          letter-spacing: .35px;
          text-transform: uppercase;
          padding: 15px 16px;
          border-bottom: 1px solid #e8edf4;
        }

        .filing-table td {
          padding: 15px 16px;
          border-bottom: 1px solid #f1f5f9;
          color: #475569;
          vertical-align: middle;
        }

        .filing-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .filing-table tbody tr:hover {
          background: #f8fbff;
        }

        .filing-id {
          color: #2563eb !important;
          font-weight: 750;
          white-space: nowrap;
        }

        .filing-form-cell {
          color: #172033 !important;
          font-weight: 600;
        }

        .filing-type-icon {
          display: inline-grid;
          place-items: center;
          width: 31px;
          height: 31px;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          margin-right: 9px;
          vertical-align: middle;
        }

        .filing-year {
          white-space: nowrap;
        }

        .filing-flag {
          display: inline-flex;
          align-items: center;
          padding: 4px 7px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 750;
          margin-left: 7px;
          white-space: nowrap;
        }

        .filing-flag-duplicate {
          color: #b45309;
          background: #fff7ed;
        }

        .filing-flag-revised {
          color: #1d4ed8;
          background: #eff6ff;
        }

        .filing-inspect {
          border: 0;
          background: transparent;
          color: #2563eb;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 0;
        }

        .filing-inspect:hover {
          color: #1d4ed8;
          text-decoration: underline;
        }

        .filing-empty {
          text-align: center;
          padding: 55px 20px;
          color: #64748b;
        }

        .filing-empty svg {
          color: #94a3b8;
          margin-bottom: 10px;
        }

        .filing-empty h3 {
          color: #334155;
          font-size: 16px;
          margin: 0 0 7px;
        }

        .filing-empty p {
          margin: 0 0 15px;
          font-size: 13px;
        }

        .filing-explanation {
          margin-top: 18px;
          padding: 17px;
          background: #f8fafc;
          border: 1px solid #e8edf4;
          border-radius: 10px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .filing-explanation svg {
          color: #2563eb;
          flex-shrink: 0;
        }

        .filing-explanation strong {
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .filing-explanation p {
          color: #64748b;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .filing-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(15,23,42,.52);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .filing-modal {
          width: min(650px, 100%);
          max-height: 88vh;
          overflow-y: auto;
          background: white;
          border-radius: 15px;
          box-shadow: 0 25px 80px rgba(15,23,42,.25);
        }

        .filing-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          padding: 23px;
          border-bottom: 1px solid #e8edf4;
        }

        .filing-modal-kicker {
          color: #64748b;
          font-size: 11px;
          font-weight: 750;
          text-transform: uppercase;
          letter-spacing: .7px;
          margin-bottom: 7px;
        }

        .filing-modal-header h2 {
          margin: 0;
          font-size: 22px;
        }

        .filing-modal-header p {
          margin: 6px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .filing-close {
          border: 0;
          background: #f1f5f9;
          color: #475569;
          border-radius: 8px;
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          cursor: pointer;
          flex-shrink: 0;
        }

        .filing-modal-body {
          padding: 22px;
        }

        .filing-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .filing-detail {
          padding: 14px;
          background: #f8fafc;
          border: 1px solid #e8edf4;
          border-radius: 9px;
          min-width: 0;
        }

        .filing-detail-label {
          color: #64748b;
          font-size: 11px;
          font-weight: 650;
          margin-bottom: 7px;
          text-transform: uppercase;
        }

        .filing-detail-value {
          color: #172033;
          font-size: 14px;
          font-weight: 650;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }

        .filing-modal-note {
          margin-top: 16px;
          padding: 14px;
          border-radius: 9px;
          background: #eff6ff;
          color: #1e40af;
          font-size: 12px;
          line-height: 1.7;
        }

        .filing-loading {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #64748b;
        }

        .filing-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: filing-spin .8s linear infinite;
        }

        @keyframes filing-spin {
          to { transform: rotate(360deg); }
        }

        .filing-error {
          display: flex;
          gap: 13px;
          padding: 22px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 12px;
          color: #9a3412;
        }

        .filing-error h2 {
          margin: 0 0 7px;
          font-size: 18px;
        }

        .filing-error p {
          margin: 0;
          font-size: 13px;
        }

        @media(max-width: 1050px) {
          .filing-controls {
            grid-template-columns: minmax(180px, 1fr) 1fr 1fr;
          }

          .filing-reset {
            grid-column: 1 / -1;
            justify-self: start;
          }
        }

        @media(max-width: 700px) {
          .filing-heading {
            flex-direction: column;
          }

          .filing-stats {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .filing-register {
            padding: 15px;
          }

          .filing-register-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .filing-controls {
            grid-template-columns: 1fr;
          }

          .filing-reset {
            grid-column: auto;
            width: 100%;
          }

          .filing-detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="filing-heading">
        <div>
          <div className="filing-eyebrow">
            Company records / Source register
          </div>
          <h1>Filing history</h1>
          <p>
            Explore the original company filings, understand what
            each record reports, and inspect the source information
            used in this company analysis.
          </p>
        </div>

        <div className="filing-original-tag">
          <CheckCircle2 size={17} />
          Original records preserved
        </div>
      </header>

      <section className="filing-stats">
        <div className="filing-stat">
          <div className="filing-stat-top">
            Total source filings
            <span className="filing-stat-icon">
              <FileText size={18} />
            </span>
          </div>
          <div className="filing-stat-value">{counts.total}</div>
          <div className="filing-stat-caption">
            Original records supplied in the dataset
          </div>
        </div>

        <div className="filing-stat">
          <div className="filing-stat-top">
            Accounts statements
            <span className="filing-stat-icon">
              <IndianRupee size={18} />
            </span>
          </div>
          <div className="filing-stat-value">{counts.accounts}</div>
          <div className="filing-stat-caption">
            Includes original and revised accounts filings
          </div>
        </div>

        <div className="filing-stat">
          <div className="filing-stat-top">
            Other corporate records
            <span className="filing-stat-icon">
              <Building2 size={18} />
            </span>
          </div>
          <div className="filing-stat-value">{counts.corporate}</div>
          <div className="filing-stat-caption">
            Returns, directors, loans and capital records
          </div>
        </div>
      </section>

      <section className="filing-register">
        <div className="filing-register-heading">
          <div>
            <h2>Company filing register</h2>
            <p>
              Select any record to inspect its original filing details.
            </p>
          </div>

          <div className="filing-result-count">
            Showing {filteredFilings.length} of {filings.length} records
          </div>
        </div>

        <div className="filing-controls">
          <div className="filing-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search filing ID, type, date, year or name..."
              aria-label="Search company filings"
            />
          </div>

          <select
            className="filing-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by record type"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            className="filing-select"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            aria-label="Sort filing dates"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>

          <button
            className="filing-reset"
            onClick={resetFilters}
            type="button"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

        <div className="filing-table-wrap">
          {filteredFilings.length > 0 ? (
            <table className="filing-table">
              <thead>
                <tr>
                  <th>Filing reference</th>
                  <th>Record type</th>
                  <th>Date filed</th>
                  <th>Financial year</th>
                  <th>Record details</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredFilings.map((filing) => (
                  <tr key={`${filing.id}-${filing.originalIndex}`}>
                    <td className="filing-id">
                      {filing.id}

                      {duplicateIds.has(filing.id) && (
                        <span className="filing-flag filing-flag-duplicate">
                          Duplicate group
                        </span>
                      )}
                    </td>

                    <td className="filing-form-cell">
                      <span className="filing-type-icon">
                        {filing.form === "Accounts" ? (
                          <FileText size={16} />
                        ) : filing.form?.includes("Director") ? (
                          <Users size={16} />
                        ) : filing.form?.includes("Loan") ? (
                          <Landmark size={16} />
                        ) : (
                          <Building2 size={16} />
                        )}
                      </span>
                      {filing.form}
                    </td>

                    <td>{displayDate(filing.filed)}</td>

                    <td className="filing-year">
                      {filing.financial_year || "Not applicable"}
                    </td>

                    <td>
                      {filing.note === "Revised" ? (
                        <span className="filing-flag filing-flag-revised">
                          Revised
                        </span>
                      ) : filing.revenue !== undefined ? (
                        formatMoney(filing.revenue, filing.unit)
                      ) : filing.name ? (
                        filing.name
                      ) : filing.lender ? (
                        filing.lender
                      ) : filing.shareholders !== undefined ? (
                        `${filing.shareholders} shareholders`
                      ) : filing.capital_inr !== undefined ? (
                        formatMoney(filing.capital_inr)
                      ) : filing.raised_inr !== undefined ? (
                        `${formatMoney(filing.raised_inr)} raised`
                      ) : (
                        "Company record"
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="filing-inspect"
                        onClick={() => setSelectedFiling(filing)}
                      >
                        <Eye size={15} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="filing-empty">
              <Search size={27} />
              <h3>No matching filings found</h3>
              <p>
                Try another search term or change the selected record type.
              </p>
              <button
                className="filing-reset"
                type="button"
                onClick={resetFilters}
              >
                <RotateCcw size={15} />
                Clear filters
              </button>
            </div>
          )}
        </div>

        <div className="filing-explanation">
          <Info size={20} />
          <div>
            <strong>Why are some records repeated?</strong>
            <p>
              Filing S1081 appears twice in the supplied source data
              with different date formats. Both original entries remain
              visible here. The duplicate is excluded from financial
              calculations, but it is not deleted from this register.
              Similarly, both original and revised FY 2021–22 accounts
              remain available for inspection.
            </p>
          </div>
        </div>
      </section>

      {selectedFiling && (
        <div
          className="filing-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedFiling(null);
            }
          }}
        >
          <section
            className="filing-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filing-modal-title"
          >
            <header className="filing-modal-header">
              <div>
                <div className="filing-modal-kicker">
                  Original source record
                </div>
                <h2 id="filing-modal-title">
                  Filing {selectedFiling.id}
                </h2>
                <p>{selectedFiling.form}</p>
              </div>

              <button
                className="filing-close"
                type="button"
                aria-label="Close filing details"
                onClick={() => setSelectedFiling(null)}
              >
                <X size={19} />
              </button>
            </header>

            <div className="filing-modal-body">
              <div className="filing-detail-grid">
                <div className="filing-detail">
                  <div className="filing-detail-label">
                    Filing reference
                  </div>
                  <div className="filing-detail-value">
                    {selectedFiling.id}
                  </div>
                </div>

                <div className="filing-detail">
                  <div className="filing-detail-label">
                    Record type
                  </div>
                  <div className="filing-detail-value">
                    {selectedFiling.form}
                  </div>
                </div>

                <div className="filing-detail">
                  <div className="filing-detail-label">
                    Date filed
                  </div>
                  <div className="filing-detail-value">
                    {displayDate(selectedFiling.filed)}
                  </div>
                </div>

                <div className="filing-detail">
                  <div className="filing-detail-label">
                    Financial year
                  </div>
                  <div className="filing-detail-value">
                    {selectedFiling.financial_year || "Not applicable"}
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize: 15, margin: "22px 0 12px" }}>
                Original filing fields
              </h3>

              <div className="filing-detail-grid">
                {getDetails(selectedFiling).map((field) => (
                  <div className="filing-detail" key={field.label}>
                    <div className="filing-detail-label">
                      {field.label}
                    </div>
                    <div className="filing-detail-value">
                      {field.value}
                    </div>
                  </div>
                ))}
              </div>

              {duplicateIds.has(selectedFiling.id) && (
                <div className="filing-modal-note">
                  This filing ID occurs more than once in the source
                  dataset. Both entries are preserved in the filing
                  register. Duplicate handling applies only to the
                  financial analysis.
                </div>
              )}

              {selectedFiling.note === "Revised" && (
                <div className="filing-modal-note">
                  This is the revised FY 2021–22 accounts filing.
                  It is selected for the main financial trend, while
                  the earlier filing remains available for comparison.
                </div>
              )}

              {selectedFiling.form?.includes("Loan") && (
                <div className="filing-modal-note">
                  Loan records are shown as supplied. Their dates
                  have not been changed or silently corrected.
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default FilingHistory;
