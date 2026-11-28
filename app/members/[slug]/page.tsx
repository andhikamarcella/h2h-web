import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MEMBERS, getMemberBySlug } from "@/lib/data/members";
import { MemberDetailClient } from "@/components/members/MemberDetailClient";

export function generateStaticParams() {
  return MEMBERS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) {
    return { title: "Member Not Found" };
  }
  return {
    title: `${member.name} (${member.koreanName})`,
    description: member.bio,
  };
}

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) {
    notFound();
  }
  return <MemberDetailClient member={member} />;
}
