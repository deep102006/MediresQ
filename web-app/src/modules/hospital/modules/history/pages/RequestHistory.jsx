import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import { buildHistoryCsv } from '../data/historyHelper.js';
import HistoryOverviewCards from '../components/HistoryOverviewCards.jsx';
import HistoryDirectory from '../components/HistoryDirectory.jsx';
import HistoryDetailDrawer from '../components/HistoryDetailDrawer.jsx';
import './RequestHistory.css';

export default function RequestHistory() {
  const { requestHistory, historySummary } = useHospitalData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return requestHistory.filter((r) => {
      if (statusFilter === 'Completed') {
        if (!r.isCompleted) return false;
      } else if (statusFilter !== 'All') {
        if (r.decision !== statusFilter) return false;
      }

      if (severityFilter !== 'All' && r.severity !== severityFilter) {
        return false;
      }

      if (dateFrom && r.receivedIsoDate < dateFrom) return false;
      if (dateTo && r.receivedIsoDate > dateTo) return false;

      if (q) {
        const hay = `${r.id} ${r.patientName || ''} ${r.patientId || ''} ${r.ambulanceId || ''} ${r.emergencyType || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [requestHistory, searchTerm, statusFilter, severityFilter, dateFrom, dateTo]);

  const selectedRecord = useMemo(
    () => requestHistory.find((r) => r.id === selectedRecordId) || null,
    [requestHistory, selectedRecordId]
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setSeverityFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    const csv = buildHistoryCsv(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mediresq-request-history-${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback(`Exported ${filteredRecords.length} filtered request history record(s) to CSV.`);
  };

  return (
    <div className="request-history">
      <header className="rh-header">
        <div>
          <h1 className="rh-header__title">Request History</h1>
          <p className="rh-header__sub">
            Centralized audit log of emergency requests, hospital decisions, ambulance units, and
            final outcomes.
          </p>
        </div>

        <div className="rh-header__meta">
          <span className="rh-audit-badge">
            <Icon name="history" size={14} />
            <span>Derived from Shared Emergency &amp; Patient Records</span>
          </span>
        </div>
      </header>

      {feedback && (
        <div className="rh-banner" role="status" aria-live="polite">
          <span>{feedback}</span>
          <button
            type="button"
            className="rh-banner__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <HistoryOverviewCards summary={historySummary} />

      <HistoryDirectory
        records={filteredRecords}
        totalCount={requestHistory.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        severityFilter={severityFilter}
        onSeverityFilterChange={setSeverityFilter}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onResetFilters={handleResetFilters}
        onExportCsv={handleExportCsv}
        onSelectRecord={(id) => setSelectedRecordId(id)}
      />

      <HistoryDetailDrawer
        record={selectedRecord}
        onClose={() => setSelectedRecordId(null)}
      />
    </div>
  );
}
