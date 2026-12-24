import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import { ensureDbReady, Department, HospitalSettings } from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const [departments, hospital] = await Promise.all([
      Department.findAll({
        order: [['display_order', 'ASC'], ['id', 'ASC']],
      }),
      HospitalSettings.findByPk(1),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        departments,
        hospital,
      },
    });
  } catch (error) {
    console.error('Departments GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const { name, description } = await request.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Department name is required' }, { status: 400 });
    }

    const baseSlug = slugify(name);
    let slug = baseSlug;
    let suffix = 1;
    while (await Department.findOne({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const maxOrder = (await Department.max('display_order')) || 0;
    const dept = await Department.create({
      name: name.trim(),
      slug,
      qr_code: slug,
      description: description?.trim() || null,
      display_order: maxOrder + 1,
      is_active: true,
    });

    return NextResponse.json({ success: true, data: dept });
  } catch (error) {
    console.error('Departments POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
