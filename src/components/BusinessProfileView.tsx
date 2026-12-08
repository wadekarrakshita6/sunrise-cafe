import {CheckCircle2, RotateCcw} from 'lucide-react';
import {useEffect, useState} from 'react';
import {BUSINESS_CATEGORIES, BUSINESS_PRESETS} from '../data/presets';
import {BusinessProfile} from '../types';

interface BusinessProfileViewProps {
  profile: BusinessProfile;
  onSave: (updated: BusinessProfile) => void;
  onLoadPreset: (presetId: string) => void;
}

export function BusinessProfileView({
  profile,
  onSave,
  onLoadPreset,
}: BusinessProfileViewProps) {
  const [form, setForm] = useState<BusinessProfile>(profile);
  const [error, setError] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string>('');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  function handleChange(field: keyof BusinessProfile, value: string) {
    setForm((prev) => ({...prev, [field]: value}));
    if (error) setError('');
    if (savedNotice) setSavedNotice('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your business name.');
      return;
    }
    if (!form.category.trim()) {
      setError('Please select or enter a business category.');
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter your city, neighborhood, or service area.');
      return;
    }

    const updated: BusinessProfile = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      contact: form.contact.trim(),
      targetAudience: form.targetAudience.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSave(updated);
    setSavedNotice('Business profile saved locally in your browser.');
  }

  function handleClear() {
    const empty: BusinessProfile = {
      name: '',
      category: BUSINESS_CATEGORIES[0],
      location: '',
      description: '',
      contact: '',
      targetAudience: '',
    };
    setForm(empty);
    setError('');
    setSavedNotice('Fields cleared. Enter your business details and click Save Business Profile.');
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900">Business Profile</h2>
          <p className="text-sm text-slate-600 mt-1">
            Store your shop, cafe, restaurant, or brand identity locally to personalize every AI module.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load sample business preset"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                onLoadPreset(e.target.value);
                setSavedNotice('Sample business preset loaded and saved locally.');
                e.target.value = '';
              }
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-teal-300 focus:border-teal-600 focus:outline-none"
          >
            <option value="" disabled>
              Load Sample Business...
            </option>
            {BUSINESS_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Fields</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="biz-name" className="block text-sm font-medium text-slate-800 mb-1.5">
              Business Name <span className="text-red-600">*</span>
            </label>
            <input
              id="biz-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Willow & Bean Roastery"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="biz-category" className="block text-sm font-medium text-slate-800 mb-1.5">
              Business Category <span className="text-red-600">*</span>
            </label>
            <select
              id="biz-category"
              value={BUSINESS_CATEGORIES.includes(form.category) ? form.category : 'Custom'}
              onChange={(e) => {
                if (e.target.value !== 'Custom') {
                  handleChange('category', e.target.value);
                }
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              {!BUSINESS_CATEGORIES.includes(form.category) && form.category && (
                <option value="Custom">{form.category}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="biz-location" className="block text-sm font-medium text-slate-800 mb-1.5">
              Location / Service Area <span className="text-red-600">*</span>
            </label>
            <input
              id="biz-location"
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., Maple Street, Portland, OR"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="biz-contact" className="block text-sm font-medium text-slate-800 mb-1.5">
              Contact Details
            </label>
            <input
              id="biz-contact"
              type="text"
              value={form.contact}
              onChange={(e) => handleChange('contact', e.target.value)}
              placeholder="Email, phone number, or social handle"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="biz-desc" className="block text-sm font-medium text-slate-800 mb-1.5">
            Business Description
          </label>
          <textarea
            id="biz-desc"
            rows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe what makes your business special, your atmosphere, and core offerings..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="biz-audience" className="block text-sm font-medium text-slate-800 mb-1.5">
            Target Audience
          </label>
          <textarea
            id="biz-audience"
            rows={2}
            value={form.targetAudience}
            onChange={(e) => handleChange('targetAudience', e.target.value)}
            placeholder="Who are your ideal customers? (e.g., neighborhood families, office lunch crowd, gift buyers ages 25-45)"
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs text-slate-500">
            {profile.updatedAt
              ? `Last saved locally: ${new Date(profile.updatedAt).toLocaleString()}`
              : 'Not saved yet'}
          </span>
          <button
            type="submit"
            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            Save Business Profile
          </button>
        </div>
      </form>
    </div>
  );
}
