import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

const CATEGORY_BADGE = {
  Exam: "bg-blue-50 text-blue-700 ring-blue-200",
  Event: "bg-violet-50 text-violet-700 ring-violet-200",
  General: "bg-slate-100 text-slate-700 ring-slate-200",
};

// Format in UTC so the displayed day always matches the one that was saved.
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NoticeCard({ notice }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/notices/${notice.id}`, { method: "DELETE" });
      if (res.status !== 204 && !res.ok) throw new Error("delete failed");
      // getServerSideProps re-runs and the list refreshes.
      router.replace(router.asPath);
    } catch {
      setDeleting(false);
      setConfirming(false);
      alert("Could not delete this notice. Please try again.");
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {notice.imageUrl ? (
        <img
          src={notice.imageUrl}
          alt=""
          loading="lazy"
          className="h-40 w-full object-cover"
        />
      ) : null}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {notice.priority === "Urgent" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              Urgent
            </span>
          )}
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              CATEGORY_BADGE[notice.category] ?? CATEGORY_BADGE.General
            }`}
          >
            {notice.category}
          </span>
          <span className="ml-auto text-xs text-slate-400">
            {formatDate(notice.publishDate)}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-slate-900">{notice.title}</h3>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
          {notice.body}
        </p>

        <div className="mt-auto flex items-center gap-4 border-t border-slate-100 pt-4">
          <Link
            href={`/notices/edit/${notice.id}`}
            className="text-sm font-medium text-slate-900 hover:underline"
          >
            Edit
          </Link>

          {confirming ? (
            <div className="ml-auto flex items-center gap-2 text-sm">
              <span className="text-slate-500">Delete this notice?</span>
              <button
                onClick={onDelete}
                disabled={deleting}
                className="font-semibold text-red-600 hover:underline disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "Yes"}
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="font-medium text-slate-500 hover:underline"
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="ml-auto text-sm font-medium text-red-600 hover:underline"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
