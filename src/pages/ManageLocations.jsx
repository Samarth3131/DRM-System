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
import { Plus, Pencil, Trash2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { COMPANIES } from "@/lib/constants";

export default function ManageLocations() {
  const [filterCompany, setFilterCompany] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editingLocation, setEditingLocation] = useState(null);
  const [form, setForm] = useState({ name: "", company: COMPANIES[0] });

  const queryClient = useQueryClient();

  const { data: allLocations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: () => base44.entities.Location.list("name", 500),
  });

  const locations = filterCompany === "all" ? allLocations : allLocations.filter((l) => l.company === filterCompany);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Location.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["locations"] }); closeDialog(); toast.success("Location added"); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Location.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["locations"] }); closeDialog(); toast.success("Location updated"); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Location.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["locations"] }); setDeleteId(null); toast.success("Location deleted"); },
  });

  const closeDialog = () => { setDialogOpen(false); setEditingLocation(null); setForm({ name: "", company: COMPANIES[0] }); };

  const openAdd = () => { setEditingLocation(null); setForm({ name: "", company: filterCompany !== "all" ? filterCompany : COMPANIES[0] }); setDialogOpen(true); };

  const openEdit = (loc) => { setEditingLocation(loc); setForm({ name: loc.name, company: loc.company }); setDialogOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Enter a location name"); return; }
    const data = { name: form.name.trim(), company: form.company };
    if (editingLocation) updateMutation.mutate({ id: editingLocation.id, data });
    else createMutation.mutate(data);
  };

  // Group by company for display
  const grouped = COMPANIES.reduce((acc, c) => {
    const locs = locations.filter((l) => l.company === c);
    if (locs.length > 0) acc[c] = locs;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Manage Locations</h2>
          <p className="text-sm text-muted-foreground mt-1">Add, edit, or remove locations for each company</p>
        </div>
        <Button onClick={openAdd} className="gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Location
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 bg-card rounded-xl border border-border p-3">
        <span className="text-xs font-semibold text-muted-foreground">Filter by company:</span>
        <Select value={filterCompany} onValueChange={setFilterCompany}>
          <SelectTrigger className="w-[180px] h-9 text-sm bg-background"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Companies</SelectItem>
            {COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="ml-auto text-xs text-muted-foreground">{locations.length} location{locations.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Grouped by company */}
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
          No locations found. Click "Add Location" to get started.
        </div>
      ) : (
        Object.entries(grouped).map(([companyName, locs]) => (
          <div key={companyName} className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 bg-primary/5 px-4 py-2.5 border-b border-border">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-semibold text-sm">{companyName}</span>
              <span className="ml-auto text-xs text-muted-foreground">{locs.length} location{locs.length !== 1 ? "s" : ""}</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14 text-center font-bold text-xs">Sr No</TableHead>
                  <TableHead className="font-bold text-xs">Location Name</TableHead>
                  <TableHead className="text-center font-bold text-xs w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locs.map((loc, index) => (
                  <TableRow key={loc.id} className="hover:bg-muted/30">
                    <TableCell className="text-center text-sm text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="font-medium text-sm">{loc.name}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(loc)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(loc.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingLocation ? "Edit Location" : "Add New Location"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Select value={form.company} onValueChange={(v) => setForm({ ...form, company: v })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>{COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="loc-name">Location Name</Label>
              <Input id="loc-name" placeholder="e.g., Mumbai Central" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingLocation ? "Save Changes" : "Add Location"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Location?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this location. KPIs linked to it will still exist but may need reassignment.</AlertDialogDescription>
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