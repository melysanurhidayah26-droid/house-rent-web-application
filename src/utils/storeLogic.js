import { generateId } from './formatters';
export function filterProperties(properties, filter) {
    const query = filter.searchAddress.trim().toLowerCase();
    return properties.filter((item) => {
        const matchesAddress = !query ||
            item.propertyAddress.toLowerCase().includes(query) ||
            item.additionalInfo.toLowerCase().includes(query) ||
            item.ownerName.toLowerCase().includes(query);
        const matchesAdType = filter.adType === 'Semua' || item.propertyAdType === filter.adType;
        const matchesCategory = filter.category === 'Semua' || item.propertyType === filter.category;
        return matchesAddress && matchesAdType && matchesCategory;
    });
}
export function registerUser(state, input) {
    const trimmedName = input.name.trim();
    const normalizedEmail = input.email.trim().toLowerCase();
    const password = input.password;
    if (!trimmedName) {
        return { ok: false, error: 'Nama lengkap wajib diisi.', state };
    }
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Format alamat email tidak valid.', state };
    }
    if (password.length < 6) {
        return { ok: false, error: 'Kata sandi minimal 6 karakter.', state };
    }
    const exists = state.users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
        return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.', state };
    }
    const newUser = {
        userId: generateId('USR'),
        name: trimmedName,
        email: normalizedEmail,
        password,
        type: input.type,
        granted: input.type !== 'pemilik',
        createdAt: new Date().toISOString(),
    };
    return {
        ok: true,
        createdId: newUser.userId,
        state: {
            ...state,
            users: [...state.users, newUser],
        },
    };
}
export function authenticateUser(state, email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
        return { ok: false, error: 'Email dan kata sandi wajib diisi.', state };
    }
    const found = state.users.find((u) => u.email.toLowerCase() === normalizedEmail && u.password === password);
    if (!found) {
        return {
            ok: false,
            error: 'Email atau kata sandi salah. Periksa kembali data Anda.',
            state,
        };
    }
    return {
        ok: true,
        user: found,
        state: {
            ...state,
            currentUserId: found.userId,
        },
    };
}
export function resetUserPassword(state, email, newPassword) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
        return { ok: false, error: 'Masukkan alamat email akun Anda.', state };
    }
    if (newPassword.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.', state };
    }
    const userIndex = state.users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    if (userIndex === -1) {
        return {
            ok: false,
            error: 'Alamat email tidak ditemukan dalam sistem.',
            state,
        };
    }
    const updatedUsers = state.users.map((u, idx) => idx === userIndex ? { ...u, password: newPassword } : u);
    return {
        ok: true,
        state: {
            ...state,
            users: updatedUsers,
        },
    };
}
export function createProperty(state, actor, input) {
    if (actor.type !== 'pemilik') {
        return {
            ok: false,
            error: 'Hanya akun Pemilik yang dapat menambahkan properti.',
            state,
        };
    }
    if (!actor.granted) {
        return {
            ok: false,
            error: 'Akun Pemilik Anda belum mendapat persetujuan Admin.',
            state,
        };
    }
    const address = input.propertyAddress.trim();
    const contact = input.ownerContact.trim();
    const image = input.propertyImage.trim();
    if (!address) {
        return { ok: false, error: 'Alamat lengkap properti wajib diisi.', state };
    }
    if (!contact) {
        return { ok: false, error: 'Nomor kontak pemilik wajib diisi.', state };
    }
    if (!Number.isFinite(input.propertyAmt) || input.propertyAmt <= 0) {
        return { ok: false, error: 'Harga properti harus lebih dari 0.', state };
    }
    if (!image) {
        return { ok: false, error: 'Foto properti wajib dipilih atau diunggah.', state };
    }
    const newProperty = {
        propertyId: generateId('PRP'),
        ownerId: actor.userId,
        ownerName: actor.name,
        ownerContact: contact,
        propertyType: input.propertyType,
        propertyAdType: input.propertyAdType,
        propertyAddress: address,
        propertyAmt: Math.round(input.propertyAmt),
        propertyImage: image,
        additionalInfo: input.additionalInfo.trim() || 'Informasi tambahan belum tersedia.',
        isAvailable: 'Tersedia',
        createdAt: new Date().toISOString(),
    };
    return {
        ok: true,
        createdId: newProperty.propertyId,
        state: {
            ...state,
            properties: [newProperty, ...state.properties],
        },
    };
}
export function updateProperty(state, actor, propertyId, patch) {
    const existing = state.properties.find((p) => p.propertyId === propertyId);
    if (!existing) {
        return { ok: false, error: 'Properti tidak ditemukan.', state };
    }
    if (actor.type !== 'admin' && existing.ownerId !== actor.userId) {
        return {
            ok: false,
            error: 'Anda tidak memiliki izin untuk mengubah properti ini.',
            state,
        };
    }
    if (!patch.propertyAddress.trim() || !patch.ownerContact.trim()) {
        return { ok: false, error: 'Alamat dan kontak pemilik wajib diisi.', state };
    }
    if (!Number.isFinite(patch.propertyAmt) || patch.propertyAmt <= 0) {
        return { ok: false, error: 'Harga properti harus lebih dari 0.', state };
    }
    const updatedProperties = state.properties.map((p) => p.propertyId === propertyId
        ? {
            ...p,
            propertyType: patch.propertyType,
            propertyAdType: patch.propertyAdType,
            propertyAddress: patch.propertyAddress.trim(),
            ownerContact: patch.ownerContact.trim(),
            propertyAmt: Math.round(patch.propertyAmt),
            propertyImage: patch.propertyImage.trim() || p.propertyImage,
            additionalInfo: patch.additionalInfo.trim(),
            isAvailable: patch.isAvailable,
        }
        : p);
    return {
        ok: true,
        state: {
            ...state,
            properties: updatedProperties,
        },
    };
}
export function deleteProperty(state, actor, propertyId) {
    const existing = state.properties.find((p) => p.propertyId === propertyId);
    if (!existing) {
        return { ok: false, error: 'Properti tidak ditemukan.', state };
    }
    if (actor.type !== 'admin' && existing.ownerId !== actor.userId) {
        return {
            ok: false,
            error: 'Anda tidak memiliki izin untuk menghapus properti ini.',
            state,
        };
    }
    return {
        ok: true,
        state: {
            ...state,
            properties: state.properties.filter((p) => p.propertyId !== propertyId),
            bookings: state.bookings.filter((b) => b.propertyId !== propertyId),
        },
    };
}
export function createBooking(state, actor, input) {
    if (actor.type !== 'penyewa') {
        return {
            ok: false,
            error: 'Hanya akun Penyewa yang dapat mengajukan pemesanan.',
            state,
        };
    }
    const property = state.properties.find((p) => p.propertyId === input.propertyId);
    if (!property) {
        return { ok: false, error: 'Properti tidak ditemukan.', state };
    }
    if (property.isAvailable !== 'Tersedia') {
        return {
            ok: false,
            error: 'Maaf, properti ini sedang tidak tersedia untuk dipesan.',
            state,
        };
    }
    const userName = input.userName.trim();
    const phone = input.phone.trim();
    if (!userName) {
        return { ok: false, error: 'Nama penyewa wajib diisi.', state };
    }
    if (!phone || phone.replace(/\D/g, '').length < 8) {
        return {
            ok: false,
            error: 'Masukkan nomor telepon / WhatsApp yang valid.',
            state,
        };
    }
    const newBooking = {
        bookingId: generateId('BKG'),
        propertyId: property.propertyId,
        ownerId: property.ownerId,
        userId: actor.userId,
        userName,
        phone,
        notes: input.notes?.trim() || undefined,
        bookingStatus: 'menunggu',
        createdAt: new Date().toISOString(),
    };
    return {
        ok: true,
        createdId: newBooking.bookingId,
        state: {
            ...state,
            bookings: [newBooking, ...state.bookings],
        },
    };
}
export function toggleBookingStatus(state, actor, bookingId, nextStatus) {
    const booking = state.bookings.find((b) => b.bookingId === bookingId);
    if (!booking) {
        return { ok: false, error: 'Data pemesanan tidak ditemukan.', state };
    }
    if (actor.type !== 'admin' && booking.ownerId !== actor.userId) {
        return {
            ok: false,
            error: 'Anda tidak memiliki izin untuk mengubah status pemesanan ini.',
            state,
        };
    }
    const updatedBookings = state.bookings.map((b) => b.bookingId === bookingId ? { ...b, bookingStatus: nextStatus } : b);
    const nextAvailability = nextStatus === 'dipesan' ? 'Tidak Tersedia' : 'Tersedia';
    const updatedProperties = state.properties.map((p) => p.propertyId === booking.propertyId
        ? { ...p, isAvailable: nextAvailability }
        : p);
    return {
        ok: true,
        state: {
            ...state,
            bookings: updatedBookings,
            properties: updatedProperties,
        },
    };
}
export function setOwnerGranted(state, actor, targetUserId, granted) {
    if (actor.type !== 'admin') {
        return {
            ok: false,
            error: 'Hanya Admin yang dapat mengubah izin Pemilik Properti.',
            state,
        };
    }
    const target = state.users.find((u) => u.userId === targetUserId);
    if (!target) {
        return { ok: false, error: 'Pengguna tidak ditemukan.', state };
    }
    if (target.type !== 'pemilik') {
        return {
            ok: false,
            error: 'Izin persetujuan hanya berlaku untuk akun Pemilik Properti.',
            state,
        };
    }
    return {
        ok: true,
        state: {
            ...state,
            users: state.users.map((u) => u.userId === targetUserId ? { ...u, granted } : u),
        },
    };
}
