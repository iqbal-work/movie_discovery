// Admin Imports page — Auto Import AI Agent dashboard
// Shows ImportLog history and a "Run now" trigger.

import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ImportTrigger } from "@/components/admin/import-trigger";
import { formatNumber, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Imports - Admin" };

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-gray-700 text-gray-200",
  RUNNING: "bg-blue-900 text-blue-200",
  COMPLETED: "bg-green-900 text-green-200",
  FAILED: "bg-red-900 text-red-200",
};

export default async function AdminImportsPage() {
  const [logs, totals] = await Promise.all([
    prisma.importLog.findMany({
      orderBy: { startedAt: "desc" },
      take: 50,
    }),
    prisma.importLog.aggregate({
      _sum: { imported: true, errors: true },
      _count: true,
    }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Imports</h1>
        <p className="text-gray-400 text-sm mt-1">
          Auto Import AI Agent — pulls movies from TMDb worldwide and enriches them with Gemini.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Total Runs</p>
          <p className="text-2xl font-bold text-white mt-1">{formatNumber(totals._count)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Total Imported</p>
          <p className="text-2xl font-bold text-green-400 mt-1">
            {formatNumber(totals._sum.imported ?? 0)}
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Total Errors</p>
          <p className="text-2xl font-bold text-red-400 mt-1">
            {formatNumber(totals._sum.errors ?? 0)}
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Last Run</p>
          <p className="text-sm font-medium text-white mt-2">
            {logs[0] ? formatDate(logs[0].startedAt) : "Never"}
          </p>
        </div>
      </div>

      {/* Run now trigger */}
      <ImportTrigger />

      {/* Log table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">Import History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Started</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Imported</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Errors</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    No imports yet. Run one above.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          STATUS_STYLES[log.status] || "bg-gray-700 text-gray-200"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 whitespace-nowrap">
                      {formatDate(log.startedAt)}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-400">
                      {formatNumber(log.imported)}/{formatNumber(log.total)}
                    </td>
                    <td className="px-6 py-4 text-sm text-red-400">{formatNumber(log.errors)}</td>
                    <td className="px-6 py-4 text-sm text-gray-400 max-w-md truncate" title={log.message ?? ""}>
                      {log.message || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
