import { useEffect, useState } from "react";
import labs from "@/lib/labs";

export interface LabLine {
  id: string;
  title: string;
  about: string;
  tabs: string[];
}

const builtIn: LabLine[] = labs.map(({ id, title, about, steps }) => ({ id, title, about, tabs: steps.map((s) => s.tab) }));

/** Every lab players can open: the built-in ones at once, then the ones from the admin form. */
export const useLabs = () => {
  const [list, setList] = useState(builtIn);
  useEffect(() => {
    fetch("/api/labs")
      .then((res) => res.json())
      .then((data) => data.success && setList([...builtIn, ...data.labs]))
      .catch(console.error); // the built-in labs still work
  }, []);
  return list;
};
