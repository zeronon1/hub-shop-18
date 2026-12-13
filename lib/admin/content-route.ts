import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveSiteContent } from "@/lib/cms/store";

export function contentRoutes<T>(options: {
  id: string;
  read: () => Promise<T>;
  normalize: (value: unknown) => T;
  paths: string[];
}) {
  async function GET() {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const content = await options.read();
    return NextResponse.json({ content });
  }

  async function PUT(request: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
      const content = options.normalize(await request.json());
      await saveSiteContent(options.id, content);
      for (const path of options.paths) revalidatePath(path);
      return NextResponse.json({ content });
    } catch (error) {
      console.error(`Failed to save ${options.id}:`, error);
      return NextResponse.json({ error: "บันทึกไม่สำเร็จ" }, { status: 500 });
    }
  }

  return { GET, PUT };
}
