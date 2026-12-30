import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Concern } from '@/types';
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

export default function DisplayAllConcerns() {
  useDocumentTitle('Health Concerns');
  const [rows, setRows] = useState<Concern[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Concern | null>(null);
  const [name, setName] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Concern | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const res = await getData<Concern[]>('concern/display_all_concerns');
    setLoading(false);
    if (res.ok && res.status && Array.isArray(res.data)) setRows(res.data);
    else if (!res.ok) toast.error(res.error || 'Failed to load concerns.');
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openEdit = (row: Concern) => {
    setEditing(row);
    setName(row.concernname);
    setNewFile(null);
    setPreviewUrl(getImageUrl(row.picture));
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!name.trim()) {
      toast.error('Concern name is required.');
      return;
    }
    setSaving(true);
    const res = await postData('concern/edit_concern_data', {
      concernid: editing.concernid,
      concernname: name.trim(),
    });
    let picOk = true;
    if (newFile) {
      const fd = new FormData();
      fd.append('concernid', String(editing.concernid));
      fd.append('picture', newFile);
      const picRes = await postData('concern/edit_concern_picture', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update icon.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'Concern updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update concern.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('concern/delete_concern_data', {
      concernid: deleteTarget.concernid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Concern deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete concern.');
    }
  };

  const columns = useMemo<ColumnDef<Concern>[]>(
    () => [
      { key: 'concernid', header: 'ID', sortable: true, className: 'w-20 font-medium text-muted-foreground' },
      {
        key: 'picture',
        header: 'Icon',
        className: 'w-20',
        render: (row) => (
          <div className="h-11 w-11 rounded-full border border-border bg-teal-50 p-1 overflow-hidden">
            <SafeImage src={getImageUrl(row.picture)} alt={row.concernname} className="object-contain" />
          </div>
        ),
      },
      { key: 'concernname', header: 'Concern Name', sortable: true, className: 'font-semibold text-foreground' },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-28 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit concern">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete concern">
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
        title="Health Concerns"
        subtitle="Manage concern tags shown on the storefront and filter page."
        action={
          <AdminActionButton
            to="/admindashboard/concerns"
            label="Add Concern"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.concernid}
        loading={loading}
        searchPlaceholder="Search concerns..."
        emptyTitle="No concerns found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Health Concern</DialogTitle>
            <DialogDescription>Update the concern name or replace its icon.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-concern-name">Concern Name</Label>
              <Input id="edit-concern-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Icon</Label>
              <SingleImageUpload
                label="Replace Icon"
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
        title={`Delete "${deleteTarget?.concernname}"?`}
        description="This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
