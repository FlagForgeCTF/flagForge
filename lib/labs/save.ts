import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/paths";
import labs from "@/lib/labs";
import { problemsOf, readLab } from "@/lib/labs/written";

/** Checks what the form sent. Returns what to save, or what to tell the admin. */
export const parseLabInput = (body: any) => {
  const { lab, error } = readLab(body);
  if (!lab) return { error };
  const slug = slugify(lab.title), published = body.published === true, problems = published ? problemsOf(lab) : [];
  if (!slug) return { error: "The title needs at least one English letter or number, because the page address is made from it." };
  if (labs.some((l) => l.id === slug)) return { error: "A lab that is built into the site already has this title." };
  if (problems.length) return { error: `Not published. ${problems[0].text}` };
  return { data: { ...lab, slug, published } };
};

export const SAME_TITLE = "Another lab already has this title, or one very close to it.";

/** The public page is kept ready-made, so it has to be told about a change. */
export const refreshLab = (...slugs: string[]) => new Set(slugs).forEach((slug) => revalidatePath(`/paths/labs/${slug}`));
