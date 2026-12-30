import { useEffect, useMemo, useState, type FormEvent } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { getData, postData } from '@/services/api';
import {
  OFFER_TYPES,
  PACKAGING_TYPES,
  PRODUCT_TYPES,
  WEIGHT_TYPES,
} from '@/lib/constants';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Brand, Category, Concern, Product, SubCategory } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { MultiImageUpload } from '@/components/admin/ImageUpload';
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

export default function ProductDetails() {
  useDocumentTitle('Add Product Details');

  const quillModules = useMemo(
    () => ({
      toolbar: [
        [{ header: [2, 3, 4, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link'],
        ['clean'],
      ],
    }),
    [],
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [concerns, setConcerns] = useState<Concern[]>([]);

  const [categoryId, setCategoryId] = useState('');
  const [subCategoryId, setSubCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [productId, setProductId] = useState('');
  const [productSubName, setProductSubName] = useState('');
  const [concernId, setConcernId] = useState('');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');
  const [weightType, setWeightType] = useState('');
  const [type, setType] = useState('');
  const [packaging, setPackaging] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerType, setOfferType] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getData<Category[]>('category/display_all_category'),
      getData<Concern[]>('concern/display_all_concerns'),
    ]).then(([catRes, concernRes]) => {
      if (catRes.ok && catRes.status && Array.isArray(catRes.data)) setCategories(catRes.data);
      if (concernRes.ok && concernRes.status && Array.isArray(concernRes.data))
        setConcerns(concernRes.data);
    });
  }, []);

  const handleCategoryChange = async (cid: string) => {
    setCategoryId(cid);
    setSubCategoryId('');
    setBrandId('');
    setProductId('');
    setBrands([]);
    setProducts([]);
    const res = await postData<SubCategory[]>(
      'subcategory/fetch_all_subcategory_by_categoryid',
      { categoryid: cid },
    );
    setSubCategories(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const handleSubCategoryChange = async (sid: string) => {
    setSubCategoryId(sid);
    setBrandId('');
    setProductId('');
    setProducts([]);
    const res = await postData<Brand[]>(
      'brands/fetch_all_brands_by_subcategoryid',
      { subcategoryid: sid },
    );
    setBrands(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const handleBrandChange = async (bid: string) => {
    setBrandId(bid);
    setProductId('');
    const res = await postData<Product[]>('products/fetch_all_products_by_brandid', {
      brandid: bid,
    });
    setProducts(res.ok && res.status && Array.isArray(res.data) ? res.data : []);
  };

  const handleReset = () => {
    setCategoryId('');
    setSubCategoryId('');
    setBrandId('');
    setProductId('');
    setSubCategories([]);
    setBrands([]);
    setProducts([]);
    setProductSubName('');
    setConcernId('');
    setDescription('');
    setWeight('');
    setWeightType('');
    setType('');
    setPackaging('');
    setQuantity('');
    setPrice('');
    setOfferPrice('');
    setOfferType('');
    setFiles([]);
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!categoryId) next.categoryId = 'Required';
    if (!subCategoryId) next.subCategoryId = 'Required';
    if (!brandId) next.brandId = 'Required';
    if (!productId) next.productId = 'Required';
    if (!productSubName.trim()) next.productSubName = 'Required';
    if (!concernId) next.concernId = 'Required';
    if (!description.replace(/<[^>]*>/g, '').trim()) next.description = 'Description is required.';
    if (!weight.trim() || Number(weight) <= 0) next.weight = 'Enter a valid weight.';
    if (!weightType) next.weightType = 'Required';
    if (!type) next.type = 'Required';
    if (!packaging) next.packaging = 'Required';
    if (!quantity.trim() || Number(quantity) < 0) next.quantity = 'Enter valid stock qty.';
    const pNum = Number(price);
    const oNum = Number(offerPrice || 0);
    if (!price.trim() || !Number.isFinite(pNum) || pNum <= 0) {
      next.price = 'Enter a valid MRP > 0.';
    }
    if (offerPrice.trim() && (!Number.isFinite(oNum) || oNum < 0 || oNum > pNum)) {
      next.offerPrice = 'Offer price must be between 0 and MRP.';
    }
    if (!offerType) next.offerType = 'Required';
    if (files.length < 3) next.picture = 'Upload at least 3 product images.';

    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    const formData = new FormData();
    formData.append('categoryid', categoryId);
    formData.append('subcategoryid', subCategoryId);
    formData.append('brandid', brandId);
    formData.append('productid', productId);
    formData.append('productsubname', productSubName.trim());
    formData.append('concernid', concernId);
    formData.append('description', description);
    formData.append('weight', weight.trim());
    formData.append('weighttype', weightType);
    formData.append('type', type);
    formData.append('packaging', packaging);
    formData.append('qty', quantity.trim());
    formData.append('price', String(pNum));
    formData.append('offerprice', String(oNum));
    formData.append('offertype', offerType);
    files.forEach((f, i) => formData.append(`picture${i}`, f));

    setSubmitting(true);
    const res = await postData('productdetails/submit_product_details', formData);
    setSubmitting(false);

    if (res.ok && res.status) {
      toast.success(res.message || 'Product details added!');
      handleReset();
    } else {
      toast.error(res.message || 'Failed to add product details.');
    }
  };

  return (
    <div className="max-w-4xl">
      <AdminPageHeader
        title="Add Product Details (SKU)"
        subtitle="Configure variant pricing, packaging, rich description, and gallery images."
        backTo="/admindashboard/displayallproductdetails"
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Taxonomy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={categoryId} onValueChange={handleCategoryChange}>
                <SelectTrigger error={Boolean(errors.categoryId)}>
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
              <Label>Sub-category *</Label>
              <Select
                value={subCategoryId}
                disabled={!categoryId}
                onValueChange={handleSubCategoryChange}
              >
                <SelectTrigger error={Boolean(errors.subCategoryId)}>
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
              <Label>Brand *</Label>
              <Select value={brandId} disabled={!subCategoryId} onValueChange={handleBrandChange}>
                <SelectTrigger error={Boolean(errors.brandId)}>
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

            <div className="space-y-1.5">
              <Label>Product *</Label>
              <Select value={productId} disabled={!brandId} onValueChange={setProductId}>
                <SelectTrigger error={Boolean(errors.productId)}>
                  <SelectValue placeholder="Product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.productid} value={String(p.productid)}>
                      {p.productname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Variant & Concern */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="pd-subname">Variant / Sub-name *</Label>
              <Input
                id="pd-subname"
                placeholder="e.g. Neem & Turmeric, Pack of 2"
                value={productSubName}
                error={Boolean(errors.productSubName)}
                onChange={(e) => setProductSubName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Health Concern *</Label>
              <Select value={concernId} onValueChange={setConcernId}>
                <SelectTrigger error={Boolean(errors.concernId)}>
                  <SelectValue placeholder="Select concern" />
                </SelectTrigger>
                <SelectContent>
                  {concerns.map((c) => (
                    <SelectItem key={c.concernid} value={String(c.concernid)}>
                      {c.concernname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Rich description */}
          <div className="space-y-1.5 med-quill">
            <Label>Product Description *</Label>
            <ReactQuill
              theme="snow"
              modules={quillModules}
              value={description}
              onChange={setDescription}
              placeholder="Write dosage, benefits, ingredients, and precautions..."
            />
            {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
          </div>

          {/* Weight & Packaging */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="pd-weight">Weight *</Label>
              <Input
                id="pd-weight"
                type="number"
                min={0}
                step="any"
                placeholder="e.g. 100"
                value={weight}
                error={Boolean(errors.weight)}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Unit *</Label>
              <Select value={weightType} onValueChange={setWeightType}>
                <SelectTrigger error={Boolean(errors.weightType)}>
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent>
                  {WEIGHT_TYPES.map((w) => (
                    <SelectItem key={w} value={w}>
                      {w}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Form / Type *</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger error={Boolean(errors.type)}>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Packaging *</Label>
              <Select value={packaging} onValueChange={setPackaging}>
                <SelectTrigger error={Boolean(errors.packaging)}>
                  <SelectValue placeholder="Packaging" />
                </SelectTrigger>
                <SelectContent>
                  {PACKAGING_TYPES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="pd-qty">Stock Qty *</Label>
              <Input
                id="pd-qty"
                type="number"
                min={0}
                placeholder="e.g. 50"
                value={quantity}
                error={Boolean(errors.quantity)}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pd-price">MRP (₹) *</Label>
              <Input
                id="pd-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="e.g. 299"
                value={price}
                error={Boolean(errors.price)}
                onChange={(e) => setPrice(e.target.value)}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pd-offer">Offer Price (₹)</Label>
              <Input
                id="pd-offer"
                type="number"
                min={0}
                step="0.01"
                placeholder="0 for no offer"
                value={offerPrice}
                error={Boolean(errors.offerPrice)}
                onChange={(e) => setOfferPrice(e.target.value)}
              />
              {errors.offerPrice && <p className="text-xs text-destructive">{errors.offerPrice}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Offer Type *</Label>
              <Select value={offerType} onValueChange={setOfferType}>
                <SelectTrigger error={Boolean(errors.offerType)}>
                  <SelectValue placeholder="Offer" />
                </SelectTrigger>
                <SelectContent>
                  {OFFER_TYPES.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Multi-image upload */}
          <div className="space-y-1.5">
            <Label>Product Gallery * (minimum 3 images)</Label>
            <MultiImageUpload
              files={files}
              minCount={3}
              error={errors.picture}
              label="Select Product Images"
              onChange={(next) => {
                setFiles(next);
                setErrors((p) => ({ ...p, picture: '' }));
              }}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Product Details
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
