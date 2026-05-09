import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AppShell>{children}</AppShell>
    </div>
  );
}
