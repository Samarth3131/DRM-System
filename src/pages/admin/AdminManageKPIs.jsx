import React, { useState } from "react";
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
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";

export default function AdminManageKPIs() {
  const [filterCompany, setFilterCompany] = useState(COMPANIES[0]);
  const [filterDept, setFilterDept] = useState(DEPARTMENTS[0]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editingKpi, setEditingKpi] = useState(null);
  const [form, setForm] = useState({ name: "", weightage: "", company: COMPANIES[0], department: DEPARTMENTS[0] });

  const queryClient = useQueryClient();

  const { data: allKpis = [] } = useQuery({
    queryKey: ["kpis"],
    queryFn: () => base44.entities.KPI.list("sort_order", 500),
  });

  const kpis = allKpis.filter((k) => k.company === filterCompany && k.department === filterDept);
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
    setDialogOpen(false); setEditingKpi(null);
    setForm({ name: "", weightage: "", company: filterCompany, department: filterDept });
  };
  const openAdd = () => { setEditingKpi(null); setForm({ name: "", weightage: "", company: filterCompany, department: filterDept }); setDialogOpen(true); };
  const openEdit = (kpi) => { setEditingKpi(kpi); setForm({ name: kpi.name, weightage: String(kpi.weightage), company: kpi.company, department: kpi.department }); setDialogOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const weightage = Number(form.weightage);
    if (!form.name.trim() || isNaN(weightage) || weightage <= 0) { toast.error("Enter valid name and weightage"); return; }
    const siblings = allKpis.filter((k) => k.company === form.company && k.department === form.department && k.id !== editingKpi?.id);
    const sibTotal = siblings.reduce((s, k) => s + (k.weightage || 0), 0);
    if (sibTotal + weightage > 100) { toast.error(`Exceeds 100%. Available: ${100 - sibTotal}`); return; }
    const data = { name: form.name.trim(), weightage, company: form.company, department: form.department, sort_order: editingKpi ? editingKpi.sort_order : kpis.length + 1 };
    if (editingKpi) updateMutation.mutate({ id: editingKpi.id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Manage KPIs</h2>
          <p className="text-sm text-muted-foreground mt-1">KPIs apply to all locations under the selected company & DRM</p>
        </div>
        <Button onClick={openAdd} className="gap-2 self-start"><Plus className="w-4 h-4" /> Add KPI</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-card rounded-xl border border-border p-3">
        <span className="text-xs font-semibold text-muted-foreground">Filter:</span>
        <Select value={filterCompany} onValueChange={setFilterCompany}>
          <SelectTrigger className="w-[160px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterDept} onValueChange={setFilterDept}>
          <SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
        </Select>
        <span className="ml-auto text-sm text-muted-foreground">Total: <span className={totalWeightage > 100 ? "text-destructive font-bold" : "font-semibold text-foreground"}>{totalWeightage}/100</span></span>
      </div>

      {totalWeightage > 100 && (
        <div className="flex items-center gap-2 bg-destructive/10 text-destructive p-3 rounded-lg border border-destructive/20">
          <AlertCircle className="w-4 h-4" /><p className="text-sm font-medium">Total weightage exceeds 100%. Please adjust.</p>
        </div>
      )}

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/5 hover:bg-primary/5">
              <TableHead className="w-12 text-center font-bold text-xs">Sr</TableHead>
              <TableHead className="font-bold text-xs">KPI Name</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Weightage</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kpis.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground">No KPIs. Click "Add KPI" to create one.</TableCell></TableRow>
            ) : (
              kpis.map((kpi, i) => (
                <TableRow key={kpi.id} className="hover:bg-muted/30">
                  <TableCell className="text-center text-sm">{i + 1}</TableCell>
                  <TableCell className="font-medium text-sm">{kpi.name}</TableCell>
                  <TableCell className="text-center font-semibold text-sm">{kpi.weightage}</TableCell>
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
                <TableCell />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingKpi ? "Edit KPI" : "Add KPI"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Company</Label>
                <Select value={form.company} onValueChange={(v) => setForm({ ...form, company: v })}>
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
              <Label>KPI Name</Label>
              <Input placeholder="e.g., Customer Satisfaction" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Weightage (%)</Label>
              <Input type="number" min="1" max="100" placeholder="e.g., 15" value={form.weightage} onChange={(e) => setForm({ ...form, weightage: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{editingKpi ? "Save" : "Add KPI"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete KPI?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}