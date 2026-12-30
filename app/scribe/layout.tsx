import { AccountShell } from "@/components/shared/account-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AccountShell role="SCRIBE">{children}</AccountShell>;
}
