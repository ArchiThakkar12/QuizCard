export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1">
      <div className="p-4 md:p-6 h-full">{children}</div>
    </div>
  );
}
