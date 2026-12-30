import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand } from '@/types';
import { AdminActionButton, AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import { SafeImage } from '@/components/common/SafeImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function DisplayAllBrands() {
  useDocumentTitle('Brands');
  const [rows, setRows] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Brand | null>(null);
  const [name, setName] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const res = await getData<Brand[]>('brands/display_all_brands');
    setLoading(false);
    if (res.ok && res.status && Array.isArray(res.data)) setRows(res.data);
    else if (!res.ok) toast.error(res.error || 'Failed to load brands.');
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openEdit = (row: Brand) => {
    setEditing(row);
    setName(row.brandname);
    setNewFile(null);
    setPreviewUrl(getImageUrl(row.brandicon));
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!name.trim()) {
      toast.error('Brand name is required.');
      return;
    }
    setSaving(true);
    const res = await postData('brands/edit_brand_data', {
      brandid: editing.brandid,
      brandname: name.trim(),
    });
    let picOk = true;
    if (newFile) {
      const fd = new FormData();
      fd.append('brandid', String(editing.brandid));
      fd.append('brandicon', newFile);
      const picRes = await postData('brands/edit_brand_icon', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update brand logo.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'Brand updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update brand.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('brands/delete_brand_data', {
      brandid: deleteTarget.brandid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Brand deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete brand.');
    }
  };

  const columns = useMemo<ColumnDef<Brand>[]>(
    () => [
      { key: 'brandid', header: 'ID', sortable: true, className: 'w-20 font-medium text-muted-foreground' },
      {
        key: 'brandicon',
        header: 'Logo',
        className: 'w-20',
        render: (row) => (
          <div className="h-11 w-11 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden">
            <SafeImage src={getImageUrl(row.brandicon)} alt={row.brandname} className="object-contain" />
          </div>
        ),
      },
      { key: 'brandname', header: 'Brand Name', sortable: true, className: 'font-semibold text-foreground' },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-28 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit brand">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete brand">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <AdminPageHeader
        title="Brands"
        subtitle="Manage healthcare and wellness brands available in your catalog."
        action={
          <AdminActionButton
            to="/admindashboard/brand"
            label="Add Brand"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.brandid}
        loading={loading}
        searchPlaceholder="Search brands..."
        emptyTitle="No brands found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Brand</DialogTitle>
            <DialogDescription>Update the brand name or replace its logo.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-brand-name">Brand Name</Label>
              <Input id="edit-brand-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Brand Logo</Label>
              <SingleImageUpload
                label="Replace Logo"
                previewUrl={previewUrl}
                onSelect={(f, url) => {
                  setNewFile(f);
                  setPreviewUrl(url);
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.brandname}"?`}
        description="This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
