import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import {
  OFFER_TYPES,
  PACKAGING_TYPES,
  PRODUCT_TYPES,
  WEIGHT_TYPES,
} from '@/lib/constants';
import { formatCurrency, formatWeight, getImageUrl } from '@/lib/utils';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand, Category, Product, ProductDetail, SubCategory } from '@/types';
import { AdminActionButton, AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { MultiImageUpload } from '@/components/admin/ImageUpload';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import { SafeImage } from '@/components/common/SafeImage';
import { Badge } from '@/components/ui/badge';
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

export default function DisplayAllProductDetails() {
  useDocumentTitle('Product Details (SKUs)');
  const [rows, setRows] = useState<ProductDetail[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<ProductDetail | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [subCategoryId, setSubCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [productId, setProductId] = useState('');
  const [productSubName, setProductSubName] = useState('');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');
  const [weightType, setWeightType] = useState('');
  const [type, setType] = useState('');
  const [packaging, setPackaging] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerType, setOfferType] = useState('');
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProductDetail | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [pdRes, cRes] = await Promise.all([
      getData<ProductDetail[]>('productdetails/display_all_product_details'),
      getData<Category[]>('category/display_all_category'),
    ]);
    setLoading(false);
    if (pdRes.ok && pdRes.status && Array.isArray(pdRes.data)) setRows(pdRes.data);
    else if (!pdRes.ok) toast.error(pdRes.error || 'Failed to load product details.');
    if (cRes.ok && cRes.status && Array.isArray(cRes.data)) setCategories(cRes.data);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const loadSubs = async (cid: string) => {
    const res = await postData<SubCategory[]>(
      'subcategory/fetch_all_subcategory_by_categoryid',
      { categoryid: cid },
    );
    setSubCategories(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const loadBrands = async (sid: string) => {
    const res = await postData<Brand[]>('brands/fetch_all_brands_by_subcategoryid', {
      subcategoryid: sid,
    });
    setBrands(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const loadProducts = async (bid: string) => {
    const res = await postData<Product[]>('products/fetch_all_products_by_brandid', {
      brandid: bid,
    });
    setProducts(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const openEdit = (row: ProductDetail) => {
    setEditing(row);
    const cid = String(row.categoryid ?? '');
    const sid = String(row.subcategoryid ?? '');
    const bid = String(row.brandid ?? '');
    setCategoryId(cid);
    setSubCategoryId(sid);
    setBrandId(bid);
    setProductId(String(row.productid ?? ''));
    setProductSubName(row.productsubname || '');
    setDescription(row.description || '');
    setWeight(String(row.weight ?? ''));
    setWeightType(row.weighttype || '');
    setType(row.type || '');
    setPackaging(row.packaging || '');
    setQty(String(row.qty ?? ''));
    setPrice(String(row.price ?? ''));
    setOfferPrice(String(row.offerprice ?? ''));
    setOfferType(row.offertype || '');
    setNewFiles([]);
    if (cid) loadSubs(cid);
    if (sid) loadBrands(sid);
    if (bid) loadProducts(bid);
  };

  const handleSave = async () => {
    if (!editing) return;
    const pNum = Number(price);
    const oNum = Number(offerPrice || 0);
    if (!productSubName.trim() || !Number.isFinite(pNum) || pNum <= 0) {
      toast.error('Enter a valid sub-name and MRP.');
      return;
    }
    if (oNum < 0 || oNum > pNum) {
      toast.error('Offer price must be between 0 and MRP.');
      return;
    }

    setSaving(true);
    const res = await postData('productdetails/edit_product_details_data', {
      productdetailid: editing.productdetailid,
      categoryid: categoryId,
      subcategoryid: subCategoryId,
      brandid: brandId,
      productid: productId,
      productsubname: productSubName.trim(),
      description,
      weight,
      weighttype: weightType,
      type,
      packaging,
      qty,
      price: pNum,
      offerprice: oNum,
      offertype: offerType,
    });
    let picOk = true;
    if (newFiles.length > 0) {
      const fd = new FormData();
      fd.append('productdetailid', String(editing.productdetailid));
      newFiles.forEach((f) => fd.append('picture', f));
      const picRes = await postData('productdetails/edit_product_picture', fd);
      picOk = picRes.ok && picRes.status;
      if (!picOk) toast.error(picRes.message || 'Failed to update images.');
    }
    setSaving(false);

    if (res.ok && res.status) {
      if (picOk) toast.success(res.message || 'SKU updated!');
      setEditing(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to update SKU.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await postData('productdetails/delete_product_details_data', {
      productdetailid: deleteTarget.productdetailid,
    });
    setDeleting(false);
    if (res.ok && res.status) {
      toast.success('Product SKU deleted');
      setDeleteTarget(null);
      fetchAll();
    } else {
      toast.error(res.message || 'Failed to delete SKU.');
    }
  };

  const columns = useMemo<ColumnDef<ProductDetail>[]>(
    () => [
      { key: 'productdetailid', header: 'ID', sortable: true, className: 'w-14 text-muted-foreground' },
      {
        key: 'picture',
        header: 'Image',
        className: 'w-16',
        render: (row) => (
          <div className="h-11 w-11 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden">
            <SafeImage
              src={getImageUrl(row.picture)}
              alt={row.productsubname || row.productname}
              className="object-contain"
            />
          </div>
        ),
      },
      {
        key: 'productname',
        header: 'Product / Variant',
        sortable: true,
        accessor: (r) => `${r.brandname ?? ''} ${r.productname} ${r.productsubname ?? ''}`,
        render: (r) => (
          <div className="min-w-[160px]">
            <p className="text-[11px] font-semibold uppercase text-primary">{r.brandname}</p>
            <p className="font-semibold text-foreground text-sm line-clamp-1">{r.productname}</p>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {[r.productsubname, formatWeight(r.weight, r.weighttype)].filter(Boolean).join(' • ')}
            </p>
          </div>
        ),
      },
      {
        key: 'categoryname',
        header: 'Category',
        sortable: true,
        render: (r) => (
          <div className="text-xs">
            <p className="font-medium text-foreground">{r.categoryname}</p>
            <p className="text-muted-foreground">{r.subcategoryname}</p>
          </div>
        ),
      },
      {
        key: 'price',
        header: 'Pricing',
        sortable: true,
        accessor: (r) => Number(r.offerprice) || Number(r.price),
        render: (r) => (
          <div className="text-xs">
            <p className="font-bold text-foreground">
              {formatCurrency(Number(r.offerprice) > 0 ? r.offerprice : r.price)}
            </p>
            {Number(r.offerprice) > 0 && (
              <p className="text-muted-foreground line-through">{formatCurrency(r.price)}</p>
            )}
          </div>
        ),
      },
      {
        key: 'offertype',
        header: 'Offer',
        render: (r) =>
          r.offertype ? <Badge variant="warning">{r.offertype}</Badge> : <span className="text-xs text-muted-foreground">—</span>,
      },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-24 text-right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label="Edit SKU">
              <Pencil className="h-4 w-4 text-primary" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label="Delete SKU">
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
        title="Product Details (SKUs)"
        subtitle="Manage variant pricing, stock quantities, offers, and imagery."
        action={
          <AdminActionButton
            to="/admindashboard/productdetails"
            label="Add Product Details"
            icon={<Plus className="h-4 w-4" />}
          />
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.productdetailid}
        loading={loading}
        searchPlaceholder="Search SKUs by name, brand, category..."
        emptyTitle="No product SKUs found"
      />

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Product SKU</DialogTitle>
            <DialogDescription>Update pricing, stock, variant info, or replace photos.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={categoryId}
                  onValueChange={(cid) => {
                    setCategoryId(cid);
                    setSubCategoryId('');
                    loadSubs(cid);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.categoryid} value={String(c.categoryid)}>{c.categoryname}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Sub-category</Label>
                <Select
                  value={subCategoryId}
                  onValueChange={(sid) => {
                    setSubCategoryId(sid);
                    setBrandId('');
                    loadBrands(sid);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Sub-category" /></SelectTrigger>
                  <SelectContent>
                    {subCategories.map((s) => (
                      <SelectItem key={s.subcategoryid} value={String(s.subcategoryid)}>{s.subcategoryname}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Brand</Label>
                <Select
                  value={brandId}
                  onValueChange={(bid) => {
                    setBrandId(bid);
                    setProductId('');
                    loadProducts(bid);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b.brandid} value={String(b.brandid)}>{b.brandname}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Product</Label>
                <Select value={productId} onValueChange={setProductId}>
                  <SelectTrigger><SelectValue placeholder="Product" /></SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.productid} value={String(p.productid)}>{p.productname}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Sub-name / Variant</Label>
                <Input value={productSubName} onChange={(e) => setProductSubName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Short Summary</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label>Weight</Label>
                <Input value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Unit</Label>
                <Select value={weightType} onValueChange={setWeightType}>
                  <SelectTrigger><SelectValue placeholder="Unit" /></SelectTrigger>
                  <SelectContent>
                    {WEIGHT_TYPES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    {PRODUCT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Packaging</Label>
                <Select value={packaging} onValueChange={setPackaging}>
                  <SelectTrigger><SelectValue placeholder="Packaging" /></SelectTrigger>
                  <SelectContent>
                    {PACKAGING_TYPES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label>Stock Qty</Label>
                <Input type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>MRP (₹)</Label>
                <Input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Offer Price (₹)</Label>
                <Input type="number" min={0} step="0.01" value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Offer Type</Label>
                <Select value={offerType} onValueChange={setOfferType}>
                  <SelectTrigger><SelectValue placeholder="Offer" /></SelectTrigger>
                  <SelectContent>
                    {OFFER_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>Replace Images (optional)</Label>
              <MultiImageUpload
                files={newFiles}
                onChange={setNewFiles}
                label="Upload New Images"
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
        title={`Delete "${deleteTarget?.productname}" SKU?`}
        description="This action cannot be undone."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
