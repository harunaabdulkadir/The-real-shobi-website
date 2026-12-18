
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";

type Props = {
  images: string[];
  name: string;
};

export default function ProductImageGallery({ images, name }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  const photos = images.filter(Boolean);

  if (photos.length === 0) {
    return (
      <div className="product-gallery-empty">
        <ImageIcon size={45} />
        <p>Product photograph coming soon</p>
      </div>
    );
  }

  const previous = () => {
    setActiveIndex((current) =>
      (current - 1 + photos.length) % photos.length
    );
  };

  const next = () => {
    setActiveIndex((current) =>
      (current + 1) % photos.length
    );
  };

  return (
    <section className="product-gallery" aria-label={`${name} photographs`}>
      <div className="product-gallery-main">
        <img
          key={photos[activeIndex]}
          src={photos[activeIndex]}
          alt={`${name} photograph ${activeIndex + 1}`}
        />

        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="gallery-arrow gallery-previous"
              onClick={previous}
              aria-label="Previous photograph"
            >
              <ChevronLeft size={23} />
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-next"
              onClick={next}
              aria-label="Next photograph"
            >
              <ChevronRight size={23} />
            </button>

            <span className="gallery-image-count">
              {activeIndex + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="product-gallery-thumbnails">
          {photos.map((photo, index) => (
            <button
              type="button"
              key={`${photo}-${index}`}
              className={`gallery-thumbnail ${
                activeIndex === index ? "active" : ""
              }`}
              onClick={() => setActiveIndex(index)}
              aria-label={`View photograph ${index + 1}`}
              aria-pressed={activeIndex === index}
            >
              <img src={photo} alt="" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
