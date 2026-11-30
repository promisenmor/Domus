import { StaffContentEditor } from "@/components/staff/StaffContentEditor";

export default async function EditStaffBlogPage({ params }: PageProps<"/staff/blog/[id]/edit">) {
  const { id } = await params;
  return <StaffContentEditor kind="blog-posts" id={id} />;
}
