/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import ProductShowcase from './components/ProductShowcase';
import { ProductCategory } from './data/products';

export default function App() {
  const [view, setView] = useState<'home' | 'products' | 'contact'>('home');
  const [activeFilter, setActiveFilter] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const openCategory = (category: 'all' | ProductCategory) => {
    setActiveFilter(category);
    setSearchQuery('');
    setView('products');
    window.scrollTo(0, 0);
  };

  return (
    <>
      <header>
          <a href="#" onClick={(e) => { e.preventDefault(); setView('home'); window.scrollTo(0, 0); }} className="logo">
              <img src="https://i.hizliresim.com/mw6mwqh.jpeg" alt="ASEL Elektrik ve Güvenlik Sistemleri" referrerPolicy="no-referrer" />
              <div className="logo-text">
                  <span className="logo-title"><span className="letter-a">A</span>SEL</span>
                  <span className="logo-subtitle">Elektrik ve Güvenlik Sistemleri</span>
              </div>
          </a>
          <nav>
              <ul>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); openCategory('elektrik'); }}>Elektrik ve Mekanik Tesisatı</a></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); openCategory('kamera'); }}>Kamera Sistemleri</a></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); openCategory('alarm'); }}>Alarm</a></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); openCategory('bilgisayar'); }}>Bilgisayar & Ağ</a></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); setView('contact'); window.scrollTo(0, 0); }}>İletişim</a></li>
              </ul>
          </nav>
      </header>

      {view === 'home' && (
        <>
          <section className="hero">
              <div className="hero-content">
                  <h1>Gözünüz <br /><span>Arkada Kalmasın.</span></h1>
                  <p>Eviniz ve iş yeriniz için 7/24 izlenebilir, yüksek çözünürlüklü güvenlik kamerası sistemleri. Sağlam elektrik altyapısı ve yerinde profesyonel montaj ile güvendesiniz.</p>
                  <a href="https://wa.me/905313807326" target="_blank" rel="noreferrer" className="btn btn-primary">BİZE ULAŞIN: 0531 380 73 26</a>
              </div>
          </section>

          <div className="info-bar" id="iletisim">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={18} /> Reyhanlı / Hatay</span>
              <a href="tel:05313807326" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white', textDecoration: 'none' }}><Phone size={18} /> Bizi Arayın: 0531 380 73 26</a>
              <a href="https://instagram.com/aselelektrikveguvenlik" target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white', textDecoration: 'none' }}><Instagram size={18} /> @aselelektrikveguvenlik</a>
          </div>

          <section className="services">
              <div className="section-header">
                  <h2>Hizmetlerimiz</h2>
                  <p>Güvenlik sistemlerinden, altyapıyı besleyen elektrik ve bilgisayar donanımlarına kadar uçtan uca çözümler.</p>
              </div>

              <div className="service-grid">
                  <div className="card security-focus" id="kamera" onClick={() => openCategory('kamera')} style={{ cursor: 'pointer' }}>
                      <h3><span style={{color: 'var(--sec-blue)'}}>◉</span> CCTV & IP Kamera Sistemleri</h3>
                      <p>Eviniz, deponuz, dükkanınız veya siteniz için her türlü koşula dayanıklı güvenlik kamerası sistemlerinin satış ve kurulumunu yapıyoruz.</p>
                      <ul>
                          <li>Gece görüşlü ve 4K Ultra HD kayıt yeteneği</li>
                          <li>Telefondan (Android/iOS) canlı izleme ve geriye dönük kayıt izleme</li>
                          <li>DVR/NVR Kayıt cihazı satışı, kurulumu ve ağ (network) ayarları</li>
                          <li>Kör nokta analizi ve kablo kirliliği yaratmayan profesyonel montaj</li>
                      </ul>
                  </div>

                  <div className="card alarm-focus" id="alarm" onClick={() => openCategory('alarm')} style={{ cursor: 'pointer' }}>
                      <h3><span style={{color: 'var(--alert-red)'}}>⚠</span> Hırsız & Yangın Alarmları</h3>
                      <p>Mekanınıza özel sensörlerle donatılmış, anında bildirim gönderen akıllı alarm sistemleri.</p>
                      <ul>
                          <li>Hareket, cam kırılma ve kapı/pencere sensörleri</li>
                          <li>Duman ve ısı algılayıcı yangın sistemleri</li>
                          <li>Siren ve polis/itfaiye merkezi entegrasyonu</li>
                      </ul>
                  </div>

                  <div className="card electric-focus" id="elektrik" onClick={() => openCategory('elektrik')} style={{ cursor: 'pointer' }}>
                      <h3><span style={{color: 'var(--elec-yellow)'}}>⚡</span> Elektrik ve Mekanik Tesisatı</h3>
                      <p>Güvenlik sistemlerinin kesintisiz çalışması için gerekli olan sağlıklı elektrik tesisatını ve sıfırdan bina içi çekimleri yapıyoruz.</p>
                      <ul>
                          <li>Sigorta ve elektrik panosu montajı</li>
                          <li>Zayıf akım, ağ (CAT6) ve enerji kablolaması</li>
                          <li>Aydınlatma sistemleri ve arıza onarımı</li>
                      </ul>
                  </div>

                  <div className="card" onClick={() => openCategory('bilgisayar')} style={{ cursor: 'pointer' }}>
                      <h3>💻 Bilgisayar & Ağ Kurulumu</h3>
                      <p>İzleme merkezleri, ofisler veya bireysel kullanım için bilgisayar satışı ve onarımı. Ağ cihazları (modem, switch, router) kurulumu ve sinyal güçlendirme işlemleri.</p>
                  </div>
                  
                  <div className="card">
                      <h3>🔑 Akıllı Geçiş Sistemleri</h3>
                      <p>Plaka okuma sistemleri, personel takip (PDKS), parmak izi, şifreli ve kartlı kapı geçiş sistemlerinin satış ve montajı.</p>
                  </div>
              </div>
          </section>
        </>
      )}

      {(view === 'products' || view === 'home') && (
        <ProductShowcase
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          fullHeight={view === 'products'}
        />
      )}

      {view === 'contact' && (
        <section className="contact-section" style={{ minHeight: '60vh', padding: '80px 10%' }}>
            <div className="section-header">
                <h2>İletişim</h2>
                <p>Bize ulaşmak için aşağıdaki iletişim kanallarını kullanabilirsiniz.</p>
            </div>
            <div className="contact-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', marginTop: '40px' }}>
                <div className="card" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '15px' }}>
                   <MapPin size={48} color="var(--sec-blue)" />
                   <h3>Adres</h3>
                   <p>Yeni Mahalle Şehit Yusuf Sural Cad. No:70/F<br/>Reyhanlı / Hatay</p>
                </div>
                <div className="card" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '15px' }}>
                   <MessageCircle size={48} color="#25D366" />
                   <h3>WhatsApp / Telefon</h3>
                   <p><a href="https://wa.me/905313807326" target="_blank" rel="noreferrer" style={{ color: 'var(--text-main)', textDecoration: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}>0531 380 73 26</a></p>
                </div>
                <div className="card" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '15px' }}>
                   <Instagram size={48} color="#E1306C" />
                   <h3>Instagram</h3>
                   <p><a href="https://instagram.com/aselelektrikveguvenlik" target="_blank" rel="noreferrer" style={{ color: 'var(--text-main)', textDecoration: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}>@aselelektrikveguvenlik</a></p>
                </div>
            </div>
        </section>
      )}

      <footer>
          <div style={{marginBottom: '20px'}}>
              <img src="https://i.hizliresim.com/mw6mwqh.jpeg" alt="ASEL Elektrik ve Güvenlik Sistemleri" style={{maxHeight: '100px', borderRadius: '5px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)'}} />
          </div>
          <p style={{marginTop: '15px', color: 'var(--text-muted)'}}>📍 Yeni Mahalle Şehit Yusuf Sural Cad. No:70/F Reyhanlı/Hatay</p>
          <p style={{color: 'var(--text-muted)'}}>📞 Tel: 0531 380 73 26</p>
          <p style={{marginTop: '20px', color: 'var(--text-muted)', fontSize: '0.9rem'}}>&copy; 2026 ASEL Elektrik & Güvenlik. Tüm Hakları Saklıdır.</p>
      </footer>
    </>
  );
}
