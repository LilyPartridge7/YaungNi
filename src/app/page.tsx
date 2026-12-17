import React, { Suspense } from "react";
import { YaungNiApp } from "@/components/YaungNiApp";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[#FFF8EE] text-[#123955] font-serif text-lg">
          Loading YAUNG NI (ရောင်နီ)...
        </div>
      }
    >
      <YaungNiApp />
    </Suspense>
  );
}
