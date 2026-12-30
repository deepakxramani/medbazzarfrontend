import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Category, SubCategory } from '@/types';
import { AdminActionButton, AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import { SafeImage } from '@/components/common/SafeImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function DisplayAllSubCategory() {
  useDocumentTitle('Sub-categories');
  const [rows, setRows] = useState<SubCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<SubCategory | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SubCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [subRes, catRes] = await Promise.all([
      getData<SubCategory[]>('subcategory/display_all_subcategory'),
      getData<Category[]>('category/display_all_category'),
    ]);
    setLoading(false);
    if (subRes.ok && subRes.status && Array.isArray(subRes.data)) setRows(subRes.data);
    else if (!subRes.ok) toast.error(subRes.error || 'Failed to load sub-categories.');
    if (catRes.ok && catRes.status && Array.isArray(catRes.data)) setCategories(catRes.data);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openEdit = (row: SubCategory) => {
    setEditing(row);
    setCategoryId(String(row.categoryid));
    setName(row.subcategoryname);
    setNewFile(null);
    setPreviewUrl(getImageUrl(row.picture));
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!categoryId || !name.trim()) {
      toast.error('Category and sub-category name are required.');
      return;
    }
    setSaving(true);
    const res = await postData('subcategory/edit_subcategory_data', {
      subcategoryid: editing.subcategoryid,
      categoryid: categoryId,
      subcategoryname: name.trim(),
    });
    let picOk = true;
    if (newFile) {
      const fd = new FormData();
      fd.append('subcategoryid', String(editing.subcategoryid));
      fd.append('picture', newFile);
      const picRes = await postData('subcategory/edit_subcategory_picture', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update icon.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'Sub-category updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update sub-category.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('subcategory/delete_subcategory_data', {
      subcategoryid: deleteTarget.subcategoryid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Sub-category deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete sub-category.');
    }
  };

  const columns = useMemo<ColumnDef<SubCategory>[]>(
    () => [
      { key: 'subcategoryid', header: 'ID', sortable: true, className: 'w-20 font-medium text-muted-foreground' },
      {
        key: 'picture',
        header: 'Icon',
        className: 'w-20',
        render: (row) => (
          <div className="h-11 w-11 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden">
            <SafeImage src={getImageUrl(row.picture)} alt={row.subcategoryname} className="object-contain" />
          </div>
        ),
      },
      { key: 'subcategoryname', header: 'Sub-category', sortable: true, className: 'font-semibold text-foreground' },
      { key: 'categoryname', header: 'Category', sortable: true, className: 'text-muted-foreground' },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-28 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit sub-category">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete sub-category">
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
        title="Sub-categories"
        subtitle="Manage sub-categories linked to parent categories."
        action={
          <AdminActionButton
            to="/admindashboard/subcategory"
            label="Add Sub-category"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.subcategoryid}
        loading={loading}
        searchPlaceholder="Search sub-categories..."
        emptyTitle="No sub-categories found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Sub-category</DialogTitle>
            <DialogDescription>Update category assignment, name, or icon.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Parent Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.categoryid} value={String(c.categoryid)}>
                      {c.categoryname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-sub-name">Sub-category Name</Label>
              <Input id="edit-sub-name" value={name} onChange={(e) => setName(e.target.value)} />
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
        title={`Delete "${deleteTarget?.subcategoryname}"?`}
        description="This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
