
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  IndianRupee,
  Building2,
  Users,
  Landmark,
  CalendarDays,
  Filter,
  ArrowUpDown,
  Eye,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  RotateCcw,
} from "lucide-react";

function parseDate(value) {
  if (!value) return 0;

  const text = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return new Date(`${text}T00:00:00`).getTime();
  }

  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (match) {
    return new Date(
      `${match[3]}-${match[2]}-${match[1]}T00:00:00`
    ).getTime();
  }

  return 0;
}

function displayDate(value) {
  if (!value) return "Not available";

  const timestamp = parseDate(value);

  if (!timestamp) return String(value);

  return new Date(timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatIndianNumber(value) {
  return Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function getFilingAmount(filing) {
  if (filing.revenue !== undefined) {
    const unit = String(filing.unit || "").toLowerCase();

    if (unit === "rupees") {
      return `Revenue: ₹${formatIndianNumber(filing.revenue)}`;
    }

    if (unit === "lakhs") {
      return `Revenue: ₹${formatIndianNumber(filing.revenue)} lakh`;
    }

    if (unit === "crores") {
      return `Revenue: ₹${formatIndianNumber(filing.revenue)} crore`;
    }
  }

  if (filing.amount_inr !== undefined) {
    return `Amount: ₹${formatIndianNumber(filing.amount_inr)}`;
  }

  if (filing.raised_inr !== undefined) {
    return `Capital raised: ₹${formatIndianNumber(filing.raised_inr)}`;
  }

  if (filing.capital_inr !== undefined) {
    return `Initial capital: ₹${formatIndianNumber(filing.capital_inr)}`;
  }

  if (filing.shareholders !== undefined) {
    return `${filing.shareholders} shareholders`;
  }

  if (filing.name) {
    return filing.name;
  }

  if (filing.directors) {
    return `${filing.directors.length} initial directors`;
  }

  return "Corporate record";
}

function getRecordIcon(form) {
  const value = String(form || "").toLowerCase();

  if (value.includes("account")) return FileText;
  if (value.includes("director")) return Users;
  if (value.includes("loan")) return Landmark;
  if (value.includes("share")) return IndianRupee;
  if (value.includes("incorporation")) return Building2;

  return FileText;
}

function getDateWarning(filing, allFilings) {
  if (filing.id !== "S1190") return null;

  const registration = allFilings.find(
    (item) => item.id === "S1102"
  );

  if (!registration) return null;

  return {
    title: "Loan chronology inconsistency",
    description:
      `This repayment record is dated ${displayDate(filing.filed)}, ` +
      `before the loan registration record S1102 dated ${displayDate(registration.filed)}.`,
  };
}

function Filings() {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All records");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedFiling, setSelectedFiling] = useState(null);

  useEffect(() => {
    async function loadFilings() {
      try {
        const response = await fetch("/data/filings.json");

        if (!response.ok) {
          throw new Error("Could not load the supplied filing records.");
        }

        const data = await response.json();
        const records = Array.isArray(data) ? data : data.filings;

        if (!Array.isArray(records)) {
          throw new Error("The source file does not contain a filings list.");
        }

        setFilings(records);
      } catch (err) {
        setError(err.message || "Unable to load filing records.");
      } finally {
        setLoading(false);
      }
    }

    loadFilings();
  }, []);

  const recordTypes = useMemo(() => {
    return [...new Set(filings.map((item) => item.form).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [filings]);

  const duplicateIds = useMemo(() => {
    const counts = {};

    filings.forEach((filing) => {
      const key = `${filing.id}-${filing.form}-${filing.financial_year || ""}`;
      counts[key] = (counts[key] || 0) + 1;
    });

    return new Set(
      filings
        .filter((filing) => {
          const key = `${filing.id}-${filing.form}-${filing.financial_year || ""}`;
          return counts[key] > 1;
        })
        .map((filing) => filing.id)
    );
  }, [filings]);

  const filteredFilings = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = filings.filter((filing) => {
      const matchesType =
        selectedType === "All records" || filing.form === selectedType;

      const searchable = [
        filing.id,
        filing.form,
        filing.filed,
        displayDate(filing.filed),
        filing.financial_year,
        filing.note,
        filing.name,
        filing.lender,
        filing.unit,
        getFilingAmount(filing),
        ...(filing.directors || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesType && searchable.includes(query);
    });

    return result.sort((a, b) => {
      const difference = parseDate(a.filed) - parseDate(b.filed);
      return sortOrder === "newest" ? -difference : difference;
    });
  }, [filings, search, selectedType, sortOrder]);

  const accountsCount = filings.filter(
    (item) => item.form === "Accounts"
  ).length;

  const otherCount = filings.length - accountsCount;

  const duplicateCount = filings.filter(
    (item) => duplicateIds.has(item.id)
  ).length;

  const resetFilters = () => {
    setSearch("");
    setSelectedType("All records");
    setSortOrder("newest");
  };

  if (loading) {
    return (
      <div className="filings-loading">
        <div className="filings-spinner" />
        <p>Loading original company records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="filings-error">
        <AlertTriangle size={23} />
        <div>
          <h2>Filing history unavailable</h2>
          <p>{error}</p>
          <p>Check the filings.json file in public/data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="filings-page">
      <style>{`
        .filings-page {
          width: 100%;
          max-width: 1800px;
          margin: 0 auto;
          color: #172033;
        }

        .filings-page * {
          box-sizing: border-box;
        }

        .filings-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 22px;
          margin-bottom: 28px;
        }

        .filings-heading-main {
          min-width: 0;
        }

        .filings-eyebrow {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #64748b;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .filings-heading h1 {
          font-size: clamp(27px, 2.5vw, 35px);
          letter-spacing: -1px;
          margin: 0;
          font-weight: 800;
        }

        .filings-heading p {
          max-width: 850px;
          color: #64748b;
          font-size: 15px;
          line-height: 1.7;
          margin: 10px 0 0;
        }

        .filings-source-label {
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e2e8f0;
          color: #475569;
          padding: 12px 15px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 650;
          white-space: nowrap;
        }

        .filings-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 30px;
        }

        .filings-stat {
          min-width: 0;
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 15px;
          padding: 21px;
          box-shadow: 0 3px 12px rgba(15, 23, 42, .035);
        }

        .filings-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 650;
        }

        .filings-stat-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          background: #eff6ff;
          color: #2563eb;
          border-radius: 11px;
          flex-shrink: 0;
        }

        .filings-stat-value {
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1px;
          margin-top: 15px;
        }

        .filings-stat-description {
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.6;
          margin-top: 7px;
        }

        .filings-section-heading {
          margin-bottom: 15px;
        }

        .filings-section-heading h2 {
          font-size: 20px;
          margin: 0;
          font-weight: 780;
        }

        .filings-section-heading p {
          font-size: 13px;
          color: #8492a6;
          margin: 6px 0 0;
          line-height: 1.6;
        }

        .filings-toolbar {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          margin-bottom: 14px;
        }

        .filings-search {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 160px;
          padding: 0 10px;
          color: #94a3b8;
        }

        .filings-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          padding: 10px 0;
          color: #334155;
          font-size: 13px;
        }

        .filings-search input::placeholder {
          color: #a0aaba;
        }

        .filings-control {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .filings-control select {
          max-width: 190px;
          padding: 10px 12px;
          background: #fff;
          color: #475569;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 12px;
          outline: none;
          cursor: pointer;
        }

        .filings-reset {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 12px;
          background: #f8fafc;
          color: #64748b;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }

        .filings-reset:hover {
          color: #2563eb;
          border-color: #bfdbfe;
        }

        .filings-table-panel {
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(15, 23, 42, .035);
        }

        .filings-table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        .filings-table {
          width: 100%;
          min-width: 820px;
          border-collapse: collapse;
          font-size: 13px;
        }

        .filings-table thead {
          background: #f8fafc;
        }

        .filings-table th {
          padding: 15px 14px;
          text-align: left;
          color: #8492a6;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .45px;
          text-transform: uppercase;
          white-space: nowrap;
          border-bottom: 1px solid #e8edf4;
        }

        .filings-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #f1f5f9;
          color: #64748b;
          vertical-align: middle;
        }

        .filings-table tbody tr:hover {
          background: #f8fbff;
        }

        .filings-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .filing-id {
          color: #2563eb !important;
          font-weight: 800;
          white-space: nowrap;
        }

        .filing-type {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #334155;
          font-weight: 650;
          white-space: nowrap;
        }

        .filing-type-icon {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          background: #eff6ff;
          color: #2563eb;
          border-radius: 9px;
          flex-shrink: 0;
        }

        .filing-date {
          white-space: nowrap;
        }

        .filing-amount {
          color: #334155 !important;
          font-weight: 600;
        }

        .filing-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }

        .filing-tag.warning {
          background: #fff7ed;
          color: #c2410c;
        }

        .filing-tag.info {
          background: #eff6ff;
          color: #1d4ed8;
        }

        .filing-tag.danger {
          background: #fef2f2;
          color: #b91c1c;
        }

        .filing-inspect {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          color: #2563eb;
          background: transparent;
          border: 0;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .filing-inspect:hover {
          background: #eff6ff;
        }

        .filings-table-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          border-top: 1px solid #edf1f6;
          color: #94a3b8;
          font-size: 12px;
        }

        .filings-empty {
          padding: 45px 20px;
          text-align: center;
          color: #94a3b8;
          font-size: 14px;
        }

        .filings-empty svg {
          color: #cbd5e1;
          margin-bottom: 10px;
        }

        .filings-empty strong {
          display: block;
          color: #475569;
          font-size: 15px;
          margin-bottom: 5px;
        }

        .filings-notice {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          margin-top: 19px;
          border-radius: 12px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
        }

        .filings-notice svg {
          color: #2563eb;
          flex-shrink: 0;
        }

        .filings-notice strong {
          color: #1e40af;
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .filings-notice p {
          color: #1d4ed8;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .filings-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 22px;
          background: rgba(15, 23, 42, .48);
          backdrop-filter: blur(3px);
        }

        .filings-modal {
          width: 100%;
          max-width: 650px;
          max-height: 88vh;
          overflow-y: auto;
          background: white;
          border-radius: 17px;
          box-shadow: 0 20px 65px rgba(15, 23, 42, .22);
        }

        .filings-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          padding: 22px 24px;
          border-bottom: 1px solid #edf1f6;
        }

        .filings-modal-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .filings-modal-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 12px;
          background: #eff6ff;
          color: #2563eb;
        }

        .filings-modal-heading h2 {
          font-size: 19px;
          margin: 0;
          font-weight: 800;
          color: #172033;
        }

        .filings-modal-heading p {
          margin: 5px 0 0;
          color: #8492a6;
          font-size: 12px;
        }

        .filings-modal-close {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border: 0;
          border-radius: 9px;
          color: #64748b;
          background: #f1f5f9;
          cursor: pointer;
        }

        .filings-modal-close:hover {
          background: #e2e8f0;
          color: #172033;
        }

        .filings-modal-body {
          padding: 22px 24px 25px;
        }

        .filings-modal-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 20px;
        }

        .filings-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
        }

        .filings-detail {
          min-width: 0;
          padding: 13px;
          border: 1px solid #edf1f6;
          border-radius: 10px;
          background: #fbfcfe;
        }

        .filings-detail-label {
          display: block;
          font-size: 11px;
          color: #94a3b8;
          font-weight: 750;
          text-transform: uppercase;
          letter-spacing: .4px;
          margin-bottom: 7px;
        }

        .filings-detail-value {
          color: #334155;
          font-size: 13px;
          font-weight: 650;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .filings-modal-warning {
          display: flex;
          gap: 10px;
          margin-top: 17px;
          padding: 14px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 10px;
        }

        .filings-modal-warning svg {
          color: #c2410c;
          flex-shrink: 0;
        }

        .filings-modal-warning strong {
          color: #9a3412;
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .filings-modal-warning p {
          color: #9a3412;
          font-size: 12px;
          line-height: 1.6;
          margin: 0;
        }

        .filings-loading {
          min-height: 350px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: #64748b;
          font-size: 14px;
        }

        .filings-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: filing-spin .8s linear infinite;
        }

        @keyframes filing-spin {
          to { transform: rotate(360deg); }
        }

        .filings-error {
          display: flex;
          gap: 13px;
          padding: 23px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          color: #9a3412;
          border-radius: 13px;
        }

        .filings-error h2 {
          margin: 0 0 7px;
          font-size: 18px;
        }

        .filings-error p {
          margin: 5px 0;
          font-size: 14px;
        }

        @media(max-width: 900px) {
          .filings-toolbar {
            flex-wrap: wrap;
          }

          .filings-search {
            flex-basis: 100%;
          }

          .filings-control {
            flex: 1;
          }

          .filings-control select {
            width: 100%;
            max-width: none;
          }
        }

        @media(max-width: 650px) {
          .filings-heading {
            flex-direction: column;
          }

          .filings-heading h1 {
            font-size: 26px;
          }

          .filings-heading p {
            font-size: 14px;
          }

          .filings-stats {
            grid-template-columns: 1fr;
            gap: 11px;
          }

          .filings-stat {
            padding: 17px;
          }

          .filings-stat-value {
            font-size: 25px;
          }

          .filings-toolbar {
            padding: 10px;
          }

          .filings-control {
            min-width: 0;
          }

          .filings-control select {
            font-size: 11px;
            padding: 10px 7px;
          }

          .filings-reset {
            padding: 10px;
          }

          .filings-table-footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .filings-modal-backdrop {
            padding: 10px;
          }

          .filings-modal-header,
          .filings-modal-body {
            padding-left: 17px;
            padding-right: 17px;
          }
        }

        @media(max-width: 390px) {
          .filings-detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="filings-heading">
        <div className="filings-heading-main">
          <div className="filings-eyebrow">
            Company records / Filing register
          </div>

          <h1>Filing history</h1>

          <p>
            A complete register of the corporate records supplied for
            <strong> Tarangini Packaging Private Limited.</strong> Search
            individual filings, inspect reporting periods and review
            original record details.
          </p>
        </div>

        <div className="filings-source-label">
          <FileText size={16} />
          Original source records
        </div>
      </div>

      <section className="filings-stats">
        <div className="filings-stat">
          <div className="filings-stat-top">
            Total filings
            <span className="filings-stat-icon">
              <FileText size={18} />
            </span>
          </div>
          <div className="filings-stat-value">{filings.length}</div>
          <div className="filings-stat-description">
            Original records provided in the dataset
          </div>
        </div>

        <div className="filings-stat">
          <div className="filings-stat-top">
            Accounts statements
            <span className="filings-stat-icon">
              <IndianRupee size={18} />
            </span>
          </div>
          <div className="filings-stat-value">{accountsCount}</div>
          <div className="filings-stat-description">
            Includes original and revised accounts filings
          </div>
        </div>

        <div className="filings-stat">
          <div className="filings-stat-top">
            Other corporate records
            <span className="filings-stat-icon">
              <Building2 size={18} />
            </span>
          </div>
          <div className="filings-stat-value">{otherCount}</div>
          <div className="filings-stat-description">
            Returns, directors, loans, capital and incorporation
          </div>
        </div>
      </section>

      <div className="filings-section-heading">
        <h2>Company filing register</h2>
        <p>
          Select any record to inspect its filing details and source fields.
        </p>
      </div>

      <div className="filings-toolbar">
        <div className="filings-search">
          <Search size={18} />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search filing ID, record type, date, person or financial year..."
            aria-label="Search company filings"
          />
        </div>

        <div className="filings-control">
          <Filter size={16} color="#94a3b8" />
          <select
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
            aria-label="Filter by filing type"
          >
            <option>All records</option>
            {recordTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="filings-control">
          <ArrowUpDown size={16} color="#94a3b8" />
          <select
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            aria-label="Sort filing records"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <button className="filings-reset" onClick={resetFilters}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <section className="filings-table-panel">
        {filteredFilings.length > 0 ? (
          <div className="filings-table-scroll">
            <table className="filings-table">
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
                {filteredFilings.map((filing, index) => {
                  const Icon = getRecordIcon(filing.form);
                  const isDuplicate = duplicateIds.has(filing.id);
                  const isRevised = filing.note === "Revised";
                  const isLoanWarning = filing.id === "S1190";

                  return (
                    <tr key={`${filing.id}-${index}`}>
                      <td className="filing-id">
                        {filing.id}
                        {isDuplicate && (
                          <span
                            className="filing-tag warning"
                            style={{ marginLeft: 7 }}
                          >
                            Duplicate
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="filing-type">
                          <span className="filing-type-icon">
                            <Icon size={16} />
                          </span>
                          {filing.form}
                        </div>
                      </td>

                      <td className="filing-date">
                        <CalendarDays
                          size={13}
                          style={{
                            verticalAlign: "middle",
                            marginRight: 6,
                            color: "#94a3b8",
                          }}
                        />
                        {displayDate(filing.filed)}
                      </td>

                      <td>
                        {filing.financial_year || "Not applicable"}
                      </td>

                      <td className="filing-amount">
                        {isRevised ? (
                          <span className="filing-tag warning">Revised</span>
                        ) : (
                          getFilingAmount(filing)
                        )}

                        {isLoanWarning && (
                          <span
                            className="filing-tag danger"
                            style={{ marginLeft: 7 }}
                          >
                            Date check
                          </span>
                        )}
                      </td>

                      <td>
                        <button
                          className="filing-inspect"
                          onClick={() => setSelectedFiling(filing)}
                        >
                          <Eye size={14} />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="filings-empty">
            <Search size={28} />
            <strong>No matching filings found</strong>
            Try a different filing ID, record type or search term.
          </div>
        )}

        <div className="filings-table-footer">
          <span>
            Showing {filteredFilings.length} of {filings.length} original records
          </span>
          <span>
            Duplicate records are intentionally preserved here.
          </span>
        </div>
      </section>

      <div className="filings-notice">
        <Info size={19} />
        <div>
          <strong>Original records are preserved for traceability</strong>
          <p>
            The filing register keeps the original records, including
            duplicate and revised filings. Financial analysis may select
            one appropriate record for a reporting year, but this register
            does not silently remove historical evidence.
          </p>
        </div>
      </div>

      {selectedFiling && (
        <div
          className="filings-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedFiling(null);
            }
          }}
        >
          <section
            className="filings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filing-modal-title"
          >
            <div className="filings-modal-header">
              <div className="filings-modal-heading">
                <span className="filings-modal-icon">
                  <FileText size={21} />
                </span>

                <div>
                  <h2 id="filing-modal-title">
                    Filing {selectedFiling.id}
                  </h2>
                  <p>
                    Original source record · {selectedFiling.form}
                  </p>
                </div>
              </div>

              <button
                className="filings-modal-close"
                onClick={() => setSelectedFiling(null)}
                aria-label="Close filing details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="filings-modal-body">
              <div className="filings-modal-summary">
                <span className="filing-tag info">
                  {selectedFiling.form}
                </span>

                {selectedFiling.note === "Revised" && (
                  <span className="filing-tag warning">
                    Revised filing
                  </span>
                )}

                {duplicateIds.has(selectedFiling.id) && (
                  <span className="filing-tag warning">
                    Duplicate filing group
                  </span>
                )}
              </div>

              <div className="filings-detail-grid">
                {Object.entries(selectedFiling).map(([key, value]) => (
                  <div className="filings-detail" key={key}>
                    <span className="filings-detail-label">
                      {key.replaceAll("_", " ")}
                    </span>

                    <span className="filings-detail-value">
                      {Array.isArray(value)
                        ? value.join(", ")
                        : value === null
                          ? "Not applicable"
                          : typeof value === "object"
                            ? JSON.stringify(value)
                            : key === "filed"
                              ? displayDate(value)
                              : typeof value === "number" &&
                                  key.endsWith("_inr")
                                ? `₹${formatIndianNumber(value)}`
                                : String(value)}
                    </span>
                  </div>
                ))}
              </div>

              {getDateWarning(selectedFiling, filings) && (
                <div className="filings-modal-warning">
                  <AlertTriangle size={19} />
                  <div>
                    <strong>
                      {getDateWarning(selectedFiling, filings).title}
                    </strong>
                    <p>
                      {getDateWarning(selectedFiling, filings).description}
                      {" "}Both original records are retained. The dates
                      have not been silently changed.
                    </p>
                  </div>
                </div>
              )}

              {selectedFiling.id === "S1081" && (
                <div className="filings-modal-warning">
                  <AlertTriangle size={19} />
                  <div>
                    <strong>Duplicate filing group</strong>
                    <p>
                      Another S1081 accounts record exists for FY 2018–19.
                      The original records are preserved here, while the
                      duplicate is excluded from duplicate financial
                      calculations.
                    </p>
                  </div>
                </div>
              )}

              {selectedFiling.id === "S1166" && (
                <div className="filings-modal-warning">
                  <Info size={19} />
                  <div>
                    <strong>Earlier accounts filing</strong>
                    <p>
                      This is the original FY 2021–22 accounts record.
                      Revised filing S1171 is selected for the main
                      financial analysis. This earlier record remains
                      available for historical comparison.
                    </p>
                  </div>
                </div>
              )}

              {selectedFiling.id === "S1171" && (
                <div className="filings-modal-warning">
                  <CheckCircle2 size={19} />
                  <div>
                    <strong>Revised accounts selected</strong>
                    <p>
                      This revised FY 2021–22 filing is used in the
                      main financial analysis instead of the earlier
                      S1166 filing.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Filings;
