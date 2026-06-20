export const CATEGORIES = ["Exam", "Event", "General"];
export const PRIORITIES = ["Normal", "Urgent"];

const MAX_TITLE = 120;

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

  const imageUrl = String(raw?.imageUrl ?? "").trim();
  if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
    errors.imageUrl = "Image must be a valid http(s) URL.";
  }

  return {
    errors,
    data: {
      title,
      body,
      category,
      priority,
      publishDate,
      imageUrl: imageUrl || null,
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
    imageUrl: data.imageUrl,
  };
}
