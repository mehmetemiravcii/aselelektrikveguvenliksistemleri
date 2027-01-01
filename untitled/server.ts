import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  isValidExternalHttpsUrl,
  isValidImageReference,
  type Product,
  type ProductCategory,
  type SiteSettings,
  type StockStatus,
} from './src/data/catalogDefaults.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'catalog-store.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

// Ephemeral in-memory fallback when ADMIN_SESSION_SECRET is not provided in environment
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

interface StoredAdminCredential {
  username: string;
  salt: string;
  hash: string;
  claimedAt: string;
}

interface CatalogStore {
  products: Product[];
  siteSettings: SiteSettings;
  adminCredential: StoredAdminCredential | null;
}

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function createInitialStore(): CatalogStore {
  return {
    products: DEFAULT_PRODUCTS.map((item) => ({ ...item })),
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
    adminCredential: null,
  };
}

function loadStore(): CatalogStore {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CatalogStore>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_PRODUCTS.map((p) => ({ ...p })),
      siteSettings: { ...DEFAULT_SITE_SETTINGS, ...(parsed.siteSettings || {}) },
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    const fallback = createInitialStore();
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(store: CatalogStore) {
  ensureDirectories();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store = loadStore();

// --- Cryptographic Auth Helpers ---
function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasswordHash(password: string, cred: StoredAdminCredential): boolean {
  const { hash } = hashPassword(password, cred.salt);
  return safeEqualString(hash, cred.hash);
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass) return null;
  const envUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username: envUser, password: envPass };
}

function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { sub: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (!decoded.sub || decoded.role !== 'admin' || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return { sub: decoded.sub, role: decoded.role };
  } catch {
    return null;
  }
}

// Simple in-memory brute-force throttle for login endpoint
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

function clearLoginRateLimit(ip: string) {
  loginAttempts.delete(ip);
}

// --- Validation Helpers ---
const VALID_CATEGORIES = new Set<ProductCategory>(['elektrik', 'kamera', 'alarm', 'bilgisayar']);
const VALID_STOCK_STATUSES = new Set<StockStatus>(['in_stock', 'low_stock', 'out_of_stock']);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateProductPayload(body: Record<string, unknown>): {
  error?: string;
  data?: Omit<Product, 'id'>;
} {
  const title = sanitizeString(body.title, 140);
  if (!title) return { error: 'Ürün adı zorunludur.' };

  const category = sanitizeString(body.category, 32) as ProductCategory;
  if (!VALID_CATEGORIES.has(category)) {
    return { error: 'Geçersiz ürün kategorisi.' };
  }

  const subcategory = sanitizeString(body.subcategory, 80) || 'Genel';
  const description = sanitizeString(body.description, 500);
  if (!description) return { error: 'Ürün açıklaması zorunludur.' };

  const specs = sanitizeString(body.specs, 120) || 'Stoktan Teslim';
  const priceLabel = sanitizeString(body.priceLabel, 40) || undefined;

  const rawStock = sanitizeString(body.stockStatus, 32) as StockStatus;
  const stockStatus: StockStatus = VALID_STOCK_STATUSES.has(rawStock) ? rawStock : 'in_stock';

  const rawImage = sanitizeString(body.image, 500);
  if (!isValidImageReference(rawImage)) {
    return { error: 'Geçersiz görsel adresi. Yalnızca güvenli HTTPS veya yüklenen görseller kullanılabilir.' };
  }

  const rawExternal = sanitizeString(body.externalPhotoUrl, 500);
  if (!isValidExternalHttpsUrl(rawExternal)) {
    return { error: 'Geçersiz harici bağlantı.' };
  }

  const featured = Boolean(body.featured);
  const featuredInAll = featured ? Boolean(body.featuredInAll ?? true) : false;
  const hidden = Boolean(body.hidden);

  return {
    data: {
      title,
      category,
      subcategory,
      description,
      specs,
      priceLabel,
      stockStatus,
      featured,
      featuredInAll,
      hidden,
      image: rawImage || undefined,
      externalPhotoUrl: rawExternal || undefined,
    },
  };
}

function detectImageExtension(buffer: Buffer): { ext: 'jpg' | 'png' | 'webp'; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Yetkisiz erişim. Lütfen admin girişi yapın.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Oturum süresi doldu veya geçersiz. Tekrar giriş yapın.' });
    return;
  }
  res.locals.adminUser = verified.sub;
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // --- Public Catalog API ---
  app.get('/api/catalog', (_req, res) => {
    const visibleProducts = store.products.filter((item) => !item.hidden);
    res.json({
      products: visibleProducts,
      siteSettings: store.siteSettings,
    });
  });

  // --- Serve Uploaded Images Safely ---
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Geçersiz dosya adı.' });
      return;
    }

    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Görsel bulunamadı.' });
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // --- Admin Auth Status ---
  app.get('/api/admin/status', (_req, res) => {
    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      res.json({ configured: true, mode: 'env', defaultUsername: envCreds.username });
      return;
    }
    if (store.adminCredential) {
      res.json({
        configured: true,
        mode: 'claimed',
        defaultUsername: store.adminCredential.username,
      });
      return;
    }
    res.json({ configured: false, mode: 'unconfigured', defaultUsername: 'admin' });
  });

  // --- One-Time First-Run Admin Setup / Claim Route ---
  app.post('/api/admin/setup', (req, res) => {
    if (getEnvAdminCredentials() || store.adminCredential) {
      res.status(409).json({ error: 'Admin hesabı zaten yapılandırılmış. Lütfen giriş yapın.' });
      return;
    }

    const username = sanitizeString(req.body?.username, 40) || 'admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

    if (username.length < 3) {
      res.status(400).json({ error: 'Kullanıcı adı en az 3 karakter olmalıdır.' });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Şifreler birbiriyle eşleşmiyor.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.adminCredential = {
      username,
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = createSessionToken(username);
    res.status(201).json({ token, username, mode: 'claimed' });
  });

  // --- Admin Login ---
  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res
        .status(429)
        .json({ error: 'Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyin.' });
      return;
    }

    const username = sanitizeString(req.body?.username, 60);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Kullanıcı adı ve şifre gereklidir.' });
      return;
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const ok =
        safeEqualString(username.toLowerCase(), envCreds.username.toLowerCase()) &&
        safeEqualString(password, envCreds.password);
      if (!ok) {
        res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
        return;
      }
      clearLoginRateLimit(ip);
      res.json({ token: createSessionToken(envCreds.username), username: envCreds.username, mode: 'env' });
      return;
    }

    if (!store.adminCredential) {
      res
        .status(409)
        .json({ error: 'Admin şifresi henüz tanımlanmadı. İlk kurulum ekranından oluşturun.' });
      return;
    }

    const ok =
      safeEqualString(username.toLowerCase(), store.adminCredential.username.toLowerCase()) &&
      verifyPasswordHash(password, store.adminCredential);

    if (!ok) {
      res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
      return;
    }

    clearLoginRateLimit(ip);
    res.json({
      token: createSessionToken(store.adminCredential.username),
      username: store.adminCredential.username,
      mode: 'claimed',
    });
  });

  // --- Change Password (Authenticated Admin Only) ---
  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvAdminCredentials()) {
      res.status(400).json({
        error: 'Şifre ortam değişkeninden (Settings → Secrets) yönetiliyor. Oradan güncelleyebilirsiniz.',
      });
      return;
    }
    if (!store.adminCredential) {
      res.status(400).json({ error: 'Kayıtlı admin hesabı bulunamadı.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyPasswordHash(currentPassword, store.adminCredential)) {
      res.status(401).json({ error: 'Mevcut şifre hatalı.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 100) {
      res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalıdır.' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    store.adminCredential = {
      ...store.adminCredential,
      salt,
      hash,
    };
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Catalog Routes ---
  app.get('/api/admin/catalog', requireAdmin, (_req, res) => {
    res.json({
      products: store.products,
      siteSettings: store.siteSettings,
      authMode: getEnvAdminCredentials() ? 'env' : 'claimed',
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const validated = validateProductPayload(req.body || {});
    if (validated.error || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const newProduct: Product = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      ...validated.data,
    };

    store.products = [newProduct, ...store.products];
    saveStore(store);
    res.status(201).json({ product: newProduct, products: store.products });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 80);
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ürün bulunamadı.' });
      return;
    }

    const validated = validateProductPayload(req.body || {});
    if (validated.error || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const updated: Product = {
      id,
      ...validated.data,
    };

    store.products[idx] = updated;
    saveStore(store);
    res.json({ product: updated, products: store.products });
  });

  app.post('/api/admin/products/:id/duplicate', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 80);
    const source = store.products.find((p) => p.id === id);
    if (!source) {
      res.status(404).json({ error: 'Kopyalanacak ürün bulunamadı.' });
      return;
    }

    const copy: Product = {
      ...source,
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      title: `${source.title} (Kopya)`.slice(0, 140),
      featured: false,
      featuredInAll: false,
    };

    store.products = [copy, ...store.products];
    saveStore(store);
    res.status(201).json({ product: copy, products: store.products });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 80);
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Silinecek ürün bulunamadı.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true, products: store.products });
  });

  // --- Image Upload (Base64 Data Payload, Magic-Byte Validated, Path-Confined) ---
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
    if (!dataBase64) {
      res.status(400).json({ error: 'Görsel verisi gönderilmedi.' });
      return;
    }

    const cleaned = dataBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    const buffer = Buffer.from(cleaned, 'base64');

    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Görsel boyutu en fazla 4 MB olabilir.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Yalnızca geçerli JPG, PNG veya WEBP görseller yüklenebilir.' });
      return;
    }

    ensureDirectories();
    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Geçersiz dosya yolu.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/api/uploads/${filename}` });
  });

  // --- Site Settings Management ---
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    const updated: SiteSettings = {
      heroEyebrow: sanitizeString(body.heroEyebrow, 100) || DEFAULT_SITE_SETTINGS.heroEyebrow,
      heroTitleStart:
        sanitizeString(body.heroTitleStart, 60) || DEFAULT_SITE_SETTINGS.heroTitleStart,
      heroTitleHighlight:
        sanitizeString(body.heroTitleHighlight, 60) || DEFAULT_SITE_SETTINGS.heroTitleHighlight,
      heroLead: sanitizeString(body.heroLead, 320) || DEFAULT_SITE_SETTINGS.heroLead,
      phoneDisplay: sanitizeString(body.phoneDisplay, 30) || DEFAULT_SITE_SETTINGS.phoneDisplay,
      phoneTel:
        sanitizeString(body.phoneTel, 25).replace(/[^0-9+]/g, '') ||
        DEFAULT_SITE_SETTINGS.phoneTel,
      whatsappNumber:
        sanitizeString(body.whatsappNumber, 25).replace(/\D/g, '') ||
        DEFAULT_SITE_SETTINGS.whatsappNumber,
      addressShort: sanitizeString(body.addressShort, 100) || DEFAULT_SITE_SETTINGS.addressShort,
      addressFull: sanitizeString(body.addressFull, 180) || DEFAULT_SITE_SETTINGS.addressFull,
      instagramHandle:
        sanitizeString(body.instagramHandle, 60).replace(/^@/, '') ||
        DEFAULT_SITE_SETTINGS.instagramHandle,
      announcementEnabled: Boolean(body.announcementEnabled),
      announcementText: sanitizeString(body.announcementText, 180),
    };

    store.siteSettings = updated;
    saveStore(store);
    res.json({ siteSettings: updated });
  });

  // --- Reset Catalog to Default 50 Products ---
  app.post('/api/admin/reset', requireAdmin, (_req, res) => {
    store.products = DEFAULT_PRODUCTS.map((item) => ({ ...item }));
    store.siteSettings = { ...DEFAULT_SITE_SETTINGS };
    saveStore(store);
    res.json({ products: store.products, siteSettings: store.siteSettings });
  });

  // --- Frontend Serving (Vite Middleware in Dev, Static Dist in Prod) ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ASEL server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
