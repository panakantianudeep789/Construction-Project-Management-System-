import React, { useState } from 'react';
import { api } from '../utils/api';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  ChevronRight, 
  Loader2,
  TrendingUp,
  Award,
  ListTodo,
  AlertOctagon
} from 'lucide-react';

export const Reports: React.FC = () => {
  const [reportType, setReportType] = useState<'Progress' | 'Performance' | 'Task' | 'Delay'>('Progress');
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get(`/reports?type=${reportType}`);
      if (data && data.report) {
        setReport(data.report);
      }
    } catch (err: any) {
      setError(err.message || 'Error compiling report data.');
    } finally {
      setLoading(false);
    }
  };

  // Convert JSON to CSV download link
  const exportToCSV = () => {
    if (!report || !report.rows || report.rows.length === 0) return;
    
    // Header row
    const headers = report.headers.join(',');
    
    // Data rows
    const rows = report.rows.map((row: any) => {
      // Map row values into CSV format, wrapping strings in quotes
      return Object.values(row).map((val: any) => {
        if (typeof val === 'string') {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      }).join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const filename = `${report.title.toLowerCase().replace(/ /g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case 'Progress': return <TrendingUp className="w-5 h-5" />;
      case 'Performance': return <Award className="w-5 h-5" />;
      case 'Task': return <ListTodo className="w-5 h-5" />;
      default: return <AlertOctagon className="w-5 h-5" />;
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-fade-in print-container">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 no-print">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Corporate Reports aggregator
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Generate and audit progress matrices, employee performance logs, task checkoffs, and delay lists.
          </p>
        </div>
      </div>

      {/* FILTER BUTTONS LAYER */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm no-print">
        {['Progress', 'Performance', 'Task', 'Delay'].map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type as any)}
            className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all duration-200 ${
              reportType === type
                ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/15 font-bold'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center space-x-3 text-xs uppercase tracking-wider">
              {getReportTypeIcon(type)}
              <span>{type === 'Delay' ? 'Delayed Projects' : `${type} Audit`}</span>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
        ))}

        <button
          onClick={generateReport}
          className="md:col-span-4 flex items-center justify-center py-3 text-xs font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-950 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-2xl shadow-md transition-colors"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin mr-2" />
          ) : (
            <FileSpreadsheet className="w-4.5 h-4.5 mr-2" />
          )}
          <span>Compile Selected Audit Logs</span>
        </button>
      </div>

      {error && (
        <div className="p-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl max-w-lg mx-auto no-print">
          {error}
        </div>
      )}

      {/* REPORT VIEWER PREVIEW */}
      {report ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm p-6 space-y-6">
          {/* Action Row */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4 flex-wrap gap-y-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                {report.title}
              </h2>
              <span className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold block mt-0.5 uppercase tracking-wider">
                Generated: {new Date(report.generatedAt).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center space-x-2.5 no-print">
              <button
                onClick={exportToCSV}
                className="flex items-center justify-center px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-650 rounded-xl transition-colors"
              >
                <Download className="w-4 h-4 mr-1.5" />
                <span>Export Excel / CSV</span>
              </button>

              <button
                onClick={handlePrint}
                className="flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md transition-colors"
              >
                <Printer className="w-4 h-4 mr-1.5" />
                <span>Print PDF Report</span>
              </button>
            </div>
          </div>

          {/* Table display */}
          <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-700/80">
            <table className="w-full text-xs font-medium text-slate-650 dark:text-slate-350 text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase border-b border-slate-100 dark:border-slate-800 text-[10px] tracking-wider">
                <tr>
                  {report.headers.map((h: string) => (
                    <th key={h} className="px-6 py-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-800/40">
                {report.rows.map((row: any, rIdx: number) => (
                  <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/30 transition-colors">
                    {Object.values(row).map((val: any, vIdx: number) => {
                      // Custom cell coloring based on contents (like status or numbers)
                      const isStatus = typeof val === 'string' && ['Completed', 'Active', 'Pending', 'In Progress', 'Structural Work', 'Foundation', 'Plumbing'].includes(val);
                      return (
                        <td key={vIdx} className="px-6 py-4 whitespace-nowrap font-medium text-slate-800 dark:text-slate-200">
                          {isStatus ? (
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider ${
                              val === 'Completed'
                                ? 'bg-green-500/10 text-green-550'
                                : val === 'Active' || val === 'Planning'
                                  ? 'bg-blue-500/10 text-blue-500'
                                  : 'bg-amber-500/10 text-amber-550'
                            }`}>
                              {val}
                            </span>
                          ) : typeof val === 'number' && val > 1000 ? (
                            `$${val.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                          ) : typeof val === 'number' && vIdx === report.headers.length - 1 ? (
                            // progress percentage column
                            <div className="flex items-center space-x-2">
                              <span className="w-8">{val}%</span>
                              <div className="w-16 bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-brand-500 h-full rounded-full" style={{ width: `${val}%` }} />
                              </div>
                            </div>
                          ) : (
                            String(val)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-450 dark:text-slate-500 py-24 font-medium no-print">
          <FileSpreadsheet className="w-10 h-10 mx-auto mb-3 text-slate-350" />
          <p className="text-xs">No compiled audit log generated yet. Select a category and compile above.</p>
        </div>
      )}
    </div>
  );
};
