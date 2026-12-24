import { NextResponse } from 'next/server';
import { ensureDbReady, Department, HospitalSettings } from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    await ensureDbReady();
    const { code } = await params;
    const isPreview = request.nextUrl.searchParams.get('preview') === '1';

    const department = await Department.findOne({
      where: { qr_code: code, is_active: true },
    });

    if (!department) {
      return NextResponse.json(
        { error: 'Department QR code not found or inactive' },
        { status: 404 }
      );
    }

    if (!isPreview) {
      await department.increment('scan_count');
    }

    const hospital = await HospitalSettings.findByPk(1);

    return NextResponse.json({
      success: true,
      data: {
        department: {
          id: department.id,
          name: department.name,
          slug: department.slug,
          qr_code: department.qr_code,
          description: department.description,
        },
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
    console.error('Error loading department QR:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
