/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Cpu,
  Instagram,
  KeyRound,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import AdminAuthModal from './components/AdminAuthModal';
import AdminPortal from './components/AdminPortal';
import ProductShowcase from './components/ProductShowcase';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  Product,
  ProductCategory,
  SiteSettings,
} from './data/products';

function AselWordmark() {
  return (
    <svg
      className="brand-wordmark-svg"
      viewBox="0 0 214 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Tall symmetrical white geometric A */}
      <path
        d="M78 4L16 92H44V85.5H36.5L78 27L111 75L125 69L78 4Z"
        fill="#FFFFFF"
      />

      {/* Wide techno-italic white s e L matching the official ASEL logo */}
      <g transform="translate(0, 92) skewX(-18) translate(0, -92)">
        {/* Dark separation halo behind s where it meets A's legs */}
        <path
          d="M101 64H60Q52 64 52 71V74.5Q52 81 60 81H89.5Q91.5 81 91.5 83V83.5Q91.5 85.5 89.5 85.5H52V92H93Q101 92 101 85V81.5Q101 75 93 75H62.5Q60.5 75 60.5 73V72.5Q60.5 70.5 62.5 70.5H101Z"
          fill="#070709"
          stroke="#070709"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Extended italic s */}
        <path
          d="M101 64H60Q52 64 52 71V74.5Q52 81 60 81H89.5Q91.5 81 91.5 83V83.5Q91.5 85.5 89.5 85.5H40V92H93Q101 92 101 85V81.5Q101 75 93 75H62.5Q60.5 75 60.5 73V72.5Q60.5 70.5 62.5 70.5H101Z"
          fill="#FFFFFF"
        />

        {/* Extended italic e */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M117 64H149Q157 64 157 71V81H118.5V83.5Q118.5 85.5 120.5 85.5H156V92H117Q109 92 109 85V71Q109 64 117 64ZM120.5 70.5Q118.5 70.5 118.5 72.5V75.2H147.5V72.5Q147.5 70.5 145.5 70.5H120.5Z"
          fill="#FFFFFF"
        />

        {/* Extended italic L */}
        <path
          d="M166 64H175.5V85.5H205V92H166Z"
          fill="#FFFFFF"
        />
      </g>

      {/* Seamless baseline bridge uniting A's left foot with s's bottom stroke */}
      <path d="M24 85.5H56V92H24Z" fill="#FFFFFF" />

      {/* Continuous signature red orbital swoosh sweeping across A */}
      <path
        d="M3 47.5C43 56.2 92 57.8 119 52.2C131 49.7 132.5 44.5 122 40.8C110 36.6 90 35.8 73 36.6C93 32.8 116 32.8 131 36.8C147 41.2 149 50.4 136 56.4C111 67.8 42 63.6 3 47.5Z"
        fill="#DC1F1A"
      />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState<'home' | 'products' | 'contact' | 'admin'>('home');
  const [activeFilter, setActiveFilter] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Dynamic catalog & site settings hydrated from server
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Admin session stored strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[]; siteSettings?: SiteSettings } | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
        if (data.siteSettings) {
          setSiteSettings(data.siteSettings);
        }
      })
      .catch(() => {
        // Fallback smoothly to bundled defaults if API is unreachable during startup
      });

    return () => {
      active = false;
    };
  }, []);

  const openCategory = (category: 'all' | ProductCategory) => {
    setActiveFilter(category);
    setSearchQuery('');
    setView('products');
    window.scrollTo(0, 0);
  };

  const scrollToShowcase = () => {
    setActiveFilter('all');
    setSearchQuery('');
    if (view !== 'home') {
      setView('products');
      window.scrollTo(0, 0);
      return;
    }
    const el = document.getElementById('vitrin');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAdminButtonClick = () => {
    if (adminToken) {
      setView('admin');
      window.scrollTo(0, 0);
    } else {
      setAuthModalOpen(true);
    }
  };

  const handleAuthenticated = (token: string, username: string) => {
    setAdminToken(token);
    setAdminUsername(username);
    setAuthModalOpen(false);
    setView('admin');
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setAdminToken(null);
    setView('home');
    window.scrollTo(0, 0);
  };

  if (view === 'admin' && adminToken) {
    return (
      <AdminPortal
        token={adminToken}
        username={adminUsername}
        onExitToSite={() => {
          setView('home');
          window.scrollTo(0, 0);
        }}
        onLogout={handleLogout}
        onCatalogSynced={(syncedProducts, syncedSettings) => {
          setProducts(syncedProducts);
          setSiteSettings(syncedSettings);
        }}
      />
    );
  }

  const igClean = siteSettings.instagramHandle.replace(/^@+/, '');
  const telClean = siteSettings.phoneTel.replace(/[^\d+]/g, '');
  const waClean = siteSettings.whatsappNumber.replace(/[^\d]/g, '');

  return (
    <>
      {siteSettings.announcementEnabled && siteSettings.announcementText.trim() && (
        <div className="announcement-bar" role="region" aria-label="Duyuru">
          <div className="announcement-bar-inner">{siteSettings.announcementText}</div>
        </div>
      )}

      <header className="site-header">
        <div className="header-inner">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setView('home');
              window.scrollTo(0, 0);
            }}
            className="logo"
            aria-label="ASEL Elektrik ve Güvenlik Sistemleri Ana Sayfa"
          >
            <img
              src="https://i.hizliresim.com/mw6mwqh.jpeg"
              alt="ASEL Elektrik ve Güvenlik Sistemleri Logosu"
              referrerPolicy="no-referrer"
            />
            <div className="logo-text">
              <span className="logo-title">
                <AselWordmark />
                <span className="sr-only">ASEL</span>
              </span>
              <span className="logo-subtitle">Elektrik ve Güvenlik Sistemleri</span>
            </div>
          </a>

          <div className="header-nav-wrap">
            <nav aria-label="Ana Menü">
              <ul>
                <li>
                  <a
                    href="#"
                    className={view === 'products' && activeFilter === 'elektrik' ? 'nav-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      openCategory('elektrik');
                    }}
                  >
                    Elektrik
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className={view === 'products' && activeFilter === 'kamera' ? 'nav-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      openCategory('kamera');
                    }}
                  >
                    Kamera Sistemleri
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className={view === 'products' && activeFilter === 'alarm' ? 'nav-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      openCategory('alarm');
                    }}
                  >
                    Alarm
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className={view === 'products' && activeFilter === 'bilgisayar' ? 'nav-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      openCategory('bilgisayar');
                    }}
                  >
                    Bilgisayar &amp; Ağ
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className={view === 'contact' ? 'nav-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      setView('contact');
                      window.scrollTo(0, 0);
                    }}
                  >
                    İletişim
                  </a>
                </li>
              </ul>
            </nav>

            <button
              type="button"
              onClick={handleAdminButtonClick}
              className={`admin-nav-trigger ${adminToken ? 'is-authed' : ''}`}
              aria-label={adminToken ? 'Admin Paneline Dön' : 'Admin Girişi'}
            >
              {adminToken ? (
                <ShieldCheck size={15} aria-hidden="true" />
              ) : (
                <Lock size={15} aria-hidden="true" />
              )}
              <span>{adminToken ? 'Admin Paneli' : 'Admin'}</span>
            </button>
          </div>
        </div>
      </header>

      {view === 'home' && (
        <>
          <section className="hero">
            <div className="hero-inner">
              <div className="hero-content">
                <p className="hero-eyebrow">{siteSettings.heroEyebrow}</p>
                <h1>
                  {siteSettings.heroTitleStart}{' '}
                  <span>{siteSettings.heroTitleHighlight}</span>
                </h1>
                <p className="hero-lead">{siteSettings.heroLead}</p>
                <div className="hero-actions">
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    <MessageCircle size={17} aria-hidden="true" />
                    <span>BİZE ULAŞIN: {siteSettings.phoneDisplay}</span>
                  </a>
                  <button type="button" onClick={scrollToShowcase} className="btn btn-secondary">
                    <span>Ürün Kataloğunu İncele</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="info-bar" id="iletisim">
            <div className="info-bar-inner">
              <span className="info-bar-item">
                <MapPin size={17} aria-hidden="true" />
                <span>{siteSettings.addressShort}</span>
              </span>
              <a href={`tel:${telClean}`} className="info-bar-item info-bar-link">
                <Phone size={17} aria-hidden="true" />
                <span>Bizi Arayın: {siteSettings.phoneDisplay}</span>
              </a>
              <a
                href={`https://instagram.com/${igClean}`}
                target="_blank"
                rel="noreferrer"
                className="info-bar-item info-bar-link"
              >
                <Instagram size={17} aria-hidden="true" />
                <span>@{igClean}</span>
              </a>
            </div>
          </div>

          <section className="services">
            <div className="services-container">
              <div className="services-header">
                <h2>Hizmetlerimiz</h2>
                <p>
                  Güvenlik kamerası ve alarm sistemlerinden, sağlıklı elektrik tesisatı ve ağ
                  donanımlarına kadar uçtan uca profesyonel çözümler.
                </p>
              </div>

              <div className="service-grid">
                <article
                  className="card security-focus"
                  id="kamera"
                  onClick={() => openCategory('kamera')}
                >
                  <div className="card-head">
                    <span className="card-icon card-icon-red">
                      <Camera size={20} aria-hidden="true" />
                    </span>
                    <h3>CCTV &amp; IP Kamera Sistemleri</h3>
                  </div>
                  <p>
                    Eviniz, deponuz, dükkanınız veya siteniz için her türlü koşula dayanıklı Dahua
                    güvenlik kamerası sistemlerinin satış ve kurulumunu yapıyoruz.
                  </p>
                  <ul>
                    <li>Gece görüşlü, Dual Light renkli ve 4K Ultra HD kayıt yeteneği</li>
                    <li>Telefondan (Android/iOS) canlı izleme ve geriye dönük kayıt erişimi</li>
                    <li>DVR/NVR kayıt cihazı satışı, kurulumu ve ağ (network) ayarları</li>
                    <li>Kör nokta analizi ve kablo kirliliği yaratmayan temiz montaj</li>
                  </ul>
                  <span className="card-cta">
                    Kamera ürünlerini incele <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </article>

                <article
                  className="card"
                  id="alarm"
                  onClick={() => openCategory('alarm')}
                >
                  <div className="card-head">
                    <span className="card-icon card-icon-red">
                      <ShieldAlert size={20} aria-hidden="true" />
                    </span>
                    <h3>Hırsız &amp; Yangın Alarmları</h3>
                  </div>
                  <p>
                    Mekanınıza özel sensörlerle donatılmış, anında bildirim gönderen akıllı alarm
                    sistemleri.
                  </p>
                  <ul>
                    <li>Hareket, cam kırılma ve kapı/pencere sensörleri</li>
                    <li>Duman ve ısı algılayıcı yangın sistemleri</li>
                    <li>Harici siren ve anlık uyarı entegrasyonu</li>
                  </ul>
                  <span className="card-cta">
                    Alarm sistemlerini incele <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </article>

                <article
                  className="card"
                  id="elektrik"
                  onClick={() => openCategory('elektrik')}
                >
                  <div className="card-head">
                    <span className="card-icon card-icon-amber">
                      <Zap size={20} aria-hidden="true" />
                    </span>
                    <h3>Elektrik Tesisatı</h3>
                  </div>
                  <p>
                    Güvenlik sistemlerinin kesintisiz çalışması için sağlıklı elektrik altyapısını,
                    pano montajını ve sıfırdan bina içi tesisat işlerini yapıyoruz.
                  </p>
                  <ul>
                    <li>Sigorta, kaçak akım ve elektrik panosu montajı</li>
                    <li>Zayıf akım, ağ (CAT6) ve enerji kablolaması</li>
                    <li>LED aydınlatma, projektör ve arıza onarımı</li>
                  </ul>
                  <span className="card-cta">
                    Elektrik ürünlerini incele <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </article>

                <article
                  className="card"
                  onClick={() => openCategory('bilgisayar')}
                >
                  <div className="card-head">
                    <span className="card-icon card-icon-neutral">
                      <Cpu size={20} aria-hidden="true" />
                    </span>
                    <h3>Bilgisayar &amp; Ağ Kurulumu</h3>
                  </div>
                  <p>
                    İzleme merkezleri, ofisler veya bireysel kullanım için bilgisayar ekipmanları,
                    PoE switch, modem ve router kurulumu ile sinyal güçlendirme çözümleri.
                  </p>
                  <span className="card-cta">
                    Bilgisayar &amp; ağ ürünlerini incele <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </article>

                <a
                  href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                    'Merhaba, Akıllı Geçiş Sistemleri hakkında bilgi ve teklif alabilir miyim?'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="card card-link"
                >
                  <div className="card-head">
                    <span className="card-icon card-icon-neutral">
                      <KeyRound size={20} aria-hidden="true" />
                    </span>
                    <h3>Akıllı Geçiş Sistemleri</h3>
                  </div>
                  <p>
                    Plaka okuma sistemleri, personel takip (PDKS), parmak izi, şifreli ve kartlı
                    kapı geçiş sistemlerinin profesyonel satış ve montajı.
                  </p>
                  <span className="card-cta">
                    WhatsApp&apos;tan teklif al <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </a>
              </div>
            </div>
          </section>
        </>
      )}

      {(view === 'products' || view === 'home') && (
        <ProductShowcase
          products={products}
          whatsappNumber={waClean}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          fullHeight={view === 'products'}
        />
      )}

      {view === 'contact' && (
        <section className="contact-section">
          <div className="contact-container">
            <div className="services-header">
              <h2>İletişim</h2>
              <p>
                Keşif, montaj, teknik destek ve güncel ürün fiyatları için bize dilediğiniz kanaldan
                doğrudan ulaşabilirsiniz.
              </p>
            </div>
            <div className="contact-grid">
              <div className="contact-card">
                <span className="contact-icon contact-icon-red">
                  <MapPin size={28} aria-hidden="true" />
                </span>
                <h3>Mağaza Adresi</h3>
                <p>{siteSettings.addressFull}</p>
              </div>

              <div className="contact-card">
                <span className="contact-icon contact-icon-green">
                  <MessageCircle size={28} aria-hidden="true" />
                </span>
                <h3>WhatsApp &amp; Telefon</h3>
                <p className="contact-phone">{siteSettings.phoneDisplay}</p>
                <div className="contact-card-actions">
                  <a href={`tel:${telClean}`} className="contact-btn-call">
                    <Phone size={15} aria-hidden="true" />
                    <span>Hemen Ara</span>
                  </a>
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-btn-wa"
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="contact-card">
                <span className="contact-icon contact-icon-insta">
                  <Instagram size={28} aria-hidden="true" />
                </span>
                <h3>Instagram</h3>
                <p>Güncel kurulumlarımızı ve yeni stoklarımızı takip edin.</p>
                <a
                  href={`https://instagram.com/${igClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-insta-link"
                >
                  @{igClean}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img
              src="https://i.hizliresim.com/mw6mwqh.jpeg"
              alt="ASEL Elektrik ve Güvenlik Sistemleri"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="footer-meta">
            <span>
              <MapPin size={15} aria-hidden="true" /> {siteSettings.addressFull}
            </span>
            <a href={`tel:${telClean}`}>
              <Phone size={15} aria-hidden="true" /> {siteSettings.phoneDisplay}
            </a>
            <a
              href={`https://instagram.com/${igClean}`}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={15} aria-hidden="true" /> @{igClean}
            </a>
          </div>
          <p className="footer-copy">
            &copy; 2026 ASEL Elektrik ve Güvenlik Sistemleri. Tüm Hakları Saklıdır.
          </p>
        </div>
      </footer>

      <AdminAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </>
  );
}
