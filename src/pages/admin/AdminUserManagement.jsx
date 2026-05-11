import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Pencil, Eye, EyeOff, Users, Search } from "lucide-react";
import { toast } from "sonner";
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";
import { useAdmin } from "@/lib/adminContext";
import MultiSelectChips from "@/components/shared/MultiSelectChips";

const ALL_ROLES = ["super_admin", "admin", "user", "viewer"];

const ROLE_CONFIG = {
  super_admin: { label: "Super Admin", className: "bg-purple-100 text-purple-700 border-purple-200" },
  admin: { label: "Admin", className: "bg-blue-100 text-blue-700 border-blue-200" },
  user: { label: "User", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  viewer: { label: "Viewer", className: "bg-slate-100 text-slate-600 border-slate-200" },
};

// backward compat helper — user may have old single-string fields
const toArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim()) return [val];
  return [];
};

const emptyForm = () => ({
  role: "user",
  admin_password: "",
  companies: [],
  departments: [],
  locations: [],
  active: true,
});

export default function AdminUserManagement() {
  const { isSuperAdmin } = useAdmin();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPw, setShowPw] = useState(false);
  const [filterRole, setFilterRole] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(emptyForm());

  const queryClient = useQueryClient();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users-list"],
    queryFn: () => base44.entities.User.list(),
  });
  const { data: allLocations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: () => base44.entities.Location.list("name", 500),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.User.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      closeDialog();
      toast.success("User updated successfully");
    },
    onError: () => toast.error("Failed to update user"),
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingUser(null);
    setForm(emptyForm());
    setShowPw(false);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      role: user.role || "user",
      admin_password: user.admin_password || "",
      companies: toArray(user.companies || user.company),
      departments: toArray(user.departments || user.department),
      locations: toArray(user.locations || user.location),
      active: user.active !== false,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdminRole = form.role === "admin" || form.role === "super_admin";
    if (isAdminRole && !form.admin_password) {
      toast.error("Admin password is required");
      return;
    }
    const isUserRole = form.role === "user";
    if (isUserRole && (form.companies.length === 0 || form.departments.length === 0 || form.locations.length === 0)) {
      toast.error("At least one Company, Department and Location are required for User role");
      return;
    }
    updateMutation.mutate({
      id: editingUser.id,
      data: {
        role: form.role,
        admin_password: form.admin_password,
        companies: form.companies,
        departments: form.departments,
        locations: form.locations,
        active: form.active,
      },
    });
  };

  const toggleActive = (user) => {
    const newActive = user.active === false ? true : false;
    base44.entities.User.update(user.id, { active: newActive }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      toast.success(newActive ? "Account enabled" : "Account disabled");
    });
  };

  // Locations available for the selected companies in the form
  const availableLocations = useMemo(() => {
    if (form.companies.length === 0) return allLocations.map((l) => l.name);
    return allLocations.filter((l) => form.companies.includes(l.company)).map((l) => l.name);
  }, [allLocations, form.companies]);

  const filteredUsers = useMemo(() => {
    let list = filterRole === "all" ? users : users.filter((u) => (u.role || "user") === filterRole);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((u) => (u.full_name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q));
    }
    return list;
  }, [users, filterRole, searchQuery]);

  const roleSummary = ALL_ROLES.reduce((acc, r) => {
    acc[r] = users.filter((u) => (u.role || "user") === r).length;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-sm text-muted-foreground mt-1">Assign roles and multi-scope access to all registered users.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ALL_ROLES.map((r) => {
          const cfg = ROLE_CONFIG[r];
          return (
            <div key={r} className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{cfg.label}s</p>
                <p className="text-2xl font-bold tabular-nums">{roleSummary[r] || 0}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.className}`}>{cfg.label}</span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-muted-foreground">Role:</span>
          {["all", ...ALL_ROLES].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRole(r)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                filterRole === r
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50"
              }`}
            >
              {r === "all" ? "All" : ROLE_CONFIG[r].label}
              {r !== "all" && ` (${roleSummary[r] || 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-primary/5 flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">{filteredUsers.length} Users</span>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-bold text-xs">Name</TableHead>
                <TableHead className="font-bold text-xs">Email</TableHead>
                <TableHead className="text-center font-bold text-xs">Role</TableHead>
                <TableHead className="font-bold text-xs">Companies</TableHead>
                <TableHead className="font-bold text-xs">Departments</TableHead>
                <TableHead className="font-bold text-xs">Locations</TableHead>
                <TableHead className="text-center font-bold text-xs">Status</TableHead>
                <TableHead className="text-center font-bold text-xs w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Loading users...</TableCell></TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-12 text-muted-foreground">No users found.</TableCell></TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const roleKey = user.role || "user";
                  const cfg = ROLE_CONFIG[roleKey] || ROLE_CONFIG.user;
                  const cos = toArray(user.companies || user.company);
                  const deps = toArray(user.departments || user.department);
                  const locs = toArray(user.locations || user.location);
                  return (
                    <TableRow key={user.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-sm">{user.full_name || "—"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.className}`}>
                          {cfg.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        {cos.length ? (
                          <div className="flex flex-wrap gap-1">
                            {cos.map((c) => <span key={c} className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-medium">{c}</span>)}
                          </div>
                        ) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="text-sm">
                        {deps.length ? (
                          <div className="flex flex-wrap gap-1">
                            {deps.map((d) => <span key={d} className="px-1.5 py-0.5 bg-accent/10 text-accent text-[10px] rounded-full font-medium">{d}</span>)}
                          </div>
                        ) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="text-sm">
                        {locs.length ? (
                          <div className="flex flex-wrap gap-1">
                            {locs.map((l) => <span key={l} className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] rounded-full font-medium">{l}</span>)}
                          </div>
                        ) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={user.active === false ? "destructive" : "secondary"} className="text-xs">
                          {user.active === false ? "Disabled" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(user)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleActive(user)}>
                            {user.active === false
                              ? <Eye className="w-3.5 h-3.5 text-emerald-600" />
                              : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>Note:</strong> Invite new users via the platform's Invite User feature, then assign their role and multi-location scope here.
      </div>

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User Permissions</DialogTitle>
            <p className="text-sm text-muted-foreground">{editingUser?.email}</p>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Role */}
            <div className="space-y-1.5">
              <Label>Role <span className="text-destructive">*</span></Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...emptyForm(), role: v, active: form.active })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.filter((r) => isSuperAdmin || r !== "super_admin").map((r) => (
                    <SelectItem key={r} value={r}>{ROLE_CONFIG[r].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {form.role === "user" && "Can edit monthly data only for assigned scope."}
                {form.role === "viewer" && "Read-only access to all dashboards and reports."}
                {form.role === "admin" && "Full admin panel access."}
                {form.role === "super_admin" && "Unrestricted access to everything."}
              </p>
            </div>

            {/* Admin Password */}
            {(form.role === "admin" || form.role === "super_admin") && (
              <div className="space-y-1.5">
                <Label>Admin Password <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    value={form.admin_password}
                    onChange={(e) => setForm({ ...form, admin_password: e.target.value })}
                    placeholder="Set admin login password"
                    className="pr-10"
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPw(!showPw)}>
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Multi-scope for User role */}
            {form.role === "user" && (
              <div className="border-t border-border pt-4 space-y-4">
                <p className="text-sm font-semibold">
                  Access Scope <span className="text-xs text-muted-foreground font-normal">(required — select one or more)</span>
                </p>

                <div className="space-y-1.5">
                  <Label>Companies <span className="text-destructive">*</span></Label>
                  <MultiSelectChips
                    options={COMPANIES}
                    value={form.companies}
                    onChange={(v) => setForm({ ...form, companies: v, locations: [] })}
                    placeholder="Select companies..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Departments <span className="text-destructive">*</span></Label>
                  <MultiSelectChips
                    options={DEPARTMENTS}
                    value={form.departments}
                    onChange={(v) => setForm({ ...form, departments: v })}
                    placeholder="Select departments..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Locations <span className="text-destructive">*</span></Label>
                  <MultiSelectChips
                    options={availableLocations}
                    value={form.locations}
                    onChange={(v) => setForm({ ...form, locations: v })}
                    placeholder={form.companies.length === 0 ? "Select companies first..." : "Select locations..."}
                    disabled={form.companies.length === 0}
                  />
                  {form.companies.length > 0 && (
                    <p className="text-xs text-muted-foreground">Showing locations for: {form.companies.join(", ")}</p>
                  )}
                </div>
              </div>
            )}

            {/* Status */}
            <div className="space-y-1.5">
              <Label>Account Status</Label>
              <Select value={form.active ? "active" : "disabled"} onValueChange={(v) => setForm({ ...form, active: v === "active" })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}