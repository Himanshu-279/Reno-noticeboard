import Head from "next/head";
import Link from "next/link";
import NoticeForm from "@/components/NoticeForm";

export default function NewNoticePage() {
  return (
    <>
      <Head>
        <title>New notice · Notice Board</title>
      </Head>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to notices
        </Link>
        <h1 className="mb-6 mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Add a notice
        </h1>
        <NoticeForm />
      </main>
    </>
  );
}
