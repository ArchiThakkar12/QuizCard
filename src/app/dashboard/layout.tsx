
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="p-4 md:p-6 h-full">{children}</div>;
}
