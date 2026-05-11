import React, { useState, useRef, useEffect } from "react";
import { X, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Multi-select dropdown with chip/tag display and search.
 * Props:
 *   options: string[]
 *   value: string[]
 *   onChange: (string[]) => void
 *   placeholder?: string
 *   disabled?: boolean
 */
export default function MultiSelectChips({ options = [], value = [], onChange, placeholder = "Select...", disabled = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = options.filter((o) => o.toLowerCase().includes(search.toLowerCase()));

  const toggle = (opt) => {
    if (value.includes(opt)) onChange(value.filter((v) => v !== opt));
    else onChange([...value, opt]);
  };

  const remove = (opt, e) => {
    e.stopPropagation();
    onChange(value.filter((v) => v !== opt));
  };

  return (
    <div ref={ref} className="relative">
      {/* Trigger box */}
      <div
        onClick={() => !disabled && setOpen((o) => !o)}
        className={cn(
          "min-h-9 w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm flex flex-wrap gap-1.5 items-center cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          open && "ring-1 ring-ring"
        )}
      >
        {value.length === 0 && (
          <span className="text-muted-foreground select-none">{placeholder}</span>
        )}
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded-full">
            {v}
            {!disabled && (
              <button type="button" onClick={(e) => remove(v, e)} className="hover:text-destructive ml-0.5">
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground ml-auto flex-shrink-0 transition-transform", open && "rotate-180")} />
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-md shadow-lg max-h-52 flex flex-col">
          <div className="p-2 border-b border-border flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground py-4">No options found</p>
            ) : (
              filtered.map((opt) => {
                const selected = value.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggle(opt)}
                    className={cn(
                      "w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-muted transition-colors",
                      selected && "bg-primary/5 font-medium"
                    )}
                  >
                    <span>{opt}</span>
                    {selected && <span className="text-primary text-xs">✓</span>}
                  </button>
                );
              })
            )}
          </div>
          {value.length > 0 && (
            <div className="p-2 border-t border-border">
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-xs text-destructive hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}