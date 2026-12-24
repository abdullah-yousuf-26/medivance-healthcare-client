import { authenticatedFetch } from "./authenticated-api";

export async function downloadPdf(path: string, filename: string) {
  const response = await authenticatedFetch(path);
  if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) {
    const body = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(body?.message || "Could not download this PDF.");
  }

  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
