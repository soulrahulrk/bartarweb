"use client"

import { useRef } from "react"
import Image from "next/image"
import { X, ImagePlus, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useUploadThing } from "@/lib/uploadthing"
import { cn } from "@/lib/utils"

type Props = {
  value: string[]
  onChange: (urls: string[]) => void
  max?: number
  disabled?: boolean
}

export function ImageUploader({ value, onChange, max = 8, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const { startUpload, isUploading } = useUploadThing("listingImage", {
    onClientUploadComplete: (res) => {
      const urls = res.map((f) => f.ufsUrl)
      onChange([...value, ...urls].slice(0, max))
      toast.success(`Uploaded ${urls.length} image${urls.length > 1 ? "s" : ""}`)
    },
    onUploadError: (e) => {
      toast.error(e.message || "Upload failed")
    },
  })

  function handleFiles(files: FileList | null) {
    if (!files?.length) return
    const remaining = max - value.length
    if (remaining <= 0) {
      toast.error(`You can add up to ${max} images`)
      return
    }
    void startUpload(Array.from(files).slice(0, remaining))
    if (inputRef.current) inputRef.current.value = ""
  }

  function remove(url: string) {
    onChange(value.filter((u) => u !== url))
  }

  const atMax = value.length >= max
  const busy = isUploading || disabled

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <div
            key={url}
            className="group relative aspect-square overflow-hidden rounded-lg border"
          >
            <Image
              src={url}
              alt={`Image ${i + 1}`}
              fill
              sizes="(max-width: 640px) 33vw, 25vw"
              className="object-cover"
            />
            {i === 0 ? (
              <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                Cover
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => remove(url)}
              className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {!atMax ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary",
              busy && "pointer-events-none opacity-60"
            )}
          >
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
            <span className="text-xs">{isUploading ? "Uploading…" : "Add photo"}</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="text-xs text-muted-foreground">
        Up to {max} photos · JPG/PNG · max 4MB each. The first photo is the cover.
      </p>
    </div>
  )
}
