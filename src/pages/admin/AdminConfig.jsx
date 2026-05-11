import React from "react";
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";
import { Building2, Users } from "lucide-react";

export default function AdminConfig() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">DRM Configuration</h2>
        <p className="text-sm text-slate-400 mt-1">Current company and department configuration (defined in source)</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700 bg-slate-700/50">
            <Building2 className="w-4 h-4 text-slate-300" />
            <span className="font-semibold text-sm text-white">Companies ({COMPANIES.length})</span>
          </div>
          <div className="p-3 space-y-1">
            {COMPANIES.map((c, i) => (
              <div key={c} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-700/40">
                <span className="text-xs text-slate-400 w-5">{i + 1}</span>
                <span className="text-sm text-white font-medium">{c}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700 bg-slate-700/50">
            <Users className="w-4 h-4 text-slate-300" />
            <span className="font-semibold text-sm text-white">DRM Types / Departments ({DEPARTMENTS.length})</span>
          </div>
          <div className="p-3 space-y-1">
            {DEPARTMENTS.map((d, i) => (
              <div key={d} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-700/40">
                <span className="text-xs text-slate-400 w-5">{i + 1}</span>
                <span className="text-sm text-white font-medium">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-sm text-slate-400">
        To add or remove companies/departments, update <code className="bg-slate-700 px-1.5 py-0.5 rounded text-slate-300 text-xs">lib/constants.js</code> in the source code.
      </div>
    </div>
  );
}