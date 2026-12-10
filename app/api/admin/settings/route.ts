import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import {
  fetchSettingsAction,
  fetchStoreConfigAction,
  saveSettingsAction,
} from '@/lib/actions/settings.actions';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/**
 * Admin settings endpoint.
 *
 * Served via a stable Route Handler rather than Server Actions so open admin
 * tabs never fail with "Server Action ... was not found on the server" after a
 * new deployment changes Server Action ID hashes.
 */
export async function GET(request: NextRequest) {
  const auth = await getAuthFromRequest(request, true);
  if (!auth || auth.type !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE });
  }

  try {
    const [settings, config] = await Promise.all([
      fetchSettingsAction(),
      fetchStoreConfigAction(),
    ]);
    return NextResponse.json({ settings, config }, { headers: NO_STORE });
  } catch (error: unknown) {
    console.error('Failed to load admin settings:', error);
    return NextResponse.json(
      { error: 'Failed to load settings' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await getAuthFromRequest(request, true);
  if (!auth || auth.type !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const saved = await saveSettingsAction({
      contactEmail: typeof body?.contactEmail === 'string' ? body.contactEmail : undefined,
    });
    return NextResponse.json(saved, { headers: NO_STORE });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save settings';
    const isValidation =
      message.includes('Email address is required') ||
      message.includes('is not a valid email address');
    if (!isValidation) {
      console.error('Failed to save admin settings:', error);
    }
    return NextResponse.json(
      { error: isValidation ? message : 'Failed to save settings' },
      { status: isValidation ? 400 : 500, headers: NO_STORE }
    );
  }
}
