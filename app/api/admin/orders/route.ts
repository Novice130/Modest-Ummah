import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { fetchAllOrdersAdmin } from '@/lib/actions/order.actions';
import type { OrderListSort, OrderListTab } from '@/lib/order-status';

const VALID_TABS = new Set<OrderListTab>([
  'all',
  'unfulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'pending_payment',
]);

const VALID_SORTS = new Set<OrderListSort>([
  'newest',
  'oldest',
  'total_desc',
  'total_asc',
]);

/**
 * Admin orders list endpoint.
 *
 * Served via a stable Route Handler rather than a Server Action so client-side
 * reloads and open admin tabs never fail with "Server Action ... was not found
 * on the server" after a new deployment changes Server Action ID hashes.
 */
export async function GET(request: NextRequest) {
  const auth = await getAuthFromRequest(request, true);
  if (!auth || auth.type !== 'admin') {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }

  try {
    const sp = request.nextUrl.searchParams;
    const rawTab = sp.get('tab') as OrderListTab | null;
    const rawSort = sp.get('sort') as OrderListSort | null;
    const page = Number(sp.get('page') || 1);
    const limit = Number(sp.get('limit') || 25);

    const data = await fetchAllOrdersAdmin({
      tab: rawTab && VALID_TABS.has(rawTab) ? rawTab : 'all',
      search: sp.get('search') || undefined,
      paymentStatus: sp.get('paymentStatus') || undefined,
      dateFrom: sp.get('dateFrom') || undefined,
      dateTo: sp.get('dateTo') || undefined,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 25,
      sort: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'newest',
    });

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error: unknown) {
    console.error('Failed to load admin orders:', error);
    return NextResponse.json(
      { error: 'Failed to load orders' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
}
