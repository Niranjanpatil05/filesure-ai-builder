
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CalendarDays,
  Info,
  AlertTriangle,
  ChartNoAxesCombined,
  FileText,
  CheckCircle2,
} from "lucide-react";
import {
  getFinancialRecords,
  getLatestFinancialRecords,
} from "../utils/dataProcessor";

const formatCrores = (value) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }
  return `₹${(Number(value) / 10000000).toFixed(2)} Cr`;
};

const formatAxis = (value) => {
  if (Math.abs(value) >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }
  if (Math.abs(value) >= 100000) {
    return `₹${(value / 100000).toFixed(0)}L`;
  }
  return `₹${value}`;
};

function Financials() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFinancials() {
      try {
        const response = await fetch("/data/filings.json");

        if (!response.ok) {
          throw new Error("Could not load the company filing data.");
        }

        const data = await response.json();

        // Support both JSON formats:
        // 1. A direct array of filings
        // 2. An object containing a "filings" array
        const filings = Array.isArray(data) ? data : data.filings;

        if (!Array.isArray(filings)) {
          throw new Error(
            "The supplied JSON does not contain a valid filings array."
          );
        }

        const processed = getFinancialRecords(filings);
        const latest = getLatestFinancialRecords(processed);

        setRecords(latest);
      } catch (err) {
        setError(
          err.message || "Something went wrong while loading the data."
        );
      } finally {
        setLoading(false);
      }
    }

    loadFinancials();
  }, []);

  const financialData = useMemo(() => {
    return records.map((record) => {
      const year =
        record.financialYear ||
        record.financial_year ||
        record.year ||
        "Unknown year";

      const revenue =
        record.revenueRupees ??
        record.revenue_rupees ??
        record.revenue ??
        0;

      const profit =
        record.profitRupees ??
        record.profit_rupees ??
        record.profit ??
        0;

      return {
        year,
        revenue: Number(revenue),
        profit: Number(profit),
        isRevised: Boolean(record.isRevised),
        sourceId:
          record.sourceId ||
          record.srn ||
          record.id ||
          "Filing record",
      };
    });
  }, [records]);

  const chartData = useMemo(() => {
    const data = financialData.map((item) => ({ ...item }));

    const missingIndex = data.findIndex((item) =>
      String(item.year).includes("2021-22")
    );

    const hasMissingYear = data.some((item) =>
      String(item.year).includes("2020-21")
    );

    if (missingIndex > 0 && !hasMissingYear) {
      data.splice(missingIndex, 0, {
        year: "2020-21",
        revenue: null,
        profit: null,
        isRevised: false,
        missing: true,
      });
    }

    return data;
  }, [financialData]);

  const summary = useMemo(() => {
    if (!financialData.length) {
      return {
        latestRevenue: 0,
        latestProfit: 0,
        revenueChange: null,
        profitableYears: 0,
      };
    }

    const latest = financialData[financialData.length - 1];
    const previous = financialData[financialData.length - 2];

    const revenueChange =
      previous && previous.revenue !== 0
        ? ((latest.revenue - previous.revenue) /
            Math.abs(previous.revenue)) *
          100
        : null;

    return {
      latestRevenue: latest.revenue,
      latestProfit: latest.profit,
      revenueChange,
      profitableYears: financialData.filter(
        (item) => item.profit > 0
      ).length,
    };
  }, [financialData]);

  if (loading) {
    return (
      <div className="financial-loading">
        <div className="financial-spinner" />
        <p>Preparing the company's financial story...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="financial-error">
        <AlertTriangle size={22} />
        <div>
          <h2>Financial data could not be loaded</h2>
          <p>{error}</p>
          <p>Check that the filings.json file is available in public/data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="financial-page">
      <style>{`
        .financial-page {
          max-width: 1500px;
          margin: 0 auto;
          color: #172033;
          width: 100%;
        }

        .financial-page * { box-sizing: border-box; }

        .financial-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 22px;
        }

        .financial-heading-main { min-width: 0; }

        .financial-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 11px;
          border-radius: 20px;
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 13px;
        }

        .financial-status span {
          width: 7px;
          height: 7px;
          background: #16a34a;
          border-radius: 50%;
        }

        .financial-heading h1 {
          margin: 0;
          font-size: clamp(26px, 2.5vw, 34px);
          letter-spacing: -1.1px;
          line-height: 1.2;
          font-weight: 780;
        }

        .financial-heading p {
          color: #64748b;
          margin: 10px 0 0;
          font-size: 14px;
          line-height: 1.7;
          max-width: 790px;
        }

        .financial-period {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 10px;
          padding: 11px 13px;
          color: #475569;
          font-size: 12px;
          white-space: nowrap;
        }

        .financial-intro {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(220px, .8fr);
          gap: 20px;
          padding: 22px;
          margin-bottom: 25px;
          border: 1px solid #dbeafe;
          border-radius: 15px;
          background: linear-gradient(120deg, #f5f9ff, #ffffff);
        }

        .financial-intro-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #2563eb;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .7px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .financial-intro h2 {
          font-size: 19px;
          line-height: 1.4;
          letter-spacing: -.35px;
          margin: 0;
        }

        .financial-intro p {
          color: #64748b;
          font-size: 12px;
          line-height: 1.7;
          margin: 9px 0 0;
        }

        .financial-intro-side {
          border-left: 1px solid #dbeafe;
          padding: 8px 0 8px 20px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .financial-intro-side span {
          color: #64748b;
          font-size: 11px;
          font-weight: 650;
        }

        .financial-intro-side strong {
          color: #15803d;
          font-size: 26px;
          margin: 7px 0 4px;
          letter-spacing: -.8px;
        }

        .financial-intro-side small {
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.5;
        }

        .financial-section-label {
          color: #64748b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .9px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .financial-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 28px;
        }

        .financial-card {
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 14px;
          padding: 19px;
          min-width: 0;
          box-shadow: 0 2px 8px rgba(15, 23, 42, .025);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .financial-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(15, 23, 42, .05);
        }

        .financial-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #64748b;
          font-size: 12px;
          font-weight: 650;
          gap: 8px;
        }

        .financial-icon {
          width: 37px;
          height: 37px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #eff6ff;
          color: #2563eb;
          flex-shrink: 0;
        }

        .financial-value {
          font-size: clamp(21px, 2vw, 28px);
          font-weight: 800;
          letter-spacing: -.8px;
          margin-top: 15px;
          overflow-wrap: anywhere;
          color: #172033;
        }

        .financial-description {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 7px;
          line-height: 1.5;
        }

        .financial-change {
          font-size: 11px;
          margin-top: 8px;
          line-height: 1.5;
        }

        .financial-positive { color: #15803d; }
        .financial-negative { color: #dc2626; }
        .financial-neutral { color: #64748b; }

        .financial-panel {
          background: white;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          padding: 21px;
          margin-bottom: 19px;
          min-width: 0;
          box-shadow: 0 2px 8px rgba(15, 23, 42, .025);
        }

        .financial-panel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 17px;
        }

        .financial-panel-header h2 {
          margin: 0;
          font-size: 16px;
          letter-spacing: -.2px;
          font-weight: 750;
        }

        .financial-panel-header p {
          margin: 6px 0 0;
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.5;
        }

        .financial-chart { width: 100%; height: 300px; }

        .financial-insight {
          display: flex;
          gap: 12px;
          padding: 15px;
          background: #f8fafc;
          border: 1px solid #e8edf4;
          border-radius: 11px;
          margin-top: 15px;
        }

        .financial-insight-icon {
          color: #2563eb;
          flex-shrink: 0;
        }

        .financial-insight strong {
          display: block;
          font-size: 12px;
          margin-bottom: 5px;
          color: #334155;
        }

        .financial-insight p {
          color: #64748b;
          font-size: 11px;
          line-height: 1.7;
          margin: 0;
        }

        .financial-table-wrap { overflow-x: auto; }

        .financial-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          min-width: 560px;
        }

        .financial-table th {
          text-align: left;
          color: #64748b;
          font-weight: 700;
          padding: 13px 12px;
          border-bottom: 1px solid #e8edf4;
          background: #f8fafc;
        }

        .financial-table th:first-child { border-radius: 8px 0 0 8px; }
        .financial-table th:last-child { border-radius: 0 8px 8px 0; }

        .financial-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #f1f5f9;
          color: #475569;
        }

        .financial-table tbody tr:hover { background: #f8fafc; }

        .financial-table td:first-child {
          color: #172033;
          font-weight: 700;
        }

        .financial-revised {
          display: inline-block;
          margin-left: 7px;
          padding: 4px 7px;
          background: #fff7ed;
          color: #c2410c;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 700;
        }

        .financial-missing {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 10px;
          background: #fff7ed;
          color: #9a3412;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 650;
        }

        .financial-loading {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #64748b;
          gap: 12px;
        }

        .financial-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: financial-spin .8s linear infinite;
        }

        @keyframes financial-spin {
          to { transform: rotate(360deg); }
        }

        .financial-error {
          display: flex;
          gap: 12px;
          padding: 20px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          color: #9a3412;
          border-radius: 12px;
        }

        .financial-error h2 { margin: 0 0 6px; font-size: 16px; }
        .financial-error p { margin: 4px 0; font-size: 13px; }

        @media(max-width: 1100px) {
          .financial-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        @media(max-width: 760px) {
          .financial-intro { grid-template-columns: 1fr; }

          .financial-intro-side {
            border-left: 0;
            border-top: 1px solid #dbeafe;
            padding: 14px 0 0;
          }
        }

        @media(max-width: 600px) {
          .financial-heading { flex-direction: column; }
          .financial-heading h1 { font-size: 24px; }
          .financial-grid { gap: 10px; }
          .financial-card { padding: 14px; }
          .financial-value { font-size: 20px; }
          .financial-panel { padding: 15px; }
          .financial-chart { height: 250px; }
        }

        @media(max-width: 420px) {
          .financial-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="financial-heading">
        <div className="financial-heading-main">
          <div className="financial-status">
            <span />
            Financial records analysed
          </div>

          <h1>Financial performance</h1>

          <p>
            Understand how Tarangini Packaging's revenue and profit changed
            across the financial years recorded in its supplied filings.
          </p>
        </div>

        <div className="financial-period">
          <CalendarDays size={15} />
          Filing years: 2016–17 to 2024–25
        </div>
      </div>

      {financialData.length === 0 ? (
        <div className="financial-error">
          <Info size={22} />
          <div>
            <h2>No financial records found</h2>
            <p>
              The source data did not contain any usable accounts records.
              Check the filing structure before drawing conclusions.
            </p>
          </div>
        </div>
      ) : (
        <>
          <section className="financial-intro">
            <div>
              <div className="financial-intro-label">
                <ChartNoAxesCombined size={15} />
                Financial overview
              </div>

              <h2>
                Revenue reached ₹11.25 crore in FY 2024–25, the highest
                reported value in the available accounts.
              </h2>

              <p>
                The financial journey includes both profitable and
                loss-making years. Revenue also fell sharply in FY 2023–24
                before rebounding in the following year. The records show
                these movements, but do not establish their causes.
              </p>
            </div>

            <div className="financial-intro-side">
              <span>Latest reported revenue</span>
              <strong>{formatCrores(summary.latestRevenue)}</strong>
              <small>FY 2024–25 · Latest available accounts</small>
            </div>
          </section>

          <div className="financial-section-label">
            Financial position at a glance
          </div>

          <section className="financial-grid">
            <div className="financial-card">
              <div className="financial-card-top">
                Latest reported revenue
                <span className="financial-icon">
                  <IndianRupee size={17} />
                </span>
              </div>
              <div className="financial-value">
                {formatCrores(summary.latestRevenue)}
              </div>
              <div className="financial-description">
                Financial year 2024–25
              </div>
            </div>

            <div className="financial-card">
              <div className="financial-card-top">
                Latest reported profit
                <span className="financial-icon">
                  <TrendingUp size={17} />
                </span>
              </div>
              <div
                className={`financial-value ${
                  summary.latestProfit < 0
                    ? "financial-negative"
                    : "financial-positive"
                }`}
              >
                {formatCrores(summary.latestProfit)}
              </div>
              <div className="financial-description">
                Reported profit / loss for latest year
              </div>
            </div>

            <div className="financial-card">
              <div className="financial-card-top">
                Revenue rebound
                <span className="financial-icon">
                  {summary.revenueChange >= 0 ? (
                    <TrendingUp size={17} />
                  ) : (
                    <TrendingDown size={17} />
                  )}
                </span>
              </div>
              <div
                className={`financial-value ${
                  summary.revenueChange >= 0
                    ? "financial-positive"
                    : "financial-negative"
                }`}
              >
                {summary.revenueChange === null
                  ? "—"
                  : `${summary.revenueChange >= 0 ? "+" : ""}${summary.revenueChange.toFixed(1)}%`}
              </div>
              <div className="financial-description">
                Change from the previous available accounts year
              </div>
              <div className="financial-change financial-neutral">
                Large increase from an unusually low previous-year base.
              </div>
            </div>

            <div className="financial-card">
              <div className="financial-card-top">
                Profitable reported years
                <span className="financial-icon">
                  <CheckCircle2 size={17} />
                </span>
              </div>
              <div className="financial-value">
                {summary.profitableYears} / {financialData.length}
              </div>
              <div className="financial-description">
                Based on reported profit values
              </div>
            </div>
          </section>

          <section className="financial-panel">
            <div className="financial-panel-header">
              <div>
                <h2>Revenue over the years</h2>
                <p>
                  Reported revenue, converted to Indian rupees and displayed
                  in crores.
                </p>
              </div>
            </div>

            <div className="financial-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 8, bottom: 4 }}
                >
                  <defs>
                    <linearGradient
                      id="financialRevenueFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#edf1f6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="year"
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={formatAxis}
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={65}
                  />

                  <Tooltip
                    formatter={(value) =>
                      value === null || value === undefined
                        ? "No accounts record"
                        : formatCrores(Number(value))
                    }
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#financialRevenueFill)"
                    connectNulls={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="financial-insight">
              <Info size={19} className="financial-insight-icon" />
              <div>
                <strong>What should a business owner notice?</strong>
                <p>
                  Revenue falls sharply in FY 2023–24 and rises substantially
                  in FY 2024–25. The increase is measured from an unusually
                  low previous-year base. The filings show the change, but
                  do not establish why it happened. FY 2020–21 is left blank
                  because no accounts record was supplied.
                </p>
              </div>
            </div>
          </section>

          <section className="financial-panel">
            <div className="financial-panel-header">
              <div>
                <h2>Revenue vs. profit</h2>
                <p>
                  Compare the company's reported revenue and profit for each
                  available year.
                </p>
              </div>
            </div>

            <div className="financial-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 8, bottom: 4 }}
                >
                  <CartesianGrid
                    stroke="#edf1f6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="year"
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={formatAxis}
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={65}
                  />

                  <ReferenceLine y={0} stroke="#94a3b8" />

                  <Tooltip
                    formatter={(value) =>
                      value === null || value === undefined
                        ? "No accounts record"
                        : formatCrores(Number(value))
                    }
                  />

                  <Legend />

                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#2563eb"
                    radius={[5, 5, 0, 0]}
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

            <div className="financial-insight">
              <AlertTriangle size={19} className="financial-insight-icon" />
              <div>
                <strong>Revenue and profit tell different stories</strong>
                <p>
                  A company can report revenue while making a loss.
                  Negative profit values are retained rather than hidden,
                  so loss-making years remain visible in the comparison.
                </p>
              </div>
            </div>
          </section>

          <section className="financial-panel">
            <div className="financial-panel-header">
              <div>
                <h2>Year-by-year financial register</h2>
                <p>
                  Normalized financial values used in the charts above.
                  Original filing references are retained.
                </p>
              </div>
              <span className="financial-missing">
                <FileText size={14} />
                {financialData.length} accounts records
              </span>
            </div>

            <div className="financial-table-wrap">
              <table className="financial-table">
                <thead>
                  <tr>
                    <th>Financial year</th>
                    <th>Revenue</th>
                    <th>Profit / loss</th>
                    <th>Source filing</th>
                  </tr>
                </thead>

                <tbody>
                  {financialData.map((item) => (
                    <tr key={`${item.year}-${item.sourceId}`}>
                      <td>
                        {item.year}
                        {item.isRevised && (
                          <span className="financial-revised">Revised</span>
                        )}
                      </td>
                      <td>{formatCrores(item.revenue)}</td>
                      <td
                        className={
                          item.profit < 0
                            ? "financial-negative"
                            : "financial-positive"
                        }
                      >
                        {item.profit < 0 ? "−" : ""}
                        {formatCrores(Math.abs(item.profit))}
                      </td>
                      <td>{item.sourceId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="financial-panel">
            <div className="financial-panel-header">
              <div>
                <h2>Reporting coverage</h2>
                <p>
                  A clear view of which years have accounts records in the
                  supplied dataset.
                </p>
              </div>
            </div>

            <div className="financial-insight">
              <CalendarDays size={19} className="financial-insight-icon" />
              <div>
                <strong>FY 2020–21: Accounts record not available</strong>
                <p>
                  The dataset contains no accounts filing for this financial
                  year. It is not included in the financial calculations,
                  and no revenue or profit values have been estimated.
                </p>
              </div>
            </div>

            <div className="financial-insight">
              <CheckCircle2 size={19} className="financial-insight-icon" />
              <div>
                <strong>Revised FY 2021–22 accounts selected</strong>
                <p>
                  The revised accounts filing is used in the financial
                  analysis. The original filing remains available in the
                  filing history for reference.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Financials;
