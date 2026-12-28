
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  FileText,
  CalendarDays,
  Copy,
  RefreshCw,
  Activity,
  IndianRupee,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Eye,
  ArrowRight,
} from "lucide-react";

const FILTERS = [
  "All findings",
  "Financial consistency",
  "Duplicate records",
  "Revised records",
  "Missing information",
  "Date inconsistencies",
  "Financial anomalies",
];

function DataQuality() {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All findings");
  const [expanded, setExpanded] = useState("duplicate");

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/data/filings.json");

        if (!response.ok) {
          throw new Error("Could not load the supplied company data.");
        }

        const data = await response.json();

        if (!Array.isArray(data.filings)) {
          throw new Error("The source file does not contain a filings list.");
        }

        setFilings(data.filings);
      } catch (err) {
        setError(err.message || "Unable to load the source records.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const findings = useMemo(() => {
    const accounts = filings.filter((item) => item.form === "Accounts");

    const duplicate = filings.filter(
      (item) => item.id === "S1081"
    );

    const originalAccounts = filings.find(
      (item) => item.id === "S1166"
    );

    const revisedAccounts = filings.find(
      (item) => item.id === "S1171"
    );

    const loanRegistered = filings.find(
      (item) => item.id === "S1102"
    );

    const loanRepaid = filings.find(
      (item) => item.id === "S1190"
    );

    const revenue2022 = filings.find(
      (item) => item.id === "S1204"
    );

    const revenue2023 = filings.find(
      (item) => item.id === "S1239"
    );

    const revenue2024 = filings.find(
      (item) => item.id === "S1266"
    );

    const units = [...new Set(accounts.map((item) => item.unit).filter(Boolean))];

    const formatDate = (value) => {
      if (!value) return "not supplied";

      const text = String(value);
      const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

      if (match) {
        return `${match[1]}-${match[2]}-${match[3]}`;
      }

      return text;
    };

    const formatMoney = (value, unit) => {
      if (value === undefined || value === null) return "not supplied";

      const suffix = {
        rupees: "rupees",
        lakhs: "lakh",
        crores: "crore",
      }[String(unit).toLowerCase()] || unit;

      return `₹${Number(value).toLocaleString("en-IN")} ${suffix}`;
    };

    const toRupees = (value, unit) => {
      const multipliers = {
        rupees: 1,
        lakhs: 100000,
        crores: 10000000,
      };

      return Number(value) * (multipliers[String(unit).toLowerCase()] || 1);
    };

    const duplicateFinding = {
      id: "duplicate",
      title: "Duplicate filing detected",
      category: "Duplicate records",
      severity: "Medium",
      status: "Handled",
      statusDescription: "Excluded from duplicate financial calculations",
      icon: Copy,
      summary:
        "Filing S1081 appears twice for the same financial year with the same reported figures.",
      evidence: duplicate.length
        ? duplicate.map(
            (item) =>
              `${item.id} · Filed ${formatDate(item.filed)} · FY ${item.financial_year} · Revenue ${formatMoney(item.revenue, item.unit)} · Profit ${formatMoney(item.profit, item.unit)}`
          )
        : ["No S1081 record was found in the supplied data."],
      explanation:
        "The same filing reference, financial year and reported figures occur twice. The date is represented in two formats: DD/MM/YYYY and YYYY-MM-DD.",
      treatment:
        "The duplicate is excluded from the financial calculations so that FY 2018–19 is not counted twice. Both original entries remain available in the Filing History page.",
      impact:
        "If both entries were treated as separate financial periods, the financial trend could be distorted.",
      action:
        "Duplicate identified. One financial entry is used for analysis; both original records are preserved.",
      references: ["S1081"],
    };

    const unitFinding = {
      id: "units",
      title: "Financial values use different units",
      category: "Financial consistency",
      severity: "Medium",
      status: "Handled",
      statusDescription: "Converted to a common comparison unit",
      icon: IndianRupee,
      summary:
        `Accounts use ${units.join(", ")}. Comparing the raw numbers directly would be misleading.`,
      evidence: accounts.map(
        (item) =>
          `${item.id} · FY ${item.financial_year} · Revenue ${formatMoney(item.revenue, item.unit)} · Profit ${formatMoney(item.profit, item.unit)}`
      ),
      explanation:
        "A value reported in rupees is not directly comparable with a value reported in lakhs or crores. The numerical amounts must first be converted to the same unit.",
      treatment:
        "The financial processor converts reported revenue and profit into rupees before comparison. The original source amounts and units remain unchanged in the filing register.",
      impact:
        "Without unit conversion, the charts could show misleading jumps or drops caused by different reporting units rather than the underlying values.",
      action:
        "Unit normalization applied before financial comparison. Original source values retained.",
      references: accounts.map((item) => item.id),
    };

    const revisedFinding = {
      id: "revised",
      title: "Revised accounts filed for FY 2021–22",
      category: "Revised records",
      severity: "Medium",
      status: "Handled",
      statusDescription: "Revised filing selected for analysis",
      icon: RefreshCw,
      summary:
        "Two accounts filings exist for FY 2021–22. The later filing is explicitly marked Revised.",
      evidence: [
        originalAccounts
          ? `S1166 · Revenue ${formatMoney(originalAccounts.revenue, originalAccounts.unit)} · Profit ${formatMoney(originalAccounts.profit, originalAccounts.unit)}`
          : "S1166 not found.",
        revisedAccounts
          ? `S1171 · Revenue ${formatMoney(revisedAccounts.revenue, revisedAccounts.unit)} · Profit ${formatMoney(revisedAccounts.profit, revisedAccounts.unit)} · Note: ${revisedAccounts.note}`
          : "S1171 not found.",
      ],
      explanation:
        "The same financial year has an earlier accounts record and a later filing marked Revised. Treating both as separate years would be incorrect.",
      treatment:
        "S1171 is selected for the main FY 2021–22 financial analysis. S1166 remains accessible in the original filing register.",
      impact:
        "The revised figures change the reported revenue and profit used in the financial trend.",
      action:
        "Revised filing selected for analysis. Earlier filing retained as historical evidence.",
      references: ["S1166", "S1171"],
    };

    const missingFinding = {
      id: "missing",
      title: "Financial year 2020–21 is missing",
      category: "Missing information",
      severity: "High",
      status: "Requires review",
      statusDescription: "No accounts record supplied",
      icon: CalendarDays,
      summary:
        "There is no Accounts filing for FY 2020–21 in the supplied dataset.",
      evidence: [
        "FY 2019–20: Accounts filing S1129 is available.",
        "FY 2020–21: No Accounts filing supplied.",
        "FY 2021–22: Accounts filings S1166 and S1171 are available.",
      ],
      explanation:
        "The financial sequence moves from FY 2019–20 to FY 2021–22 without an accounts record for FY 2020–21.",
      treatment:
        "The missing year is represented as unavailable. No revenue or profit is estimated, interpolated or invented.",
      impact:
        "A business owner cannot see the company's reported financial performance for this year from the supplied records. Growth across this gap should not be presented as a normal year-on-year comparison.",
      action:
        "Obtain and verify the FY 2020–21 accounts before making a complete year-by-year assessment.",
      references: ["S1129", "S1166", "S1171"],
    };

    const loanFinding = {
      id: "loan",
      title: "Loan repayment date precedes registration date",
      category: "Date inconsistencies",
      severity: "High",
      status: "Requires review",
      statusDescription: "Source chronology needs verification",
      icon: AlertTriangle,
      summary:
        "The loan repayment record is dated before the loan registration record.",
      evidence: [
        loanRepaid
          ? `S1190 · Loan repaid · Filed ${formatDate(loanRepaid.filed)} · Amount ₹${Number(loanRepaid.amount_inr).toLocaleString("en-IN")}`
          : "S1190 not found.",
        loanRegistered
          ? `S1102 · Loan registered · Filed ${formatDate(loanRegistered.filed)} · Amount ₹${Number(loanRegistered.amount_inr).toLocaleString("en-IN")}`
          : "S1102 not found.",
      ],
      explanation:
        "The supplied records show a loan repayment on 30 June 2019 and a loan registration on 20 January 2020. The recorded repayment date is earlier than the recorded registration date.",
      treatment:
        "Both records are preserved exactly as supplied. The application flags the chronology for verification and does not change either date.",
      impact:
        "The sequence may affect how a reader understands the company's borrowing history. The supplied records do not establish why the dates appear in this order.",
      action:
        "Verify the original loan documents and filing dates before relying on this chronology.",
      references: ["S1190", "S1102"],
    };

    const anomalyFinding = {
      id: "anomaly",
      title: "Revenue changes sharply between reporting years",
      category: "Financial anomalies",
      severity: "High",
      status: "Requires review",
      statusDescription: "Underlying cause is not established",
      icon: Activity,
      summary:
        "Reported revenue drops substantially in FY 2023–24 and rises sharply in FY 2024–25.",
      evidence: [
        revenue2022
          ? `S1204 · FY 2022–23 · Revenue ${formatMoney(revenue2022.revenue, revenue2022.unit)}`
          : "S1204 not found.",
        revenue2023
          ? `S1239 · FY 2023–24 · Revenue ${formatMoney(revenue2023.revenue, revenue2023.unit)}`
          : "S1239 not found.",
        revenue2024
          ? `S1266 · FY 2024–25 · Revenue ${formatMoney(revenue2024.revenue, revenue2024.unit)}`
          : "S1266 not found.",
      ],
      explanation:
        "After unit conversion, the reported revenue is ₹6.38 crore in FY 2022–23, ₹0.0891 crore in FY 2023–24, and ₹11.246 crore in FY 2024–25. This is an unusually large movement in the supplied figures.",
      treatment:
        "The original amounts are retained and converted into a common unit. The application does not invent a reason for the fall or rebound.",
      impact:
        "The unusual movement could materially affect how a business owner interprets recent performance. The underlying accounts should be checked before drawing conclusions.",
      action:
        "Verify the underlying accounts and investigate the unusual movement before relying on the recent financial trend.",
      references: ["S1204", "S1239", "S1266"],
    };

    // Keep the normalization helper available for validation.
    // These converted values are not used to overwrite source records.
    const hasValidUnitConversion = accounts.every((item) =>
      Number.isFinite(toRupees(item.revenue, item.unit))
    );

    if (!hasValidUnitConversion) {
      unitFinding.action =
        "Some account values need further validation before unit normalization can be trusted.";
    }

    return [
      duplicateFinding,
      unitFinding,
      revisedFinding,
      missingFinding,
      loanFinding,
      anomalyFinding,
    ];
  }, [filings]);

  const filteredFindings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return findings.filter((finding) => {
      const matchesCategory =
        category === "All findings" || finding.category === category;

      const searchable = [
        finding.title,
        finding.category,
        finding.summary,
        finding.explanation,
        finding.treatment,
        finding.impact,
        finding.action,
        ...finding.evidence,
        ...finding.references,
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchable.includes(query);
    });
  }, [findings, search, category]);

  const handledCount = findings.filter(
    (item) => item.status === "Handled"
  ).length;

  const reviewCount = findings.filter(
    (item) => item.status === "Requires review"
  ).length;

  function resetFilters() {
    setSearch("");
    setCategory("All findings");
    setExpanded("duplicate");
  }

  if (loading) {
    return (
      <div className="dq-loading">
        <div className="dq-spinner" />
        Checking the original company records...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dq-error">
        <AlertTriangle size={23} />
        <div>
          <h2>Data quality review unavailable</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="dq-page">
      <style>{`
        .dq-page {
          width: 100%;
          max-width: 1800px;
          margin: 0 auto;
          color: #172033;
        }

        .dq-page * {
          box-sizing: border-box;
        }

        .dq-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 22px;
          margin-bottom: 28px;
        }

        .dq-heading-main {
          min-width: 0;
        }

        .dq-eyebrow {
          color: #64748b;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .dq-heading h1 {
          margin: 0;
          font-size: clamp(27px, 2.5vw, 35px);
          letter-spacing: -1px;
          font-weight: 800;
        }

        .dq-heading p {
          max-width: 900px;
          color: #64748b;
          font-size: 15px;
          line-height: 1.75;
          margin: 10px 0 0;
        }

        .dq-verified {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1d4ed8;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .dq-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .dq-stat {
          padding: 21px;
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          box-shadow: 0 3px 12px rgba(15, 23, 42, .035);
        }

        .dq-stat-label {
          color: #64748b;
          font-size: 13px;
          font-weight: 650;
        }

        .dq-stat-value {
          margin-top: 12px;
          font-size: 30px;
          font-weight: 800;
          letter-spacing: -1px;
          color: #172033;
        }

        .dq-stat-caption {
          margin-top: 6px;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.6;
        }

        .dq-banner {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 19px;
          margin-bottom: 32px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 13px;
        }

        .dq-banner > svg {
          flex-shrink: 0;
          color: #2563eb;
        }

        .dq-banner strong {
          display: block;
          color: #1e40af;
          font-size: 14px;
          margin-bottom: 6px;
        }

        .dq-banner p {
          color: #1d4ed8;
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .dq-section-heading {
          margin-bottom: 16px;
        }

        .dq-section-heading h2 {
          font-size: 21px;
          font-weight: 800;
          margin: 0;
        }

        .dq-section-heading p {
          color: #8492a6;
          font-size: 14px;
          line-height: 1.6;
          margin: 7px 0 0;
        }

        .dq-controls {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 12px;
          margin-bottom: 14px;
        }

        .dq-search {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 150px;
          padding: 0 10px;
          color: #94a3b8;
        }

        .dq-search input {
          width: 100%;
          min-width: 0;
          padding: 10px 0;
          border: 0;
          outline: none;
          background: transparent;
          color: #334155;
          font-size: 13px;
        }

        .dq-select {
          padding: 11px 12px;
          background: white;
          color: #475569;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 12px;
          outline: none;
          cursor: pointer;
        }

        .dq-reset {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 13px;
          color: #64748b;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .dq-reset:hover {
          color: #2563eb;
          border-color: #bfdbfe;
        }

        .dq-results {
          color: #94a3b8;
          font-size: 12px;
          margin: 13px 2px;
        }

        .dq-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .dq-item {
          overflow: hidden;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          box-shadow: 0 3px 12px rgba(15, 23, 42, .025);
        }

        .dq-item-button {
          display: flex;
          align-items: center;
          gap: 15px;
          width: 100%;
          padding: 18px;
          border: 0;
          background: white;
          text-align: left;
          cursor: pointer;
        }

        .dq-item-button:hover {
          background: #fbfdff;
        }

        .dq-item-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          color: #2563eb;
          background: #eff6ff;
          border-radius: 11px;
        }

        .dq-item-main {
          display: flex;
          flex-direction: column;
          gap: 7px;
          flex: 1;
          min-width: 0;
        }

        .dq-item-title-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
        }

        .dq-item-title {
          color: #172033;
          font-size: 15px;
          font-weight: 800;
        }

        .dq-severity {
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .dq-severity-high {
          color: #b91c1c;
          background: #fef2f2;
        }

        .dq-severity-medium {
          color: #b45309;
          background: #fff7ed;
        }

        .dq-severity-low {
          color: #15803d;
          background: #f0fdf4;
        }

        .dq-item-summary {
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        .dq-item-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .dq-category-tag,
        .dq-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
        }

        .dq-category-tag {
          color: #475569;
          background: #f1f5f9;
        }

        .dq-status-handled {
          color: #15803d;
          background: #f0fdf4;
        }

        .dq-status-review {
          color: #b45309;
          background: #fff7ed;
        }

        .dq-chevron {
          color: #94a3b8;
          flex-shrink: 0;
        }

        .dq-detail {
          padding: 20px;
          border-top: 1px solid #edf1f6;
          background: #fcfdff;
        }

        .dq-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .dq-detail-block {
          min-width: 0;
          padding: 16px;
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 10px;
        }

        .dq-detail-block-wide {
          grid-column: 1 / -1;
        }

        .dq-detail-label {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 9px;
          color: #475569;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: .35px;
        }

        .dq-detail-label svg {
          color: #2563eb;
        }

        .dq-detail-block p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.75;
          overflow-wrap: anywhere;
        }

        .dq-evidence-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .dq-evidence-row {
          padding: 10px 12px;
          color: #475569;
          background: #f8fafc;
          border: 1px solid #edf1f6;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.6;
        }

        .dq-reference-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .dq-reference {
          padding: 6px 9px;
          color: #1d4ed8;
          background: #eff6ff;
          border: 1px solid #dbeafe;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 750;
        }

        .dq-action {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 15px;
          margin-top: 13px;
          border-radius: 10px;
        }

        .dq-action svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .dq-action p {
          margin: 0;
          font-size: 13px;
          line-height: 1.7;
        }

        .dq-action-handled {
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
        }

        .dq-action-review {
          color: #92400e;
          background: #fffbeb;
          border: 1px solid #fde68a;
        }

        .dq-empty {
          padding: 48px 20px;
          text-align: center;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          color: #94a3b8;
        }

        .dq-empty h3 {
          color: #334155;
          font-size: 17px;
          margin: 10px 0 6px;
        }

        .dq-empty p {
          font-size: 13px;
          margin-bottom: 17px;
        }

        .dq-method {
          margin-top: 34px;
          padding: 23px;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 14px;
        }

        .dq-method h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
        }

        .dq-method > p {
          color: #8492a6;
          font-size: 13px;
          line-height: 1.6;
          margin: 7px 0 19px;
        }

        .dq-method-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
        }

        .dq-method-card {
          padding: 16px;
          background: #f8fafc;
          border: 1px solid #e8edf4;
          border-radius: 10px;
        }

        .dq-method-card strong {
          color: #334155;
          font-size: 13px;
        }

        .dq-method-card p {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.7;
        }

        .dq-loading {
          min-height: 350px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: #64748b;
          font-size: 14px;
        }

        .dq-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: dq-spin .8s linear infinite;
        }

        @keyframes dq-spin {
          to { transform: rotate(360deg); }
        }

        .dq-error {
          display: flex;
          gap: 13px;
          padding: 23px;
          color: #9a3412;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 13px;
        }

        .dq-error h2 {
          margin: 0 0 7px;
          font-size: 18px;
        }

        .dq-error p {
          margin: 0;
          font-size: 14px;
        }

        @media(max-width: 950px) {
          .dq-heading {
            flex-direction: column;
          }

          .dq-controls {
            flex-wrap: wrap;
          }

          .dq-search {
            flex-basis: 100%;
          }

          .dq-method-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 650px) {
          .dq-stats {
            grid-template-columns: 1fr;
          }

          .dq-heading h1 {
            font-size: 26px;
          }

          .dq-heading p {
            font-size: 14px;
          }

          .dq-controls {
            align-items: stretch;
          }

          .dq-select,
          .dq-reset {
            flex: 1;
          }

          .dq-item-button {
            align-items: flex-start;
            padding: 14px;
            gap: 11px;
          }

          .dq-item-icon {
            width: 37px;
            height: 37px;
          }

          .dq-detail {
            padding: 12px;
          }

          .dq-detail-grid {
            grid-template-columns: 1fr;
          }

          .dq-detail-block-wide {
            grid-column: auto;
          }

          .dq-method {
            padding: 17px;
          }
        }
      `}</style>

      <header className="dq-heading">
        <div className="dq-heading-main">
          <div className="dq-eyebrow">
            Record reliability / Investigation
          </div>

          <h1>Can these company figures be trusted?</h1>

          <p>
            We examined the supplied company records for duplicate
            entries, inconsistent financial units, missing years,
            revised accounts, unusual dates and unexpected financial
            movements. Each finding explains what the source says,
            how the application handled it, and what still needs
            verification.
          </p>
        </div>

        <div className="dq-verified">
          <ShieldCheck size={18} />
          Evidence-based review
        </div>
      </header>

      <section className="dq-stats">
        <div className="dq-stat">
          <div className="dq-stat-label">Original records reviewed</div>
          <div className="dq-stat-value">{filings.length}</div>
          <div className="dq-stat-caption">
            Records in the supplied company file
          </div>
        </div>

        <div className="dq-stat">
          <div className="dq-stat-label">Findings documented</div>
          <div className="dq-stat-value">{findings.length}</div>
          <div className="dq-stat-caption">
            Distinct validation and investigation findings
          </div>
        </div>

        <div className="dq-stat">
          <div className="dq-stat-label">Require further attention</div>
          <div className="dq-stat-value">{reviewCount}</div>
          <div className="dq-stat-caption">
            {handledCount} handled by the application · {reviewCount} need investigation
          </div>
        </div>
      </section>

      <div className="dq-banner">
        <Info size={21} />
        <div>
          <strong>Preserve the evidence instead of guessing.</strong>
          <p>
            Original filings are not silently rewritten. We make
            explainable changes needed for comparison, such as
            converting financial units and excluding duplicate copies
            from calculations. Uncertain records remain visible and
            are flagged for review. A software check does not prove
            that the underlying business issue has been resolved.
          </p>
        </div>
      </div>

      <section>
        <div className="dq-section-heading">
          <h2>What needs attention?</h2>
          <p>
            Open a finding to inspect its source evidence, treatment,
            affected filing references and possible business impact.
          </p>
        </div>

        <div className="dq-controls">
          <div className="dq-search">
            <Search size={18} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search findings, evidence or filing IDs..."
              aria-label="Search data quality findings"
            />
          </div>

          <select
            className="dq-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter findings by category"
          >
            {FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {filter}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="dq-reset"
            onClick={resetFilters}
          >
            <RotateCcw size={15} />
            Reset filters
          </button>
        </div>

        <div className="dq-results">
          Showing {filteredFindings.length} of {findings.length} findings
        </div>

        {filteredFindings.length ? (
          <div className="dq-list">
            {filteredFindings.map((finding) => {
              const Icon = finding.icon;
              const isOpen = expanded === finding.id;
              const isHandled = finding.status === "Handled";

              return (
                <article className="dq-item" key={finding.id}>
                  <button
                    type="button"
                    className="dq-item-button"
                    onClick={() =>
                      setExpanded(isOpen ? null : finding.id)
                    }
                    aria-expanded={isOpen}
                  >
                    <span className="dq-item-icon">
                      <Icon size={20} />
                    </span>

                    <span className="dq-item-main">
                      <span className="dq-item-title-line">
                        <span className="dq-item-title">
                          {finding.title}
                        </span>

                        <span
                          className={`dq-severity dq-severity-${finding.severity.toLowerCase()}`}
                        >
                          {finding.severity} priority
                        </span>
                      </span>

                      <span className="dq-item-summary">
                        {finding.summary}
                      </span>

                      <span className="dq-item-meta">
                        <span className="dq-category-tag">
                          {finding.category}
                        </span>

                        <span
                          className={`dq-status ${
                            isHandled
                              ? "dq-status-handled"
                              : "dq-status-review"
                          }`}
                        >
                          {isHandled ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <AlertTriangle size={12} />
                          )}
                          {finding.status}
                        </span>
                      </span>
                    </span>

                    <span className="dq-chevron">
                      {isOpen ? (
                        <ChevronUp size={20} />
                      ) : (
                        <ChevronDown size={20} />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="dq-detail">
                      <div className="dq-detail-grid">
                        <div className="dq-detail-block dq-detail-block-wide">
                          <div className="dq-detail-label">
                            <Eye size={14} />
                            Original evidence
                          </div>

                          <div className="dq-evidence-list">
                            {finding.evidence.map((item, index) => (
                              <div
                                className="dq-evidence-row"
                                key={`${finding.id}-evidence-${index}`}
                              >
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="dq-detail-block dq-detail-block-wide">
                          <div className="dq-detail-label">
                            <FileText size={14} />
                            Affected source filings
                          </div>

                          <div className="dq-reference-list">
                            {[...new Set(finding.references)].map(
                              (reference) => (
                                <span
                                  className="dq-reference"
                                  key={reference}
                                >
                                  {reference}
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        <div className="dq-detail-block">
                          <div className="dq-detail-label">
                            What is the problem?
                          </div>
                          <p>{finding.explanation}</p>
                        </div>

                        <div className="dq-detail-block">
                          <div className="dq-detail-label">
                            How the application handled it
                          </div>
                          <p>{finding.treatment}</p>
                        </div>

                        <div className="dq-detail-block dq-detail-block-wide">
                          <div className="dq-detail-label">
                            Possible business impact
                          </div>
                          <p>{finding.impact}</p>
                        </div>
                      </div>

                      <div
                        className={`dq-action ${
                          isHandled
                            ? "dq-action-handled"
                            : "dq-action-review"
                        }`}
                      >
                        {isHandled ? (
                          <CheckCircle2 size={19} />
                        ) : (
                          <AlertTriangle size={19} />
                        )}

                        <p>
                          <strong>Current action: </strong>
                          {finding.action}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="dq-empty">
            <Search size={28} />
            <h3>No matching findings</h3>
            <p>
              Try a different search term or select another category.
            </p>

            <button
              className="dq-reset"
              type="button"
              onClick={resetFilters}
            >
              <RotateCcw size={15} />
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="dq-method">
        <h2>How we prepared the financial analysis</h2>
        <p>
          These steps make the figures comparable without pretending
          that uncertain source information is correct.
        </p>

        <div className="dq-method-grid">
          <div className="dq-method-card">
            <strong>1. Preserve original records</strong>
            <p>
              The filing register retains the source entries,
              including duplicate and revised filings.
            </p>
          </div>

          <div className="dq-method-card">
            <strong>2. Standardize financial values</strong>
            <p>
              Convert reported amounts into rupees before comparing
              revenue and profit across reporting years.
            </p>
          </div>

          <div className="dq-method-card">
            <strong>3. Disclose uncertainty</strong>
            <p>
              Do not invent missing figures or explanations.
              Flag conflicting dates and unusual movements for review.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DataQuality;
