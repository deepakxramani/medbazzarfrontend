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

export default function Concern() {
  useDocumentTitle('Add Health Concern');
  const [concern, setConcern] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState<{ concern?: string; picture?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleReset = () => {
    setConcern('');
    setFile(null);
    setPreviewUrl('');
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { concern?: string; picture?: string } = {};
    if (!concern.trim()) nextErrors.concern = 'Concern name is required.';
    if (!file) nextErrors.picture = 'Please upload an icon.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const formData = new FormData();
    formData.append('concernname', concern.trim());
    formData.append('picture', file!);

    setSubmitting(true);
    const res = await postData('concern/submit_concern_details', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Concern added successfully!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to add concern.');
    }
  };

  return (
    <div className="max-w-2xl">
      <AdminPageHeader
        title="Add New Health Concern"
        subtitle="Help shoppers find products tailored to specific health needs."
        backTo="/admindashboard/displayallconcerns"
      />
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="concern-name">Concern Name *</Label>
            <Input
              id="concern-name"
              placeholder="e.g. Immunity Care"
              value={concern}
              error={Boolean(errors.concern)}
              onChange={(e) => {
                setConcern(e.target.value);
                setErrors((p) => ({ ...p, concern: undefined }));
              }}
            />
            {errors.concern && <p className="text-xs text-destructive">{errors.concern}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Concern Icon *</Label>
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
              Submit Concern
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
