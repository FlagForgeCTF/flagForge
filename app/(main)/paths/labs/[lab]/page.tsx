import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RoomLab from "@/components/RoomLab";
import labs from "@/lib/labs";

type Props = { params: Promise<{ lab: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => labs.map(({ id }) => ({ lab: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab: id } = await params;
  const lab = labs.find((l) => l.id === id);
  return lab ? { title: `${lab.title}, a lab to play`, description: lab.about, alternates: { canonical: `/paths/labs/${id}` } } : {};
}

export default async function LabPage({ params }: Props) {
  const { lab: id } = await params;
  if (!labs.some((l) => l.id === id)) notFound();
  return <RoomLab key={id} id={id} />;
}
