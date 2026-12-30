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

export default function Brand() {
  useDocumentTitle('Add Brand');
  const [brand, setBrand] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState<{ brand?: string; picture?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleReset = () => {
    setBrand('');
    setFile(null);
    setPreviewUrl('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { brand?: string; picture?: string } = {};
    if (!brand.trim()) nextErrors.brand = 'Brand name is required.';
    if (!file) nextErrors.picture = 'Please upload a brand logo.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const formData = new FormData();
    formData.append('brandname', brand.trim());
    formData.append('brandicon', file!);

    setSubmitting(true);
    const res = await postData('brands/submit_brand', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Brand added successfully!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to add brand.');
    }
  };

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title="Add New Brand"
        subtitle="Add a healthcare or wellness brand to the store."
        backTo="/admindashboard/displayallbrands"
      />
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="brand-name">Brand Name *</Label>
            <Input
              id="brand-name"
              placeholder="e.g. Himalaya"
              value={brand}
              error={Boolean(errors.brand)}
              onChange={(e) => {
                setBrand(e.target.value);
                setErrors((p) => ({ ...p, brand: undefined }));
              }}
            />
            {errors.brand && <p className="text-xs text-destructive">{errors.brand}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Brand Logo *</Label>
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
              Submit Brand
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
