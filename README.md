# FileSure – Company Intelligence Platform

A business-friendly company filing analysis dashboard that transforms corporate filing records into understandable financial insights, company history, and data-quality findings.

🌐 **Live Website:** https://filesure-ai-builder.vercel.app  
📦 **GitHub Repository:** https://github.com/Niranjanpatil05/filesure-ai-builder

---

## About the Project

FileSure is a company intelligence dashboard developed as part of the AI Builder Internship assignment.

The goal is to help a business owner understand a company's financial journey and filing history without having to manually examine multiple corporate records.

The application uses a supplied fictional company dataset and presents its information through financial summaries, visualizations, filing records, and data-quality explanations.

**Demonstration company:** Tarangini Packaging Private Limited  
**Dataset:** Fictional demonstration data

---

## Key Features

### 1. Company Overview
- Business-friendly executive summary.
- Latest reported revenue and profit.
- Financial performance indicators.
- Revenue and profit trends.
- Important company events.
- Highlights of missing financial information.

### 2. Financial Performance
- Year-wise revenue and profit analysis.
- Financial trend visualizations.
- Revenue and profit comparisons.
- Normalization of different reporting units.
- Identification of revised financial statements.
- Source filing references.

### 3. Filing History
- Complete filing register.
- Filing reference and record details.
- Search and filtering capabilities.
- Financial year and filing date information.
- Inspection of original filing records.

### 4. Data Quality
- Duplicate filing identification.
- Financial unit inconsistencies.
- Revised filing identification.
- Missing financial year detection.
- Chronological inconsistencies.
- Unusual financial movements.

Each finding explains the issue, the evidence available, and how it is handled.

---

## Data Processing and Quality Handling

The supplied filing records contain different formats and inconsistencies.

FileSure applies the following handling methods:

| Data issue | Handling approach |
|---|---|
| Duplicate filing | Identifies duplicate filing references and avoids double-counting in financial analysis. |
| Different financial units | Converts rupees, lakhs, and crores into a common rupee value for comparison. |
| Revised accounts | Uses the revised filing for the main financial analysis while retaining the original record in filing history. |
| Missing financial year | Identifies missing accounts without inventing financial figures. |
| Chronology inconsistency | Flags conflicting dates for review instead of silently correcting them. |
| Unusual financial movement | Highlights significant changes without assuming an unsupported business reason. |

The original filing records are retained for reference and traceability.

---

## Technology Stack

- **Frontend:** React.js
- **Build Tool:** Vite
- **Routing:** React Router
- **Charts:** Recharts
- **Icons:** Lucide React
- **Styling:** CSS
- **Data:** JSON
- **Version Control:** Git and GitHub
- **Deployment:** Vercel

---

## Project Structure

```text
filesure-dashboard/
│
├── public/
│   └── data/
│       └── filings.json
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Financials.jsx
│   │   ├── Filings.jsx
│   │   ├── FilingHistory.jsx
│   │   └── DataQuality.jsx
│   ├── utils/
│   │   └── dataProcessor.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── package.json
├── package-lock.json
├── index.html
└── vite.config.js