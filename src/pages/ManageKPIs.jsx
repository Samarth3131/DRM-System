import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import OrgFilters from "../components/shared/OrgFilters";
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";

export default function ManageKPIs() {
  const [filterCompany, setFilterCompany] = useState(COMPANIES[0]);
  const [filterDept, setFilterDept] = useState(DEPARTMENTS[0]);
  const [filterLocation, setFilterLocation] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editingKpi, setEditingKpi] = useState(null);
  const [form, setForm] = useState({ name: "", weightage: "", company: COMPANIES[0], department: DEPARTMENTS[0], location: "" });

  const queryClient = useQueryClient();

  const { data: locations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: () => base44.entities.Location.list("name", 500),
  });

  const { data: allKpis = [] } = useQuery({
    queryKey: ["kpis"],
    queryFn: () => base44.entities.KPI.list("sort_order", 500),
  });

  // KPIs for current filter
  const kpis = allKpis.filter(
    (k) => k.company === filterCompany && k.department === filterDept && (!filterLocation || k.location === filterLocation)
  );

  const totalWeightage = kpis.reduce((sum, k) => sum + (k.weightage || 0), 0);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.KPI.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["kpis"] }); closeDialog(); toast.success("KPI created"); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.KPI.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["kpis"] }); closeDialog(); toast.success("KPI updated"); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KPI.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["kpis"] }); setDeleteId(null); toast.success("KPI deleted"); },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingKpi(null);
    setForm({ name: "", weightage: "", company: filterCompany, department: filterDept, location: filterLocation });
  };

  const openAdd = () => {
    setEditingKpi(null);
    setForm({ name: "", weightage: "", company: filterCompany, department: filterDept, location: filterLocation });
    setDialogOpen(true);
  };

  const openEdit = (kpi) => {
    setEditingKpi(kpi);
    setForm({ name: kpi.name, weightage: String(kpi.weightage), company: kpi.company, department: kpi.department, location: kpi.location });
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const weightage = Number(form.weightage);
    if (!form.name.trim() || isNaN(weightage) || weightage <= 0) { toast.error("Enter valid KPI name and weightage"); return; }
    if (!form.company || !form.department || !form.location) { toast.error("Select company, department, and location"); return; }

    // Check total weightage for that combination
    const siblings = allKpis.filter(
      (k) => k.company === form.company && k.department === form.department && k.location === form.location && k.id !== editingKpi?.id
    );
    const siblingTotal = siblings.reduce((s, k) => s + (k.weightage || 0), 0);
    if (siblingTotal + weightage > 100) {
      toast.error(`Weightage exceeds 100 for this combination. Available: ${100 - siblingTotal}`);
      return;
    }

    const data = { name: form.name.trim(), weightage, company: form.company, department: form.department, location: form.location, sort_order: editingKpi ? editingKpi.sort_order : (kpis.length + 1) };
    if (editingKpi) updateMutation.mutate({ id: editingKpi.id, data });
    else createMutation.mutate(data);
  };

  const formLocations = locations.filter((l) => l.company === form.company);

  // Auto-set default location on filter change
  React.useEffect(() => {
    const locs = locations.filter((l) => l.company === filterCompany);
    if (locs.length > 0 && !locs.find((l) => l.name === filterLocation)) setFilterLocation(locs[0].name);
  }, [filterCompany, locations]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Manage KPIs</h2>
          <p className="text-sm text-muted-foreground mt-1">Add, edit, or remove KPIs per company / department / location</p>
        </div>
        <Button onClick={openAdd} className="gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add KPI
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-card rounded-xl border border-border p-3">
        <span className="text-xs font-semibold text-muted-foreground mr-1">Filter:</span>
        <OrgFilters
          company={filterCompany} department={filterDept} location={filterLocation} locations={locations}
          onCompany={(v) => { setFilterCompany(v); setFilterLocation(""); }}
          onDepartment={setFilterDept} onLocation={setFilterLocation}
        />
        <span className="ml-auto text-sm text-muted-foreground">
          Total Wt: <span className={totalWeightage > 100 ? "text-destructive font-bold" : "font-semibold text-foreground"}>{totalWeightage}/100</span>
        </span>
      </div>

      {totalWeightage > 100 && (
        <div className="flex items-center gap-2 bg-destructive/10 text-destructive p-3 rounded-lg border border-destructive/20">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p className="text-sm font-medium">Total weightage exceeds 100%. Please adjust KPIs.</p>
        </div>
      )}

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/5 hover:bg-primary/5">
              <TableHead className="w-14 text-center font-bold text-xs">Sr No</TableHead>
              <TableHead className="font-bold text-xs">KPI Name</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Weightage</TableHead>
              <TableHead className="text-center font-bold text-xs w-28">Location</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kpis.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No KPIs found. Click "Add KPI" to get started.
                </TableCell>
              </TableRow>
            ) : (
              kpis.map((kpi, index) => (
                <TableRow key={kpi.id} className="hover:bg-muted/30">
                  <TableCell className="text-center font-medium text-sm">{index + 1}</TableCell>
                  <TableCell className="font-medium text-sm">{kpi.name}</TableCell>
                  <TableCell className="text-center font-semibold text-sm">{kpi.weightage}</TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">{kpi.location}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(kpi)}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(kpi.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
            {kpis.length > 0 && (
              <TableRow className="bg-primary/5 hover:bg-primary/5 border-t-2 border-primary/20">
                <TableCell colSpan={2} className="text-right font-bold">Total</TableCell>
                <TableCell className="text-center font-bold">{totalWeightage}</TableCell>
                <TableCell /><TableCell />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingKpi ? "Edit KPI" : "Add New KPI"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Company</Label>
                <Select value={form.company} onValueChange={(v) => setForm({ ...form, company: v, location: "" })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Select value={form.location} onValueChange={(v) => setForm({ ...form, location: v })} disabled={formLocations.length === 0}>
                <SelectTrigger className="h-9"><SelectValue placeholder={formLocations.length === 0 ? "Add locations first" : "Select location"} /></SelectTrigger>
                <SelectContent>{formLocations.map((l) => <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name">KPI Name</Label>
              <Input id="name" placeholder="e.g., Customer Satisfaction Index" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="weightage">Weightage (%)</Label>
              <Input id="weightage" type="number" min="1" max="100" placeholder="e.g., 15" value={form.weightage} onChange={(e) => setForm({ ...form, weightage: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingKpi ? "Save Changes" : "Add KPI"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete KPI?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this KPI and cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}