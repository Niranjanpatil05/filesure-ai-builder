
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  Building2,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  FileText,
  ShieldCheck,
  Info,
  Users,
  Landmark,
  Activity,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  getFinancialRecords,
  getLatestFinancialRecords,
  findDuplicateFilings,
} from "../utils/dataProcessor";
import { Link } from "react-router-dom";

const money = (value) => {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `₹${(Number(value) / 10000000).toFixed(2)} Cr`;
};

const chartMoney = (value) => `₹${Number(value).toFixed(2)} Cr`;

function Dashboard() {
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCompanyData() {
      try {
        const response = await fetch("/data/filings.json");

        if (!response.ok) {
          throw new Error("Could not load the supplied company records.");
        }

        const data = await response.json();
        const records = Array.isArray(data) ? data : data.filings;

        if (!Array.isArray(records)) {
          throw new Error("The filing data has an unexpected structure.");
        }

        setFilings(records);
      } catch (err) {
        setError(err.message || "An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    }

    loadCompanyData();
  }, []);

  const financialRecords = useMemo(
    () => getFinancialRecords(filings),
    [filings]
  );

  const latestRecords = useMemo(
    () => getLatestFinancialRecords(financialRecords),
    [financialRecords]
  );

  const duplicates = useMemo(
    () => findDuplicateFilings(filings),
    [filings]
  );

  const latest = latestRecords[latestRecords.length - 1];
  const previous = latestRecords[latestRecords.length - 2];

  // Insert an explicit gap for the missing FY 2020–21.
  // This prevents the chart from visually implying continuous reporting.
  const chartData = useMemo(() => {
    const records = latestRecords.map((record) => ({
      year: record.financialYear,
      revenue: record.revenue / 10000000,
      profit: record.profit / 10000000,
      revised: Boolean(record.isRevised),
    }));

    const missingIndex = records.findIndex((record) =>
      String(record.year).includes("2021-22")
    );

    if (
      missingIndex > 0 &&
      !records.some((record) => String(record.year).includes("2020-21"))
    ) {
      records.splice(missingIndex, 0, {
        year: "2020-21",
        revenue: null,
        profit: null,
        revised: false,
        missing: true,
      });
    }

    return records;
  }, [latestRecords]);

  const revenueChange =
    previous && previous.revenue !== 0
      ? ((latest.revenue - previous.revenue) /
          Math.abs(previous.revenue)) *
        100
      : null;

  const profitableYears = latestRecords.filter(
    (record) => record.profit > 0
  ).length;

  const missingYears = ["2020-21"].filter(
    (year) =>
      !latestRecords.some((record) =>
        String(record.financialYear).includes(year)
      )
  );

  const companyEvents = [
    {
      year: "2016",
      title: "Company incorporated",
      description:
        "The incorporation record lists initial capital of ₹1 lakh.",
      icon: Building2,
    },
    {
      year: "2017",
      title: "First accounts reported",
      description:
        "The first available accounts show an initial loss.",
      icon: FileText,
    },
    {
      year: "2019",
      title: "Share allotment recorded",
      description:
        "A share allotment filing records ₹45 lakh raised.",
      icon: Users,
    },
    {
      year: "2020",
      title: "Director changes recorded",
      description:
        "Arvind Rao left and Farah Khan joined, according to the supplied records.",
      icon: Users,
    },
    {
      year: "2022",
      title: "Revised accounts filed",
      description:
        "The revised FY 2021–22 filing is used in the main financial analysis.",
      icon: CheckCircle2,
    },
    {
      year: "2025",
      title: "Latest accounts available",
      description:
        "FY 2024–25 accounts report revenue of ₹11.25 crore.",
      icon: TrendingUp,
    },
  ];

  if (loading) {
    return (
      <div className="overview-state">
        <div className="overview-spinner" />
        <p>Preparing company overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="overview-error">
        <AlertTriangle size={23} />
        <div>
          <h2>Company overview unavailable</h2>
          <p>{error}</p>
          <p>Check the supplied filings.json file in public/data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overview-page">
      <style>{`
        .overview-page {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          color: #172033;
        }

        .overview-page * {
          box-sizing: border-box;
        }

        .overview-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
          margin-bottom: 23px;
        }

        .overview-heading-main {
          min-width: 0;
        }

        .overview-company-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 11px;
          border-radius: 20px;
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 13px;
        }

        .overview-company-status span {
          width: 7px;
          height: 7px;
          background: #16a34a;
          border-radius: 50%;
        }

        .overview-heading h1 {
          margin: 0;
          font-size: clamp(26px, 2.5vw, 35px);
          line-height: 1.2;
          letter-spacing: -1.25px;
          font-weight: 780;
          overflow-wrap: anywhere;
          color: #172033;
        }

        .overview-description {
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
          margin: 11px 0 0;
          max-width: 790px;
        }

        .overview-print {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 15px;
          border: 1px solid #dbe3ee;
          border-radius: 10px;
          background: white;
          color: #334155;
          font-size: 12px;
          font-weight: 650;
          white-space: nowrap;
          cursor: pointer;
          transition: .2s ease;
        }

        .overview-print:hover {
          border-color: #93c5fd;
          color: #2563eb;
          background: #f8fbff;
        }

        .overview-executive {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(230px, .8fr);
          gap: 18px;
          padding: 23px;
          margin-bottom: 25px;
          border: 1px solid #dbeafe;
          border-radius: 16px;
          background: linear-gradient(120deg, #f5f9ff 0%, #ffffff 75%);
          box-shadow: 0 3px 12px rgba(15, 23, 42, .025);
        }

        .overview-executive-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #2563eb;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .7px;
          text-transform: uppercase;
          margin-bottom: 11px;
        }

        .overview-executive h2 {
          margin: 0;
          font-size: 20px;
          line-height: 1.35;
          letter-spacing: -.45px;
          color: #172033;
        }

        .overview-executive-copy {
          max-width: 720px;
          margin: 9px 0 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
        }

        .overview-executive-side {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 16px 18px;
          border-left: 1px solid #dbeafe;
        }

        .overview-executive-side span {
          color: #64748b;
          font-size: 11px;
          font-weight: 650;
        }

        .overview-executive-side strong {
          display: block;
          margin: 7px 0 4px;
          color: #15803d;
          font-size: 27px;
          letter-spacing: -.8px;
        }

        .overview-executive-side small {
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.5;
        }

        .overview-section-label {
          font-size: 11px;
          color: #64748b;
          font-weight: 800;
          letter-spacing: .9px;
          text-transform: uppercase;
          margin: 0 0 12px;
        }

        .overview-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 29px;
        }

        .overview-metric {
          min-width: 0;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 14px;
          padding: 19px;
          box-shadow: 0 2px 8px rgba(15, 23, 42, .025);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .overview-metric:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(15, 23, 42, .055);
        }

        .overview-metric-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 12px;
          font-weight: 650;
        }

        .overview-metric-icon {
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          border-radius: 11px;
          background: #eff6ff;
          color: #2563eb;
        }

        .overview-metric-value {
          margin-top: 15px;
          font-size: clamp(22px, 2vw, 29px);
          font-weight: 800;
          letter-spacing: -.9px;
          overflow-wrap: anywhere;
          color: #172033;
        }

        .overview-metric-foot {
          margin-top: 7px;
          font-size: 11px;
          color: #94a3b8;
          line-height: 1.5;
        }

        .overview-green {
          color: #15803d;
        }

        .overview-red {
          color: #dc2626;
        }

        .overview-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
          margin-bottom: 14px;
        }

        .overview-section-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 780;
          letter-spacing: -.45px;
          color: #172033;
        }

        .overview-section-heading p {
          margin: 6px 0 0;
          font-size: 12px;
          color: #64748b;
          line-height: 1.55;
        }

        .overview-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
          color: #2563eb;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .overview-link:hover {
          color: #1d4ed8;
        }

        .overview-chart-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.55fr) minmax(280px, 1fr);
          gap: 17px;
          margin-bottom: 29px;
        }

        .overview-panel {
          min-width: 0;
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          padding: 21px;
          box-shadow: 0 2px 8px rgba(15, 23, 42, .025);
        }

        .overview-panel-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .overview-panel-header h3 {
          font-size: 15px;
          margin: 0;
          font-weight: 750;
          color: #1e293b;
        }

        .overview-panel-header p {
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.5;
          margin: 6px 0 0;
        }

        .overview-chart {
          width: 100%;
          height: 285px;
        }

        .overview-chart-note {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-top: 13px;
          padding: 13px;
          background: #f8fafc;
          border: 1px solid #edf1f6;
          border-radius: 10px;
        }

        .overview-chart-note svg {
          flex-shrink: 0;
          color: #2563eb;
          margin-top: 1px;
        }

        .overview-chart-note p {
          margin: 0;
          color: #64748b;
          font-size: 11px;
          line-height: 1.65;
        }

        .overview-chart-note strong {
          color: #334155;
        }

        .overview-bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr);
          gap: 17px;
          margin-bottom: 25px;
        }

        .overview-story-list {
          display: flex;
          flex-direction: column;
          margin-top: 5px;
        }

        .overview-story-item {
          display: grid;
          grid-template-columns: 55px 35px minmax(0, 1fr);
          gap: 10px;
          min-height: 74px;
        }

        .overview-story-year {
          color: #64748b;
          font-size: 12px;
          font-weight: 750;
          padding-top: 8px;
        }

        .overview-story-marker {
          position: relative;
          display: flex;
          justify-content: center;
        }

        .overview-story-marker::before {
          content: "";
          position: absolute;
          top: 15px;
          bottom: -2px;
          width: 1px;
          background: #e2e8f0;
        }

        .overview-story-item:last-child .overview-story-marker::before {
          display: none;
        }

        .overview-story-marker span {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 9px;
          background: #eff6ff;
          color: #2563eb;
        }

        .overview-story-copy {
          padding: 5px 0 17px;
        }

        .overview-story-copy strong {
          display: block;
          color: #334155;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .overview-story-copy p {
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
          margin: 0;
        }

        .overview-quality-list {
          display: flex;
          flex-direction: column;
        }

        .overview-quality-row {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 14px 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .overview-quality-row:last-child {
          border-bottom: 0;
        }

        .overview-quality-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 10px;
          background: #fff7ed;
          color: #c2410c;
        }

        .overview-quality-icon.good {
          background: #f0fdf4;
          color: #15803d;
        }

        .overview-quality-icon.info {
          background: #eff6ff;
          color: #2563eb;
        }

        .overview-quality-copy {
          min-width: 0;
          flex: 1;
        }

        .overview-quality-copy strong {
          display: block;
          font-size: 12px;
          color: #334155;
          margin-bottom: 5px;
        }

        .overview-quality-copy p {
          margin: 0;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .overview-quality-count {
          padding: 5px 9px;
          border-radius: 7px;
          background: #fff7ed;
          color: #c2410c;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }

        .overview-company-note {
          display: flex;
          gap: 12px;
          padding: 17px;
          margin-bottom: 24px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 12px;
        }

        .overview-company-note svg {
          flex-shrink: 0;
          color: #2563eb;
        }

        .overview-company-note strong {
          display: block;
          color: #1e40af;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .overview-company-note p {
          color: #1d4ed8;
          font-size: 11px;
          line-height: 1.65;
          margin: 0;
        }

        .overview-state {
          min-height: 350px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: #64748b;
          font-size: 13px;
        }

        .overview-spinner {
          width: 30px;
          height: 30px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: overview-spin .8s linear infinite;
        }

        @keyframes overview-spin {
          to { transform: rotate(360deg); }
        }

        .overview-error {
          display: flex;
          gap: 13px;
          padding: 22px;
          color: #9a3412;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 12px;
        }

        .overview-error h2 {
          margin: 0 0 7px;
          font-size: 16px;
        }

        .overview-error p {
          margin: 5px 0;
          font-size: 12px;
        }

        @media(max-width: 1150px) {
          .overview-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .overview-chart-grid,
          .overview-bottom-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 760px) {
          .overview-executive {
            grid-template-columns: 1fr;
          }

          .overview-executive-side {
            border-left: 0;
            border-top: 1px solid #dbeafe;
            padding: 15px 0 0;
          }
        }

        @media(max-width: 650px) {
          .overview-heading {
            flex-direction: column;
          }

          .overview-heading h1 {
            font-size: 25px;
          }

          .overview-description {
            font-size: 12px;
          }

          .overview-executive {
            padding: 17px;
          }

          .overview-executive h2 {
            font-size: 18px;
          }

          .overview-metrics {
            gap: 10px;
          }

          .overview-metric {
            padding: 14px;
          }

          .overview-metric-value {
            font-size: 21px;
          }

          .overview-metric-top {
            font-size: 10px;
          }

          .overview-panel {
            padding: 15px;
          }

          .overview-chart {
            height: 245px;
          }

          .overview-section-heading h2 {
            font-size: 16px;
          }

          .overview-story-item {
            grid-template-columns: 42px 30px minmax(0, 1fr);
            gap: 7px;
          }

          .overview-print {
            width: 100%;
          }
        }

        @media(max-width: 420px) {
          .overview-metrics {
            grid-template-columns: 1fr;
          }

          .overview-section-heading {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media print {
          .overview-print,
          .overview-link {
            display: none;
          }

          .overview-panel,
          .overview-metric,
          .overview-executive {
            break-inside: avoid;
          }
        }
      `}</style>

      <div className="overview-heading">
        <div className="overview-heading-main">
          <div className="overview-company-status">
            <span />
            Fictional demonstration company
          </div>

          <h1>Tarangini Packaging Private Limited</h1>

          <p className="overview-description">
            A business-friendly view of the company's financial journey,
            important corporate events and filing reliability, based on the
            records supplied with this FileSure assignment.
          </p>
        </div>

        <button
          className="overview-print"
          onClick={() => window.print()}
        >
          <FileText size={16} />
          Export / Print report
        </button>
      </div>

      <section className="overview-executive">
        <div>
          <div className="overview-executive-label">
            <Activity size={15} />
            Executive summary
          </div>

          <h2>
            The company reports its highest available revenue in FY 2024–25.
          </h2>

          <p className="overview-executive-copy">
            The supplied accounts show changes in both revenue and
            profitability over time. Revenue declined sharply in FY 2023–24
            before rising in FY 2024–25. The records establish this movement,
            but do not explain the reason behind it. One financial year,
            FY 2020–21, has no accounts record in the supplied dataset.
          </p>
        </div>

        <div className="overview-executive-side">
          <span>Latest reported revenue</span>
          <strong>{money(latest?.revenue)}</strong>
          <small>
            FY {latest?.financialYear || "—"} · Based on the latest available
            accounts filing
          </small>
        </div>
      </section>

      <div className="overview-section-label">Company at a glance</div>

      <section className="overview-metrics">
        <div className="overview-metric">
          <div className="overview-metric-top">
            Latest reported revenue
            <span className="overview-metric-icon">
              <IndianRupee size={18} />
            </span>
          </div>
          <div className="overview-metric-value">
            {money(latest?.revenue)}
          </div>
          <div className="overview-metric-foot">
            Financial year {latest?.financialYear || "—"}
          </div>
        </div>

        <div className="overview-metric">
          <div className="overview-metric-top">
            Latest reported profit
            <span className="overview-metric-icon">
              <TrendingUp size={18} />
            </span>
          </div>
          <div
            className={`overview-metric-value ${
              latest?.profit < 0 ? "overview-red" : "overview-green"
            }`}
          >
            {money(latest?.profit)}
          </div>
          <div className="overview-metric-foot">
            Reported profit / loss for the latest available year
          </div>
        </div>

        <div className="overview-metric">
          <div className="overview-metric-top">
            Latest revenue movement
            <span className="overview-metric-icon">
              {revenueChange !== null && revenueChange < 0 ? (
                <TrendingDown size={18} />
              ) : (
                <TrendingUp size={18} />
              )}
            </span>
          </div>
          <div
            className={`overview-metric-value ${
              revenueChange !== null && revenueChange < 0
                ? "overview-red"
                : "overview-green"
            }`}
          >
            {revenueChange === null
              ? "—"
              : `${revenueChange > 0 ? "+" : ""}${revenueChange.toFixed(1)}%`}
          </div>
          <div className="overview-metric-foot">
            Compared with the previous available accounts year
          </div>
        </div>

        <div className="overview-metric">
          <div className="overview-metric-top">
            Available financial years
            <span className="overview-metric-icon">
              <CalendarDays size={18} />
            </span>
          </div>
          <div className="overview-metric-value">
            {latestRecords.length}
          </div>
          <div className="overview-metric-foot">
            Years with accounts records in the supplied dataset
          </div>
        </div>
      </section>

      <div className="overview-section-heading">
        <div>
          <h2>The company's financial journey</h2>
          <p>
            How revenue and profit changed across the available reporting years.
          </p>
        </div>
        <Link className="overview-link" to="/financials">
          Explore financials <ArrowRight size={15} />
        </Link>
      </div>

      <section className="overview-chart-grid">
        <div className="overview-panel">
          <div className="overview-panel-header">
            <div>
              <h3>Revenue trend</h3>
              <p>Reported revenue · Indian rupees in crores</p>
            </div>
          </div>

          <div className="overview-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 4, bottom: 5 }}
              >
                <defs>
                  <linearGradient
                    id="overviewRevenueFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#2563eb"
                      stopOpacity={0.23}
                    />
                    <stop
                      offset="95%"
                      stopColor="#2563eb"
                      stopOpacity={0.015}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#edf1f6"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tickFormatter={(value) => `₹${value}`}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />

                <Tooltip
                  formatter={(value) =>
                    value === null || value === undefined
                      ? "No accounts record"
                      : chartMoney(value)
                  }
                  labelStyle={{ color: "#334155" }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#2563eb"
                  strokeWidth={2.7}
                  fill="url(#overviewRevenueFill)"
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="overview-chart-note">
            <Info size={17} />
            <p>
              <strong>Important observation:</strong> Revenue falls sharply
              in FY 2023–24 and rises substantially in FY 2024–25. The supplied
              filings show the movement, but do not explain its cause. The
              missing FY 2020–21 is shown as a gap rather than estimated.
            </p>
          </div>
        </div>

        <div className="overview-panel">
          <div className="overview-panel-header">
            <div>
              <h3>Profit and loss by year</h3>
              <p>Positive and negative reported profit · ₹ crore</p>
            </div>
          </div>

          <div className="overview-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 5, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#edf1f6"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 9, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tickFormatter={(value) => `₹${value}`}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />

                <ReferenceLine y={0} stroke="#94a3b8" />

                <Tooltip
                  formatter={(value) =>
                    value === null || value === undefined
                      ? "No accounts record"
                      : chartMoney(value)
                  }
                  labelStyle={{ color: "#334155" }}
                />

                <Bar
                  dataKey="profit"
                  name="Profit / loss"
                  fill="#16a34a"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="overview-chart-note">
            <Info size={17} />
            <p>
              <strong>Why this matters:</strong> Revenue does not automatically
              mean profit. Loss-making years are retained and displayed below
              the zero line instead of being hidden.
            </p>
          </div>
        </div>
      </section>

      <div className="overview-section-heading">
        <div>
          <h2>Understanding the company</h2>
          <p>
            Important events and data-quality findings from the original records.
          </p>
        </div>
      </div>

      <section className="overview-bottom-grid">
        <div className="overview-panel">
          <div className="overview-panel-header">
            <div>
              <h3>Company story</h3>
              <p>Selected events documented in the supplied filing history</p>
            </div>
          </div>

          <div className="overview-story-list">
            {companyEvents.map((event) => {
              const Icon = event.icon;

              return (
                <div className="overview-story-item" key={event.year}>
                  <div className="overview-story-year">{event.year}</div>

                  <div className="overview-story-marker">
                    <span>
                      <Icon size={15} />
                    </span>
                  </div>

                  <div className="overview-story-copy">
                    <strong>{event.title}</strong>
                    <p>{event.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <Link className="overview-link" to="/filings">
            Explore original filing records <ArrowRight size={15} />
          </Link>
        </div>

        <div className="overview-panel">
          <div className="overview-panel-header">
            <div>
              <h3>Data quality overview</h3>
              <p>Issues identified during validation and their treatment</p>
            </div>
            <span className="overview-quality-count">6 findings</span>
          </div>

          <div className="overview-quality-list">
            <div className="overview-quality-row">
              <span className="overview-quality-icon">
                <AlertTriangle size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Duplicate filing</strong>
                <p>
                  {duplicates.length} duplicate filing group(s) detected.
                  Duplicate copies are excluded from financial calculations
                  but retained in filing history.
                </p>
              </div>
            </div>

            <div className="overview-quality-row">
              <span className="overview-quality-icon">
                <CalendarDays size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Missing financial year</strong>
                <p>
                  FY 2020–21 has no accounts record in the supplied dataset.
                  No figures have been invented for this period.
                </p>
              </div>
            </div>

            <div className="overview-quality-row">
              <span className="overview-quality-icon">
                <Landmark size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Loan chronology conflict</strong>
                <p>
                  The recorded repayment date precedes the loan registration
                  date. Both records are retained for verification.
                </p>
              </div>
            </div>

            <div className="overview-quality-row">
              <span className="overview-quality-icon info">
                <IndianRupee size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Different reporting units</strong>
                <p>
                  Rupees, lakhs and crores are converted into a common unit
                  before financial comparisons.
                </p>
              </div>
            </div>

            <div className="overview-quality-row">
              <span className="overview-quality-icon good">
                <CheckCircle2 size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Revised accounts handled</strong>
                <p>
                  The revised FY 2021–22 accounts are used for the main
                  financial trend. Both original records remain accessible.
                </p>
              </div>
            </div>

            <div className="overview-quality-row">
              <span className="overview-quality-icon">
                <TrendingUp size={17} />
              </span>
              <div className="overview-quality-copy">
                <strong>Unusual revenue movement</strong>
                <p>
                  Revenue falls sharply in FY 2023–24 and rises in FY 2024–25.
                  The figures are displayed as reported; no reason is assumed.
                </p>
              </div>
            </div>
          </div>

          <Link className="overview-link" to="/data-quality">
            Review validation findings <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <div className="overview-company-note">
        <ShieldCheck size={20} />
        <div>
          <strong>Evidence-first company intelligence</strong>
          <p>
            This report analyses a fictional, fixed dataset supplied for the
            FileSure assignment. It is not a live MCA connection or a
            continuously updated company profile. Financial figures are
            derived from the supplied filing records, with identified
            inconsistencies disclosed rather than silently corrected.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
