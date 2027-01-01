import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, username: string) => void;
}

interface AuthStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unconfigured';
  defaultUsername: string;
}

export default function AdminAuthModal({
  open,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError(null);
    setPassword('');
    setConfirmPassword('');
    setLoadingStatus(true);

    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: AuthStatus) => {
        if (!active) return;
        setStatus(data);
        setUsername(data.defaultUsername || 'admin');
      })
      .catch(() => {
        if (!active) return;
        setError('Sunucu bağlantısı kurulamadı. Lütfen tekrar deneyin.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const isFirstRunSetup = status !== null && !status.configured;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isFirstRunSetup && password !== confirmPassword) {
      setError('Girdiğiniz şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isFirstRunSetup ? '/api/admin/setup' : '/api/admin/login';
      const payload = isFirstRunSetup
        ? { username: username.trim(), password, confirmPassword }
        : { username: username.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setError(data.error || 'Giriş başarısız oldu.');
        return;
      }

      onAuthenticated(data.token, data.username || username.trim());
    } catch {
      setError('İstek gönderilemedi. Bağlantınızı kontrol edin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-auth-modal">
        <div className="admin-auth-head">
          <div className="admin-auth-title-row">
            <span className="admin-auth-badge">
              {isFirstRunSetup ? (
                <ShieldCheck size={20} aria-hidden="true" />
              ) : (
                <Lock size={20} aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 id="admin-modal-title">
                {isFirstRunSetup ? 'Admin İlk Kurulum' : 'ASEL Yönetim Paneli'}
              </h2>
              <p>
                {isFirstRunSetup
                  ? 'Güvenlik gereği yönetici şifrenizi bir kez belirleyin.'
                  : 'Ürün ve site içeriklerini yönetmek için giriş yapın.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="admin-icon-close"
            onClick={onClose}
            aria-label="Kapat"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {loadingStatus ? (
          <div className="admin-auth-loading">Bağlantı kontrol ediliyor...</div>
        ) : (
          <form onSubmit={handleSubmit} className="admin-auth-form">
            {isFirstRunSetup && (
              <div className="admin-auth-note">
                Belirlediğiniz şifre sunucuda tek yönlü şifrelenerek saklanır; sonraki tüm
                girişlerde yalnızca bu kullanıcı adı ve şifre geçerli olur.
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="admin-username">Kullanıcı Adı</label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="admin"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password">
                {isFirstRunSetup ? 'Admin Şifresi Belirle' : 'Şifre'}
              </label>
              <div className="admin-password-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="admin-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isFirstRunSetup && (
              <div className="admin-field">
                <label htmlFor="admin-password-confirm">Şifre Tekrar</label>
                <input
                  id="admin-password-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                />
              </div>
            )}

            {error && (
              <div className="admin-error-box" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="admin-submit-btn" disabled={submitting}>
              {submitting
                ? 'İşleniyor...'
                : isFirstRunSetup
                  ? 'Şifreyi Kaydet ve Panele Gir'
                  : 'Giriş Yap'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
