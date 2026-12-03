import { SupportFormPage } from "./SupportFormPage";

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[] }>;
}) {
  const { subject } = await searchParams;
  const initialSubject = subject === "uniforms" ? "Uniform & Bulk Order" : "Order Tracking";

  return <SupportFormPage key={initialSubject} initialSubject={initialSubject} />;
}
