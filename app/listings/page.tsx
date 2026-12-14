import { permanentRedirect } from "next/navigation";

// The listings index moved to /partners/.
export default function ListingsIndexRedirect() {
  permanentRedirect("/partners/");
}
