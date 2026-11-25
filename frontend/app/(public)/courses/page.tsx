import { Suspense } from "react";
import { CoursesBrowser } from "@/components/public/courses-browser";
import { PageBanner } from "@/components/public/page-banner";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "কোর্সসমূহ",
  description:
    "Sikhon Academy-এর একাডেমিক, ভিডিও কোর্স, পিডিএফ কোর্স এবং দক্ষতা উন্নয়নমূলক বিভিন্ন কোর্স সম্পর্কে জানুন।",
};

export default function CoursesPage() {
  return (
    <>
      <PageBanner
        title="আমাদের কোর্সসমূহ"
        description="আপনার লক্ষ্য ও আগ্রহ অনুযায়ী নিয়মিত ক্লাস, ভিডিও কোর্স অথবা পিডিএফ কোর্স নির্বাচন করুন।"
      />

      <section className="py-16 md:py-24">
        <div className="mx-auto container w-[95%] px-4 md:px-6">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-muted" />}>
            <CoursesBrowser />
          </Suspense>
        </div>
      </section>
    </>
  );
}
