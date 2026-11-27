import { type User } from 'firebase/auth';
import {
  ArrowLeft,
  Camera,
  Check,
  Edit3,
  FolderPlus,
  ImagePlus,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  addAuthorizedAdminEmail,
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  removeAuthorizedAdminEmail,
  seedDefaultCategories,
  subscribeAdminEmails,
  toggleProductStock,
  updateProduct,
} from '../lib/catalogueService';
import { signInOwnerWithGoogle, signOutOwner } from '../lib/firebase';
import { compressProductImage } from '../lib/imageProcessor';
import {
  BUSINESS_INFO,
  DEFAULT_CATEGORY_NAMES,
  formatINR,
  type AdminEmailEntry,
  type Category,
  type Product,
} from '../types/store';
import { ProductImage } from './ProductImage';

interface AdminDashboardProps {
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  products: Product[];
  categories: Category[];
  onBackToStorefront: () => void;
}

type AdminTab = 'products' | 'categories' | 'team';

export function AdminDashboard({
  user,
  authLoading,
  isAdmin,
  adminCheckLoading,
  products,
  categories,
  onBackToStorefront,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORY_NAMES[0]);
  const [description, setDescription] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageMeta, setImageMeta] = useState<string | null>(null);
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);

  const [compressingImage, setCompressingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Inline quick category creation in product form
  const [showInlineCategory, setShowInlineCategory] = useState(false);
  const [inlineCategoryName, setInlineCategoryName] = useState('');

  // Inventory search & delete confirmation
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  // Categories Tab State
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [categoryFeedback, setCategoryFeedback] = useState<string | null>(null);

  // Team / Authorized Emails Tab State
  const [adminEmails, setAdminEmails] = useState<AdminEmailEntry[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [teamBusy, setTeamBusy] = useState(false);
  const [teamFeedback, setTeamFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setAdminEmails([]);
      return;
    }
    const unsub = subscribeAdminEmails(
      (entries) => setAdminEmails(entries),
      (err) => {
        console.error('Failed to subscribe admin emails:', err);
      },
    );
    return () => unsub();
  }, [isAdmin]);

  const availableCategoryNames = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const baseList =
      categories.length > 0
        ? categories.map((c) => c.name)
        : [...DEFAULT_CATEGORY_NAMES];

    for (const c of baseList) {
      const clean = c.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }
    return list;
  }, [categories]);

  useEffect(() => {
    if (availableCategoryNames.length > 0 && !availableCategoryNames.includes(category)) {
      setCategory(availableCategoryNames[0]);
    }
  }, [availableCategoryNames, category]);

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return products.filter((item) => {
      if (
        inventoryCategoryFilter !== 'All' &&
        item.category.toLowerCase() !== inventoryCategoryFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [products, inventorySearch, inventoryCategoryFilter]);

  const resetProductForm = () => {
    setEditingProductId(null);
    setName('');
    setPrice('');
    setCategory(availableCategoryNames[0] || DEFAULT_CATEGORY_NAMES[0]);
    setDescription('');
    setImageDataUrl('');
    setImageMeta(null);
    setInStock(true);
    setFeatured(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartEdit = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setCategory(product.category);
    setDescription(product.description);
    setImageDataUrl(product.imageDataUrl);
    setImageMeta('Existing product photograph loaded');
    setInStock(product.inStock);
    setFeatured(product.featured);
    setFormFeedback(null);
    setActiveTab('products');
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInOwnerWithGoogle();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setAuthError(message);
    } finally {
      setSigningIn(false);
    }
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setCompressingImage(true);
    setFormFeedback(null);
    try {
      const processed = await compressProductImage(file);
      setImageDataUrl(processed.dataUrl);
      const kb = Math.max(1, Math.round(processed.sizeBytes / 1024));
      setImageMeta(`Ready (${processed.width}×${processed.height}px · ${kb} KB)`);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Could not process the selected photo.',
      });
    } finally {
      setCompressingImage(false);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void handleImageFile(file);
  };

  const handleQuickAddInlineCategory = async () => {
    const clean = inlineCategoryName.trim();
    if (!clean) return;
    try {
      await createCategory(clean, (categories.length + 1) * 10);
      setCategory(clean);
      setInlineCategoryName('');
      setShowInlineCategory(false);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not create category.',
      });
    }
  };

  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setFormFeedback({ type: 'error', message: 'Please enter a product name.' });
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormFeedback({
        type: 'error',
        message: 'Please enter a valid price in Indian Rupees (₹).',
      });
      return;
    }
    if (!imageDataUrl) {
      setFormFeedback({
        type: 'error',
        message: 'Please upload a product photograph from your phone or computer.',
      });
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        name: name.trim(),
        price: parsedPrice,
        category: category.trim(),
        description: description.trim(),
        imageDataUrl,
        inStock,
        featured,
      };

      if (editingProductId) {
        await updateProduct(editingProductId, payload);
        setFormFeedback({
          type: 'success',
          message: `"${payload.name}" updated and published to the live store.`,
        });
      } else {
        await createProduct(payload);
        setFormFeedback({
          type: 'success',
          message: `"${payload.name}" added and published to the live store.`,
        });
      }

      // Ensure category exists in Firestore categories collection if none seeded yet
      if (categories.length === 0) {
        await seedDefaultCategories().catch(() => undefined);
      }

      resetProductForm();
    } catch (err) {
      setFormFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to save product. Please verify your owner sign-in.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setBusyProductId(productId);
    try {
      await deleteProduct(productId);
      if (editingProductId === productId) {
        resetProductForm();
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete product.',
      });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleToggleStock = async (product: Product) => {
    setBusyProductId(product.id);
    try {
      await toggleProductStock(product);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update stock status.',
      });
    } finally {
      setBusyProductId(null);
    }
  };

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setCategoryBusy(true);
    setCategoryFeedback(null);
    try {
      await createCategory(newCategoryName, (categories.length + 1) * 10);
      setCategoryFeedback(`Category "${newCategoryName.trim()}" added.`);
      setNewCategoryName('');
    } catch (err) {
      setCategoryFeedback(
        err instanceof Error ? err.message : 'Unable to add category.',
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleSeedCategories = async () => {
    setCategoryBusy(true);
    setCategoryFeedback(null);
    try {
      await seedDefaultCategories();
      setCategoryFeedback('Standard clothing categories restored.');
    } catch (err) {
      setCategoryFeedback(
        err instanceof Error ? err.message : 'Unable to restore standard categories.',
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setCategoryBusy(true);
    setCategoryFeedback(null);
    try {
      await deleteCategory(catId);
    } catch (err) {
      setCategoryFeedback(
        err instanceof Error ? err.message : 'Unable to delete category.',
      );
    } finally {
      setCategoryBusy(false);
    }
  };

  const handleAddAdminEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setTeamBusy(true);
    setTeamFeedback(null);
    try {
      await addAuthorizedAdminEmail(newAdminEmail, newAdminLabel);
      setTeamFeedback(`Authorized ${newAdminEmail.trim().toLowerCase()} for owner access.`);
      setNewAdminEmail('');
      setNewAdminLabel('');
    } catch (err) {
      setTeamFeedback(
        err instanceof Error ? err.message : 'Unable to add authorized email.',
      );
    } finally {
      setTeamBusy(false);
    }
  };

  const handleRemoveAdminEmail = async (emailKey: string) => {
    setTeamBusy(true);
    setTeamFeedback(null);
    try {
      await removeAuthorizedAdminEmail(emailKey);
    } catch (err) {
      setTeamFeedback(
        err instanceof Error ? err.message : 'Unable to remove authorized email.',
      );
    } finally {
      setTeamBusy(false);
    }
  };

  // --- Gate 1: Auth Loading ---
  if (authLoading || adminCheckLoading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-10">
          <p className="text-sm font-medium text-[#57534E]">
            Verifying owner session...
          </p>
        </div>
      </div>
    );
  }

  // --- Gate 2: Not Signed In ---
  if (!user) {
    return (
      <section className="max-w-xl mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-8 sm:p-10 shadow-sm">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-2 text-sm text-[#57534E] hover:text-[#1C1917] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-[#6B1D2F] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#A67C2E] font-semibold">
                Owner Access Only
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
                VS TEXTILE Admin Login
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-6">
            Sign in with your authorized Google account to upload product photographs, set
            prices in Indian Rupees (₹), manage categories, and publish updates directly to
            your website.
          </p>

          {authError && (
            <div className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 min-h-[50px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>

          <p className="text-xs text-[#57534E] mt-5 leading-relaxed">
            Authorized primary owner account: <span className="font-medium text-[#1C1917]">{BUSINESS_INFO.primaryOwnerEmail}</span>. Additional owner or manager emails can be authorized inside the dashboard.
          </p>
        </div>
      </section>
    );
  }

  // --- Gate 3: Signed In, Not Authorized ---
  if (!isAdmin) {
    return (
      <section className="max-w-xl mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-8 sm:p-10 shadow-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A3412] font-semibold mb-2">
            Authorization Required
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] mb-3">
            This Account Does Not Have Owner Access
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed mb-5">
            You are currently signed in as{' '}
            <span className="font-semibold text-[#1C1917]">{user.email}</span>. Only the
            store owner or accounts authorized in the Team settings can modify VS TEXTILE
            products and prices.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#6B1D2F] text-white text-sm font-medium rounded-xl hover:bg-[#531423] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-xl hover:bg-[#EAE3D7] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- Authenticated Admin Studio ---
  const inStockCount = products.filter((p) => p.inStock).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Admin Header */}
      <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5 sm:p-6 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#A67C2E] font-semibold">
            VS TEXTILE · Owner Management Studio
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
            Store Catalogue &amp; Inventory
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E] mt-1">
            Signed in as <span className="font-medium text-[#1C1917]">{user.email}</span> ·
            Changes publish immediately to customers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-sm text-[#57534E] tabular-nums pr-2">
            <span className="font-semibold text-[#1C1917]">{products.length}</span> products
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-[#2E6B47]">{inStockCount}</span> in stock
          </div>

          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-lg hover:bg-[#EAE3D7] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Live Storefront</span>
          </button>

          <button
            type="button"
            onClick={() => void signOutOwner()}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-white text-[#57534E] border border-[#D9D0C1] text-sm font-medium rounded-lg hover:text-[#1C1917] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
        role="tablist"
        aria-label="Admin sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'products'}
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'products'
              ? 'bg-[#6B1D2F] text-white'
              : 'bg-white border border-[#E6E0D4] text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          Products &amp; Photos ({products.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'categories'}
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-[#6B1D2F] text-white'
              : 'bg-white border border-[#E6E0D4] text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          Categories ({availableCategoryNames.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'team'}
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'team'
              ? 'bg-[#6B1D2F] text-white'
              : 'bg-white border border-[#E6E0D4] text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          Owner Access &amp; Guide
        </button>
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Product Form */}
          <div
            ref={formTopRef}
            className="lg:col-span-5 bg-white border border-[#E6E0D4] rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                {editingProductId ? 'Edit Clothing Item' : 'Add New Clothing Item'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs font-medium text-[#6B1D2F] hover:underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {formFeedback && (
              <div
                className={`mb-5 p-3.5 rounded-xl text-sm border ${
                  formFeedback.type === 'success'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                {formFeedback.message}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="space-y-5">
              {/* Photo Upload Area */}
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-2">
                  Product Photograph *
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="sr-only"
                  id="product-photo-upload"
                />

                {imageDataUrl ? (
                  <div className="space-y-3">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#D9D0C1] bg-[#F3EFE8]">
                      <ProductImage src={imageDataUrl} alt={name || 'Product preview'} />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[#57534E]">
                        {compressingImage ? 'Optimizing photo...' : imageMeta}
                      </span>
                      <label
                        htmlFor="product-photo-upload"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-[#F3EFE8] text-[#1C1917] text-xs font-medium rounded-lg hover:bg-[#EAE3D7] transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Change Photo</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="product-photo-upload"
                    className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-[#D9D0C1] rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE8] transition-colors text-center cursor-pointer"
                  >
                    <ImagePlus className="w-8 h-8 text-[#6B1D2F]" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[#1C1917]">
                      {compressingImage
                        ? 'Processing photograph...'
                        : 'Tap to Upload or Take Photo'}
                    </span>
                    <span className="text-xs text-[#57534E]">
                      Works from mobile camera, gallery, or computer (JPG, PNG, WebP)
                    </span>
                  </label>
                )}
              </div>

              {/* Product Name */}
              <div>
                <label
                  htmlFor="product-name"
                  className="block text-sm font-semibold text-[#1C1917] mb-1.5"
                >
                  Product Name *
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Kanjeevaram Maroon Zari Silk Saree"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm text-[#1C1917] focus:outline-none focus:border-[#6B1D2F] focus:ring-1 focus:ring-[#6B1D2F]"
                />
              </div>

              {/* Price & Category Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="product-price"
                    className="block text-sm font-semibold text-[#1C1917] mb-1.5"
                  >
                    Price (₹ INR) *
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    required
                    min="0"
                    max="10000000"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g., 1450"
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm text-[#1C1917] tabular-nums focus:outline-none focus:border-[#6B1D2F] focus:ring-1 focus:ring-[#6B1D2F]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="product-category"
                      className="block text-sm font-semibold text-[#1C1917]"
                    >
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowInlineCategory((prev) => !prev)}
                      className="text-xs font-medium text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      + New
                    </button>
                  </div>
                  <select
                    id="product-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm text-[#1C1917] focus:outline-none focus:border-[#6B1D2F] focus:ring-1 focus:ring-[#6B1D2F]"
                  >
                    {availableCategoryNames.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {showInlineCategory && (
                <div className="flex items-center gap-2 p-3 bg-[#F3EFE8] rounded-xl">
                  <input
                    type="text"
                    maxLength={60}
                    value={inlineCategoryName}
                    onChange={(e) => setInlineCategoryName(e.target.value)}
                    placeholder="New category name (e.g., Kurtis)"
                    className="flex-1 px-3 py-2 bg-white border border-[#D9D0C1] rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void handleQuickAddInlineCategory()}
                    className="px-3.5 py-2 bg-[#6B1D2F] text-white text-xs font-semibold rounded-lg hover:bg-[#531423] cursor-pointer whitespace-nowrap"
                  >
                    Add
                  </button>
                </div>
              )}

              {/* Description */}
              <div>
                <label
                  htmlFor="product-description"
                  className="block text-sm font-semibold text-[#1C1917] mb-1.5"
                >
                  Short Description
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fabric type, available sizes, colours, or occasion..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm text-[#1C1917] focus:outline-none focus:border-[#6B1D2F] focus:ring-1 focus:ring-[#6B1D2F]"
                />
              </div>

              {/* Availability & Featured Checkboxes */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 accent-[#6B1D2F] rounded cursor-pointer"
                  />
                  <span>Available in stock</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#6B1D2F] rounded cursor-pointer"
                  />
                  <span>Highlight near top</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={savingProduct || compressingImage}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {editingProductId ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>
                  {savingProduct
                    ? 'Saving to Store...'
                    : editingProductId
                      ? 'Save & Publish Changes'
                      : 'Publish Product to Website'}
                </span>
              </button>
            </form>
          </div>

          {/* Right Panel: Existing Product Inventory */}
          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Published Inventory ({filteredInventory.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-52">
                  <Search
                    className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    placeholder="Filter inventory..."
                    aria-label="Filter inventory"
                    className="w-full pl-9 pr-3 py-2 min-h-[40px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm"
                  />
                </div>

                <select
                  value={inventoryCategoryFilter}
                  onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                  aria-label="Filter inventory by category"
                  className="px-3 py-2 min-h-[40px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm"
                >
                  <option value="All">All Categories</option>
                  {availableCategoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="py-12 px-4 text-center bg-[#FAF8F5] rounded-xl border border-[#E6E0D4]">
                <p className="text-base font-semibold text-[#1C1917]">
                  No products published yet
                </p>
                <p className="text-sm text-[#57534E] mt-1 max-w-md mx-auto">
                  Use the form on the left to upload your first clothing photograph, set its
                  price in ₹, and publish it live to your customers.
                </p>
              </div>
            ) : filteredInventory.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#57534E]">
                No items match your inventory filter.
              </div>
            ) : (
              <div className="divide-y divide-[#F0EBE1]">
                {filteredInventory.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#F3EFE8] border border-[#E6E0D4] shrink-0">
                      <ProductImage src={item.imageDataUrl} alt={item.name} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#57534E]">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={item.inStock ? 'text-[#2E6B47]' : 'text-[#9A3412]'}>
                          {item.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-[#1C1917] truncate mt-0.5">
                        {item.name}
                      </h3>
                      <p className="text-sm font-bold text-[#6B1D2F] tabular-nums mt-0.5">
                        {formatINR(item.price)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyProductId === item.id}
                        onClick={() => void handleToggleStock(item)}
                        className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {item.inStock ? 'Mark Sold Out' : 'Mark In Stock'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#F3EFE8] text-[#1C1917] rounded-lg hover:bg-[#EAE3D7] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyProductId === item.id}
                            onClick={() => void handleDeleteProduct(item.id)}
                            className="px-3 py-2 min-h-[40px] text-xs font-semibold bg-[#991B1B] text-white rounded-lg hover:bg-[#7F1D1D] cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-2 min-h-[40px] text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-medium text-[#991B1B] bg-[#FEF2F2] rounded-lg hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E6E0D4] rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-2">
              Add Clothing Category
            </h2>
            <p className="text-sm text-[#57534E] mb-5">
              Create categories such as Sarees, Shirts, T-Shirts, Pants, Women&apos;s Wear,
              Men&apos;s Wear, Kids&apos; Wear, or seasonal collections.
            </p>

            {categoryFeedback && (
              <div className="mb-4 p-3 rounded-lg bg-[#F3EFE8] text-sm text-[#1C1917]">
                {categoryFeedback}
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label
                  htmlFor="new-category-name"
                  className="block text-sm font-semibold text-[#1C1917] mb-1.5"
                >
                  Category Name
                </label>
                <input
                  id="new-category-name"
                  type="text"
                  required
                  maxLength={60}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Bridal Silk Sarees"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={categoryBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#F0EBE1]">
              <button
                type="button"
                disabled={categoryBusy}
                onClick={() => void handleSeedCategories()}
                className="w-full px-4 py-2.5 min-h-[44px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-xl hover:bg-[#EAE3D7] transition-colors cursor-pointer"
              >
                Restore Standard Store Categories (7)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-4">
              Active Categories
            </h2>
            {categories.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                Currently using the 7 built-in store categories. Click &ldquo;Restore Standard
                Store Categories&rdquo; or add a custom category to customize this list.
              </p>
            ) : (
              <div className="divide-y divide-[#F0EBE1]">
                {categories.map((cat) => {
                  const count = products.filter(
                    (p) => p.category.toLowerCase() === cat.name.toLowerCase(),
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#1C1917]">{cat.name}</p>
                        <p className="text-xs text-[#57534E] tabular-nums">
                          {count} {count === 1 ? 'product' : 'products'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={categoryBusy}
                        onClick={() => void handleDeleteCategory(cat.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#991B1B] bg-[#FEF2F2] rounded-lg hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: OWNER ACCESS & GUIDE */}
      {activeTab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white border border-[#E6E0D4] rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-2">
              Authorized Owner &amp; Manager Accounts
            </h2>
            <p className="text-sm text-[#57534E] mb-5">
              Grant another Google account permission to sign in from their phone or computer
              and manage VS TEXTILE stock.
            </p>

            {teamFeedback && (
              <div className="mb-4 p-3 rounded-lg bg-[#F3EFE8] text-sm text-[#1C1917]">
                {teamFeedback}
              </div>
            )}

            <form onSubmit={handleAddAdminEmail} className="space-y-3 mb-6">
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-sm font-semibold text-[#1C1917] mb-1"
                >
                  Google Email Address
                </label>
                <input
                  id="admin-email-input"
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="e.g., vstextile.owner@gmail.com"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-label-input"
                  className="block text-sm font-semibold text-[#1C1917] mb-1"
                >
                  Name or Role (Optional)
                </label>
                <input
                  id="admin-label-input"
                  type="text"
                  maxLength={120}
                  value={newAdminLabel}
                  onChange={(e) => setNewAdminLabel(e.target.value)}
                  placeholder="e.g., Shop Owner"
                  className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={teamBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Authorize Google Account</span>
              </button>
            </form>

            <div className="border-t border-[#F0EBE1] pt-4 space-y-3">
              <div className="flex items-center justify-between gap-4 py-2">
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">
                    {BUSINESS_INFO.primaryOwnerEmail}
                  </p>
                  <p className="text-xs text-[#57534E]">Primary Store Owner</p>
                </div>
              </div>

              {adminEmails.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-4 py-2 border-t border-[#F5F2EC]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">{entry.email}</p>
                    <p className="text-xs text-[#57534E]">{entry.label || 'Store Manager'}</p>
                  </div>
                  <button
                    type="button"
                    disabled={teamBusy}
                    onClick={() => void handleRemoveAdminEmail(entry.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] rounded-lg hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F3EFE8] border border-[#E6E0D4] rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-4">
              Quick Owner Guide
            </h2>
            <ol className="space-y-4 text-sm text-[#1C1917] leading-relaxed">
              <li>
                <span className="font-semibold">1. Adding a New Product:</span> Open the
                Products &amp; Photos tab, tap &ldquo;Tap to Upload or Take Photo&rdquo; to
                choose an image from your phone camera or computer, enter the product name and
                price in ₹, pick a category, and click &ldquo;Publish Product to Website&rdquo;.
              </li>
              <li>
                <span className="font-semibold">2. Updating Prices or Photos:</span> Find the
                item in Published Inventory and tap &ldquo;Edit&rdquo;. Update the price,
                description, or photograph and click &ldquo;Save &amp; Publish Changes&rdquo;.
              </li>
              <li>
                <span className="font-semibold">3. Hiding Sold-Out Stock:</span> Tap
                &ldquo;Mark Sold Out&rdquo; to keep the item listed as out of stock, or tap
                &ldquo;Delete&rdquo; to remove it permanently from your website.
              </li>
              <li>
                <span className="font-semibold">4. Instant Updates:</span> All additions,
                price edits, and removals are saved permanently in the cloud database and appear
                on the customer storefront immediately.
              </li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
