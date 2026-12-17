"use server"

export type UploadImageResult = { url: string; error?: never } | { url?: never; error: string }

export async function uploadImage(formData: FormData): Promise<UploadImageResult> {
  const apiKey = process.env["IMAGEBB-API-KEY"]
  if (!apiKey) {
    return { error: "Image upload API key is missing." }
  }

  const file = formData.get("image")
  if (!(file instanceof File)) {
    return { error: "Image file is required." }
  }

  try {
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString("base64")

    const body = new FormData()
    body.append("image", base64)

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body }
    )

    const data = await res.json().catch(() => null)

    if (!res.ok || !data?.success || !data?.data?.display_url) {
      return {
        error: data?.error?.message || "Image upload failed.",
      }
    }

    return { url: data.data.display_url as string }
  } catch {
    return { error: "Image upload failed." }
  }
}
