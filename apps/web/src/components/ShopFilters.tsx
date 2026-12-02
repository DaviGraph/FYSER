'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Category } from '@/types/database.types';

const CONDITION_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'like_new', label: 'Like new' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
] as const;

const NIGERIA_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export interface ShopFilterValues {
  q: string;
  category: string;
  conditions: string[];
  minPrice: string;
  maxPrice: string;
  state: string;
  sellerType: string;
  sort: string;
}

interface ShopFiltersProps {
  categories: Category[];
  initialValues: ShopFilterValues;
}

export function ShopFilters({ categories, initialValues }: ShopFiltersProps) {
  const router = useRouter();
  const [values, setValues] = useState<ShopFilterValues>(initialValues);

  function buildUrl(nextValues: ShopFilterValues) {
    const params = new URLSearchParams();
    if (nextValues.q.trim()) params.set('q', nextValues.q.trim());
    if (nextValues.category) params.set('category', nextValues.category);
    nextValues.conditions.forEach((c) => params.append('condition', c));
    if (nextValues.minPrice.trim()) params.set('minPrice', nextValues.minPrice.trim());
    if (nextValues.maxPrice.trim()) params.set('maxPrice', nextValues.maxPrice.trim());
    if (nextValues.state) params.set('state', nextValues.state);
    if (nextValues.sellerType) params.set('sellerType', nextValues.sellerType);
    if (nextValues.sort && nextValues.sort !== 'recent') params.set('sort', nextValues.sort);

    const qs = params.toString();
    return qs ? `/shop?${qs}` : '/shop';
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push(buildUrl(values));
  }

  function toggleCondition(cond: string) {
    setValues((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(cond)
        ? prev.conditions.filter((c) => c !== cond)
        : [...prev.conditions, cond],
    }));
  }

  function handleReset() {
    const cleared: ShopFilterValues = {
      q: '',
      category: '',
      conditions: [],
      minPrice: '',
      maxPrice: '',
      state: '',
      sellerType: '',
      sort: 'recent',
    };
    setValues(cleared);
    router.push('/shop');
  }

  return (
    <form onSubmit={handleSubmit} className="card-fyser p-5 space-y-5">
      {/* Search box */}
      <div>
        <label htmlFor="shop-q" className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Search
        </label>
        <input
          id="shop-q"
          type="text"
          value={values.q}
          onChange={(e) => setValues((v) => ({ ...v, q: e.target.value }))}
          placeholder="Search items..."
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Sort */}
      <div>
        <label htmlFor="shop-sort" className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Sort by
        </label>
        <select
          id="shop-sort"
          value={values.sort}
          onChange={(e) => {
            const next = { ...values, sort: e.target.value };
            setValues(next);
            router.push(buildUrl(next));
          }}
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          <option value="recent">Most recent</option>
          <option value="featured">Featured first</option>
          <option value="price_asc">Price: Low to high</option>
          <option value="price_desc">Price: High to low</option>
        </select>
      </div>

      {/* Category */}
      <div>
        <label htmlFor="shop-category" className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Category
        </label>
        <select
          id="shop-category"
          value={values.category}
          onChange={(e) => setValues((v) => ({ ...v, category: e.target.value }))}
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Condition */}
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Condition
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {CONDITION_OPTIONS.map((opt) => {
            const checked = values.conditions.includes(opt.value);
            return (
              <label
                key={opt.value}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  checked
                    ? 'border-accent bg-tint text-accent'
                    : 'border-fyser-border bg-ground text-ink hover:bg-tint-warm/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCondition(opt.value)}
                  className="accent-accent"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Price range in Naira */}
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Price range (₦)
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={values.minPrice}
            onChange={(e) => setValues((v) => ({ ...v, minPrice: e.target.value }))}
            placeholder="Min ₦"
            aria-label="Minimum price in Naira"
            className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-2 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={values.maxPrice}
            onChange={(e) => setValues((v) => ({ ...v, maxPrice: e.target.value }))}
            placeholder="Max ₦"
            aria-label="Maximum price in Naira"
            className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-2 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* State */}
      <div>
        <label htmlFor="shop-state" className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Location (State)
        </label>
        <select
          id="shop-state"
          value={values.state}
          onChange={(e) => setValues((v) => ({ ...v, state: e.target.value }))}
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          <option value="">All states</option>
          {NIGERIA_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Seller type */}
      <div>
        <label htmlFor="shop-seller-type" className="block text-xs font-semibold uppercase tracking-wide text-fyser-muted">
          Seller type
        </label>
        <select
          id="shop-seller-type"
          value={values.sellerType}
          onChange={(e) => setValues((v) => ({ ...v, sellerType: e.target.value }))}
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          <option value="">All sellers</option>
          <option value="individual">Individual</option>
          <option value="business">Business</option>
        </select>
      </div>

      <div className="flex gap-2 pt-1">
        <button type="submit" className="btn-pill btn-primary flex-1 text-sm">
          Apply filters
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="btn-pill btn-secondary px-4 text-sm"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
