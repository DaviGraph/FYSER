'use client';

import { CheckCircle2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { updateProfileAction } from '@/lib/account/actions';
import { profileFormSchema } from '@/lib/account/validation';
import { NIGERIA_STATES } from '@/lib/constants/nigeria';

interface ProfileFormProps {
  email: string;
  initialFullName: string;
  initialPhone: string;
  initialCity: string;
  initialState: string;
}

export function ProfileForm({
  email,
  initialFullName,
  initialPhone,
  initialCity,
  initialState,
}: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [city, setCity] = useState(initialCity);
  const [state, setState] = useState(initialState);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = profileFormSchema.safeParse({
      fullName,
      phone,
      city,
      state,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your profile details.');
      return;
    }

    startTransition(async () => {
      const res = await updateProfileAction(parsed.data);
      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess('Profile updated.');
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card-fyser p-6 sm:p-8 space-y-5">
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

      <div>
        <label htmlFor="account-email" className="block text-sm font-medium text-ink">
          Email address
        </label>
        <input
          id="account-email"
          type="email"
          value={email}
          disabled
          className="mt-1.5 w-full rounded-xl border border-fyser-border bg-[#F4F0E8] px-3.5 py-2.5 text-sm text-fyser-muted cursor-not-allowed"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-ink">
            Full name
          </label>
          <input
            id="fullName"
            type="text"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Adaeze Okafor"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-ink">
            Phone number (optional)
          </label>
          <input
            id="phone"
            type="tel"
            maxLength={25}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 800 000 0000"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="account-city" className="block text-sm font-medium text-ink">
            City (optional)
          </label>
          <input
            id="account-city"
            type="text"
            maxLength={80}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Ikeja"
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="account-state" className="block text-sm font-medium text-ink">
            State (optional)
          </label>
          <select
            id="account-state"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="">Select state</option>
            {NIGERIA_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary gap-2 px-6 text-sm disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{isPending ? 'Saving...' : 'Save profile'}</span>
        </button>
      </div>
    </form>
  );
}
