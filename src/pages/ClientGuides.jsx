import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';

const GUIDES_URL = 'https://eventwise-client-guides.base44.app';

export default function ClientGuides() {
  return (
    <div className="flex-1 bg-[#F7F7F8] dark:bg-[#0F0F1A] overflow-y-auto font-dm">
      <div className="max-w-[760px] mx-auto px-6 py-10">
        <div className="bg-white dark:bg-[#1E1E2E] rounded-xl border border-[#EEEEF2] dark:border-[#2E2E4E] p-8">
          <div className="w-10 h-10 rounded-lg bg-[#F3E8FF] flex items-center justify-center mb-4">
            <BookOpen className="w-5 h-5 text-[#8403C5]" />
          </div>
          <h1 className="text-xl font-bold text-[#242450] dark:text-white">Client guides</h1>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Each client's "How [client] works in Eventwise" guide lives in the Client Playbooks app:
            approval limits, payment run, owners, rhythm, contacts and anything still to agree.
            Share the guide link with the client, and update it after check-in calls.
          </p>
          <a
            href={GUIDES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 mt-6 px-4 py-2.5 text-sm font-semibold bg-[#8403C5] text-white rounded-lg hover:bg-[#6e02a3]"
          >
            Open client guides <ExternalLink className="w-4 h-4" />
          </a>
          <p className="text-xs text-[#9CA3AF] mt-4">
            Tip: you can also ask Claude to change a guide, for example "change Rise Festival's payment run to Thursday".
          </p>
        </div>
      </div>
    </div>
  );
}
