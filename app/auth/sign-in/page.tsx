import { AuthForm } from "@/components/shared/auth-form";

export default function Page({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <AuthForm register={false} searchParams={searchParams} />;
}
