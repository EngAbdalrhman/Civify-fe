import { notFound } from "next/navigation";

import { Employer } from "@/features/talent/Hiring";

export default function Page() {
  if (process.env.NEXT_PUBLIC_TALENT_ENABLED !== "true" || process.env.NEXT_PUBLIC_TALENT_PILOT !== "true") notFound();
  return <Employer />;
}
