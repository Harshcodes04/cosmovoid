import { useState, useEffect } from "react";
import { readMap } from "./drawing";

export function useMaps(names, width, prepare) {
  const [images, setImages] = useState({});
  useEffect(() => {
    const pending = names.map(name => {
      const image = new Image();
      image.onload = () => {
        const pixels = readMap(image, width);
        const map = prepare ? prepare(name, pixels) : pixels;
        setImages(old => ({ ...old, [name]: map }));
      };
      image.src = "/space/" + name.toLowerCase() + ".jpg";
      return image;
    });
    return () => pending.forEach(image => { image.onload = null; });
  }, [names, width, prepare]);
  return images;
}
