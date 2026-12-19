"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Picture } from "@/lib/api/types";
export function GalleryViewer({
  pictures,
  title,
}: {
  pictures: Picture[];
  title: string;
}) {
  const [active, setActive] = useState<Picture | null>(null);
  const activeIndex = active ? pictures.indexOf(active) : -1;
  useEffect(() => {
    if (!active) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight")
        setActive(pictures[(activeIndex + 1) % pictures.length]);
      if (event.key === "ArrowLeft")
        setActive(
          pictures[(activeIndex - 1 + pictures.length) % pictures.length],
        );
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [active, activeIndex, pictures]);
  return (
    <>
      <div className="gallery-grid">
        {pictures.map((pic, index) => (
          <button
            className="gallery-thumb"
            key={`${pic.thumb}-${index}`}
            onClick={() => setActive(pic)}
            aria-label={`Ampliar imagem ${index + 1}: ${pic.legenda}`}
          >
            <Image
              src={pic.thumbNail}
              alt={pic.legenda}
              fill
              sizes="(max-width: 640px) 50vw, 33vw"
            />
          </button>
        ))}
      </div>
      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className="gallery-dialog" showCloseButton>
          <DialogTitle className="sr-only">Galeria: {title}</DialogTitle>
          <DialogDescription className="sr-only">
            Imagem ampliada da galeria
          </DialogDescription>
          {active && (
            <figure>
              <div className="dialog-image">
                <Image
                  src={active.thumb}
                  alt={active.legenda}
                  fill
                  sizes="90vw"
                />
              </div>
              <figcaption>
                {active.legenda}
                <span>Foto: {active.credito}</span>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
