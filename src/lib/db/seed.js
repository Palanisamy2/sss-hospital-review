import bcrypt from 'bcryptjs';
import { sequelize } from './config.js';
import { HospitalSettings } from './models/HospitalSettings.js';
import { Department } from './models/Department.js';
import { AdminUser } from './models/AdminUser.js';

export const DEFAULT_DEPARTMENTS = [
  {
    name: 'Doctors and Medical Care',
    slug: 'doctors-medical-care',
    qr_code: 'doctors-medical-care',
    description: 'Consultation, diagnosis, and physician care',
    display_order: 1,
  },
  {
    name: 'Nursing Care',
    slug: 'nursing-care',
    qr_code: 'nursing-care',
    description: 'Ward nursing, bedside assistance, and attentiveness',
    display_order: 2,
  },
  {
    name: 'Housekeeping and Maintenance',
    slug: 'housekeeping-maintenance',
    qr_code: 'housekeeping-maintenance',
    description: 'Room cleanliness, hygiene, and facility upkeep',
    display_order: 3,
  },
  {
    name: 'Food Services',
    slug: 'food-services',
    qr_code: 'food-services',
    description: 'Patient meals, nutrition, and canteen services',
    display_order: 4,
  },
  {
    name: 'Diagnostics and Pharmacy',
    slug: 'diagnostics-pharmacy',
    qr_code: 'diagnostics-pharmacy',
    description: 'Lab tests, imaging, and pharmacy dispensing',
    display_order: 5,
  },
  {
    name: 'Admission, Billing and Discharge',
    slug: 'admission-billing-discharge',
    qr_code: 'admission-billing-discharge',
    description: 'Registration, insurance, billing, and discharge desk',
    display_order: 6,
  },
];

export async function seedDatabase() {
  await sequelize.sync();

  const existingSettings = await HospitalSettings.findByPk(1);
  if (!existingSettings) {
    await HospitalSettings.create({
      id: 1,
      hospital_name: 'SSS Hospital',
      logo_url: null,
      google_review_url:
        'https://search.google.com/local/writereview?placeid=ChIJJWzPCuVuqTsRjgZ7sFbYfnM',
      alert_email: 'admin@ssshospital.com',
      theme_color: '#0f766e',
    });
  }

  for (const dept of DEFAULT_DEPARTMENTS) {
    await Department.findOrCreate({
      where: { slug: dept.slug },
      defaults: { ...dept, is_active: true, scan_count: 0 },
    });
  }

  const adminEmail = 'admin@ssshospital.com';
  const existingAdmin = await AdminUser.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const password_hash = await bcrypt.hash('Admin@123', 10);
    await AdminUser.create({
      name: 'Hospital Admin',
      email: adminEmail,
      password_hash,
      role: 'admin',
    });
  }
}

// Run directly via `node src/lib/db/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('SSS Hospital database seeded successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
