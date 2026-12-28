import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Financials from "./pages/Financials";
import Filings from "./pages/Filings";
import DataQuality from "./pages/DataQuality";

function NotFound() {
  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px 20px",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "32px", color: "#172033" }}>
        Page not found
      </h1>

      <p style={{ color: "#64748b", marginBottom: "20px" }}>
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        style={{
          color: "#2563eb",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        Return to company overview
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/financials" element={<Financials />} />
          <Route path="/filings" element={<Filings />} />
          <Route path="/data-quality" element={<DataQuality />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;