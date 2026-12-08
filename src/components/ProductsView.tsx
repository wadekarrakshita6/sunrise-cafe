import {Check, CheckCircle2, Pencil, Plus, Trash2} from 'lucide-react';
import {useState} from 'react';
import {PRODUCT_CATEGORIES} from '../data/presets';
import {ProductItem} from '../types';

interface ProductsViewProps {
  products: ProductItem[];
  activeProductId: string;
  onSelectActive: (id: string) => void;
  onSaveProducts: (products: ProductItem[], nextActiveId?: string) => void;
}

export function ProductsView({
  products,
  activeProductId,
  onSelectActive,
  onSaveProducts,
}: ProductsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function resetForm() {
    setEditingId(null);
    setName('');
    setPrice('');
    setCategory(PRODUCT_CATEGORIES[0]);
    setDescription('');
    setError('');
  }

  function startEdit(item: ProductItem) {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price);
    setCategory(item.category || PRODUCT_CATEGORIES[0]);
    setDescription(item.description);
    setError('');
    setNotice('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a product or service name.');
      return;
    }
    if (!price.trim()) {
      setError('Please enter a price (for example, $12.50 or $45).');
      return;
    }

    const now = new Date().toISOString();
    if (editingId) {
      const updated = products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: name.trim(),
              price: price.trim(),
              category: category.trim(),
              description: description.trim(),
              updatedAt: now,
            }
          : p,
      );
      onSaveProducts(updated, editingId);
      setNotice(`Updated "${name.trim()}" locally.`);
      resetForm();
      return;
    }

    const newItem: ProductItem = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      price: price.trim(),
      category: category.trim(),
      description: description.trim(),
      updatedAt: now,
    };
    const updated = [newItem, ...products];
    onSaveProducts(updated, newItem.id);
    setNotice(`Added "${newItem.name}" and set it as your active product.`);
    resetForm();
  }

  function handleDelete(id: string) {
    const remaining = products.filter((p) => p.id !== id);
    const nextActive =
      activeProductId === id ? remaining[0]?.id ?? '' : activeProductId;
    onSaveProducts(remaining, nextActive);
    if (editingId === id) {
      resetForm();
    }
    setNotice('Product removed from local catalog.');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-slate-900">Product Information</h2>
        <p className="text-sm text-slate-600 mt-1">
          Add your products or menu items and choose which one is active for AI copy, campaigns, segments, and offers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-semibold text-slate-900">
              {editingId ? 'Edit Product' : 'Add Product or Service'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800" role="alert">
              {error}
            </div>
          )}

          {notice && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900" role="status">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <div>
            <label htmlFor="prod-name" className="block text-sm font-medium text-slate-800 mb-1.5">
              Product Name <span className="text-red-600">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Cardamom Honey Oat Latte"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-price" className="block text-sm font-medium text-slate-800 mb-1.5">
                Price <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-price"
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., $9.50"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 font-mono-num placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-sm font-medium text-slate-800 mb-1.5">
                Category
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-sm font-medium text-slate-800 mb-1.5">
              Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key ingredients, materials, size, or what makes customers love it..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Product Changes' : 'Save Product'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-semibold text-slate-900">
              Saved Products ({products.length})
            </h3>
            <span className="text-xs text-slate-500">Select one product as active for AI tools</span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
              <p className="text-sm font-medium text-slate-800">No products saved yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Use the form on the left to add your first featured product or service.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((item) => {
                const isActive = item.id === activeProductId;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border bg-white p-5 transition-colors ${
                      isActive ? 'border-teal-500 bg-teal-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <h4 className="text-base font-display font-semibold text-slate-900">
                            {item.name}
                          </h4>
                          <span className="font-mono-num text-sm font-semibold text-emerald-700">
                            {item.price}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{item.category}</span>
                          {isActive && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-teal-700">Active AI Focus</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isActive ? (
                          <button
                            type="button"
                            onClick={() => onSelectActive(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-400 hover:text-teal-800 transition-colors whitespace-nowrap"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Set Active</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 px-2 py-1 whitespace-nowrap">
                            <Check className="w-3.5 h-3.5" />
                            <span>Selected</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-red-700 hover:border-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.description && (
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
