import bcrypt from 'bcryptjs';
import {
  AREAS,
  REVIEWS,
  SERVICES,
  SHOPS,
  TECHNICIANS,
} from '../src/data/seedData';
import {
  DEFAULT_PLATFORM_SETTINGS,
  DEMO_ACCOUNTS,
  SEED_ADDRESSES,
  SEED_APPLIANCES,
  SEED_AUDIT_LOGS,
  SEED_BOOKINGS,
  SEED_COUPONS,
  SEED_NOTIFICATIONS,
  SEED_OFFERS,
  SEED_PAYOUTS,
  SEED_PENDING_VERIFICATIONS,
  SEED_SHOP_PARTS,
  SEED_TICKETS,
  SEED_WARRANTY_CLAIMS,
} from '../src/data/dashboardSeed';
import {
  AreaModel,
  AuditLogModel,
  BookingModel,
  CouponModel,
  CustomerAddressModel,
  CustomerApplianceModel,
  DispatchOfferModel,
  NotificationModel,
  PayoutRequestModel,
  PendingVerificationModel,
  PlatformSettingsModel,
  ReviewModel,
  ServiceModel,
  ShopModel,
  ShopPartModel,
  SupportTicketModel,
  TechnicianModel,
  UserModel,
  WarrantyClaimModel,
} from './models';

export async function seedDatabaseIfEmpty(forceResetOperational = false): Promise<void> {
  if ((await ServiceModel.countDocuments()) === 0) {
    await ServiceModel.insertMany(SERVICES);
  }
  if ((await AreaModel.countDocuments()) === 0) {
    await AreaModel.insertMany(AREAS);
  }
  if ((await TechnicianModel.countDocuments()) === 0) {
    await TechnicianModel.insertMany(TECHNICIANS);
  }
  if ((await ShopModel.countDocuments()) === 0) {
    await ShopModel.insertMany(SHOPS.map((s) => ({ ...s, extraStaff: [] })));
  }
  if ((await ReviewModel.countDocuments()) === 0) {
    await ReviewModel.insertMany(REVIEWS.map((r) => ({ ...r, hidden: false })));
  }

  // Ensure demo users + admin account exist
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@homefixdhaka.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';
  const demoPasswordHash = await bcrypt.hash('Demo@1234', 10);
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  if ((await UserModel.countDocuments()) === 0) {
    const userDocs = DEMO_ACCOUNTS.map((acc) => ({
      uid: acc.uid,
      name: acc.name,
      nameBn: acc.nameBn,
      email: acc.role === 'admin' ? adminEmail : acc.email.toLowerCase(),
      phone: acc.phone,
      passwordHash: acc.role === 'admin' ? adminPasswordHash : demoPasswordHash,
      role: acc.role,
      areaId: acc.areaId,
      photoUrl: acc.photoUrl,
      technicianId: acc.technicianId,
      shopId: acc.shopId,
      walletBalance: acc.walletBalance,
      referralCode: acc.referralCode,
    }));
    await UserModel.insertMany(userDocs);
  } else {
    const existingAdmin = await UserModel.findOne({ role: 'admin' });
    if (!existingAdmin) {
      await UserModel.create({
        uid: 'user-admin',
        name: 'Nusrat Jahan',
        nameBn: 'নুসরাত জাহান',
        email: adminEmail,
        phone: '+8801911000001',
        passwordHash: adminPasswordHash,
        role: 'admin',
        areaId: 'banani',
        walletBalance: 0,
        referralCode: 'HFADMIN',
      });
    }
  }

  if (forceResetOperational) {
    await Promise.all([
      BookingModel.deleteMany({}),
      DispatchOfferModel.deleteMany({}),
      CustomerAddressModel.deleteMany({}),
      CustomerApplianceModel.deleteMany({}),
      CouponModel.deleteMany({}),
      PayoutRequestModel.deleteMany({}),
      WarrantyClaimModel.deleteMany({}),
      SupportTicketModel.deleteMany({}),
      NotificationModel.deleteMany({}),
      AuditLogModel.deleteMany({}),
      ShopPartModel.deleteMany({}),
      PendingVerificationModel.deleteMany({}),
      PlatformSettingsModel.deleteMany({}),
    ]);
  }

  if ((await PlatformSettingsModel.countDocuments()) === 0) {
    await PlatformSettingsModel.create({ key: 'global', ...DEFAULT_PLATFORM_SETTINGS });
  }
  if ((await BookingModel.countDocuments()) === 0) {
    await BookingModel.insertMany(SEED_BOOKINGS);
  }
  if ((await DispatchOfferModel.countDocuments()) === 0) {
    await DispatchOfferModel.insertMany(SEED_OFFERS);
  }
  if ((await CustomerAddressModel.countDocuments()) === 0) {
    await CustomerAddressModel.insertMany(SEED_ADDRESSES);
  }
  if ((await CustomerApplianceModel.countDocuments()) === 0) {
    await CustomerApplianceModel.insertMany(SEED_APPLIANCES);
  }
  if ((await CouponModel.countDocuments()) === 0) {
    await CouponModel.insertMany(SEED_COUPONS);
  }
  if ((await PayoutRequestModel.countDocuments()) === 0) {
    await PayoutRequestModel.insertMany(SEED_PAYOUTS);
  }
  if ((await WarrantyClaimModel.countDocuments()) === 0) {
    await WarrantyClaimModel.insertMany(SEED_WARRANTY_CLAIMS);
  }
  if ((await SupportTicketModel.countDocuments()) === 0) {
    await SupportTicketModel.insertMany(SEED_TICKETS);
  }
  if ((await NotificationModel.countDocuments()) === 0) {
    await NotificationModel.insertMany(SEED_NOTIFICATIONS);
  }
  if ((await AuditLogModel.countDocuments()) === 0) {
    await AuditLogModel.insertMany(SEED_AUDIT_LOGS);
  }
  if ((await ShopPartModel.countDocuments()) === 0) {
    await ShopPartModel.insertMany(SEED_SHOP_PARTS);
  }
  if ((await PendingVerificationModel.countDocuments()) === 0) {
    await PendingVerificationModel.insertMany(SEED_PENDING_VERIFICATIONS);
  }
}
