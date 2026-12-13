"use client";

export const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20";

export function EditorNotice({ message, error }: { message: string; error: string }) {
  return (
    <>
      {message ? <p className="text-sm text-green-600">{message}</p> : null}
      {error ? <p className="text-sm text-red">{error}</p> : null}
    </>
  );
}

export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="rounded-lg bg-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-dark disabled:opacity-60"
    >
      {saving ? "กำลังบันทึก..." : "บันทึก"}
    </button>
  );
}
