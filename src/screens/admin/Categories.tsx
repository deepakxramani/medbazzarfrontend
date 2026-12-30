import { useState, type FormEvent } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { postData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { SingleImageUpload } from '@/components/admin/ImageUpload';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function Categories() {
  useDocumentTitle('Add Category');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState<{ category?: string; picture?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleReset = () => {
    setCategory('');
    setFile(null);
    setPreviewUrl('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { category?: string; picture?: string } = {};
    if (!category.trim()) nextErrors.category = 'Category name is required.';
    if (!file) nextErrors.picture = 'Please upload a category icon.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const formData = new FormData();
    formData.append('categoryname', category.trim());
    formData.append('picture', file!);

    setSubmitting(true);
    const res = await postData('category/submit_category', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Category created successfully!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to create category.');
    }
  };

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title="Add New Category"
        subtitle="Create a top-level category for organizing products."
        backTo="/admindashboard/displayallcategory"
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name *</Label>
            <Input
              id="cat-name"
              placeholder="e.g. Personal Care"
              value={category}
              error={Boolean(errors.category)}
              onChange={(e) => {
                setCategory(e.target.value);
                setErrors((p) => ({ ...p, category: undefined }));
              }}
            />
            {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Category Icon *</Label>
            <SingleImageUpload
              previewUrl={previewUrl}
              error={errors.picture}
              onSelect={(f, url) => {
                setFile(f);
                setPreviewUrl(url);
                setErrors((p) => ({ ...p, picture: undefined }));
              }}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Category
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
