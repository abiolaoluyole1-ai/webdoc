import { Suspense } from "react";
import StartScan from "./StartScan";

export const metadata = { title: "Starting checkup" };

export default function ScanPage() {
  return (
    <Suspense>
      <StartScan />
    </Suspense>
  );
}
