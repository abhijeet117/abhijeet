import { getImage } from "astro:assets";
import portrait from "../assets/abhijeet-kumar-sah.png";

export { portrait };

export const portraitShare = await getImage({ src: portrait, width: 460, height: 460, format: "jpg", quality: 80 });
