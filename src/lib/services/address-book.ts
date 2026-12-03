import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";
import type { DeliveryAddress, SavedDeliveryAddress } from "@/lib/config/delivery-address";

export class AddressBookError extends Error {
  constructor(message: string, public status = 503) { super(message); }
}

function database() {
  if (!hasStoreDatabase()) throw new AddressBookError("The address book is temporarily unavailable.");
  return createAdminClient();
}

function databaseError(error: { code?: string }) {
  return error.code === "P0002"
    ? new AddressBookError("Address not found.", 404)
    : new AddressBookError("The address book could not save this change. Please try again.");
}

export async function listDeliveryAddresses(customerId: string): Promise<SavedDeliveryAddress[]> {
  const { data, error } = await database().from("addresses").select("id,label,recipient_name,phone,line1,line2,city,state_or_province,postal_code,country_code,is_default").eq("customer_id", customerId)
    .order("is_default", { ascending: false, nullsFirst: false }).order("updated_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw new AddressBookError("Could not load saved addresses. Please try again.");
  return data.map((address, index) => ({ ...address, label: address.label || "Home", is_default: index === 0 }));
}

export async function changeDeliveryAddress(customerId: string, id: string | null, address: DeliveryAddress | null) {
  const db = database();
  const { data, error } = await db.rpc("change_store_address", {
    p_customer: customerId, p_id: id, p_address: address, p_delete: address === null,
  });
  if (!error) return { id: data as string, addresses: await listDeliveryAddresses(customerId) };
  if (error.code !== "PGRST202") throw databaseError(error);

  // Preserve address edits on installations awaiting the transactional migration.
  if (!address) {
    const result = await db.from("addresses").delete().eq("id", id).eq("customer_id", customerId).select("id").maybeSingle();
    if (result.error) throw databaseError(result.error);
    if (!result.data) throw new AddressBookError("Address not found.", 404);
    return { id, addresses: await listDeliveryAddresses(customerId) };
  }

  const current = await listDeliveryAddresses(customerId);
  const previous = current.find((entry) => entry.id === id);
  if (id && !previous) throw new AddressBookError("Address not found.", 404);
  const payload = { ...address, is_default: address.is_default || previous?.is_default || current.length === 0, updated_at: new Date().toISOString() };
  const statement = id
    ? db.from("addresses").update(payload).eq("id", id).eq("customer_id", customerId)
    : db.from("addresses").insert({ ...payload, customer_id: customerId });
  const saved = await statement.select("id").maybeSingle();
  if (saved.error) throw databaseError(saved.error);
  if (!saved.data) throw new AddressBookError("Address not found.", 404);
  return { id: saved.data.id, addresses: await listDeliveryAddresses(customerId) };
}
