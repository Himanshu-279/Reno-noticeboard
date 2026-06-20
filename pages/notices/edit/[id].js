import Head from "next/head";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NoticeForm from "@/components/NoticeForm";

export default function EditNoticePage({ notice }) {
  return (
    <>
      <Head>
        <title>Edit notice · Notice Board</title>
      </Head>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to notices
        </Link>
        <h1 className="mb-6 mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Edit notice
        </h1>
        <NoticeForm notice={notice} />
      </main>
    </>
  );
}

export async function getServerSideProps({ params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return { notFound: true };

  const notice = await prisma.notice.findUnique({ where: { id } });
  if (!notice) return { notFound: true };

  return {
    props: {
      notice: {
        ...notice,
        publishDate: notice.publishDate.toISOString(),
        createdAt: notice.createdAt.toISOString(),
        updatedAt: notice.updatedAt.toISOString(),
      },
    },
  };
}
