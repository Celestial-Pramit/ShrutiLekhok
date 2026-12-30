import { getDistricts } from "@/app/actions/reference";
import { NewPlanForm } from "@/components/exam-plan/new-plan-form";

export default async function NewExamPlanPage() {
  const districtsRes = await getDistricts();
  const districts = districtsRes.ok
    ? districtsRes.data.map((d) => ({ code: d.code, name_en: d.name_en }))
    : [{ code: "DHAKA", name_en: "Dhaka" }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          New Exam Plan
        </h1>
        <p className="text-sm text-muted-foreground">
          Set up your exam level and district to match with policy-eligible
          scribes.
        </p>
      </div>
      <NewPlanForm districts={districts} />
    </div>
  );
}
