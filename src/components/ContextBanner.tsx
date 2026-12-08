import {AlertCircle, ArrowRight} from 'lucide-react';
import {BusinessProfile, NavSectionId, ProductItem} from '../types';

interface ContextBannerProps {
  business: BusinessProfile;
  products: ProductItem[];
  activeProductId: string;
  onSelectProduct: (id: string) => void;
  onNavigate: (section: NavSectionId) => void;
}

export function ContextBanner({
  business,
  products,
  activeProductId,
  onSelectProduct,
  onNavigate,
}: ContextBannerProps) {
  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0];
  const isBusinessReady = Boolean(business.name.trim() && business.category.trim());

  if (!isBusinessReady || !activeProduct) {
    return (
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Complete your business and product details first
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              AI modules tailor copy, campaigns, segments, and offers directly to your saved profile and active product.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isBusinessReady && (
            <button
              type="button"
              onClick={() => onNavigate('business')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-medium hover:bg-teal-700 transition-colors whitespace-nowrap"
            >
              <span>Set Up Business</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {!activeProduct && (
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium hover:border-teal-300 transition-colors whitespace-nowrap"
            >
              <span>Add Product</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>Active Workspace Context</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-800 truncate">{business.name}</span>
          <span aria-hidden="true">·</span>
          <span>{business.category}</span>
          {business.location && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{business.location}</span>
            </>
          )}
        </div>
        <p className="text-sm font-medium text-slate-900 mt-1 truncate">
          Targeting: <span className="font-normal text-slate-600">{business.targetAudience || 'Local shoppers'}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <span className="whitespace-nowrap">Active Product:</span>
          <select
            value={activeProduct.id}
            onChange={(e) => onSelectProduct(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none max-w-[230px]"
          >
            {products.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.name} ({prod.price})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => onNavigate('business')}
          className="text-xs font-medium text-teal-700 hover:text-teal-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
        >
          Edit Profile
        </button>
      </div>
    </div>
  );
}
