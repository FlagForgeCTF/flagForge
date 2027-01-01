import React from "react";
import CatBox from "@/components/CatBox";

/** The opening block of every page. With `cat`, the cat peeks over its lower edge on wide screens. */
const Masthead = ({ children, cat = false }: { children: React.ReactNode; cat?: boolean }) =>
  cat ? (
    <header>
      <CatBox className="cat-peek border-b-[3px] border-amber-400 max-lg:[&>canvas]:hidden">
        <div className="wrap flex pb-7 pt-8 lg:min-h-80 lg:items-end lg:pt-12">
          <div className="cat-words relative min-w-0 lg:max-w-[58%]">{children}</div>
        </div>
      </CatBox>
    </header>
  ) : (
    <header className="wrap pb-6 pt-8 lg:pb-8 lg:pt-12">{children}</header>
  );

export default Masthead;
