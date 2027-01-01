"use client";

import { useEffect, useState } from "react";
import Loading from "../../../loading";

export default function SiteLoader() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const waitForImages = async () => {
      const images = Array.from(document.images);

      await Promise.all(
        images.map(async (image) => {
          if (image.complete) {
            try {
              await image.decode();
            } catch {
              // Ignore image decode errors
            }

            return;
          }

          await new Promise<void>((resolve) => {
            const handleLoad = () => {
              cleanup();
              resolve();
            };

            const cleanup = () => {
              image.removeEventListener("load", handleLoad);
              image.removeEventListener("error", handleLoad);
            };

            image.addEventListener("load", handleLoad, { once: true });
            image.addEventListener("error", handleLoad, { once: true });
          });
        }),
      );
    };

    const waitForEverything = async () => {
      // Wait until the browser finishes loading the document
      if (document.readyState !== "complete") {
        await new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), {
            once: true,
          });
        });
      }

      // Wait for all images
      await waitForImages();

      // Wait for fonts
      if (document.fonts) {
        await document.fonts.ready;
      }

      // Smooth loading transition
      await new Promise((resolve) => setTimeout(resolve, 500));

      setIsLoaded(true);
    };

    waitForEverything();
  }, []);

  if (isLoaded) {
    return null;
  }

  return <Loading />;
}
