import { notFound } from "next/navigation";
import TalentEditor from "@/features/talent/TalentEditor";

export default function TalentPage() {
  if (process.env.NEXT_PUBLIC_TALENT_ENABLED !== "true") notFound();
  return <TalentEditor />;
}
