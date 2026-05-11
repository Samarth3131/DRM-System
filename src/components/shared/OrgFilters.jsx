import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";

/**
 * Organizational filter bar.
 * allowedCompanies/allowedDepartments/allowedLocations — restrict visible options for scoped users.
 * If undefined, all options are shown.
 */
export default function OrgFilters({
  company, department, location, locations,
  onCompany, onDepartment, onLocation,
  showLocation = true,
  allowedCompanies,
  allowedDepartments,
  allowedLocations,
}) {
  const visibleCompanies = allowedCompanies ? COMPANIES.filter((c) => allowedCompanies.includes(c)) : COMPANIES;
  const visibleDepartments = allowedDepartments ? DEPARTMENTS.filter((d) => allowedDepartments.includes(d)) : DEPARTMENTS;

  const allLocationsForCompany = locations.filter((l) => l.company === company);
  const visibleLocations = allowedLocations
    ? allLocationsForCompany.filter((l) => allowedLocations.includes(l.name))
    : allLocationsForCompany;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Company */}
      <Select value={company} onValueChange={(v) => { onCompany && onCompany(v); onLocation && onLocation(""); }}>
        <SelectTrigger className="w-[160px] bg-card h-9 text-sm">
          <SelectValue placeholder="Company" />
        </SelectTrigger>
        <SelectContent>
          {visibleCompanies.map((c) => (
            <SelectItem key={c} value={c}>{c}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Department */}
      <Select value={department} onValueChange={onDepartment}>
        <SelectTrigger className="w-[140px] bg-card h-9 text-sm">
          <SelectValue placeholder="Department" />
        </SelectTrigger>
        <SelectContent>
          {visibleDepartments.map((d) => (
            <SelectItem key={d} value={d}>{d}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Location */}
      {showLocation && (
        <Select value={location} onValueChange={onLocation} disabled={!company}>
          <SelectTrigger className="w-[150px] bg-card h-9 text-sm">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            {visibleLocations.map((l) => (
              <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}