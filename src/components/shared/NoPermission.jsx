import React from "react";
import { Lock } from "lucide-react";

export default function NoPermission({ message = "You do not have permission to access this section." }) {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="text-center max-w-sm">
        <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7 text-destructive" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Access Restricted</h3>
        <p className="text-muted-foreground text-sm">{message}</p>
      </div>
    </div>
  );
}