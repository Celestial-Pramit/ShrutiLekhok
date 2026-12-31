import type { Metadata } from "next";
import { AuthForm } from "@/components/shared/auth-form";

export const metadata: Metadata = {
  title: "Sign In — ShrutiLekhok",
};

export default function Page({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <AuthForm register={false} searchParams={searchParams} />;
}
