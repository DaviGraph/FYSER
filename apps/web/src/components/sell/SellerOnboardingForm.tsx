'use client';

import { Building2, CheckCircle2, Store, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { NIGERIA_STATES } from '@/lib/constants/nigeria';
import { becomeSellerAction } from '@/lib/sell/actions';
import {
  STORE_SLUG_REGEX,
  sellerOnboardingSchema,
  slugifyStoreName,
} from '@/lib/sell/validation';

export function SellerOnboardingForm() {
  const router = useRouter();
  const [sellerType, setSellerType] = useState<'individual' | 'business'>('individual');
  const [storeName, setStoreName] = useState('');
  const [storeSlug, setStoreSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [city, setCity] = useState('');
  const [state, setState] = useState('Lagos');
  const [bio, setBio] = useState('');
  const [registeredName, setRegisteredName] = useState('');
  const [rcNumber, setRcNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const normalizedSlug = storeSlug.trim().toLowerCase();
  const isSlugValid =
    normalizedSlug.length >= 3 &&
    normalizedSlug.length <= 50 &&
    STORE_SLUG_REGEX.test(normalizedSlug);

  function handleStoreNameChange(value: string) {
    setStoreName(value);
    if (!slugTouched) {
      setStoreSlug(slugifyStoreName(value));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const payload = {
      sellerType,
      storeName,
      storeSlug: normalizedSlug,
      city,
      state,
      bio,
      registeredName: sellerType === 'business' ? registeredName : '',
      rcNumber: sellerType === 'business' ? rcNumber : '',
    };

    const parsed = sellerOnboardingSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your store details.');
      return;
    }

    startTransition(async () => {
      const res = await becomeSellerAction(parsed.data);
      if (res.error) {
        setError(res.error);
        return;
      }

      setSuccess('Your store is live! Redirecting to your seller dashboard...');
      router.push('/sell');
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card-fyser p-6 sm:p-8 space-y-6">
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

      {/* Seller Type */}
      <div>
        <span className="block text-sm font-medium text-ink">Account type</span>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSellerType('individual')}
            aria-pressed={sellerType === 'individual'}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
              sellerType === 'individual'
                ? 'border-accent bg-tint/60'
                : 'border-fyser-border bg-ground hover:bg-[#F4F0E8]'
            }`}
          >
            <User className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div>
              <p className="font-heading text-sm font-semibold text-ink">
                Individual
              </p>
              <p className="mt-0.5 text-xs text-fyser-muted">
                Independent creators, makers, and solo sellers.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSellerType('business')}
            aria-pressed={sellerType === 'business'}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
              sellerType === 'business'
                ? 'border-accent bg-tint/60'
                : 'border-fyser-border bg-ground hover:bg-[#F4F0E8]'
            }`}
          >
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div>
              <p className="font-heading text-sm font-semibold text-ink">
                Business
              </p>
              <p className="mt-0.5 text-xs text-fyser-muted">
                Registered companies and retail brands (RC number required).
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Store Name */}
      <div>
        <label htmlFor="storeName" className="block text-sm font-medium text-ink">
          Store name
        </label>
        <input
          id="storeName"
          type="text"
          required
          maxLength={80}
          value={storeName}
          onChange={(e) => handleStoreNameChange(e.target.value)}
          placeholder="e.g. Adaeze Craft Studio"
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Store Slug */}
      <div>
        <label htmlFor="storeSlug" className="block text-sm font-medium text-ink">
          Store URL
        </label>
        <div className="mt-1.5 flex items-center rounded-xl border border-fyser-border bg-ground focus-within:border-accent">
          <span className="pl-3.5 pr-1 text-sm text-fyser-muted select-none">
            /store/
          </span>
          <input
            id="storeSlug"
            type="text"
            required
            maxLength={50}
            value={storeSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setStoreSlug(e.target.value.toLowerCase());
            }}
            placeholder="adaeze-craft-studio"
            className="w-full bg-transparent py-2.5 pr-3.5 text-sm text-ink placeholder:text-fyser-muted focus:outline-none"
          />
        </div>
        <p
          className={`mt-1.5 text-xs ${
            normalizedSlug.length === 0
              ? 'text-fyser-muted'
              : isSlugValid
                ? 'text-accent'
                : 'text-red-700'
          }`}
        >
          {normalizedSlug.length === 0
            ? 'Use lowercase letters, numbers, and hyphens (3–50 characters).'
            : isSlugValid
              ? `Valid store URL: /store/${normalizedSlug}`
              : 'Use only lowercase letters, numbers, and single hyphens (minimum 3 characters).'}
        </p>
      </div>

      {/* Business-only fields */}
      {sellerType === 'business' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-fyser-border bg-ground/70 p-4">
          <div>
            <label
              htmlFor="registeredName"
              className="block text-sm font-medium text-ink"
            >
              Registered business name
            </label>
            <input
              id="registeredName"
              type="text"
              required
              maxLength={120}
              value={registeredName}
              onChange={(e) => setRegisteredName(e.target.value)}
              placeholder="Adaeze Craft Limited"
              className="mt-1.5 w-full rounded-xl border border-fyser-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="rcNumber" className="block text-sm font-medium text-ink">
              RC number
            </label>
            <input
              id="rcNumber"
              type="text"
              required
              maxLength={40}
              value={rcNumber}
              onChange={(e) => setRcNumber(e.target.value)}
              placeholder="RC-1234567"
              className="mt-1.5 w-full rounded-xl border border-fyser-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-ink">
            City
          </label>
          <input
            id="city"
            type="text"
            required
            maxLength={80}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Ikeja"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-medium text-ink">
            State
          </label>
          <select
            id="state"
            required
            value={state}
            onChange={(e) => setState(e.target.value)}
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

      {/* Bio */}
      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-ink">
          Store bio (optional)
        </label>
        <textarea
          id="bio"
          rows={3}
          maxLength={500}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell buyers what you make or sell..."
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="btn-pill btn-primary w-full gap-2 text-sm disabled:opacity-60"
      >
        <Store className="h-4 w-4" />
        <span>{isPending ? 'Creating your store...' : 'Open my store'}</span>
      </button>
    </form>
  );
}
