import React from "react";
import CatBox from "@/components/CatBox";

/** Full-page message: what happened, then what to do next (buttons as children). The cat is happy when `raised`. */
const PageMessage = ({ title, text, raised = false, children }: { title: string; text: string; raised?: boolean; children: React.ReactNode }) => (
  <section className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
    <div className="wrap flex flex-col items-start justify-center py-10">
      <h1 className="title max-w-3xl">{title}</h1>
      <p className="mt-5 max-w-xl text-lg text-gray-300">{text}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>
    </div>
    <CatBox className="cat-side h-72 max-lg:order-first lg:h-auto" mood={raised ? "happy" : "angry"} />
  </section>
);

export default PageMessage;
