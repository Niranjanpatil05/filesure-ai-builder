export function convertToRupees(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }

  let result;

  switch (unit?.toLowerCase()) {
    case "rupees":
      result = value;
      break;

    case "lakhs":
      result = value * 100000;
      break;

    case "crores":
      result = value * 10000000;
      break;

    default:
      return null;
  }

  return Math.round(result);
}

export function findDuplicateFilings(filings) {
  const seen = new Set();
  const duplicates = [];

  for (const filing of filings) {
    let normalizedDate = filing.filed;

    if (normalizedDate.includes("/")) {
      const [day, month, year] = normalizedDate.split("/");
      normalizedDate = `${year}-${month}-${day}`;
    }

    const key = [
      filing.id,
      filing.form,
      filing.financial_year,
      normalizedDate,
    ].join("|");

    if (seen.has(key)) {
      duplicates.push(filing);
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

export function getFinancialRecords(filings) {
  const accounts = filings.filter(
    (filing) => filing.form === "Accounts"
  );

  const seen = new Set();

  const uniqueAccounts = accounts.filter((filing) => {
    let normalizedDate = filing.filed;

    if (normalizedDate.includes("/")) {
      const [day, month, year] = normalizedDate.split("/");
      normalizedDate = `${year}-${month}-${day}`;
    }

    const key = [
      filing.id,
      filing.form,
      filing.financial_year,
      normalizedDate,
    ].join("|");

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });

  return uniqueAccounts.map((filing) => ({
    id: filing.id,
    financialYear: filing.financial_year,
    filed: filing.filed,
    revenue: convertToRupees(filing.revenue, filing.unit),
    profit: convertToRupees(filing.profit, filing.unit),
    isRevised: filing.note === "Revised",
  }));
}

export function getLatestFinancialRecords(records) {
  const yearlyRecords = new Map();

  for (const record of records) {
    if (!record.financialYear) continue;

    const existing = yearlyRecords.get(record.financialYear);

    if (!existing || record.isRevised) {
      yearlyRecords.set(record.financialYear, record);
    }
  }

  return Array.from(yearlyRecords.values()).sort((a, b) =>
    a.financialYear.localeCompare(b.financialYear)
  );
}