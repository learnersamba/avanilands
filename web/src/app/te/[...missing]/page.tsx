import { notFound } from "next/navigation";

/** Unknown /te addresses: the Telugu "not found" page inside the Telugu layout. */
export default function Missing() {
  notFound();
}
