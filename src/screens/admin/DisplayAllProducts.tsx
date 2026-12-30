import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand, Category, Product, SubCategory } from '@/types';
import { AdminActionButton, AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import { SafeImage } from '@/components/common/SafeImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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

export default function DisplayAllProducts() {
  useDocumentTitle('Products');
  const [rows, setRows] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Product | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [subCategoryId, setSubCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [pRes, cRes, bRes] = await Promise.all([
      getData<Product[]>('products/display_all_products'),
      getData<Category[]>('category/display_all_category'),
      getData<Brand[]>('brands/display_all_brands'),
    ]);
    setLoading(false);
    if (pRes.ok && pRes.status && Array.isArray(pRes.data)) setRows(pRes.data);
    else if (!pRes.ok) toast.error(pRes.error || 'Failed to load products.');
    if (cRes.ok && cRes.status && Array.isArray(cRes.data)) setCategories(cRes.data);
    if (bRes.ok && bRes.status && Array.isArray(bRes.data)) setBrands(bRes.data);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const loadSubs = async (cid: string) => {
    const res = await postData<SubCategory[]>(
      'subcategory/fetch_all_subcategory_by_categoryid',
      { categoryid: cid },
    );
    if (res.ok && res.status && Array.isArray(res.data)) setSubCategories(res.data);
    else setSubCategories([]);
  };

  const openEdit = (row: Product) => {
    setEditing(row);
    const cid = String(row.categoryid);
    setCategoryId(cid);
    setSubCategoryId(String(row.subcategoryid));
    setBrandId(String(row.brandid));
    setProductName(row.productname);
    setDescription(row.description);
    setNewFile(null);
    setPreviewUrl(getImageUrl(row.picture));
    loadSubs(cid);
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!productName.trim() || !categoryId || !subCategoryId || !brandId) {
      toast.error('Please fill all required fields.');
      return;
    }
    setSaving(true);
    const res = await postData('products/edit_product_data', {
      productid: editing.productid,
      categoryid: categoryId,
      subcategoryid: subCategoryId,
      brandid: brandId,
      productname: productName.trim(),
      description: description.trim(),
    });
    let picOk = true;
    if (newFile) {
      const fd = new FormData();
      fd.append('productid', String(editing.productid));
      fd.append('picture', newFile);
      const picRes = await postData('products/edit_product_picture', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update image.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'Product updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update product.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('products/delete_product_data', {
      productid: deleteTarget.productid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Product deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete product.');
    }
  };

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      { key: 'productid', header: 'ID', sortable: true, className: 'w-16 font-medium text-muted-foreground' },
      {
        key: 'picture',
        header: 'Image',
        className: 'w-16',
        render: (row) => (
          <div className="h-11 w-11 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden">
            <SafeImage src={getImageUrl(row.picture)} alt={row.productname} className="object-contain" />
          </div>
        ),
      },
      { key: 'productname', header: 'Product', sortable: true, className: 'font-semibold text-foreground' },
      {
        key: 'taxonomy',
        header: 'Category / Sub',
        accessor: (r) => `${r.categoryname ?? ''} ${r.subcategoryname ?? ''}`,
        render: (r) => (
          <div className="text-xs">
            <p className="font-medium text-foreground">{r.categoryname}</p>
            <p className="text-muted-foreground">{r.subcategoryname}</p>
          </div>
        ),
      },
      { key: 'brandname', header: 'Brand', sortable: true, className: 'text-sm text-muted-foreground' },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-24 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit product">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete product">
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
        title="Products"
        subtitle="Manage base products across categories and brands."
        action={
          <AdminActionButton
            to="/admindashboard/products"
            label="Add Product"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.productid}
        loading={loading}
        searchPlaceholder="Search products..."
        emptyTitle="No products found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>Update product details, taxonomy, or image.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={categoryId}
                  onValueChange={(cid) => {
                    setCategoryId(cid);
                    setSubCategoryId('');
                    loadSubs(cid);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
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
                <Label>Sub-category</Label>
                <Select value={subCategoryId} onValueChange={setSubCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sub-category" />
                  </SelectTrigger>
                  <SelectContent>
                    {subCategories.map((s) => (
                      <SelectItem key={s.subcategoryid} value={String(s.subcategoryid)}>
                        {s.subcategoryname}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Brand</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b.brandid} value={String(b.brandid)}>
                        {b.brandname}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-name">Product Name</Label>
              <Input
                id="edit-prod-name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-desc">Description</Label>
              <Textarea
                id="edit-prod-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Image</Label>
              <SingleImageUpload
                label="Replace Image"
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
        title={`Delete "${deleteTarget?.productname}"?`}
        description="This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
