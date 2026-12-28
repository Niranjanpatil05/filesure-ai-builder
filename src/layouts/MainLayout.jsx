
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  TrendingUp,
  FileText,
  ShieldCheck,
  Menu,
  X,
  ChevronRight,
  Database,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";

const navigation = [
  {
    name: "Company overview",
    description: "The complete company story",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Financial performance",
    description: "Revenue and profitability",
    path: "/financials",
    icon: TrendingUp,
  },
  {
    name: "Filing history",
    description: "Original company records",
    path: "/filings",
    icon: FileText,
  },
  {
    name: "Data quality",
    description: "Issues and validation",
    path: "/data-quality",
    icon: ShieldCheck,
  },
];

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const currentPage =
    navigation.find((item) => item.path === location.pathname) ||
    navigation[0];

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <>
      <style>{`
        .app-shell {
          min-height: 100vh;
          background: #f6f8fc;
        }

        .sidebar {
          width: 270px;
          padding: 27px 19px 20px;
          background: #111c2e;
          border-right: 1px solid #263449;
          color: #cbd5e1;
          box-shadow: 8px 0 30px rgba(15, 23, 42, 0.04);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 2px 7px;
          margin-bottom: 43px;
        }

        .brand-mark {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 13px;
          background: linear-gradient(145deg, #4285ff, #1753d1);
          color: white;
          font-size: 24px;
          font-weight: 850;
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
        }

        .brand-name {
          color: #ffffff;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .brand-caption {
          margin-top: 3px;
          color: #93a4bb;
          font-size: 12px;
          font-weight: 450;
        }

        .nav-label {
          padding: 0 11px;
          margin-bottom: 13px;
          color: #8494aa;
          font-size: 11px;
          font-weight: 750;
          letter-spacing: 1.25px;
        }

        .navigation {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .nav-link {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 49px;
          padding: 11px 12px;
          border: 1px solid transparent;
          border-radius: 11px;
          color: #b7c4d6;
          font-size: 13.5px;
          font-weight: 570;
          text-decoration: none;
          transition:
            background 180ms ease,
            border-color 180ms ease,
            color 180ms ease,
            transform 180ms ease;
        }

        .nav-link:hover {
          color: white;
          background: #1b2b43;
          border-color: #2a3d57;
          transform: translateX(2px);
        }

        .nav-link-active {
          color: #ffffff;
          background: linear-gradient(100deg, #1d4ed8, #2459c9);
          border-color: #3974e8;
          box-shadow: 0 5px 15px rgba(37, 99, 235, 0.18);
        }

        .nav-link-active:hover {
          background: linear-gradient(100deg, #1d4ed8, #2459c9);
          border-color: #3974e8;
        }

        .nav-link-active::before {
          content: "";
          position: absolute;
          left: -19px;
          top: 11px;
          bottom: 11px;
          width: 3px;
          border-radius: 0 4px 4px 0;
          background: #72a5ff;
        }

        .nav-link span {
          line-height: 1.4;
        }

        .sidebar-bottom {
          margin-top: auto;
        }

        .sidebar-note {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 15px 12px;
          border: 1px solid #2b3d55;
          border-radius: 12px;
          background: #19283d;
          color: #83adff;
        }

        .sidebar-note > svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .sidebar-note strong {
          display: block;
          color: #e4ecf7;
          font-size: 12px;
          font-weight: 700;
        }

        .sidebar-note p {
          margin: 6px 0 0;
          color: #9bacc2;
          font-size: 11px;
          line-height: 1.6;
        }

        .sidebar-footer {
          margin-top: 19px;
          padding: 0 5px;
          color: #71839b;
          font-size: 10.5px;
          letter-spacing: 0.1px;
        }

        .main-area {
          width: calc(100% - 270px);
          margin-left: 270px;
          min-height: 100vh;
        }

        .topbar {
          position: sticky;
          top: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          min-height: 76px;
          padding: 0 37px;
          margin-bottom: 0;
          background: rgba(255, 255, 255, 0.96);
          border-bottom: 1px solid #e8edf4;
          backdrop-filter: blur(16px);
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          color: #8b98aa;
          font-size: 12.5px;
        }

        .breadcrumb-current {
          color: #24334a;
          font-size: 13px;
          font-weight: 700;
        }

        .breadcrumb-page {
          color: #64748b;
        }

        .breadcrumb-separator {
          color: #c2cbd7;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .dataset-indicator {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 9px 13px;
          border: 1px solid #e4eaf2;
          border-radius: 9px;
          background: #f8fafc;
          color: #526176;
          font-size: 11.5px;
          font-weight: 600;
        }

        .dataset-indicator svg {
          color: #64748b;
        }

        .dataset-dot {
          width: 7px;
          height: 7px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #16a34a;
          box-shadow: 0 0 0 3px #dcfce7;
        }

        .topbar-divider {
          width: 1px;
          height: 29px;
          background: #e8edf4;
        }

        .workspace-label {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #8491a3;
          font-size: 11px;
        }

        .workspace-label svg {
          color: #2563eb;
        }

        .mobile-menu,
        .mobile-close {
          display: none;
        }

        .page-content {
          width: 100%;
          max-width: 1850px;
          margin: 0 auto;
          padding: 35px 37px 55px;
        }

        @media (max-width: 1100px) {
          .sidebar {
            width: 250px;
          }

          .main-area {
            width: calc(100% - 250px);
            margin-left: 250px;
          }

          .topbar {
            padding: 0 25px;
          }

          .page-content {
            padding: 28px 25px 45px;
          }
        }

        @media (max-width: 900px) {
          .sidebar {
            position: fixed;
            inset: 0 auto 0 0;
            z-index: 60;
            width: 280px;
            max-width: 85vw;
            transform: translateX(-105%);
            transition: transform 250ms ease;
          }

          .sidebar.sidebar-open {
            transform: translateX(0);
          }

          .main-area {
            width: 100%;
            margin-left: 0;
          }

          .mobile-menu {
            display: grid;
            place-items: center;
            width: 41px;
            height: 41px;
            flex-shrink: 0;
            border: 1px solid #e5eaf1;
            border-radius: 10px;
            background: white;
            color: #334155;
            cursor: pointer;
          }

          .mobile-menu:hover {
            background: #f1f5f9;
          }

          .mobile-close {
            display: grid;
            place-items: center;
            width: 34px;
            height: 34px;
            margin-left: auto;
            border: 1px solid #35445a;
            border-radius: 9px;
            background: #1b2b43;
            color: #e2e8f0;
            cursor: pointer;
          }

          .mobile-overlay {
            position: fixed;
            inset: 0;
            z-index: 55;
            display: block;
            width: 100%;
            height: 100%;
            border: 0;
            background: rgba(9, 17, 30, 0.55);
            cursor: pointer;
            backdrop-filter: blur(2px);
          }

          .topbar {
            min-height: 69px;
            padding: 0 21px;
          }
        }

        @media (max-width: 560px) {
          .topbar {
            gap: 9px;
            padding: 0 14px;
            min-height: 64px;
          }

          .topbar-left {
            gap: 10px;
          }

          .breadcrumb {
            gap: 6px;
            font-size: 11px;
          }

          .breadcrumb-current {
            font-size: 11.5px;
          }

          .breadcrumb-company {
            display: none;
          }

          .topbar-right {
            gap: 0;
          }

          .dataset-indicator {
            padding: 7px 9px;
            gap: 7px;
            font-size: 10px;
          }

          .dataset-indicator svg {
            display: none;
          }

          .topbar-divider,
          .workspace-label {
            display: none;
          }

          .page-content {
            padding: 23px 14px 35px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sidebar,
          .nav-link {
            transition: none;
          }
        }
      `}</style>

      <div className="app-shell">
        <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="brand">
            <div className="brand-mark">F</div>

            <div>
              <div className="brand-name">FileSure</div>
              <div className="brand-caption">
                Company intelligence platform
              </div>
            </div>

            <button
              className="mobile-close"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={19} />
            </button>
          </div>

          <div className="nav-label">COMPANY WORKSPACE</div>

          <nav className="navigation" aria-label="Main navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "nav-link-active" : ""}`
                  }
                  onClick={() => setMenuOpen(false)}
                  title={item.description}
                >
                  <Icon size={19} strokeWidth={1.9} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="sidebar-note">
              <ShieldCheck size={19} />

              <div>
                <strong>Evidence-first insights</strong>
                <p>
                  Findings are explained using the supplied company filing
                  records.
                </p>
              </div>
            </div>

            <div className="sidebar-footer">
              <Sparkles size={12} style={{ verticalAlign: "middle", marginRight: 6 }} />
              FileSure · AI Builder demonstration
            </div>
          </div>
        </aside>

        {menuOpen && (
          <button
            className="mobile-overlay"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation overlay"
          />
        )}

        <main className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <button
                className="mobile-menu"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation"
                aria-expanded={menuOpen}
              >
                <Menu size={21} />
              </button>

              <div className="breadcrumb">
                <span className="breadcrumb-page">Workspace</span>
                <ChevronRight
                  size={14}
                  className="breadcrumb-separator"
                />
                <strong className="breadcrumb-current">
                  {currentPage.name}
                </strong>
              </div>
            </div>

            <div className="topbar-right">
              <div className="workspace-label">
                <Database size={15} />
                Company workspace
              </div>

              <div className="topbar-divider" />

              <div className="dataset-indicator">
                <span className="dataset-dot" />
                Fictional demonstration dataset
              </div>
            </div>
          </header>

          <div className="page-content">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}

export default MainLayout;
