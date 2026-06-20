import Head from "next/head";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NoticeCard from "@/components/NoticeCard";

export default function Home({ notices }) {
  return (
    <>
      <Head>
        <title>Notice Board</title>
        <meta
          name="description"
          content="Reno Notice Board — create, edit and delete notices."
        />
      </Head>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Notice Board
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {notices.length === 0
                ? "No notices yet — add the first one."
                : `${notices.length} notice${notices.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <Link
            href="/notices/new"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            + Add notice
          </Link>
        </header>

        {notices.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-12 text-center">
            <p className="text-slate-500">There are no notices to show.</p>
          </div>
        ) : (
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {notices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export async function getServerSideProps() {
  const notices = await prisma.notice.findMany({
    orderBy: [{ priority: "desc" }, { publishDate: "desc" }],
  });

  return {
    props: {
      notices: notices.map((n) => ({
        ...n,
        publishDate: n.publishDate.toISOString(),
        createdAt: n.createdAt.toISOString(),
        updatedAt: n.updatedAt.toISOString(),
      })),
    },
  };
}
