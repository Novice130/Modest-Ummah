/**
 * Shipping rates and carrier helpers.
 *
 * IMPORTANT: Pirate Ship has no public REST API. The api.pirateship.com/v1
 * calls below (rates, shipments, tracking, pickups, address verification)
 * target endpoints that do not exist; PIRATESHIP_API_KEY is set in no
 * environment, so every function here takes its "not configured" branch:
 *
 *  - getShippingRates() returns getEstimatedRates(), the flat US rates from
 *    app/shipping/page.tsx that checkout actually charges (see lib/pricing.ts).
 *    Other countries get no rate and a refusal: nothing here can price them.
 *  - getTracking() reports "not configured"; /api/shipping/tracking falls
 *    back to the carrier's public tracking page.
 *  - createShipment / schedulePickup / cancelShipment / verifyAddress have
 *    no callers.
 *
 * Labels are bought in Pirate Ship itself: export paid orders from the admin
 * (app/api/admin/orders/export, Pirate Ship spreadsheet format), import the
 * file in Pirate Ship, then enter each tracking number on the order page.
 * Parcel weight/box: lib/parcel.ts (single source of truth).
 */

import { FREE_SHIPPING_THRESHOLD } from '@/lib/store-policy';

const PIRATE_SHIP_API_URL = 'https://api.pirateship.com/v1';

export interface ShippingAddress {
  name: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface PackageDimensions {
  length: number; // inches
  width: number;  // inches
  height: number; // inches
  weight: number; // ounces
}

export interface ShippingRate {
  carrier: string;
  service: string;
  serviceName: string;
  rate: number;
  estimatedDays: number;
  deliveryDate?: string;
  guaranteed?: boolean;
}

export interface ShipmentLabel {
  id: string;
  trackingNumber: string;
  labelUrl: string;
  carrier: string;
  service: string;
  rate: number;
  refundable: boolean;
}

/**
 * The address parcels ship from, read from the environment.
 *
 * There is deliberately no fallback for the street, city, state or zip. This
 * used to default to "123 Business St, New York, NY 10001", which meant an
 * unconfigured deployment would happily buy a real label — paid for, printed,
 * and undeliverable — against an address nobody has ever occupied. Failing
 * loudly is the only safe behaviour for a call that spends money.
 *
 * Resolved per call rather than at module load: `next build` imports this file
 * while collecting page data, and these are runtime-only env vars.
 */
function getOriginAddress(): ShippingAddress {
  const required = {
    street1: process.env.PIRATESHIP_ORIGIN_STREET1,
    city: process.env.PIRATESHIP_ORIGIN_CITY,
    state: process.env.PIRATESHIP_ORIGIN_STATE,
    zip: process.env.PIRATESHIP_ORIGIN_ZIP,
  };

  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([key]) => `PIRATESHIP_ORIGIN_${key.toUpperCase()}`);

  if (missing.length > 0) {
    throw new Error(
      `Shipping origin is not configured. Set ${missing.join(', ')} before buying labels.`
    );
  }

  return {
    name: process.env.PIRATESHIP_ORIGIN_NAME || 'Modest Ummah',
    company: process.env.PIRATESHIP_ORIGIN_COMPANY || '',
    street1: required.street1!,
    street2: process.env.PIRATESHIP_ORIGIN_STREET2 || '',
    city: required.city!,
    state: required.state!,
    zip: required.zip!,
    country: 'US',
    phone: process.env.PIRATESHIP_ORIGIN_PHONE || '',
    email: process.env.PIRATESHIP_ORIGIN_EMAIL || '',
  };
}

/**
 * Same, but for the rate quote a customer sees at checkout: a missing origin
 * must not break the cart. The caller falls back to the distance-free
 * estimates it already uses when Pirate Ship is unconfigured.
 */
function tryGetOriginAddress(): ShippingAddress | null {
  try {
    return getOriginAddress();
  } catch (error: any) {
    console.warn(`Shipping rates: ${error.message} Falling back to estimates.`);
    return null;
  }
}

// Standard package sizes for products
export const PACKAGE_PRESETS = {
  SMALL_FLAT_RATE: { length: 8.625, width: 5.375, height: 1.625, weight: 16 },
  MEDIUM_FLAT_RATE: { length: 11, width: 8.5, height: 5.5, weight: 32 },
  LARGE_FLAT_RATE: { length: 12, width: 12, height: 5.5, weight: 64 },
  POLY_MAILER_SMALL: { length: 10, width: 7, height: 1, weight: 8 },
  POLY_MAILER_MEDIUM: { length: 14.5, width: 10, height: 2, weight: 16 },
  POLY_MAILER_LARGE: { length: 19, width: 15, height: 3, weight: 32 },
};

/**
 * Get authorization header
 */
function getAuthHeader(): Record<string, string> {
  const apiKey = process.env.PIRATESHIP_API_KEY;
  if (!apiKey) {
    throw new Error('PIRATESHIP_API_KEY is not configured');
  }
  return {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Get shipping rates for a package
 */
export async function getShippingRates(params: {
  destination: ShippingAddress;
  package: PackageDimensions;
  origin?: ShippingAddress;
}): Promise<{
  success: boolean;
  rates: ShippingRate[];
  error?: string;
}> {
  if (!isUnitedStates(params.destination.country)) {
    return { success: false, rates: [], error: UNSUPPORTED_COUNTRY_MESSAGE };
  }

  const apiKey = process.env.PIRATESHIP_API_KEY;

  // If Pirate Ship is not configured, return estimated rates
  if (!apiKey) {
    console.warn('Pirate Ship not configured, using estimated rates');
    return {
      success: true,
      rates: getEstimatedRates(),
    };
  }

  const origin = params.origin || tryGetOriginAddress();
  if (!origin) {
    return {
      success: true,
      rates: getEstimatedRates(),
    };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/rates`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        from_address: origin,
        to_address: params.destination,
        parcel: {
          length: params.package.length,
          width: params.package.width,
          height: params.package.height,
          weight: params.package.weight,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    const rates: ShippingRate[] = data.rates.map((rate: any) => ({
      carrier: rate.carrier || 'USPS',
      service: rate.service,
      serviceName: rate.service_name || rate.service,
      rate: rate.rate,
      estimatedDays: rate.estimated_days || rate.delivery_days,
      deliveryDate: rate.delivery_date,
      guaranteed: rate.guaranteed || false,
    }));

    // Sort by price
    rates.sort((a, b) => a.rate - b.rate);

    return { success: true, rates };
  } catch (error: any) {
    console.error('Pirate Ship rates error:', error);
    return {
      success: false,
      rates: getEstimatedRates(),
      error: error.message,
    };
  }
}

/**
 * Create a shipping label
 */
export async function createShipment(params: {
  destination: ShippingAddress;
  package: PackageDimensions;
  service: string;
  orderId: string;
  origin?: ShippingAddress;
}): Promise<{
  success: boolean;
  shipment?: ShipmentLabel;
  error?: string;
}> {
  const apiKey = process.env.PIRATESHIP_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      error: 'Pirate Ship API is not configured',
    };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/shipments`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        from_address: params.origin || getOriginAddress(),
        to_address: params.destination,
        parcel: {
          length: params.package.length,
          width: params.package.width,
          height: params.package.height,
          weight: params.package.weight,
        },
        service: params.service,
        reference: params.orderId,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      shipment: {
        id: data.id,
        trackingNumber: data.tracking_number,
        labelUrl: data.label_url,
        carrier: data.carrier || 'USPS',
        service: data.service,
        rate: data.rate,
        refundable: data.refundable ?? true,
      },
    };
  } catch (error: any) {
    console.error('Pirate Ship create shipment error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get tracking information for a shipment
 */
export async function getTracking(trackingNumber: string): Promise<{
  success: boolean;
  tracking?: {
    status: string;
    statusDescription: string;
    estimatedDelivery?: string;
    deliveredAt?: string;
    events: Array<{
      timestamp: string;
      status: string;
      location?: string;
      description: string;
    }>;
  };
  error?: string;
}> {
  const apiKey = process.env.PIRATESHIP_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      error: 'Pirate Ship API is not configured',
    };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/tracking/${trackingNumber}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      tracking: {
        status: data.status,
        statusDescription: data.status_description || data.status,
        estimatedDelivery: data.estimated_delivery,
        deliveredAt: data.delivered_at,
        events: (data.events || []).map((event: any) => ({
          timestamp: event.timestamp || event.datetime,
          status: event.status,
          location: event.location,
          description: event.description || event.message,
        })),
      },
    };
  } catch (error: any) {
    console.error('Pirate Ship tracking error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Schedule a free USPS pickup
 */
export async function schedulePickup(params: {
  pickupDate: string; // YYYY-MM-DD
  packageCount: number;
  totalWeight: number; // ounces
  pickupLocation?: 'front_door' | 'back_door' | 'side_door' | 'mailbox' | 'other';
  instructions?: string;
}): Promise<{
  success: boolean;
  confirmation?: string;
  error?: string;
}> {
  const apiKey = process.env.PIRATESHIP_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      error: 'Pirate Ship API is not configured',
    };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/pickups`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({
        pickup_date: params.pickupDate,
        package_count: params.packageCount,
        total_weight: params.totalWeight,
        pickup_location: params.pickupLocation || 'front_door',
        special_instructions: params.instructions || '',
        address: getOriginAddress(),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      confirmation: data.confirmation_number || data.id,
    };
  } catch (error: any) {
    console.error('Pirate Ship pickup error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Cancel a shipment and get refund
 */
export async function cancelShipment(shipmentId: string): Promise<{
  success: boolean;
  refunded: boolean;
  error?: string;
}> {
  const apiKey = process.env.PIRATESHIP_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      refunded: false,
      error: 'Pirate Ship API is not configured',
    };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/shipments/${shipmentId}/refund`, {
      method: 'POST',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      refunded: data.refunded ?? true,
    };
  } catch (error: any) {
    console.error('Pirate Ship cancel error:', error);
    return { success: false, refunded: false, error: error.message };
  }
}

/**
 * Verify and normalize an address
 */
export async function verifyAddress(address: ShippingAddress): Promise<{
  success: boolean;
  verified: boolean;
  normalizedAddress?: ShippingAddress;
  messages?: string[];
  error?: string;
}> {
  const apiKey = process.env.PIRATESHIP_API_KEY;

  if (!apiKey) {
    // Skip verification if not configured
    return { success: true, verified: true };
  }

  try {
    const response = await fetch(`${PIRATE_SHIP_API_URL}/addresses/verify`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(address),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      verified: data.verified ?? data.valid,
      normalizedAddress: data.normalized || data.address,
      messages: data.messages || [],
    };
  } catch (error: any) {
    console.error('Pirate Ship address verification error:', error);
    return { success: false, verified: false, error: error.message };
  }
}

/**
 * The US rates published on app/shipping/page.tsx. Keep the two in step.
 * estimatedDays is the top of the published range.
 */
function getEstimatedRates(): ShippingRate[] {
  return [
    {
      carrier: 'USPS',
      service: 'usps_ground_advantage',
      serviceName: 'Standard Shipping',
      rate: 9.99,
      estimatedDays: 10,
      guaranteed: false,
    },
    {
      carrier: 'USPS',
      service: 'usps_priority',
      serviceName: 'Express Shipping',
      rate: 14.99,
      estimatedDays: 4,
      guaranteed: false,
    },
  ];
}

export const UNSUPPORTED_COUNTRY_MESSAGE =
  'Sorry, we can only ship to addresses in the United States at the moment. For an international order, please email support@modestummah.com.';

/** An absent country means US, the default lib/address.ts already applies. */
export function isUnitedStates(country: string | null | undefined): boolean {
  const c = (country || 'US').trim().toUpperCase();
  return ['US', 'USA', 'UNITED STATES', 'UNITED STATES OF AMERICA'].includes(c);
}

/**
 * Get free shipping threshold info. Free shipping is US only.
 */
export function getFreeShippingInfo(subtotal: number, country?: string | null): {
  eligible: boolean;
  threshold: number;
  amountNeeded: number;
} {
  const threshold = FREE_SHIPPING_THRESHOLD;
  return {
    eligible: isUnitedStates(country) && subtotal >= threshold,
    threshold,
    amountNeeded: Math.max(0, threshold - subtotal),
  };
}
