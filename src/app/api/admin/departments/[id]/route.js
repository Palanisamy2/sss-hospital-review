import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import { ensureDbReady, Department } from '@/lib/db/models/index.js';

export async function PATCH(request, { params }) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const { id } = await params;
    const dept = await Department.findByPk(id);
    if (!dept) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    const body = await request.json();
    const updates = {};
    if (body.name !== undefined) updates.name = body.name.trim();
    if (body.description !== undefined) updates.description = body.description?.trim() || null;
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

    await dept.update(updates);
    return NextResponse.json({ success: true, data: dept });
  } catch (error) {
    console.error('Department PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
