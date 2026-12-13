import { revalidatePath } from "next/cache";

export function revalidateCatalog(slugs: Array<string | null | undefined> = []) {
  revalidatePath("/");
  revalidatePath("/topup");
  const unique = new Set(slugs.filter((slug): slug is string => Boolean(slug)));
  for (const slug of unique) {
    revalidatePath(`/topup/${slug}`);
  }
}
