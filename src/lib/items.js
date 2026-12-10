import { supabase } from "./supabase";

const CATEGORY_LABELS = {
  wallets: "Wallets",
  electronics: "Electronics",
  documents: "Documents",
  bags: "Bags",
  keys: "Keys",
  watches: "Accessories",
};

export function formatItem(row) {
  if (!row) return null;
  const shortCode = `MG-${String(row.id).slice(0, 4).toUpperCase()}`;
  return {
    ...row,
    code: shortCode,
    categoryLabel: CATEGORY_LABELS[row.category] || row.category,
    imageUrl: row.image_url || "",
    date: row.approx_date
      ? new Date(row.approx_date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "",
  };
}

export async function fetchPublicItems() {
  const { data, error } = await supabase
    .from("public_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(formatItem);
}

export async function fetchItemById(id) {
  const { data, error } = await supabase
    .from("public_items")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return formatItem(data);
}

export async function uploadItemImage(file, userId) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${userId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("item-images")
    .upload(filePath, file, { upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from("item-images").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createItemReport(payload, userId, imageFile) {
  let imageUrl = null;
  if (imageFile) {
    imageUrl = await uploadItemImage(imageFile, userId);
  }

  const { data, error } = await supabase
    .from("items")
    .insert({
      user_id: userId,
      type: payload.type,
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim(),
      color: payload.color.trim() || null,
      city: payload.city,
      area: payload.area.trim(),
      approx_date: payload.approxDate,
      image_url: imageUrl,
      status: "open",
    })
    .select("*")
    .single();

  if (error) throw error;
  return formatItem(data);
}

export async function submitClaim({ itemId, claimantId, message, verificationDetails }) {
  const { data, error } = await supabase
    .from("claims")
    .insert({
      item_id: itemId,
      claimant_id: claimantId,
      message: message.trim(),
      verification_details: verificationDetails.trim(),
      status: "pending",
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function fetchClaims() {
  const { data, error } = await supabase
    .from("claims")
    .select("*, items(id, title, area, city, category, image_url, status, user_id)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function approveClaim(claimId) {
  const { data, error } = await supabase.rpc("approve_claim", {
    p_claim_id: claimId,
  });
  if (error) throw error;
  return data;
}

export async function rejectClaim(claimId) {
  const { data, error } = await supabase.rpc("reject_claim", {
    p_claim_id: claimId,
  });
  if (error) throw error;
  return data;
}

export async function markItemReturned(itemId) {
  const { data, error } = await supabase.rpc("mark_item_returned", {
    p_item_id: itemId,
  });
  if (error) throw error;
  return formatItem(data);
}

export async function deleteItemReport(itemId) {
  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (error) throw error;
}

export async function updateItemReport(itemId, payload, userId, imageFile) {
  const updates = {
    type: payload.type,
    title: payload.title.trim(),
    category: payload.category,
    description: payload.description.trim(),
    color: payload.color.trim() || null,
    city: payload.city,
    area: payload.area.trim(),
    approx_date: payload.approxDate,
  };

  if (imageFile && userId) {
    updates.image_url = await uploadItemImage(imageFile, userId);
  }

  const { data, error } = await supabase
    .from("items")
    .update(updates)
    .eq("id", itemId)
    .select("*")
    .single();

  if (error) throw error;
  return formatItem(data);
}
