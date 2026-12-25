
import { useCallback, useEffect, useState } from 'react';

import { AdminDashboard } from './components/AdminDashboard';
import { AuthViews } from './components/AuthViews';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { OwnerDashboard } from './components/OwnerDashboard';
import { RenterDashboard } from './components/RenterDashboard';
import { ToastContainer } from './components/ToastContainer';

import { loadAppState, saveAppState } from './utils/storage';
import {
  createBooking,
  createProperty,
  deleteProperty,
  resetUserPassword,
  setOwnerGranted,
  toggleBookingStatus,
  updateProperty,
} from './utils/storeLogic';

const API_URL = 'http://localhost:8000/api/user';

async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function extractUser(result) {
  return (
    result?.user ||
    result?.data?.user ||
    result?.data?.data?.user ||
    result?.data?.userData ||
    result?.data?.data ||
    result?.data ||
    null
  );
}

function extractToken(result) {
  return (
    result?.token ||
    result?.data?.token ||
    result?.data?.data?.token ||
    ''
  );
}

function normalizeUser(userData, fallback = {}) {
  if (!userData || typeof userData !== 'object') {
    return null;
  }

  const userId = userData.userId || userData._id || userData.id;

  if (!userId) {
    return null;
  }

  return {
    userId: String(userId),
    name: userData.name || fallback.name || '',
    email: (userData.email || fallback.email || '').toLowerCase(),
    type: userData.type || fallback.type || 'penyewa',
    granted: userData.granted ?? fallback.granted ?? true,
    createdAt: userData.createdAt || new Date().toISOString(),
  };
}

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [publicRoute, setPublicRoute] = useState('beranda');
  const [prefillRole, setPrefillRole] = useState('penyewa');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const showToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setToasts(prev => [
      ...prev.slice(-1),
      { id, message, variant },
    ]);

    window.setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback(id => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const currentUser =
    appState.users.find(
      user => user.userId === appState.currentUserId
    ) ?? null;

  const handleNavigate = (route, roleOverride) => {
    if (roleOverride) {
      setPrefillRole(roleOverride);
    }

    setPublicRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    localStorage.removeItem('rentease_token');

    setAppState(prev => ({
      ...prev,
      currentUserId: null,
    }));

    setPublicRoute('beranda');
    showToast('Anda telah keluar dari akun RentEase.', 'info');
  };

  // LOGIN MELALUI BACKEND
  const handleLogin = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        return {
          ok: false,
          error: result.message || 'Email atau kata sandi salah.',
        };
      }

      const userData = extractUser(result);
      const user = normalizeUser(userData);

      if (!user) {
        return {
          ok: false,
          error: 'Data pengguna dari server tidak valid.',
        };
      }

      const token = extractToken(result);

      if (token) {
        localStorage.setItem('rentease_token', token);
      }

      setAppState(prev => ({
        ...prev,
        users: [
          ...prev.users.filter(
            existing => existing.userId !== user.userId
          ),
          user,
        ],
        currentUserId: user.userId,
      }));

      showToast(`Selamat datang kembali, ${user.name}!`);

      return { ok: true };
    } catch (error) {
      console.error('Login error:', error);

      return {
        ok: false,
        error: 'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
      };
    }
  };

  // REGISTRASI MELALUI BACKEND
  const handleRegister = async input => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          password: input.password,
          type: input.type,
        }),
      });

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        return {
          ok: false,
          error: result.message || 'Pendaftaran gagal.',
        };
      }

      const userData = extractUser(result);

      const user = normalizeUser(userData, {
        name: input.name,
        email: input.email,
        type: input.type,
        granted: input.type !== 'pemilik',
      });

      if (!user) {
        return {
          ok: false,
          error: 'Respons registrasi server tidak berisi data pengguna yang valid.',
        };
      }

      const token = extractToken(result);

      if (token) {
        localStorage.setItem('rentease_token', token);
      }

      setAppState(prev => ({
        ...prev,
        users: [
          ...prev.users.filter(
            existing => existing.userId !== user.userId
          ),
          user,
        ],
        currentUserId: user.userId,
      }));

      if (user.type === 'pemilik') {
        showToast(
          'Pendaftaran berhasil! Akun Pemilik menunggu persetujuan Admin.',
          'warning'
        );
      } else {
        showToast('Pendaftaran berhasil! Selamat datang di RentEase.');
      }

      return { ok: true };
    } catch (error) {
      console.error('Registration error:', error);

      return {
        ok: false,
        error: 'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
      };
    }
  };

  // LOGIN DEMO
  const handleDemoLogin = email => {
    const demoUser = appState.users.find(
      user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (!demoUser) {
      showToast('Akun demo tidak ditemukan.', 'error');
      return;
    }

    setAppState(prev => ({
      ...prev,
      currentUserId: demoUser.userId,
    }));

    showToast(`Masuk cepat sebagai ${demoUser.name}.`);
  };

  // RESET PASSWORD LOKAL
  const handleResetPassword = (email, newPassword) => {
    const result = resetUserPassword(appState, email, newPassword);

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
      };
    }

    setAppState(result.state);
    showToast('Kata sandi berhasil diperbarui.');

    return { ok: true };
  };

  // MEMBUAT PEMESANAN
  const handleCreateBooking = input => {
    if (!currentUser) {
      return {
        ok: false,
        error: 'Silakan masuk terlebih dahulu.',
      };
    }

    const result = createBooking(appState, currentUser, input);

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
      };
    }

    setAppState(result.state);
    showToast('Pengajuan pemesanan berhasil dikirim.');

    return { ok: true };
  };

  // MENAMBAHKAN PROPERTI
  const handleCreateProperty = input => {
    if (!currentUser) {
      return {
        ok: false,
        error: 'Silakan masuk terlebih dahulu.',
      };
    }

    const result = createProperty(appState, currentUser, input);

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
      };
    }

    setAppState(result.state);
    showToast('Properti berhasil ditambahkan.');

    return { ok: true };
  };

  // MEMPERBARUI PROPERTI
  const handleUpdateProperty = (propertyId, patch) => {
    if (!currentUser) {
      return {
        ok: false,
        error: 'Silakan masuk terlebih dahulu.',
      };
    }

    const result = updateProperty(
      appState,
      currentUser,
      propertyId,
      patch
    );

    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
      };
    }

    setAppState(result.state);
    showToast('Data properti berhasil diperbarui.');

    return { ok: true };
  };

  // MENGHAPUS PROPERTI
  const handleDeleteProperty = propertyId => {
    if (!currentUser) return;

    const result = deleteProperty(
      appState,
      currentUser,
      propertyId
    );

    if (!result.ok) {
      showToast(
        result.error || 'Gagal menghapus properti.',
        'error'
      );
      return;
    }

    setAppState(result.state);
    showToast('Properti berhasil dihapus.', 'info');
  };

  // MENGUBAH STATUS PEMESANAN
  const handleToggleBookingStatus = (bookingId, nextStatus) => {
    if (!currentUser) return;

    const result = toggleBookingStatus(
      appState,
      currentUser,
      bookingId,
      nextStatus
    );

    if (!result.ok) {
      showToast(
        result.error || 'Gagal mengubah status pemesanan.',
        'error'
      );
      return;
    }

    setAppState(result.state);
    showToast('Status pemesanan berhasil diperbarui.');
  };

  // PERSETUJUAN PEMILIK OLEH ADMIN
  const handleSetOwnerGranted = (targetUserId, granted) => {
    if (!currentUser) return;

    const result = setOwnerGranted(
      appState,
      currentUser,
      targetUserId,
      granted
    );

    if (!result.ok) {
      showToast(
        result.error || 'Gagal mengubah izin pemilik.',
        'error'
      );
      return;
    }

    setAppState(result.state);
    showToast('Izin pemilik berhasil diperbarui.');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E293B]">
      <Navbar
        currentUser={currentUser}
        activeRoute={publicRoute}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {!currentUser ? (
        publicRoute === 'beranda' ? (
          <LandingPage
            properties={appState.properties}
            onNavigate={handleNavigate}
          />
        ) : (
          <AuthViews
            mode={publicRoute}
            prefillRole={prefillRole}
            onNavigate={handleNavigate}
            onLogin={handleLogin}
            onDemoLogin={handleDemoLogin}
            onRegister={handleRegister}
            onResetPassword={handleResetPassword}
          />
        )
      ) : currentUser.type === 'penyewa' ? (
        <RenterDashboard
          currentUser={currentUser}
          properties={appState.properties}
          bookings={appState.bookings}
          onCreateBooking={handleCreateBooking}
        />
      ) : currentUser.type === 'pemilik' ? (
        <OwnerDashboard
          currentUser={currentUser}
          properties={appState.properties}
          bookings={appState.bookings}
          onCreateProperty={handleCreateProperty}
          onUpdateProperty={handleUpdateProperty}
          onDeleteProperty={handleDeleteProperty}
          onToggleBookingStatus={handleToggleBookingStatus}
        />
      ) : (
        <AdminDashboard
          users={appState.users}
          properties={appState.properties}
          bookings={appState.bookings}
          onSetOwnerGranted={handleSetOwnerGranted}
          onDeleteProperty={handleDeleteProperty}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
      />
    </div>
  );
}
