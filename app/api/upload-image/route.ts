import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const apiKey = process.env["IMAGEBB-API-KEY"]
    if (!apiKey) {
      return NextResponse.json(
        { message: "Image upload API key is missing." },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const file = formData.get("image")

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "Image file is required." }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString("base64")

    const body = new FormData()
    body.append("key", apiKey)
    body.append("image", base64)

    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body,
    })

    const data = await res.json()

    if (!res.ok || !data?.success) {
      return NextResponse.json(
        { message: data?.error?.message || "Image upload failed." },
        { status: 500 }
      )
    }

    return NextResponse.json({ url: data.data.display_url as string })
  } catch {
    return NextResponse.json({ message: "Image upload failed." }, { status: 500 })
  }
}
