import { NextResponse } from 'next/server';
import { ensureDbReady, Department, HospitalSettings } from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await ensureDbReady();
    const isPreview = request.nextUrl.searchParams.get('preview') === '1';

    const [departments, hospital] = await Promise.all([
      Department.findAll({
        where: { is_active: true },
        order: [['display_order', 'ASC'], ['id', 'ASC']],
        attributes: ['id', 'name', 'slug', 'qr_code', 'description'],
      }),
      HospitalSettings.findByPk(1),
    ]);

    if (hospital && !isPreview) {
      await hospital.increment('total_scans');
    }

    return NextResponse.json({
      success: true,
      data: {
        departments,
        hospital: hospital
          ? {
              hospital_name: hospital.hospital_name,
              logo_url: hospital.logo_url,
              google_review_url: hospital.google_review_url,
              theme_color: hospital.theme_color || '#0f766e',
            }
          : {
              hospital_name: 'SSS Hospital',
              logo_url: null,
              google_review_url:
                'https://search.google.com/local/writereview?placeid=ChIJJWzPCuVuqTsRjgZ7sFbYfnM',
              theme_color: '#0f766e',
            },
      },
    });
  } catch (error) {
    console.error('Error fetching public departments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
