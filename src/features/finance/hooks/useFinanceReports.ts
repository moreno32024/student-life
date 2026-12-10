import { useMemo, useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { buildPeriodReportSummary, ReportPeriod } from '../utils/reports';

export function useFinanceReports(initialPeriod: ReportPeriod = 'mes') {
  const transactions = useFinanceStore((s) => s.transactions);
  const isLoading = useFinanceStore((s) => s.isLoading);
  const [period, setPeriod] = useState<ReportPeriod>(initialPeriod);

  const report = useMemo(
    () => buildPeriodReportSummary(transactions, period),
    [transactions, period]
  );

  return {
    period,
    setPeriod,
    report,
    isLoading,
  };
}
