import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_APP_STATE } from '../data/seedData';
import { formatRupiah } from './formatters';
import { authenticateUser, createBooking, createProperty, deleteProperty, filterProperties, registerUser, resetUserPassword, setOwnerGranted, toggleBookingStatus, updateProperty, } from './storeLogic';
test('formatRupiah formats Indonesian currency accurately', () => {
    assert.equal(formatRupiah(18500000), 'Rp 18.500.000');
    assert.equal(formatRupiah(0), 'Rp 0');
});
test('filterProperties filters by address, adType, and category', () => {
    const all = filterProperties(INITIAL_APP_STATE.properties, {
        searchAddress: '',
        adType: 'Semua',
        category: 'Semua',
    });
    assert.equal(all.length, INITIAL_APP_STATE.properties.length);
    const commercialRent = filterProperties(INITIAL_APP_STATE.properties, {
        searchAddress: 'Kuningan',
        adType: 'Sewa',
        category: 'Komersial',
    });
    assert.equal(commercialRent.length, 1);
    assert.equal(commercialRent[0].propertyId, 'PRP-5004');
});
test('registerUser creates Pemilik with granted=false and Penyewa with granted=true', () => {
    const ownerRes = registerUser(INITIAL_APP_STATE, {
        name: 'Dewi Pemilik',
        email: 'dewi.baru@rentease.id',
        password: 'password123',
        type: 'pemilik',
    });
    assert.equal(ownerRes.ok, true);
    const createdOwner = ownerRes.state.users.find((u) => u.email === 'dewi.baru@rentease.id');
    assert.ok(createdOwner);
    assert.equal(createdOwner.granted, false);
    const renterRes = registerUser(ownerRes.state, {
        name: 'Rudi Penyewa',
        email: 'rudi@rentease.id',
        password: 'password123',
        type: 'penyewa',
    });
    assert.equal(renterRes.ok, true);
    const createdRenter = renterRes.state.users.find((u) => u.email === 'rudi@rentease.id');
    assert.ok(createdRenter);
    assert.equal(createdRenter.granted, true);
});
test('unapproved owner cannot add property until admin grants permission', () => {
    const unapprovedOwner = INITIAL_APP_STATE.users.find((u) => u.email === 'ratna.pemilik@rentease.id');
    const admin = INITIAL_APP_STATE.users.find((u) => u.type === 'admin');
    const blocked = createProperty(INITIAL_APP_STATE, unapprovedOwner, {
        propertyType: 'Hunian',
        propertyAdType: 'Sewa',
        propertyAddress: 'Jl. Melati No. 5, Yogyakarta',
        ownerContact: '0819-0000-1111',
        propertyAmt: 5000000,
        propertyImage: '/src/assets/images/prop_family_house_1797409799257.jpg',
        additionalInfo: 'Rumah nyaman dekat kampus.',
    });
    assert.equal(blocked.ok, false);
    const grantedRes = setOwnerGranted(INITIAL_APP_STATE, admin, unapprovedOwner.userId, true);
    assert.equal(grantedRes.ok, true);
    const approvedOwner = grantedRes.state.users.find((u) => u.userId === unapprovedOwner.userId);
    assert.equal(approvedOwner.granted, true);
    const allowed = createProperty(grantedRes.state, approvedOwner, {
        propertyType: 'Hunian',
        propertyAdType: 'Sewa',
        propertyAddress: 'Jl. Melati No. 5, Yogyakarta',
        ownerContact: '0819-0000-1111',
        propertyAmt: 5000000,
        propertyImage: '/src/assets/images/prop_family_house_1797409799257.jpg',
        additionalInfo: 'Rumah nyaman dekat kampus.',
    });
    assert.equal(allowed.ok, true);
    assert.equal(allowed.state.properties.length, INITIAL_APP_STATE.properties.length + 1);
});
test('booking creation and owner toggle syncs property availability', () => {
    const renter = INITIAL_APP_STATE.users.find((u) => u.type === 'penyewa');
    const owner = INITIAL_APP_STATE.users.find((u) => u.email === 'budi.pemilik@rentease.id');
    const bookRes = createBooking(INITIAL_APP_STATE, renter, {
        propertyId: 'PRP-5001',
        userName: 'Siti Rahayu',
        phone: '081398765432',
        notes: 'Ingin sewa 1 tahun',
    });
    assert.equal(bookRes.ok, true);
    assert.ok(bookRes.createdId);
    const markBooked = toggleBookingStatus(bookRes.state, owner, bookRes.createdId, 'dipesan');
    assert.equal(markBooked.ok, true);
    const propAfterBooked = markBooked.state.properties.find((p) => p.propertyId === 'PRP-5001');
    assert.equal(propAfterBooked.isAvailable, 'Tidak Tersedia');
    const markPending = toggleBookingStatus(markBooked.state, owner, bookRes.createdId, 'menunggu');
    assert.equal(markPending.ok, true);
    const propAfterPending = markPending.state.properties.find((p) => p.propertyId === 'PRP-5001');
    assert.equal(propAfterPending.isAvailable, 'Tersedia');
});
test('password reset, authentication, update, and delete work cleanly', () => {
    const resetRes = resetUserPassword(INITIAL_APP_STATE, 'siti.penyewa@rentease.id', 'sandibaru99');
    assert.equal(resetRes.ok, true);
    const loginRes = authenticateUser(resetRes.state, 'siti.penyewa@rentease.id', 'sandibaru99');
    assert.equal(loginRes.ok, true);
    assert.equal(loginRes.user?.name, 'Siti Rahayu');
    const owner = resetRes.state.users.find((u) => u.email === 'budi.pemilik@rentease.id');
    const updRes = updateProperty(resetRes.state, owner, 'PRP-5001', {
        propertyType: 'Hunian',
        propertyAdType: 'Sewa',
        propertyAddress: 'Jl. Kemang Timur No. 28B, Jakarta Selatan',
        ownerContact: '0812-3456-7890',
        propertyAmt: 19000000,
        propertyImage: '/src/assets/images/hero_modern_house_1797409797258.jpg',
        additionalInfo: 'Sudah diperbarui',
        isAvailable: 'Tersedia',
    });
    assert.equal(updRes.ok, true);
    assert.equal(updRes.state.properties.find((p) => p.propertyId === 'PRP-5001')?.propertyAmt, 19000000);
    const delRes = deleteProperty(updRes.state, owner, 'PRP-5001');
    assert.equal(delRes.ok, true);
    assert.equal(delRes.state.properties.some((p) => p.propertyId === 'PRP-5001'), false);
});
