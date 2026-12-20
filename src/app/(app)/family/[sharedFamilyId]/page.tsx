import { renderFamilyDetailPage } from "@/features/family/server/pages";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
  params: Promise<{ sharedFamilyId: string }>;
};

export default async function FamilyDetailPage({ params, searchParams }: PageProps) {
  const { sharedFamilyId } = await params;
  return renderFamilyDetailPage(sharedFamilyId, (await searchParams).page);
}
