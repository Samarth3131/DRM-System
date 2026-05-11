import React from "react";
import { ShieldAlert, RefreshCw, LogOut, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function RoleNotAssigned() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center p-6">
      {/* App logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-base font-bold tracking-tight text-foreground leading-none">DRM System</p>
          <p className="text-[11px] text-muted-foreground">Departmental Result Matrix</p>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-border max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8 text-amber-500" />
        </div>

        <h2 className="text-2xl font-bold text-foreground mb-2">Access Pending</h2>
        <p className="text-base text-muted-foreground mb-1">
          Your role has not yet been assigned by the admin.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          Please contact your administrator to request access.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-4 h-4" />
            Check Again
          </Button>
          <Button
            variant="destructive"
            className="gap-2"
            onClick={() => base44.auth.logout()}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        If you believe this is an error, contact your system administrator.
      </p>
    </div>
  );
}