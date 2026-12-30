import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import { BANNER_TYPES } from '@/lib/constants';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { MultiImageUpload } from '@/components/admin/ImageUpload';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Banners() {
  useDocumentTitle('Upload Banners');
  const [bannerType, setBannerType] = useState('');
  const [brandId, setBrandId] = useState('0');
  const [brands, setBrands] = useState<Brand[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getData<Brand[]>('brands/display_all_brands').then((res) => {
      if (res.ok && res.status && Array.isArray(res.data)) setBrands(res.data);
    });
  }, []);

  const handleReset = () => {
    setBannerType('');
    setBrandId('0');
    setFiles([]);
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!bannerType) next.bannerType = 'Please select a banner type.';
    if (bannerType === 'Brand' && (!brandId || brandId === '0')) {
      next.brandId = 'Please select a brand for brand banners.';
    }
    if (files.length < 5) next.picture = 'Please upload at least 5 banner images.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const formData = new FormData();
    formData.append('bannertype', bannerType);
    formData.append('brandid', bannerType === 'Brand' ? brandId : '0');
    files.forEach((f, i) => formData.append(`picture${i}`, f));

    setSubmitting(true);
    const res = await postData('banner/submit_banner_details', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Banners uploaded successfully!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to upload banners.');
    }
  };

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title="Upload Promotional Banners"
        subtitle="Add homepage hero banners or brand-specific promotional slides."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Banner Type *</Label>
              <Select
                value={bannerType}
                onValueChange={(v) => {
                  setBannerType(v);
                  if (v !== 'Brand') setBrandId('0');
                  setErrors((p) => ({ ...p, bannerType: '' }));
                }}
              >
                <SelectTrigger error={Boolean(errors.bannerType)}>
                  <SelectValue placeholder="Select banner type" />
                </SelectTrigger>
                <SelectContent>
                  {BANNER_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.bannerType && <p className="text-xs text-destructive">{errors.bannerType}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Brand</Label>
              <Select
                value={brandId}
                disabled={bannerType !== 'Brand'}
                onValueChange={(v) => {
                  setBrandId(v);
                  setErrors((p) => ({ ...p, brandId: '' }));
                }}
              >
                <SelectTrigger error={Boolean(errors.brandId)}>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">None</SelectItem>
                  {bannerType === 'Brand' &&
                    brands.map((b) => (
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
            <Label>Banner Images * (minimum 5)</Label>
            <MultiImageUpload
              files={files}
              onChange={(next) => {
                setFiles(next);
                setErrors((p) => ({ ...p, picture: '' }));
              }}
              minCount={5}
              error={errors.picture}
              label="Select Banner Images"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Upload Banners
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
