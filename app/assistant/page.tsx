import type { Metadata } from "next";
import { listMyExamPlans } from "@/app/actions/plans";
import { AssistantChat } from "@/components/assistant/assistant-chat";
import { requireProfile } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Policy Assistant — ShrutiLekhok",
};

export default async function AssistantPage() {
  const profile = await requireProfile();

  let plans: Array<{ id: string; examName: string; candidateLevel: string }> =
    [];
  if (profile.role === "STUDENT") {
    const result = await listMyExamPlans();
    if (result.ok) {
      plans = result.data.map((p) => ({
        id: p.id,
        examName: p.examName,
        candidateLevel: p.candidateLevel,
      }));
    }
  }

  return <AssistantChat role={profile.role} plans={plans} />;
}
