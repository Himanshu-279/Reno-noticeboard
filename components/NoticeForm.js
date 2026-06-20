import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { CATEGORIES, PRIORITIES } from "@/lib/validation";

// <input type="date"> expects a yyyy-mm-dd value. We read the stored date as
// UTC so the value matches what was saved regardless of the user's timezone.
function toDateInputValue(iso) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export default function NoticeForm({ notice }) {
  const router = useRouter();
  const editing = Boolean(notice);

  const [values, setValues] = useState({
    title: notice?.title ?? "",
    body: notice?.body ?? "",
    category: notice?.category ?? "General",
    priority: notice?.priority ?? "Normal",
    publishDate: toDateInputValue(notice?.publishDate),
    imageUrl: notice?.imageUrl ?? "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function field(name) {
    return (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const endpoint = editing ? `/api/notices/${notice.id}` : "/api/notices";
    const method = editing ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (res.status === 400) {
        const { errors: fieldErrors } = await res.json();
        setErrors(fieldErrors ?? {});
        setSaving(false);
        return;
      }
      if (!res.ok) throw new Error("Save failed");

      router.push("/");
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="title"
          className={inputClass}
          value={values.title}
          onChange={field("title")}
          maxLength={120}
          placeholder="Notice title"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="body" className="mb-1 block text-sm font-medium text-slate-700">
          Body
        </label>
        <textarea
          id="body"
          className={`${inputClass} min-h-[140px] resize-y`}
          value={values.body}
          onChange={field("body")}
          placeholder="Write the notice here…"
        />
        {errors.body && <p className="mt-1 text-sm text-red-600">{errors.body}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="category"
            className={inputClass}
            value={values.category}
            onChange={field("category")}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">Priority</span>
          <div className="flex gap-5 pt-2">
            {PRIORITIES.map((p) => (
              <label key={p} className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="priority"
                  value={p}
                  checked={values.priority === p}
                  onChange={field("priority")}
                  className="h-4 w-4"
                />
                {p}
              </label>
            ))}
          </div>
          {errors.priority && <p className="mt-1 text-sm text-red-600">{errors.priority}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="publishDate" className="mb-1 block text-sm font-medium text-slate-700">
            Publish date
          </label>
          <input
            id="publishDate"
            type="date"
            className={inputClass}
            value={values.publishDate}
            onChange={field("publishDate")}
          />
          {errors.publishDate && <p className="mt-1 text-sm text-red-600">{errors.publishDate}</p>}
        </div>

        <div>
          <label htmlFor="imageUrl" className="mb-1 block text-sm font-medium text-slate-700">
            Image URL <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="imageUrl"
            className={inputClass}
            value={values.imageUrl}
            onChange={field("imageUrl")}
            placeholder="https://…"
          />
          {errors.imageUrl && <p className="mt-1 text-sm text-red-600">{errors.imageUrl}</p>}
        </div>
      </div>

      {errors.form && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</p>
      )}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving…" : editing ? "Save changes" : "Publish notice"}
        </button>
        <Link
          href="/"
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
