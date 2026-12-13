import type { Metadata } from "next";
import Preview from "./Preview";

export const metadata: Metadata = {
  title: "New Year’s Activities Preview",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Preview />;
}
