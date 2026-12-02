'use client';

import {
  Archive,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition, type ChangeEvent } from 'react';
import {
  NIGERIA_STATES,
  PRODUCT_CONDITION_OPTIONS,
} from '@/lib/constants/nigeria';
import {
  archiveProductAction,
  attachProductImagesAction,
  createDraftProductAction,
  deleteProductImageAction,
  publishProductAction,
  updateProductAction,
} from '@/lib/sell/actions';
import {
  MAX_IMAGE_BYTES,
  MAX_PRODUCT_IMAGES,
  compressProductImage,
  isAllowedImageType,
} from '@/lib/sell/image-compression';
import { productFormSchema } from '@/lib/sell/validation';
import { createClient } from '@/lib/supabase/client';
import { PRODUCT_IMAGES_BUCKET } from '@/lib/supabase/storage';
import type { Category } from '@/types/database.types';

export interface ExistingProductImage {
  id: string;
  storage_path: string;
  sort_order: number;
  publicUrl: string;
}

export interface InitialProductData {
  id: string;
  title: string;
  category_id: string;
  condition: string;
  price_kobo: number;
  stock_quantity: number;
  location_city: string;
  location_state: string;
  description: string;
  status: string;
}

interface PendingImage {
  id: string;
  file: File;
  previewUrl: string;
}

interface ProductFormProps {
  mode: 'create' | 'edit';
  userId: string;
  categories: Category[];
  defaultCity?: string;
  defaultState?: string;
  initialProduct?: InitialProductData;
  initialImages?: ExistingProductImage[];
}

export function ProductForm({
  mode,
  userId,
  categories,
  defaultCity = '',
  defaultState = 'Lagos',
  initialProduct,
  initialImages = [],
}: ProductFormProps) {
  const router = useRouter();
  const [productId, setProductId] = useState<string | null>(
    initialProduct?.id ?? null,
  );
  const [status, setStatus] = useState<string>(initialProduct?.status ?? 'draft');

  const [title, setTitle] = useState(initialProduct?.title ?? '');
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? categories[0]?.id ?? '',
  );
  const [condition, setCondition] = useState(initialProduct?.condition ?? 'new');
  const [priceNaira, setPriceNaira] = useState(
    initialProduct ? String(initialProduct.price_kobo / 100) : '',
  );
  const [stockQuantity, setStockQuantity] = useState(
    initialProduct ? String(initialProduct.stock_quantity) : '1',
  );
  const [locationCity, setLocationCity] = useState(
    initialProduct?.location_city ?? defaultCity,
  );
  const [locationState, setLocationState] = useState(
    initialProduct?.location_state ?? (defaultState || 'Lagos'),
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');

  const [existingImages, setExistingImages] =
    useState<ExistingProductImage[]>(initialImages);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return () => {
      pendingImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [pendingImages]);

  const totalImages = existingImages.length + pendingImages.length;

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    setError(null);
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const selected = Array.from(fileList);
    e.target.value = '';

    if (totalImages + selected.length > MAX_PRODUCT_IMAGES) {
      setError(`You can upload up to ${MAX_PRODUCT_IMAGES} photos per listing.`);
      return;
    }

    const nextPending: PendingImage[] = [];
    for (const file of selected) {
      if (!isAllowedImageType(file.type)) {
        setError(`"${file.name}" is not a JPEG, PNG, or WebP image.`);
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB size limit.`);
        return;
      }
      nextPending.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setPendingImages((prev) => [...prev, ...nextPending]);
  }

  function removePendingImage(id: string) {
    setPendingImages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  async function handleRemoveExistingImage(img: ExistingProductImage) {
    if (!productId) return;
    setError(null);
    const res = await deleteProductImageAction(productId, img.id, img.storage_path);
    if (res.error) {
      setError(res.error);
      return;
    }
    setExistingImages((prev) => prev.filter((item) => item.id !== img.id));
  }

  async function uploadPendingImages(targetProductId: string): Promise<boolean> {
    if (pendingImages.length === 0) return true;

    const supabase = createClient();
    const startingOrder =
      existingImages.reduce((max, img) => Math.max(max, img.sort_order), -1) + 1;

    const uploaded: Array<{
      storagePath: string;
      sortOrder: number;
      publicUrl: string;
    }> = [];

    for (let i = 0; i < pendingImages.length; i++) {
      const item = pendingImages[i];
      setUploadStatus(`Compressing & uploading photo ${i + 1} of ${pendingImages.length}...`);

      const { file: compressedFile, extension } = await compressProductImage(
        item.file,
      );
      const storagePath = `${userId}/${targetProductId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(storagePath, compressedFile, {
          contentType: compressedFile.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Failed to upload "${item.file.name}": ${uploadError.message}`);
      }

      const { data: urlData } = supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .getPublicUrl(storagePath);

      uploaded.push({
        storagePath,
        sortOrder: startingOrder + i,
        publicUrl: urlData.publicUrl,
      });
    }

    setUploadStatus('Saving photo records...');
    const attachRes = await attachProductImagesAction(
      targetProductId,
      uploaded.map((u) => ({
        storagePath: u.storagePath,
        sortOrder: u.sortOrder,
      })),
    );

    if (attachRes.error) {
      throw new Error(attachRes.error);
    }

    pendingImages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPendingImages([]);
    setExistingImages((prev) => [
      ...prev,
      ...uploaded.map((u) => ({
        id: crypto.randomUUID(),
        storage_path: u.storagePath,
        sort_order: u.sortOrder,
        publicUrl: u.publicUrl,
      })),
    ]);

    return true;
  }

  function handleSave(intent: 'draft' | 'publish') {
    setError(null);
    setSuccess(null);
    setUploadStatus(null);

    const parsed = productFormSchema.safeParse({
      title,
      categoryId,
      condition,
      priceNaira,
      stockQuantity,
      locationCity,
      locationState,
      description,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your listing details.');
      return;
    }

    startTransition(async () => {
      try {
        let activeProductId = productId;

        if (!activeProductId) {
          const createRes = await createDraftProductAction(parsed.data);
          if (createRes.error || !createRes.productId) {
            setError(createRes.error ?? 'Could not create draft listing.');
            return;
          }
          activeProductId = createRes.productId;
          setProductId(activeProductId);
        } else {
          const updateRes = await updateProductAction(activeProductId, parsed.data);
          if (updateRes.error) {
            setError(updateRes.error);
            return;
          }
        }

        if (pendingImages.length > 0) {
          await uploadPendingImages(activeProductId);
        }
        setUploadStatus(null);

        if (intent === 'publish') {
          const pubRes = await publishProductAction(activeProductId);
          if (pubRes.error) {
            setError(pubRes.error);
            return;
          }
          setStatus('active');
          setSuccess('Your listing is now live on FYSER!');
          router.push('/sell');
          router.refresh();
          return;
        }

        setSuccess(
          mode === 'create'
            ? 'Draft saved! You can publish it whenever you are ready.'
            : 'Changes saved.',
        );
        router.refresh();
      } catch (err) {
        setUploadStatus(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while saving your listing.',
        );
      }
    });
  }

  function handleArchive() {
    if (!productId) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const res = await archiveProductAction(productId);
      if (res.error) {
        setError(res.error);
        return;
      }
      setStatus('archived');
      setSuccess('Listing archived.');
      router.push('/sell');
      router.refresh();
    });
  }

  return (
    <div className="card-fyser p-6 sm:p-8 space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-accent/20 bg-accent-light px-4 py-3 text-sm text-accent"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {uploadStatus && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-fyser-border bg-ground px-4 py-3 text-sm text-ink"
        >
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span>{uploadStatus}</span>
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-ink">
          Product title
        </label>
        <input
          id="title"
          type="text"
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Handcrafted Leather Tote Bag"
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Category & Condition */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="categoryId"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="condition" className="block text-sm font-medium text-ink">
            Condition
          </label>
          <select
            id="condition"
            required
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {PRODUCT_CONDITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price & Quantity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="priceNaira" className="block text-sm font-medium text-ink">
            Price (₦ Naira)
          </label>
          <input
            id="priceNaira"
            type="number"
            min="1"
            step="0.01"
            required
            value={priceNaira}
            onChange={(e) => setPriceNaira(e.target.value)}
            placeholder="e.g. 18500"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="stockQuantity" className="block text-sm font-medium text-ink">
            Quantity in stock
          </label>
          <input
            id="stockQuantity"
            type="number"
            min="0"
            step="1"
            required
            value={stockQuantity}
            onChange={(e) => setStockQuantity(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="locationCity" className="block text-sm font-medium text-ink">
            City
          </label>
          <input
            id="locationCity"
            type="text"
            required
            maxLength={80}
            value={locationCity}
            onChange={(e) => setLocationCity(e.target.value)}
            placeholder="e.g. Lekki"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="locationState" className="block text-sm font-medium text-ink">
            State
          </label>
          <select
            id="locationState"
            required
            value={locationState}
            onChange={(e) => setLocationState(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {NIGERIA_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-ink">
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe materials, sizing, condition details, and pickup or delivery options..."
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Photo Uploader */}
      <div>
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-ink">
            Product photos ({totalImages}/{MAX_PRODUCT_IMAGES})
          </label>
          <span className="text-xs text-fyser-muted">
            JPEG, PNG, or WebP · max 5 MB each
          </span>
        </div>

        <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {existingImages.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-fyser-border bg-tint-warm"
            >
              <Image
                src={img.publicUrl}
                alt="Uploaded product photo"
                fill
                sizes="160px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveExistingImage(img)}
                aria-label="Remove uploaded photo"
                className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 min-h-0 items-center justify-center rounded-full bg-ink/75 text-ground hover:bg-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {pendingImages.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-accent/40 bg-tint-warm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.previewUrl}
                alt="Pending upload preview"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-1.5 bottom-1.5 rounded-full bg-ground/90 px-2 py-0.5 text-[10px] font-medium text-ink">
                Ready
              </span>
              <button
                type="button"
                onClick={() => removePendingImage(img.id)}
                aria-label="Remove selected photo"
                className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 min-h-0 items-center justify-center rounded-full bg-ink/75 text-ground hover:bg-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {totalImages < MAX_PRODUCT_IMAGES && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-fyser-border bg-ground p-3 text-center text-xs text-fyser-muted transition-colors hover:border-accent hover:text-accent">
              <ImagePlus className="h-5 w-5" />
              <span>Add photos</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-fyser-border pt-5">
        <div className="flex items-center gap-3">
          <Link href="/sell" className="btn-pill btn-secondary px-5 text-sm">
            Back to dashboard
          </Link>
          {productId && (status === 'active' || status === 'draft') && (
            <button
              type="button"
              onClick={handleArchive}
              disabled={isPending}
              className="btn-pill btn-secondary gap-1.5 px-4 text-sm disabled:opacity-60"
            >
              <Archive className="h-4 w-4" />
              <span>Archive</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={isPending}
            className="btn-pill btn-secondary gap-2 px-5 text-sm disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>
              {isPending
                ? 'Saving...'
                : productId
                  ? 'Save changes'
                  : 'Save as draft'}
            </span>
          </button>

          {status !== 'active' && (
            <button
              type="button"
              onClick={() => handleSave('publish')}
              disabled={isPending}
              className="btn-pill btn-primary gap-2 px-6 text-sm disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{isPending ? 'Publishing...' : 'Publish listing'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
