"use client";

import {
  Pivot,
  PivotList,
  PivotTrigger,
  PivotContent,
} from "@/components/ui/pivot";
export default function Example() {
  return (
    <Pivot defaultValue="all">
      <PivotList>
        <PivotTrigger value="all">all</PivotTrigger>
        <PivotTrigger value="recent">recent</PivotTrigger>
      </PivotList>
      <PivotContent value="all">Ada, Ben, Chris</PivotContent>
      <PivotContent value="recent">Chris</PivotContent>
    </Pivot>
  );
}
