import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Category } from '@/types';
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

export default function DisplayAllCategory() {
  useDocumentTitle('Categories');
  const [rows, setRows] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const res = await getData<Category[]>('category/display_all_category');
    setLoading(false);
    if (res.ok && res.status && Array.isArray(res.data)) setRows(res.data);
    else if (!res.ok) toast.error(res.error || 'Failed to load categories.');
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openEdit = (row: Category) => {
    setEditing(row);
    setName(row.categoryname);
    setNewFile(null);
    setPreviewUrl(getImageUrl(row.picture));
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!name.trim()) {
      toast.error('Category name is required.');
      return;
    }
    setSaving(true);
    const res = await postData('category/edit_category_data', {
      categoryid: editing.categoryid,
      categoryname: name.trim(),
    });
    let picOk = true;
    if (newFile) {
      const fd = new FormData();
      fd.append('categoryid', String(editing.categoryid));
      fd.append('picture', newFile);
      const picRes = await postData('category/edit_category_picture', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update icon.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'Category updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update category.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('category/delete_category_data', {
      categoryid: deleteTarget.categoryid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Category deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete category.');
    }
  };

  const columns = useMemo<ColumnDef<Category>[]>(
    () => [
      { key: 'categoryid', header: 'ID', sortable: true, className: 'w-20 font-medium text-muted-foreground' },
      {
        key: 'picture',
        header: 'Icon',
        className: 'w-20',
        render: (row) => (
          <div className="h-11 w-11 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden">
            <SafeImage src={getImageUrl(row.picture)} alt={row.categoryname} className="object-contain" />
          </div>
        ),
      },
      { key: 'categoryname', header: 'Category Name', sortable: true, className: 'font-semibold text-foreground' },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-28 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit category">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete category">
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
        title="Categories"
        subtitle="Manage top-level product categories across your store."
        action={
          <AdminActionButton
            to="/admindashboard/category"
            label="Add Category"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.categoryid}
        loading={loading}
        searchPlaceholder="Search categories..."
        emptyTitle="No categories found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update the category name or replace its icon.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat-name">Category Name</Label>
              <Input id="edit-cat-name" value={name} onChange={(e) => setName(e.target.value)} />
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
        title={`Delete "${deleteTarget?.categoryname}"?`}
        description="Deleting a category may affect associated subcategories and products."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
