// =====================================================================
// Form rules shared by the admin item form (and checkout in Iteration II).
// These give friendly messages; the database's check constraints in
// sql/schema.sql enforce the same rules for real.
// =====================================================================

export const CONDITIONS = ['New with tags', 'Like new', 'Good', 'Fair'];
export const STATUSES = ['available', 'reserved', 'sold'];

export const MAX_PHOTOS = 10;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// values = plain object from the form; returns { fieldName: 'message' }
export function validateItem(values) {
  const errors = {};

  if (!values.title) errors.title = 'Enter a title.';
  else if (values.title.length > 120) errors.title = 'Keep the title under 120 characters.';

  if (!values.category_id) errors.category_id = 'Choose a category.';

  if (!values.size) errors.size = 'Enter a size, like M, 8 or One size.';
  else if (values.size.length > 30) errors.size = 'Keep the size under 30 characters.';

  if (!CONDITIONS.includes(values.condition)) errors.condition = 'Choose a condition.';

  const price = Number(values.price);
  if (values.price === '' || !Number.isFinite(price) || price <= 0) errors.price = 'Enter a price above $0.';
  else if (price >= 1000000) errors.price = 'That price looks too high.';
  else if (!/^\d+(\.\d{1,2})?$/.test(values.price)) errors.price = 'Use numbers only, like 25 or 25.50.';

  if (values.measurements.length > 200) errors.measurements = 'Keep measurements under 200 characters.';
  if (values.description.length > 2000) errors.description = 'Keep the description under 2,000 characters.';
  if (values.origin.length > 120) errors.origin = 'Keep this under 120 characters.';
  if (!STATUSES.includes(values.status)) errors.status = 'Choose a status.';

  return errors;
}

// Returns a list of messages (empty list = all good)
export function validatePhotos(newFiles, keptCount) {
  const problems = [];
  const total = keptCount + newFiles.length;

  if (total === 0) problems.push('Add at least one photo.');
  if (total > MAX_PHOTOS) problems.push(`Use ${MAX_PHOTOS} photos or fewer (you have ${total}).`);

  for (const file of newFiles) {
    if (!PHOTO_TYPES.includes(file.type)) problems.push(`${file.name} is not a JPEG, PNG or WebP image.`);
    else if (file.size > MAX_PHOTO_BYTES) problems.push(`${file.name} is over 5 MB. Resize it and try again.`);
  }
  return problems;
}

// ---------------------------------------------------------------------
// Checkout (UC-C6). Same limits as the check constraints on the orders
// table, plus delivery_needs_address from sql/iteration2.sql.
// ---------------------------------------------------------------------
export const NOTE_MAX = 500;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateOrder(values) {
  const errors = {};
  if (!values.customer_name) errors.customer_name = 'Enter your full name.';
  else if (values.customer_name.length > 100) errors.customer_name = 'Keep your name under 100 characters.';

  if (!values.email) errors.email = 'Enter your email.';
  else if (!EMAIL_RE.test(values.email) || values.email.length > 254) errors.email = 'Enter a valid email, like name@example.com.';

  const digits = values.phone.replace(/\D/g, '');
  if (!values.phone) errors.phone = 'Enter a phone number we can reach you at.';
  else if (values.phone.length < 7 || values.phone.length > 30 || digits.length < 7) errors.phone = 'Enter a phone number with at least 7 digits.';

  if (!['pickup', 'delivery'].includes(values.pickup_or_delivery)) errors.pickup_or_delivery = 'Choose pickup or delivery.';
  if (values.pickup_or_delivery === 'delivery') {
    if (!values.address) errors.address = 'Enter your delivery address.';
    else if (values.address.length > 300) errors.address = 'Keep the address under 300 characters.';
  }
  if (values.note.length > NOTE_MAX) errors.note = `Keep your note under ${NOTE_MAX} characters.`;
  return errors;
}

// ---------------------------------------------------------------------
// Categories (UC-A7): 1 to 40 characters, not already used
// ---------------------------------------------------------------------
export function validateCategory(name, existingNames = []) {
  if (!name) return 'Enter a category name.';
  if (name.length > 40) return 'Keep the name under 40 characters.';
  if (existingNames.some((n) => n.toLowerCase() === name.toLowerCase())) return `"${name}" already exists.`;
  return null;
}
