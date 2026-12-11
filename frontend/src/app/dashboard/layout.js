import DashboardLayout from "@/components/layout/DashboardLayout";

export default function UserLayout({ children }) {
  return (
    <DashboardLayout allowedRoles={["user"]}>{children}</DashboardLayout>
  );
}
