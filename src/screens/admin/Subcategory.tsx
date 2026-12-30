import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Category } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Subcategory() {
  useDocumentTitle('Add Sub-category');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getData<Category[]>('category/display_all_category').then((res) => {
      if (res.ok && res.status && Array.isArray(res.data)) setCategories(res.data);
    });
  }, []);

  const handleReset = () => {
    setCategoryId('');
    setSubCategory('');
    setFile(null);
    setPreviewUrl('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!categoryId) next.categoryId = 'Please select a category.';
    if (!subCategory.trim()) next.subCategory = 'Sub-category name is required.';
    if (!file) next.picture = 'Please upload an icon.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const formData = new FormData();
    formData.append('categoryid', categoryId);
    formData.append('subcategoryname', subCategory.trim());
    formData.append('picture', file!);

    setSubmitting(true);
    const res = await postData('subcategory/submit_subcategory', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Sub-category created!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to create sub-category.');
    }
  };

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title="Add New Sub-category"
        subtitle="Nest specialized product groups inside a parent category."
        backTo="/admindashboard/displayallsubcategory"
      />
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label>Parent Category *</Label>
            <Select
              value={categoryId}
              onValueChange={(v) => {
                setCategoryId(v);
                setErrors((p) => ({ ...p, categoryId: '' }));
              }}
            >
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
            <Label htmlFor="sub-name">Sub-category Name *</Label>
            <Input
              id="sub-name"
              placeholder="e.g. Skin Care"
              value={subCategory}
              error={Boolean(errors.subCategory)}
              onChange={(e) => {
                setSubCategory(e.target.value);
                setErrors((p) => ({ ...p, subCategory: '' }));
              }}
            />
            {errors.subCategory && <p className="text-xs text-destructive">{errors.subCategory}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Icon *</Label>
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
              Submit Sub-category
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
