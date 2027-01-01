import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Cpu,
  ExternalLink,
  MessageCircle,
  Search,
  ShieldAlert,
  X,
  Zap,
} from 'lucide-react';
import {
  buildProductWhatsAppUrl,
  CATEGORY_OPTIONS,
  Product,
  ProductCategory,
  resolveProductImage,
} from '../data/products';

interface ProductShowcaseProps {
  products: Product[];
  whatsappNumber: string;
  activeFilter: 'all' | ProductCategory;
  onFilterChange: (filter: 'all' | ProductCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  fullHeight?: boolean;
}

function getCategoryIcon(category: ProductCategory) {
  switch (category) {
    case 'kamera':
      return <Camera size={24} className="text-red-500" aria-hidden="true" />;
    case 'alarm':
      return <ShieldAlert size={24} className="text-red-400" aria-hidden="true" />;
    case 'elektrik':
      return <Zap size={24} className="text-amber-400" aria-hidden="true" />;
    case 'bilgisayar':
      return <Cpu size={24} className="text-zinc-300" aria-hidden="true" />;
  }
}

const FeaturedProductCard: React.FC<{ product: Product; whatsappNumber: string }> = ({
  product,
  whatsappNumber,
}) => {
  const resolvedSrc = resolveProductImage(product.image);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  return (
    <article className="featured-card">
      <div className="featured-media">
        {resolvedSrc && !imgError ? (
          <img
            src={resolvedSrc}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="featured-fallback">
            {getCategoryIcon(product.category)}
            <span>{product.subcategory}</span>
          </div>
        )}
      </div>

      <div className="featured-body">
        <div className="catalog-meta-line">
          <span className="catalog-category-text">{product.subcategory}</span>
          <span aria-hidden="true" className="catalog-dot">·</span>
          <span className="catalog-spec-text">{product.specs}</span>
          {product.stockStatus === 'low_stock' && (
            <>
              <span aria-hidden="true" className="catalog-dot">·</span>
              <span className="catalog-stock-low">Az Stok</span>
            </>
          )}
          {product.stockStatus === 'out_of_stock' && (
            <>
              <span aria-hidden="true" className="catalog-dot">·</span>
              <span className="catalog-stock-out">Tükendi</span>
            </>
          )}
        </div>

        <h3 className="featured-title">{product.title}</h3>
        <p className="featured-desc">{product.description}</p>

        {product.priceLabel && (
          <div className="catalog-price-text">{product.priceLabel}</div>
        )}

        <div className="featured-actions">
          <a
            href={buildProductWhatsAppUrl(product.title, whatsappNumber)}
            target="_blank"
            rel="noreferrer"
            className="wa-action-btn"
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>
              {product.priceLabel ? 'WhatsApp\u2019tan Sipariş / Bilgi' : 'WhatsApp\u2019tan Fiyat Sor'}
            </span>
          </a>
          {product.externalPhotoUrl && (
            <a
              href={product.externalPhotoUrl}
              target="_blank"
              rel="noreferrer"
              className="photo-ext-link"
              title="Gerçek ürün fotoğrafını büyük gör"
            >
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

const CompactShelfItem: React.FC<{ product: Product; whatsappNumber: string }> = ({
  product,
  whatsappNumber,
}) => {
  const resolvedSrc = resolveProductImage(product.image);
  const [thumbError, setThumbError] = useState(false);

  useEffect(() => {
    setThumbError(false);
  }, [resolvedSrc]);

  const showRealThumb = Boolean(resolvedSrc && !thumbError);

  return (
    <article className="shelf-item">
      <div className="shelf-main">
        {showRealThumb && (
          <a
            href={product.externalPhotoUrl || resolvedSrc}
            target="_blank"
            rel="noreferrer"
            className="shelf-thumb"
            title={`${product.title} fotoğrafı`}
          >
            <img
              src={resolvedSrc}
              alt={product.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setThumbError(true)}
            />
          </a>
        )}

        <div className="shelf-content">
          <div className="catalog-meta-line">
            <span className="catalog-category-text">{product.subcategory}</span>
            <span aria-hidden="true" className="catalog-dot">·</span>
            <span className="catalog-spec-text">{product.specs}</span>
            {product.stockStatus === 'low_stock' && (
              <>
                <span aria-hidden="true" className="catalog-dot">·</span>
                <span className="catalog-stock-low">Az Stok</span>
              </>
            )}
            {product.stockStatus === 'out_of_stock' && (
              <>
                <span aria-hidden="true" className="catalog-dot">·</span>
                <span className="catalog-stock-out">Tükendi</span>
              </>
            )}
          </div>
          <h4 className="shelf-title">{product.title}</h4>
          <p className="shelf-desc">{product.description}</p>
        </div>
      </div>

      <div className="shelf-cta">
        {product.priceLabel && (
          <span className="catalog-price-text">{product.priceLabel}</span>
        )}
        <a
          href={buildProductWhatsAppUrl(product.title, whatsappNumber)}
          target="_blank"
          rel="noreferrer"
          className="wa-shelf-btn"
        >
          <MessageCircle size={15} aria-hidden="true" />
          <span>Fiyat / Stok Sor</span>
        </a>
      </div>
    </article>
  );
};

export default function ProductShowcase({
  products,
  whatsappNumber,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  fullHeight = false,
}: ProductShowcaseProps) {
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  const visibleProducts = useMemo(
    () => products.filter((product) => !product.hidden),
    [products]
  );

  const matchesSearch = (product: Product) => {
    if (!normalizedQuery) return true;
    const haystack = `${product.title} ${product.subcategory} ${product.description} ${product.specs}`.toLocaleLowerCase(
      'tr-TR'
    );
    return haystack.includes(normalizedQuery);
  };

  const categoryCounts = useMemo(() => {
    const searchMatched = visibleProducts.filter(matchesSearch);
    const counts: Record<'all' | ProductCategory, number> = {
      all: searchMatched.length,
      elektrik: 0,
      kamera: 0,
      alarm: 0,
      bilgisayar: 0,
    };

    for (const item of searchMatched) {
      counts[item.category] += 1;
    }

    return counts;
  }, [visibleProducts, normalizedQuery]);

  const filteredProducts = useMemo(() => {
    return visibleProducts.filter((product) => {
      const categoryOk = activeFilter === 'all' || product.category === activeFilter;
      return categoryOk && matchesSearch(product);
    });
  }, [visibleProducts, activeFilter, normalizedQuery]);

  const featuredProducts = useMemo(() => {
    return filteredProducts.filter((product) => {
      if (!product.featured) return false;
      if (activeFilter === 'all' && !normalizedQuery) {
        return Boolean(product.featuredInAll);
      }
      return true;
    });
  }, [filteredProducts, activeFilter, normalizedQuery]);

  const featuredIds = useMemo(
    () => new Set(featuredProducts.map((item) => item.id)),
    [featuredProducts]
  );

  const shelfProducts = useMemo(
    () => filteredProducts.filter((product) => !featuredIds.has(product.id)),
    [filteredProducts, featuredIds]
  );

  const handleReset = () => {
    onSearchChange('');
    onFilterChange('all');
  };

  return (
    <section
      className="product-showcase"
      id="vitrin"
      style={fullHeight ? { minHeight: '80vh' } : undefined}
    >
      <div className="catalog-container">
        <div className="catalog-header">
          <div className="catalog-title-group">
            <h2>Ürün Vitrini</h2>
            <p>
              Öne çıkan amiral ürünleri görselleriyle inceleyin, tüm stok kataloğunda hızla
              arama yapıp doğrudan WhatsApp&apos;tan fiyat ve stok bilgisi alın.
            </p>
          </div>

          <div className="catalog-controls">
            <div className="product-filters" role="tablist" aria-label="Ürün kategorileri">
              {CATEGORY_OPTIONS.map((option) => {
                const isActive = activeFilter === option.id;
                const count = categoryCounts[option.id];
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`filter-btn ${isActive ? 'active' : ''}`}
                    onClick={() => onFilterChange(option.id)}
                  >
                    <span>{option.label}</span>
                    <span className="filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="catalog-search-wrap">
              <Search size={17} className="catalog-search-icon" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Ürün adı, marka veya özellik ara (ör. Dahua, 40W, PoE)..."
                aria-label="Ürün ara"
                className="catalog-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="catalog-search-clear"
                  aria-label="Aramayı temizle"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="catalog-empty">
            <p className="catalog-empty-title">
              &ldquo;{searchQuery}&rdquo; için eşleşen ürün bulunamadı.
            </p>
            <p className="catalog-empty-sub">
              Farklı bir marka veya kategori deneyebilir ya da tüm {visibleProducts.length} stok
              ürününü yeniden görüntüleyebilirsiniz.
            </p>
            <button type="button" onClick={handleReset} className="filter-btn active">
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <>
            {featuredProducts.length > 0 && (
              <div className="catalog-block">
                <div className="catalog-subhead">
                  <h3>Öne Çıkan Ürünler</h3>
                  <span className="catalog-count-label">
                    {featuredProducts.length} seçili vitrin ürünü
                  </span>
                </div>

                <div className="featured-grid">
                  {featuredProducts.map((product) => (
                    <FeaturedProductCard
                      key={product.id}
                      product={product}
                      whatsappNumber={whatsappNumber}
                    />
                  ))}
                </div>
              </div>
            )}

            {shelfProducts.length > 0 && (
              <div className="catalog-block">
                <div className="catalog-subhead">
                  <h3>Kompakt Teknik Ürün Rafı</h3>
                  <span className="catalog-count-label">
                    {shelfProducts.length} stok ürünü · Hızlı tarama listesi
                  </span>
                </div>

                <div className="shelf-grid">
                  {shelfProducts.map((product) => (
                    <CompactShelfItem
                      key={product.id}
                      product={product}
                      whatsappNumber={whatsappNumber}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
