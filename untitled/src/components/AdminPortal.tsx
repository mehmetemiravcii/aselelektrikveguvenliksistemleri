import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Shield,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  isValidImageReference,
  Product,
  ProductCategory,
  resolveProductImage,
  SiteSettings,
  StockStatus,
  STUDIO_IMAGE_PRESETS,
} from '../data/products';

interface AdminPortalProps {
  token: string;
  username: string;
  onExitToSite: () => void;
  onLogout: () => void;
  onCatalogSynced: (products: Product[], settings: SiteSettings) => void;
}

type AdminTab = 'overview' | 'products' | 'settings' | 'security';
type VisibilityFilter = 'all' | 'visible' | 'hidden' | 'featured' | 'with_image' | 'no_image';

interface ProductDraft {
  id?: string;
  title: string;
  category: ProductCategory;
  subcategory: string;
  description: string;
  specs: string;
  priceLabel: string;
  stockStatus: StockStatus;
  featured: boolean;
  featuredInAll: boolean;
  hidden: boolean;
  image: string;
  externalPhotoUrl: string;
}

const EMPTY_DRAFT: ProductDraft = {
  title: '',
  category: 'kamera',
  subcategory: 'Güvenlik Kamerası',
  description: '',
  specs: '',
  priceLabel: '',
  stockStatus: 'in_stock',
  featured: false,
  featuredInAll: false,
  hidden: false,
  image: '',
  externalPhotoUrl: '',
};

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  elektrik: 'Elektrik',
  kamera: 'Kamera',
  alarm: 'Alarm',
  bilgisayar: 'Bilgisayar & Ağ',
};

const STOCK_LABELS: Record<StockStatus, string> = {
  in_stock: 'Stokta',
  low_stock: 'Az Stok',
  out_of_stock: 'Tükendi',
};

export default function AdminPortal({
  token,
  username,
  onExitToSite,
  onLogout,
  onCatalogSynced,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [authMode, setAuthMode] = useState<'env' | 'claimed'>('claimed');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | ProductCategory>('all');
  const [visFilter, setVisFilter] = useState<VisibilityFilter>('all');

  // Product editor drawer/modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Settings form state
  const [savingSettings, setSavingSettings] = useState(false);

  // Security / reset state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const fetchAdminCatalog = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/catalog', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as {
        products: Product[];
        siteSettings: SiteSettings;
        authMode?: 'env' | 'claimed';
      };
      setProducts(data.products);
      setSettings(data.siteSettings);
      if (data.authMode) setAuthMode(data.authMode);
      onCatalogSynced(
        data.products.filter((p) => !p.hidden),
        data.siteSettings
      );
    } catch {
      showToast('error', 'Katalog verileri alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminCatalog();
  }, [token]);

  const syncPublic = (nextProducts: Product[], nextSettings?: SiteSettings | null) => {
    setProducts(nextProducts);
    if (nextSettings) setSettings(nextSettings);
    const activeSettings = nextSettings || settings;
    if (activeSettings) {
      onCatalogSynced(
        nextProducts.filter((p) => !p.hidden),
        activeSettings
      );
    }
  };

  // --- Computed Metrics ---
  const stats = useMemo(() => {
    const total = products.length;
    const visible = products.filter((p) => !p.hidden).length;
    const hidden = total - visible;
    const featured = products.filter((p) => p.featured).length;
    const withImage = products.filter((p) => Boolean(resolveProductImage(p.image))).length;
    const byCategory: Record<ProductCategory, number> = {
      elektrik: 0,
      kamera: 0,
      alarm: 0,
      bilgisayar: 0,
    };
    for (const item of products) {
      byCategory[item.category] += 1;
    }
    return { total, visible, hidden, featured, withImage, byCategory };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return products.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (visFilter === 'visible' && p.hidden) return false;
      if (visFilter === 'hidden' && !p.hidden) return false;
      if (visFilter === 'featured' && !p.featured) return false;
      if (visFilter === 'with_image' && !resolveProductImage(p.image)) return false;
      if (visFilter === 'no_image' && resolveProductImage(p.image)) return false;
      if (q) {
        const text = `${p.title} ${p.subcategory} ${p.description} ${p.specs}`.toLocaleLowerCase(
          'tr-TR'
        );
        return text.includes(q);
      }
      return true;
    });
  }, [products, search, catFilter, visFilter]);

  // --- Product Actions ---
  const openCreateEditor = () => {
    setDraft({ ...EMPTY_DRAFT });
    setEditorOpen(true);
  };

  const openEditEditor = (product: Product) => {
    setDraft({
      id: product.id,
      title: product.title,
      category: product.category,
      subcategory: product.subcategory,
      description: product.description,
      specs: product.specs,
      priceLabel: product.priceLabel || '',
      stockStatus: product.stockStatus || 'in_stock',
      featured: Boolean(product.featured),
      featuredInAll: Boolean(product.featuredInAll),
      hidden: Boolean(product.hidden),
      image: product.image || '',
      externalPhotoUrl: product.externalPhotoUrl || '',
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.description.trim()) {
      showToast('error', 'Ürün adı ve açıklaması zorunludur.');
      return;
    }
    if (!isValidImageReference(draft.image)) {
      showToast('error', 'Görsel adresi geçerli bir HTTPS bağlantısı veya yüklü görsel olmalıdır.');
      return;
    }

    setSavingProduct(true);
    try {
      const isEdit = Boolean(draft.id);
      const url = isEdit
        ? `/api/admin/products/${encodeURIComponent(draft.id!)}`
        : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(draft),
      });

      if (res.status === 401) {
        onLogout();
        return;
      }

      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        showToast('error', data.error || 'Ürün kaydedilemedi.');
        return;
      }

      syncPublic(data.products);
      setEditorOpen(false);
      showToast('success', isEdit ? 'Ürün güncellendi.' : 'Yeni ürün kataloğa eklendi.');
    } catch {
      showToast('error', 'Bağlantı hatası nedeniyle kayıt yapılamadı.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickPatch = async (product: Product, patch: Partial<Product>, successText: string) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ ...product, ...patch }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        showToast('error', data.error || 'İşlem başarısız oldu.');
        return;
      }
      syncPublic(data.products);
      showToast('success', successText);
    } catch {
      showToast('error', 'Sunucuya ulaşılamadı.');
    }
  };

  const handleDuplicate = async (product: Product) => {
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(product.id)}/duplicate`,
        {
          method: 'POST',
          headers: authHeaders,
        }
      );
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        showToast('error', data.error || 'Ürün kopyalanamadı.');
        return;
      }
      syncPublic(data.products);
      showToast('success', `"${product.title}" kopyalandı.`);
    } catch {
      showToast('error', 'Kopyalama sırasında hata oluştu.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        showToast('error', data.error || 'Ürün silinemedi.');
        return;
      }
      syncPublic(data.products);
      setDeletingId(null);
      showToast('success', 'Ürün katalogdan silindi.');
    } catch {
      showToast('error', 'Silme işlemi başarısız oldu.');
    }
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      showToast('error', 'Görsel boyutu en fazla 4 MB olabilir.');
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read_failed'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ dataBase64 }),
      });

      if (res.status === 401) {
        onLogout();
        return;
      }

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast('error', data.error || 'Görsel yüklenemedi.');
        return;
      }

      setDraft((prev) => ({
        ...prev,
        image: data.url!,
        featured: true,
        featuredInAll: true,
      }));
      showToast('success', 'Görsel yüklendi. Kaydetmek için ürünü kaydedin.');
    } catch {
      showToast('error', 'Görsel yüklenirken hata oluştu.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  // --- Site Settings Save ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(settings),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as { siteSettings?: SiteSettings; error?: string };
      if (!res.ok || !data.siteSettings) {
        showToast('error', data.error || 'Ayarlar kaydedilemedi.');
        return;
      }
      syncPublic(products, data.siteSettings);
      showToast('success', 'Site ayarları canlı olarak güncellendi.');
    } catch {
      showToast('error', 'Ayarlar kaydedilirken hata oluştu.');
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Password Change ---
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.status === 401) {
        const errData = (await res.json()) as { error?: string };
        showToast('error', errData.error || 'Mevcut şifre hatalı.');
        return;
      }
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        showToast('error', data.error || 'Şifre güncellenemedi.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      showToast('success', 'Admin şifresi güvenli şekilde güncellendi.');
    } catch {
      showToast('error', 'Şifre değiştirilirken hata oluştu.');
    } finally {
      setChangingPassword(false);
    }
  };

  // --- Export Backup JSON ---
  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      siteSettings: settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `asel-katalog-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('success', 'Katalog yedeği JSON olarak indirildi.');
  };

  // --- Reset to Default ---
  const handleResetCatalog = async () => {
    setResetting(true);
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: authHeaders,
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as {
        products?: Product[];
        siteSettings?: SiteSettings;
        error?: string;
      };
      if (!res.ok || !data.products) {
        showToast('error', data.error || 'Sıfırlama başarısız oldu.');
        return;
      }
      syncPublic(data.products, data.siteSettings || settings);
      setConfirmReset(false);
      showToast('success', 'Varsayılan 50 ürün ve site ayarları geri yüklendi.');
    } catch {
      showToast('error', 'Sıfırlama sırasında hata oluştu.');
    } finally {
      setResetting(false);
    }
  };

  const previewImageSrc = resolveProductImage(draft.image);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-title">ASEL Yönetim</span>
          <span className="admin-sidebar-user">Oturum: {username}</span>
        </div>

        <nav className="admin-nav" aria-label="Yönetim Menüsü">
          <button
            type="button"
            className={`admin-nav-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={17} aria-hidden="true" />
            <span>Genel Bakış</span>
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${activeTab === 'products' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={17} aria-hidden="true" />
            <span>Ürün Yönetimi</span>
            <span className="admin-nav-count">{stats.total}</span>
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${activeTab === 'settings' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={17} aria-hidden="true" />
            <span>Site Ayarları</span>
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${activeTab === 'security' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield size={17} aria-hidden="true" />
            <span>Güvenlik &amp; Yedek</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-ghost-btn" onClick={onExitToSite}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Siteye Dön</span>
          </button>
          <button type="button" className="admin-logout-btn" onClick={onLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>ASEL Portal</span>
            <span aria-hidden="true">/</span>
            <strong>
              {activeTab === 'overview' && 'Genel Bakış'}
              {activeTab === 'products' && 'Ürün Yönetimi'}
              {activeTab === 'settings' && 'Site Ayarları & Duyuru'}
              {activeTab === 'security' && 'Güvenlik & Yedekleme'}
            </strong>
          </div>

          <div className="admin-topbar-actions">
            <button type="button" className="admin-primary-btn" onClick={openCreateEditor}>
              <Plus size={16} aria-hidden="true" />
              <span>Yeni Ürün Ekle</span>
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`admin-toast ${toast.type === 'error' ? 'is-error' : 'is-success'}`}
            role="status"
          >
            {toast.type === 'success' ? (
              <Check size={16} aria-hidden="true" />
            ) : (
              <X size={16} aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {loading ? (
          <div className="admin-loading-panel">Yönetim verileri yükleniyor...</div>
        ) : (
          <>
            {/* --- TAB 1: OVERVIEW --- */}
            {activeTab === 'overview' && (
              <div className="admin-content-stack">
                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card">
                    <span className="admin-kpi-label">Toplam Katalog</span>
                    <strong className="admin-kpi-value">{stats.total}</strong>
                    <span className="admin-kpi-sub">Kayıtlı ürün adedi</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="admin-kpi-label">Yayında</span>
                    <strong className="admin-kpi-value">{stats.visible}</strong>
                    <span className="admin-kpi-sub">{stats.hidden} gizli ürün</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="admin-kpi-label">Öne Çıkan Vitrin</span>
                    <strong className="admin-kpi-value">{stats.featured}</strong>
                    <span className="admin-kpi-sub">Üst vitrinde sergilenen</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="admin-kpi-label">Görselli Ürün</span>
                    <strong className="admin-kpi-value">{stats.withImage}</strong>
                    <span className="admin-kpi-sub">
                      {stats.total - stats.withImage} ürün kompakt rafta
                    </span>
                  </div>
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>Kategori Dağılımı</h3>
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={handleExportBackup}
                    >
                      <Download size={15} aria-hidden="true" />
                      <span>Yedek İndir (JSON)</span>
                    </button>
                  </div>

                  <div className="admin-cat-bars">
                    {(['elektrik', 'kamera', 'alarm', 'bilgisayar'] as ProductCategory[]).map(
                      (cat) => {
                        const count = stats.byCategory[cat];
                        const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                        return (
                          <div key={cat} className="admin-bar-row">
                            <div className="admin-bar-meta">
                              <span>{CATEGORY_LABELS[cat]}</span>
                              <span className="admin-mono">
                                {count} ürün ({pct}%)
                              </span>
                            </div>
                            <div className="admin-bar-track">
                              <div className="admin-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* --- TAB 2: PRODUCTS MANAGER --- */}
            {activeTab === 'products' && (
              <div className="admin-content-stack">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} className="admin-search-ico" aria-hidden="true" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Ürün adı, marka veya özellik ara..."
                      aria-label="Katalogda ara"
                    />
                    {search && (
                      <button
                        type="button"
                        className="admin-clear-ico"
                        onClick={() => setSearch('')}
                        aria-label="Temizle"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <div className="admin-select-group">
                    <select
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value as 'all' | ProductCategory)}
                      aria-label="Kategori filtresi"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          Kategori: {opt.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={visFilter}
                      onChange={(e) => setVisFilter(e.target.value as VisibilityFilter)}
                      aria-label="Durum filtresi"
                    >
                      <option value="all">Durum: Tümü</option>
                      <option value="visible">Yalnızca Yayında</option>
                      <option value="hidden">Yalnızca Gizli</option>
                      <option value="featured">Öne Çıkanlar</option>
                      <option value="with_image">Görselli Ürünler</option>
                      <option value="no_image">Görselsiz (Raf)</option>
                    </select>
                  </div>
                </div>

                <div className="admin-table-meta">
                  <span>
                    Gösterilen: <strong className="admin-mono">{filteredProducts.length}</strong> /{' '}
                    <span className="admin-mono">{products.length}</span> ürün
                  </span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="admin-panel-card admin-empty-box">
                    <p>Filtrelerle eşleşen ürün bulunamadı.</p>
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={() => {
                        setSearch('');
                        setCatFilter('all');
                        setVisFilter('all');
                      }}
                    >
                      Filtreleri Sıfırla
                    </button>
                  </div>
                ) : (
                  <div className="admin-product-list">
                    {filteredProducts.map((product) => {
                      const imgSrc = resolveProductImage(product.image);
                      const isDeleting = deletingId === product.id;

                      return (
                        <div
                          key={product.id}
                          className={`admin-product-row ${product.hidden ? 'is-hidden-row' : ''}`}
                        >
                          <div className="admin-row-thumb">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={product.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <ImageIcon size={18} aria-hidden="true" />
                            )}
                          </div>

                          <div className="admin-row-info">
                            <div className="admin-row-kicker">
                              <span>{CATEGORY_LABELS[product.category]}</span>
                              <span aria-hidden="true">·</span>
                              <span>{product.subcategory}</span>
                              <span aria-hidden="true">·</span>
                              <span className="admin-mono">
                                {STOCK_LABELS[product.stockStatus || 'in_stock']}
                              </span>
                              {product.priceLabel && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="admin-mono admin-price-text">
                                    {product.priceLabel}
                                  </span>
                                </>
                              )}
                              {product.hidden && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="admin-hidden-flag">Sitede Gizli</span>
                                </>
                              )}
                            </div>
                            <h4 className="admin-row-title">{product.title}</h4>
                            <p className="admin-row-specs">{product.specs}</p>
                          </div>

                          <div className="admin-row-actions">
                            {isDeleting ? (
                              <div className="admin-confirm-inline">
                                <span>Silinsin mi?</span>
                                <button
                                  type="button"
                                  className="admin-danger-btn"
                                  onClick={() => handleDelete(product.id)}
                                >
                                  Evet, Sil
                                </button>
                                <button
                                  type="button"
                                  className="admin-secondary-btn"
                                  onClick={() => setDeletingId(null)}
                                >
                                  Vazgeç
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className={`admin-icon-btn ${product.featured ? 'is-starred' : ''}`}
                                  title={
                                    product.featured
                                      ? 'Öne çıkanlardan çıkar'
                                      : 'Öne çıkan vitrine al'
                                  }
                                  onClick={() =>
                                    handleQuickPatch(
                                      product,
                                      {
                                        featured: !product.featured,
                                        featuredInAll: !product.featured,
                                      },
                                      !product.featured
                                        ? 'Ürün öne çıkan vitrine alındı.'
                                        : 'Ürün öne çıkanlardan çıkarıldı.'
                                    )
                                  }
                                >
                                  <Star size={16} aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  className={`admin-icon-btn ${product.hidden ? 'is-muted' : ''}`}
                                  title={product.hidden ? 'Sitede yayınla' : 'Siteden gizle'}
                                  onClick={() =>
                                    handleQuickPatch(
                                      product,
                                      { hidden: !product.hidden },
                                      !product.hidden
                                        ? 'Ürün sitede gizlendi.'
                                        : 'Ürün yeniden yayına alındı.'
                                    )
                                  }
                                >
                                  {product.hidden ? (
                                    <EyeOff size={16} aria-hidden="true" />
                                  ) : (
                                    <Eye size={16} aria-hidden="true" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  className="admin-icon-btn"
                                  title="Ürünü kopyala"
                                  onClick={() => handleDuplicate(product)}
                                >
                                  <Copy size={16} aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  className="admin-edit-btn"
                                  onClick={() => openEditEditor(product)}
                                >
                                  <Pencil size={15} aria-hidden="true" />
                                  <span>Düzenle</span>
                                </button>

                                <button
                                  type="button"
                                  className="admin-icon-btn is-danger"
                                  title="Ürünü sil"
                                  onClick={() => setDeletingId(product.id)}
                                >
                                  <Trash2 size={16} aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* --- TAB 3: SITE SETTINGS --- */}
            {activeTab === 'settings' && settings && (
              <form onSubmit={handleSaveSettings} className="admin-content-stack">
                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>Üst Duyuru Bandı</h3>
                    <label className="admin-toggle-label">
                      <input
                        type="checkbox"
                        checked={settings.announcementEnabled}
                        onChange={(e) =>
                          setSettings({ ...settings, announcementEnabled: e.target.checked })
                        }
                      />
                      <span>Sitenin en üstünde duyuru bandı göster</span>
                    </label>
                  </div>
                  <div className="admin-field">
                    <label htmlFor="set-announcement">Duyuru Metni</label>
                    <input
                      id="set-announcement"
                      type="text"
                      value={settings.announcementText}
                      onChange={(e) =>
                        setSettings({ ...settings, announcementText: e.target.value })
                      }
                      placeholder="Örn: Reyhanlı içi ücretsiz keşif ve aynı gün montaj!"
                    />
                  </div>
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>Giriş Ekranı (Hero) Metinleri</h3>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label htmlFor="set-eyebrow">Üst Küçük Başlık</label>
                      <input
                        id="set-eyebrow"
                        type="text"
                        value={settings.heroEyebrow}
                        onChange={(e) => setSettings({ ...settings, heroEyebrow: e.target.value })}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-title-start">Ana Başlık (Beyaz Kısım)</label>
                      <input
                        id="set-title-start"
                        type="text"
                        value={settings.heroTitleStart}
                        onChange={(e) =>
                          setSettings({ ...settings, heroTitleStart: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-title-hi">Ana Başlık (Kırmızı Vurgu)</label>
                      <input
                        id="set-title-hi"
                        type="text"
                        value={settings.heroTitleHighlight}
                        onChange={(e) =>
                          setSettings({ ...settings, heroTitleHighlight: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field admin-field-full">
                      <label htmlFor="set-lead">Açıklama Paragrafı</label>
                      <textarea
                        id="set-lead"
                        rows={3}
                        value={settings.heroLead}
                        onChange={(e) => setSettings({ ...settings, heroLead: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>İletişim &amp; Mağaza Bilgileri</h3>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label htmlFor="set-phone-disp">Görünen Telefon</label>
                      <input
                        id="set-phone-disp"
                        type="text"
                        value={settings.phoneDisplay}
                        onChange={(e) =>
                          setSettings({ ...settings, phoneDisplay: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-phone-tel">Arama Numarası (Boşluksuz)</label>
                      <input
                        id="set-phone-tel"
                        type="text"
                        value={settings.phoneTel}
                        onChange={(e) => setSettings({ ...settings, phoneTel: e.target.value })}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-wa">WhatsApp Numarası (905...)</label>
                      <input
                        id="set-wa"
                        type="text"
                        value={settings.whatsappNumber}
                        onChange={(e) =>
                          setSettings({ ...settings, whatsappNumber: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-ig">Instagram Kullanıcı Adı (@ olmadan)</label>
                      <input
                        id="set-ig"
                        type="text"
                        value={settings.instagramHandle}
                        onChange={(e) =>
                          setSettings({ ...settings, instagramHandle: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-addr-short">Kısa Adres (Üst Bant)</label>
                      <input
                        id="set-addr-short"
                        type="text"
                        value={settings.addressShort}
                        onChange={(e) =>
                          setSettings({ ...settings, addressShort: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="set-addr-full">Tam Adres (İletişim &amp; Alt Bilgi)</label>
                      <input
                        id="set-addr-full"
                        type="text"
                        value={settings.addressFull}
                        onChange={(e) => setSettings({ ...settings, addressFull: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-save-bar">
                  <button
                    type="submit"
                    className="admin-primary-btn"
                    disabled={savingSettings}
                  >
                    <Save size={16} aria-hidden="true" />
                    <span>{savingSettings ? 'Kaydediliyor...' : 'Site Ayarlarını Kaydet'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* --- TAB 4: SECURITY & BACKUP --- */}
            {activeTab === 'security' && (
              <div className="admin-content-stack">
                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>
                      <KeyRound size={17} aria-hidden="true" /> Admin Şifresi Yönetimi
                    </h3>
                  </div>

                  {authMode === 'env' ? (
                    <p className="admin-help-text">
                      Admin kimlik bilgileri ortam gizli anahtarları (Settings → Secrets) üzerinden
                      yönetiliyor. Şifreyi değiştirmek için <code>ADMIN_PASSWORD</code> gizli
                      anahtarını güncelleyebilirsiniz.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="admin-form-grid">
                      <div className="admin-field">
                        <label htmlFor="cur-pass">Mevcut Şifre</label>
                        <input
                          id="cur-pass"
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="new-pass">Yeni Şifre (En az 6 karakter)</label>
                        <input
                          id="new-pass"
                          type="password"
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <button
                          type="submit"
                          className="admin-primary-btn"
                          disabled={changingPassword}
                        >
                          {changingPassword ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-head">
                    <h3>Yedekleme ve Geri Yükleme</h3>
                  </div>
                  <p className="admin-help-text">
                    Tüm ürün kataloğunuzu ve site ayarlarınızı tek tıkla JSON yedeği olarak
                    indirebilir veya ihtiyaç halinde varsayılan 50 ürünlük başlangıç kataloğuna
                    dönebilirsiniz.
                  </p>
                  <div className="admin-backup-actions">
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={handleExportBackup}
                    >
                      <Download size={16} aria-hidden="true" />
                      <span>Kataloğu Yedekle (JSON)</span>
                    </button>

                    {confirmReset ? (
                      <div className="admin-confirm-inline">
                        <span>Tüm değişiklikler sıfırlansın mı?</span>
                        <button
                          type="button"
                          className="admin-danger-btn"
                          disabled={resetting}
                          onClick={handleResetCatalog}
                        >
                          {resetting ? 'Sıfırlanıyor...' : 'Evet, Varsayılana Dön'}
                        </button>
                        <button
                          type="button"
                          className="admin-secondary-btn"
                          onClick={() => setConfirmReset(false)}
                        >
                          İptal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="admin-danger-outline-btn"
                        onClick={() => setConfirmReset(true)}
                      >
                        <RotateCcw size={16} aria-hidden="true" />
                        <span>Varsayılan Kataloğa Sıfırla</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* --- PRODUCT CREATE / EDIT MODAL --- */}
      {editorOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-editor-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="admin-editor-modal">
            <div className="admin-editor-head">
              <h3 id="product-editor-title">
                {draft.id ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h3>
              <button
                type="button"
                className="admin-icon-close"
                onClick={() => setEditorOpen(false)}
                aria-label="Kapat"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="admin-editor-body">
              <div className="admin-form-grid">
                <div className="admin-field admin-field-full">
                  <label htmlFor="prd-title">Ürün Adı</label>
                  <input
                    id="prd-title"
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="Örn: Dahua 4MP Dual Light IP Kamera"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="prd-cat">Ana Kategori</label>
                  <select
                    id="prd-cat"
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as ProductCategory })
                    }
                  >
                    <option value="elektrik">Elektrik</option>
                    <option value="kamera">Kamera</option>
                    <option value="alarm">Alarm</option>
                    <option value="bilgisayar">Bilgisayar &amp; Ağ</option>
                  </select>
                </div>

                <div className="admin-field">
                  <label htmlFor="prd-sub">Alt Kategori</label>
                  <input
                    id="prd-sub"
                    type="text"
                    value={draft.subcategory}
                    onChange={(e) => setDraft({ ...draft, subcategory: e.target.value })}
                    placeholder="Örn: Güvenlik Kamerası"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="prd-specs">Teknik Özet</label>
                  <input
                    id="prd-specs"
                    type="text"
                    value={draft.specs}
                    onChange={(e) => setDraft({ ...draft, specs: e.target.value })}
                    placeholder="Örn: 4MP · IP67 · H.265+"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="prd-price">Fiyat Etiketi (Opsiyonel)</label>
                  <input
                    id="prd-price"
                    type="text"
                    value={draft.priceLabel}
                    onChange={(e) => setDraft({ ...draft, priceLabel: e.target.value })}
                    placeholder="Örn: 2.450 ₺ (Boş bırakılırsa teklif sorulur)"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="prd-stock">Stok Durumu</label>
                  <select
                    id="prd-stock"
                    value={draft.stockStatus}
                    onChange={(e) =>
                      setDraft({ ...draft, stockStatus: e.target.value as StockStatus })
                    }
                  >
                    <option value="in_stock">Stokta</option>
                    <option value="low_stock">Sınırlı Stok</option>
                    <option value="out_of_stock">Tükendi</option>
                  </select>
                </div>

                <div className="admin-field admin-field-full">
                  <label htmlFor="prd-desc">Açıklama</label>
                  <textarea
                    id="prd-desc"
                    rows={3}
                    required
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    placeholder="Ürünün temel özelliklerini ve kullanım alanını yazın..."
                  />
                </div>
              </div>

              {/* --- IMAGE MANAGEMENT SECTION --- */}
              <div className="admin-image-section">
                <div className="admin-image-head">
                  <h4>Ürün Görseli Yönetimi</h4>
                  {draft.image && (
                    <button
                      type="button"
                      className="admin-remove-img-btn"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          image: '',
                          externalPhotoUrl: '',
                          featured: false,
                          featuredInAll: false,
                        })
                      }
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Görseli Kaldır</span>
                    </button>
                  )}
                </div>

                <div className="admin-image-preview-row">
                  <div className="admin-image-preview-box">
                    {previewImageSrc ? (
                      <img
                        src={previewImageSrc}
                        alt={draft.title || 'Önizleme'}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="admin-image-empty">
                        <ImageIcon size={24} aria-hidden="true" />
                        <span>Görselsiz (Kompakt raf görünümü)</span>
                      </div>
                    )}
                  </div>

                  <div className="admin-image-controls">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handleImageFileSelect}
                    />
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      disabled={uploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={15} aria-hidden="true" />
                      <span>
                        {uploadingImage ? 'Yükleniyor...' : 'Cihazdan Fotoğraf Yükle (Max 4 MB)'}
                      </span>
                    </button>

                    <div className="admin-field">
                      <label htmlFor="prd-img-url">veya HTTPS Görsel Bağlantısı</label>
                      <input
                        id="prd-img-url"
                        type="text"
                        value={draft.image.startsWith('studio:') ? '' : draft.image}
                        onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                        placeholder="https://... (veya aşağıdan hazır stüdyo seçin)"
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-preset-strip">
                  <span className="admin-preset-label">Hazır Stüdyo Görselleri:</span>
                  <div className="admin-preset-grid">
                    {STUDIO_IMAGE_PRESETS.map((preset) => {
                      const active = draft.image === preset.key;
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          className={`admin-preset-btn ${active ? 'is-selected' : ''}`}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              image: preset.key,
                              featured: true,
                              featuredInAll: true,
                            })
                          }
                        >
                          <img src={preset.src} alt={preset.label} />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="admin-check-row">
                <label className="admin-toggle-label">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        featured: e.target.checked,
                        featuredInAll: e.target.checked,
                      })
                    }
                  />
                  <span>Öne çıkan görselli vitrinde göster</span>
                </label>

                <label className="admin-toggle-label">
                  <input
                    type="checkbox"
                    checked={draft.hidden}
                    onChange={(e) => setDraft({ ...draft, hidden: e.target.checked })}
                  />
                  <span>Bu ürünü sitede geçici olarak gizle</span>
                </label>
              </div>

              <div className="admin-editor-footer">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => setEditorOpen(false)}
                >
                  İptal
                </button>
                <button type="submit" className="admin-primary-btn" disabled={savingProduct}>
                  <Save size={16} aria-hidden="true" />
                  <span>{savingProduct ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
