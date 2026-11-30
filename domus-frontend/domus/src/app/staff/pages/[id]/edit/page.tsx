import { StaffContentEditor } from "@/components/staff/StaffContentEditor";

export default async function EditStaffPage({ params }: PageProps<"/staff/pages/[id]/edit">) {
  const { id } = await params;
  return <StaffContentEditor kind="pages" id={id} />;
}
