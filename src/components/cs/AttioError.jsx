import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function AttioError({ error, onRetry }) {
  const msg = error?.response?.data?.error || error?.message || 'Unknown error';
  const notConnected = /ATTIO_API_KEY|not connected|401|403/i.test(msg);
  return (
    <div className="bg-white dark:bg-[#1E1E2E] rounded-xl border border-[#FDE68A] p-6 flex items-start gap-3">
      <AlertTriangle className="w-5 h-5 text-[#A16207] shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-[#111827] dark:text-white">
          {notConnected ? 'Attio is not connected yet' : 'Could not load clients from Attio'}
        </p>
        <p className="text-xs text-[#6B7280] mt-1">
          {notConnected
            ? 'An admin needs to add an Attio access token as the ATTIO_API_KEY secret in this app’s Base44 dashboard.'
            : msg}
        </p>
        {onRetry && (
          <button onClick={onRetry} className="mt-3 px-3 py-1.5 text-xs font-medium text-[#8403C5] border border-[#8403C5]/30 rounded-lg hover:bg-[#FAF5FF]">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
