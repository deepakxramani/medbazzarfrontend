import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand, Category, SubCategory } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Products() {
  useDocumentTitle('Add Product');
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [categoryId, setCategoryId] = useState('');
  const [subCategoryId, setSubCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getData<Category[]>('category/display_all_category'),
      getData<Brand[]>('brands/display_all_brands'),
    ]).then(([catRes, brandRes]) => {
      if (catRes.ok && catRes.status && Array.isArray(catRes.data)) setCategories(catRes.data);
      if (brandRes.ok && brandRes.status && Array.isArray(brandRes.data)) setBrands(brandRes.data);
    });
  }, []);

  const handleCategoryChange = async (cid: string) => {
    setCategoryId(cid);
    setSubCategoryId('');
    setErrors((p) => ({ ...p, categoryId: '' }));
    const res = await postData<SubCategory[]>(
      'subcategory/fetch_all_subcategory_by_categoryid',
      { categoryid: cid },
    );
    if (res.ok && res.status && Array.isArray(res.data)) setSubCategories(res.data);
    else setSubCategories([]);
  };

  const handleReset = () => {
    setCategoryId('');
    setSubCategoryId('');
    setSubCategories([]);
    setBrandId('');
    setProductName('');
    setDescription('');
    setFile(null);
    setPreviewUrl('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!categoryId) next.categoryId = 'Select a category.';
    if (!subCategoryId) next.subCategoryId = 'Select a sub-category.';
    if (!brandId) next.brandId = 'Select a brand.';
    if (!productName.trim()) next.productName = 'Product name is required.';
    if (!description.trim()) next.description = 'Description is required.';
    if (!file) next.picture = 'Please upload a product image.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const formData = new FormData();
    formData.append('categoryid', categoryId);
    formData.append('subcategoryid', subCategoryId);
    formData.append('brandid', brandId);
    formData.append('productname', productName.trim());
    formData.append('description', description.trim());
    formData.append('picture', file!);

    setSubmitting(true);
    const res = await postData('products/submit_product', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Product created!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to create product.');
    }
  };

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title="Add New Product"
        subtitle="Define a base product before adding variants and pricing."
        backTo="/admindashboard/displayallproducts"
      />
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={categoryId} onValueChange={handleCategoryChange}>
                <SelectTrigger error={Boolean(errors.categoryId)}>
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
              {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Sub-category *</Label>
              <Select
                value={subCategoryId}
                disabled={!categoryId}
                onValueChange={(v) => {
                  setSubCategoryId(v);
                  setErrors((p) => ({ ...p, subCategoryId: '' }));
                }}
              >
                <SelectTrigger error={Boolean(errors.subCategoryId)}>
                  <SelectValue placeholder={categoryId ? 'Select sub-category' : 'Choose category first'} />
                </SelectTrigger>
                <SelectContent>
                  {subCategories.map((s) => (
                    <SelectItem key={s.subcategoryid} value={String(s.subcategoryid)}>
                      {s.subcategoryname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.subCategoryId && <p className="text-xs text-destructive">{errors.subCategoryId}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Brand *</Label>
              <Select
                value={brandId}
                onValueChange={(v) => {
                  setBrandId(v);
                  setErrors((p) => ({ ...p, brandId: '' }));
                }}
              >
                <SelectTrigger error={Boolean(errors.brandId)}>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((b) => (
                    <SelectItem key={b.brandid} value={String(b.brandid)}>
                      {b.brandname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.brandId && <p className="text-xs text-destructive">{errors.brandId}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-name">Product Name *</Label>
            <Input
              id="prod-name"
              placeholder="e.g. Purifying Neem Face Wash"
              value={productName}
              error={Boolean(errors.productName)}
              onChange={(e) => {
                setProductName(e.target.value);
                setErrors((p) => ({ ...p, productName: '' }));
              }}
            />
            {errors.productName && <p className="text-xs text-destructive">{errors.productName}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-desc">Short Description *</Label>
            <Textarea
              id="prod-desc"
              placeholder="Brief overview of the product..."
              value={description}
              error={Boolean(errors.description)}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((p) => ({ ...p, description: '' }));
              }}
            />
            {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Product Image *</Label>
            <SingleImageUpload
              previewUrl={previewUrl}
              error={errors.picture}
              onSelect={(f, url) => {
                setFile(f);
                setPreviewUrl(url);
                setErrors((p) => ({ ...p, picture: '' }));
              }}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Product
            </Button>
            <Button type="button" variant="outline" onClick={handleReset} disabled={submitting}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
