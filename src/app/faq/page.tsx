import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicFaqs } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description: "Answers about booking cabs, toll & parking charges, Dharmik Yatra packages, tracking, and cancellations.",
};
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await getPublicFaqs();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal text-center">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Frequently Asked Questions</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ivory-warm/85">
            Clear, transparent answers in English and Hindi.
          </p>
        </div>
      </section>
      <section className="container-royal max-w-4xl py-12 space-y-3">
        {faqs.map((faq) => (
          <details key={faq.id} className="card-royal p-5">
            <summary className="cursor-pointer font-display text-lg font-bold text-navy-950">
              {faq.questionEn}
              <span className="mt-0.5 block font-sans text-xs font-normal text-gold-700">
                {faq.questionHi}
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-navy-700">{faq.answerEn}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{faq.answerHi}</p>
          </details>
        ))}
      </section>
    </PublicShell>
  );
}
