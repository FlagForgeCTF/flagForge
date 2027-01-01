import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RoomLab from "@/components/RoomLab";
import labs from "@/lib/labs";
import type { WrittenLab } from "@/lib/labs/written";
import LabModel, { type SavedLab } from "@/models/labSchema";
import QuestionModel from "@/models/qustionsSchema";
import connect from "@/utils/db";

type Props = { params: Promise<{ lab: string }> };

// Labs from the admin form are made on the first visit and again after a save. Hourly too, in case their challenge was renamed.
export const revalidate = 3600;
export const generateStaticParams = () => labs.map(({ id }) => ({ lab: id }));

const savedLab = cache(async (slug: string) => {
  await connect();
  const saved = await LabModel.findOne({ slug: { $eq: slug }, published: true }).lean<SavedLab>();
  if (!saved) return null;
  const { type, title, about, challenge, people, steps, takeaways } = saved;
  const real = challenge ? await QuestionModel.findById(challenge).select("title").lean<{ title: string }>() : null;
  const written: WrittenLab = { type, title, about, challenge, people, steps, takeaways };
  return { written, challenge: real ? { title: real.title, href: `/problems/${challenge}` } : undefined };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab: id } = await params;
  const lab = labs.find((l) => l.id === id) ?? (await savedLab(id))?.written;
  return lab ? { title: `${lab.title}, a lab to play`, description: lab.about, alternates: { canonical: `/paths/labs/${id}` } } : {};
}

export default async function LabPage({ params }: Props) {
  const { lab: id } = await params;
  const saved = labs.some((l) => l.id === id) ? null : await savedLab(id);
  if (!saved && !labs.some((l) => l.id === id)) notFound();
  return <RoomLab key={id} id={id} saved={saved} />;
}
