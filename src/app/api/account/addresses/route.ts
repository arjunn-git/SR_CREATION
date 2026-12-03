import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveServerSession, getOrCreateCustomerProfile } from "@/lib/services/server-auth";
import { normalizeDeliveryAddress, deliveryAddressError } from "@/lib/config/delivery-address";
import { AddressBookError, changeDeliveryAddress, listDeliveryAddresses } from "@/lib/services/address-book";
import { calculateProfileCompletion } from "@/lib/services/profile-validation";

async function customer() {
  const session = await resolveServerSession();
  if (!session?.authUserId) throw new AddressBookError("Sign in to manage your addresses.", 401);
  const profile = await getOrCreateCustomerProfile(session);
  if (profile.auth_user_id !== session.authUserId) throw new AddressBookError("Could not verify your customer profile.");
  return profile;
}

function failure(error: unknown) {
  return error instanceof AddressBookError
    ? NextResponse.json({ success: false, error: error.message }, { status: error.status })
    : NextResponse.json({ success: false, error: "Could not update the address book." }, { status: 503 });
}

export async function GET() {
  try {
    const profile = await customer();
    return NextResponse.json({ success: true, addresses: await listDeliveryAddresses(profile.id) }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) { return failure(error); }
}

async function save(request: Request, update: boolean) {
  try {
    const profile = await customer();
    const input = await request.json().catch(() => null);
    const parsedId = z.guid().safeParse(input?.id);
    if (update && !parsedId.success) throw new AddressBookError("Address not found.", 404);
    const id = update && parsedId.success ? parsedId.data : null;
    const previous = id ? (await listDeliveryAddresses(profile.id)).find((address) => address.id === id) : undefined;
    if (id && !previous) throw new AddressBookError("Address not found.", 404);
    const address = normalizeDeliveryAddress(input, previous);
    if (!address) throw new AddressBookError("Check your address details and try again.", 400);
    const message = deliveryAddressError(address);
    if (message) throw new AddressBookError(message, 400);

    const result = await changeDeliveryAddress(profile.id, id, address);
    return NextResponse.json({
      success: true, addresses: result.addresses,
      address: result.addresses.find((entry) => entry.id === result.id),
      completion: calculateProfileCompletion(profile, result.addresses),
    }, { status: update ? 200 : 201 });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) { return save(request, false); }
export async function PUT(request: Request) { return save(request, true); }

export async function DELETE(request: Request) {
  try {
    const profile = await customer();
    const input = z.guid().safeParse(new URL(request.url).searchParams.get("id"));
    if (!input.success) throw new AddressBookError("Address not found.", 404);
    const { addresses } = await changeDeliveryAddress(profile.id, input.data, null);
    return NextResponse.json({ success: true, addresses, completion: calculateProfileCompletion(profile, addresses) });
  } catch (error) { return failure(error); }
}
