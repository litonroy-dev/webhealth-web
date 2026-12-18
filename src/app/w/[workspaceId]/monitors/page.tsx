import { Suspense } from "react";
import { MonitorsView } from "./monitors-view";

export default function MonitorsPage() {
  return (
    <Suspense>
      <MonitorsView />
    </Suspense>
  );
}
