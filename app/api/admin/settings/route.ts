import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { db } from '@/lib/db';
import { shopSettings } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { validateCourierCodes, SHOP_SETTINGS_CACHE_TAG } from '@/lib/queries/settings';
import { toE164, toWhatsAppDigits } from '@/lib/phone';
import { parseEmailList } from '@/lib/email/recipients';
import { CHANNEL_KEYS, normalizeChannelInput, type ChannelKey } from '@/lib/social';

// GET /api/admin/settings - Fetch shop settings
export async function GET() {
  try {
    let settings = await db
      .select()
      .from(shopSettings)
      .where(eq(shopSettings.id, 'default'))
      .limit(1);

    // Create default settings if none exist
    if (settings.length === 0) {
      const inserted = await db
        .insert(shopSettings)
        .values({ id: 'default' })
        .returning();
      settings = inserted;
    }

    const result = settings[0];

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to get settings' },
        { status: 500 }
      );
    }

    // Transform activeCouriers from comma-separated string to array
    return NextResponse.json({
      ...result,
      activeCouriers: result.activeCouriers
        ? result.activeCouriers.split(',').filter(Boolean)
        : ['jne', 'jnt', 'sicepat'],
    });
  } catch (error) {
    console.error('Error fetching shop settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/settings - Update shop settings
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    // Validate activeCouriers if provided
    if (body.activeCouriers !== undefined) {
      const validation = validateCourierCodes(body.activeCouriers);
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error },
          { status: 400 }
        );
      }
    }

    if (body.phone && !toE164(body.phone)) {
      return NextResponse.json({ error: 'Nomor telepon toko tidak valid' }, { status: 400 });
    }
    if (body.whatsapp && !toE164(body.whatsapp)) {
      return NextResponse.json({ error: 'Nomor WhatsApp tidak valid' }, { status: 400 });
    }

    let orderNotificationEmails: string | null | undefined;
    if (body.orderNotificationEmails !== undefined) {
      const { emails, invalid } = parseEmailList(body.orderNotificationEmails);
      if (invalid.length > 0) {
        return NextResponse.json({ error: `Email penerima notifikasi tidak valid: ${invalid.join(', ')}` }, { status: 400 });
      }
      orderNotificationEmails = emails.length > 0 ? emails.join(',') : null;
    }

    // Social/marketplace links: accept a link or a username, store the link.
    const channelValues: Partial<Record<ChannelKey, string | null>> = {};
    for (const key of CHANNEL_KEYS) {
      if (body[key] === undefined) continue;
      const result = normalizeChannelInput(key, body[key]);
      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      channelValues[key] = result.value;
    }

    const updateData = {
      storeName: body.storeName,
      email: body.email,
      // Phone stored as E.164 like every other phone (lib/phone); an
      // unparseable value is kept as typed rather than silently dropped.
      phone: body.phone ? (toE164(body.phone) ?? undefined) : body.phone,
      // WhatsApp stays digits-only ("6281234567890") - it's used in wa.me links
      whatsapp: body.whatsapp ? toWhatsAppDigits(body.whatsapp) : undefined,
      businessHours: body.businessHours,
      rajaongkirCityId: body.rajaongkirCityId || null,
      rajaongkirCityName: body.rajaongkirCityName || null,
      originPostalCode: body.originPostalCode || null,
      originCountryCode: body.originCountryCode || undefined,
      activeCouriers: body.activeCouriers
        ? body.activeCouriers.join(',')
        : undefined,
      orderNotificationEmails,
      ...channelValues,
      updatedAt: new Date(),
    };

    const updated = await db
      .update(shopSettings)
      .set(updateData)
      .where(eq(shopSettings.id, 'default'))
      .returning();

    if (updated.length === 0) {
      // Create if doesn't exist
      const created = await db
        .insert(shopSettings)
        .values({
          id: 'default',
          ...updateData,
        })
        .returning();
      revalidateTag(SHOP_SETTINGS_CACHE_TAG, { expire: 0 });
      return NextResponse.json(created[0]);
    }

    revalidateTag(SHOP_SETTINGS_CACHE_TAG, { expire: 0 });
    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error('Error updating shop settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
