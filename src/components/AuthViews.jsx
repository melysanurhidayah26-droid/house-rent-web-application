
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';

export const AuthViews = ({
  mode,
  prefillRole = 'penyewa',
  onNavigate,
  onLogin,
  onDemoLogin,
  onRegister,
  onResetPassword,
}) => {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [resetError, setResetError] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState(prefillRole);
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  useEffect(() => {
    setRegRole(prefillRole);
  }, [prefillRole]);

  useEffect(() => {
    setLoginError('');
    setRegError('');
    setResetError('');
    setShowForgot(false);
  }, [mode]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const result = await onLogin(loginEmail, loginPassword);

      if (!result?.ok) {
        setLoginError(result?.error || 'Login gagal. Periksa kembali data Anda.');
      }
    } catch (error) {
      setLoginError(error.message || 'Gagal menghubungi server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegLoading(true);

    try {
      const result = await onRegister({
        name: regName,
        email: regEmail,
        password: regPassword,
        type: regRole,
      });

      if (!result?.ok) {
        setRegError(result?.error || 'Registrasi gagal.');
      }
    } catch (error) {
      setRegError(error.message || 'Gagal menghubungi server.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    setResetError('');

    if (resetPassword !== resetConfirm) {
      setResetError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    const result = onResetPassword(resetEmail, resetPassword);

    if (!result.ok && result.error) {
      setResetError(result.error);
      return;
    }

    setShowForgot(false);
    setLoginEmail(resetEmail);
    setLoginPassword('');
    setResetEmail('');
    setResetPassword('');
    setResetConfirm('');
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#528B7E] focus:ring-2 focus:ring-[#528B7E]/20';

  const labelClass =
    'block text-sm font-medium text-[#1E293B] mb-1.5';

  const errorClass =
    'mb-4 rounded-xl bg-[#FFE4E6] border border-[#FECDD3] px-4 py-3 text-sm text-[#BE123C]';

  const submitClass =
    'w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#528B7E] text-white text-sm font-semibold hover:bg-[#437469] disabled:opacity-60 disabled:cursor-not-allowed transition-colors';

  if (mode === 'daftar') {
    return (
      <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_8px_28px_rgba(30,41,59,0.05)]">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Buat Akun Baru
            </h1>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Daftar sebagai Penyewa atau Pemilik Properti di RentEase.
            </p>
          </div>

          {regError && (
            <div role="alert" className={errorClass}>
              {regError}
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className={labelClass}>
                Nama Lengkap Penyewa / Pemilik
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Contoh: Nadia Pratama"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="reg-email" className={labelClass}>
                Alamat Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="nama@email.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="reg-password" className={labelClass}>
                Kata Sandi
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="reg-role" className={labelClass}>
                Pilih Peran Pengguna
              </label>
              <select
                id="reg-role"
                value={regRole}
                onChange={(e) => setRegRole(e.target.value)}
                className={inputClass}
              >
                <option value="penyewa">Penyewa</option>
                <option value="pemilik">Pemilik Properti</option>
              </select>

              {regRole === 'pemilik' && (
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Catatan: Akun Pemilik Properti memerlukan persetujuan Admin
                  sebelum dapat menambahkan listing.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={regLoading}
              className={submitClass}
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>{regLoading ? 'Memproses...' : 'Daftar Sekarang'}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Sudah punya akun?{' '}
            <button
              type="button"
              onClick={() => onNavigate('masuk')}
              className="font-semibold text-[#528B7E] hover:text-[#437469] underline underline-offset-4"
            >
              Masuk
            </button>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_8px_28px_rgba(30,41,59,0.05)]">
          {!showForgot ? (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight text-[#1E293B]">
                  Masuk ke RentEase
                </h1>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Kelola pencarian properti, pemesanan, atau iklan Anda.
                </p>
              </div>

              {loginError && (
                <div role="alert" className={errorClass}>
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className={labelClass}>
                    Alamat Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-sm font-medium text-[#1E293B]">
                      Kata Sandi
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgot(true)}
                      className="text-xs font-medium text-[#528B7E] hover:text-[#437469] underline underline-offset-4"
                    >
                      Lupa Kata Sandi?
                    </button>
                  </div>

                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className={submitClass}
                >
                  {loginLoading ? 'Memproses...' : 'Masuk'}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-[#64748B]">
                Belum memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('daftar')}
                  className="font-semibold text-[#528B7E] hover:text-[#437469] underline underline-offset-4"
                >
                  Buat Akun Baru
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#1E293B] mb-3"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kembali ke Halaman Masuk</span>
                </button>

                <h2 className="text-xl font-bold tracking-tight text-[#1E293B]">
                  Atur Ulang Kata Sandi
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Masukkan email terdaftar dan kata sandi baru Anda.
                </p>
              </div>

              {resetError && (
                <div role="alert" className={errorClass}>
                  {resetError}
                </div>
              )}

              <form onSubmit={handleResetSubmit} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className={labelClass}>
                    Alamat Email Akun
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="reset-password" className={labelClass}>
                    Kata Sandi Baru
                  </label>
                  <input
                    id="reset-password"
                    type="password"
                    required
                    minLength={6}
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="reset-confirm" className={labelClass}>
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    id="reset-confirm"
                    type="password"
                    required
                    minLength={6}
                    value={resetConfirm}
                    onChange={(e) => setResetConfirm(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className={inputClass}
                  />
                </div>

                <button type="submit" className={submitClass}>
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>Simpan Kata Sandi Baru</span>
                </button>
              </form>
            </>
          )}
        </div>

        {!showForgot && (
          <section
            aria-label="Login Demo Cepat"
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_4px_16px_rgba(30,41,59,0.03)]"
          >
            <h2 className="text-sm font-semibold text-[#1E293B]">
              Login Demo Cepat (1-Klik)
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Uji seluruh fitur dan peran pengguna secara instan:
            </p>

            <div className="mt-3.5 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => onDemoLogin('admin@rentease.id')}
                className="min-h-[44px] w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] hover:bg-[#EEF5F3] hover:border-[#528B7E]/40 transition-colors text-left"
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#528B7E] shrink-0" />
                  <span className="text-sm font-medium text-[#1E293B]">Admin</span>
                </span>
                <span className="text-xs font-mono text-[#64748B]">
                  admin@rentease.id
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDemoLogin('budi.pemilik@rentease.id')}
                className="min-h-[44px] w-full flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] hover:bg-[#EEF5F3] hover:border-[#528B7E]/40 transition-colors text-left"
              >
                <span className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#528B7E] shrink-0" />
                  <span className="text-sm font-medium text-[#1E293B]">
                    Pemilik Properti Disetujui
                  </span>
                </span>
                <span className="text-xs font-mono text-[#64748B]">
                  budi.pemilik@rentease.id
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDemoLogin('siti.penyewa@rentease.id')}
                className="min-h-[44px] w-full flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] hover:bg-[#EEF5F3] hover:border-[#528B7E]/40 transition-colors text-left"
              >
                <span className="flex items-center gap-2.5">
                  <UserPlus className="w-4 h-4 text-[#528B7E] shrink-0" />
                  <span className="text-sm font-medium text-[#1E293B]">
                    Penyewa
                  </span>
                </span>
                <span className="text-xs font-mono text-[#64748B]">
                  siti.penyewa@rentease.id
                </span>
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
