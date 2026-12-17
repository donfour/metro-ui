"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AppBar, AppBarButton } from "@/components/ui/app-bar";
export default function Example() {
  const [page, setPage] = useState(2);
  return (
    <div className="w-full text-center">
      <p className="mb-3">page {page} of 5</p>
      <AppBar aria-label="Reader">
        <AppBarButton
          label="previous"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          <ArrowLeft />
        </AppBarButton>
        <AppBarButton
          label="next"
          disabled={page === 5}
          onClick={() => setPage(page + 1)}
        >
          <ArrowRight />
        </AppBarButton>
      </AppBar>
    </div>
  );
}
