import { useEffect, useRef, type ChangeEvent } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { validateImageFile, cn } from '@/lib/utils';

interface SingleImageUploadProps {
  previewUrl: string;
  onSelect: (file: File, previewUrl: string) => void;
  error?: string | null;
  label?: string;
  className?: string;
}

export function SingleImageUpload({
  previewUrl,
  onSelect,
  error,
  label = 'Upload Image',
  className,
}: SingleImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const blobRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    };
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    const url = URL.createObjectURL(file);
    blobRef.current = url;
    onSelect(file, url);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 shrink-0 rounded-xl border border-border bg-slate-50 overflow-hidden flex items-center justify-center">
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="h-full w-full object-contain p-1" />
          ) : (
            <ImageIcon className="h-6 w-6 text-slate-300" />
          )}
        </div>

        <div className="flex-1">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-input bg-white px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:bg-primary-soft/50 hover:text-primary transition-colors"
          >
            <Upload className="h-4 w-4" />
            {label}
          </button>
          <p className="mt-1.5 text-xs text-muted-foreground">
            JPEG, PNG, WebP or GIF • Max 5 MB
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleChange}
      />

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

interface MultiImageUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  minCount?: number;
  error?: string | null;
  label?: string;
}

export function MultiImageUpload({
  files,
  onChange,
  minCount = 1,
  error,
  label = 'Select Images',
}: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<Map<File, string>>(new Map());

  useEffect(() => {
    const map = urlsRef.current;
    return () => {
      map.forEach((url) => URL.revokeObjectURL(url));
      map.clear();
    };
  }, []);

  const getPreview = (file: File) => {
    const existing = urlsRef.current.get(file);
    if (existing) return existing;
    const url = URL.createObjectURL(file);
    urlsRef.current.set(file, url);
    return url;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0) return;

    const valid: File[] = [];
    for (const f of selected) {
      const err = validateImageFile(f);
      if (err) toast.error(err);
      else valid.push(f);
    }
    if (valid.length === 0) return;
    onChange([...files, ...valid]);
  };

  const handleRemove = (index: number) => {
    const target = files[index];
    const url = urlsRef.current.get(target);
    if (url) {
      URL.revokeObjectURL(url);
      urlsRef.current.delete(target);
    }
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-input bg-white px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:bg-primary-soft/50 hover:text-primary transition-colors"
        >
          <Upload className="h-4 w-4" />
          {label}
        </button>
        <span className="text-xs text-muted-foreground">
          {files.length} selected{minCount > 1 ? ` (min ${minCount} required)` : ''} • Max 5 MB each
        </span>
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="relative h-20 w-20 rounded-xl border border-border bg-slate-50 p-1 overflow-hidden group"
            >
              <img
                src={getPreview(file)}
                alt={file.name}
                className="h-full w-full object-contain rounded-lg"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove ${file.name}`}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white shadow opacity-90 hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleChange}
      />

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
