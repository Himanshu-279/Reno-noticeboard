export const CATEGORIES = ["Exam", "Event", "General"];
export const PRIORITIES = ["Normal", "Urgent"];

const MAX_TITLE = 120;
// Decoded byte limit for an uploaded image. Kept modest so neither the request
// body nor the database row grows unbounded. The form compresses images before
// sending, so this is a backstop.
const MAX_IMAGE_BYTES = 1_500_000;

// Server-side validation. This is the source of truth — the browser checks
// are only there for convenience. Required fields cannot be empty and the
// publish date must parse to a real calendar date.
export function validateNotice(raw) {
  const errors = {};

  const title = String(raw?.title ?? "").trim();
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > MAX_TITLE) {
    errors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
  }

  const body = String(raw?.body ?? "").trim();
  if (!body) errors.body = "Body is required.";

  const category = String(raw?.category ?? "");
  if (!CATEGORIES.includes(category)) errors.category = "Choose a valid category.";

  const priority = String(raw?.priority ?? "");
  if (!PRIORITIES.includes(priority)) errors.priority = "Choose a valid priority.";

  const publishDate = String(raw?.publishDate ?? "").trim();
  if (!publishDate) {
    errors.publishDate = "Publish date is required.";
  } else if (Number.isNaN(new Date(publishDate).getTime())) {
    errors.publishDate = "Enter a valid date.";
  }

  // Images are uploaded from the form and arrive as a base64 data URI. A plain
  // http(s) URL is still accepted so any image captured before this change keeps
  // working when its notice is edited.
  const image = String(raw?.image ?? "").trim();
  if (image) {
    if (image.startsWith("data:")) {
      const matched = image.match(/^data:image\/(png|jpe?g|webp|gif);base64,/i);
      if (!matched) {
        errors.image = "Image must be a PNG, JPG, WebP or GIF file.";
      } else {
        const base64 = image.slice(image.indexOf(",") + 1);
        const decodedBytes = Math.floor((base64.length * 3) / 4);
        if (decodedBytes > MAX_IMAGE_BYTES) {
          errors.image = `Image must be ${Math.round(MAX_IMAGE_BYTES / 1024)} KB or smaller.`;
        }
      }
    } else if (!/^https?:\/\/\S+$/i.test(image)) {
      errors.image = "Image must be a valid image.";
    }
  }

  return {
    errors,
    data: {
      title,
      body,
      category,
      priority,
      publishDate,
      image: image || null,
    },
  };
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

// Turn validated values into a Prisma data payload (parses the date once).
export function toNoticeData(data) {
  return {
    title: data.title,
    body: data.body,
    category: data.category,
    priority: data.priority,
    publishDate: new Date(data.publishDate),
    imageUrl: data.image,
  };
}
