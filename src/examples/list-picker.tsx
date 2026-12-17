"use client";

import {
  ListPicker,
  ListPickerContent,
  ListPickerItem,
  ListPickerTrigger,
  ListPickerValue,
} from "@/components/ui/list-picker";
export default function Example() {
  return (
    <ListPicker defaultValue="normal">
      <ListPickerTrigger aria-label="Text size">
        <ListPickerValue />
      </ListPickerTrigger>
      <ListPickerContent>
        {["small", "normal", "large"].map((size) => (
          <ListPickerItem key={size} value={size}>
            {size}
          </ListPickerItem>
        ))}
      </ListPickerContent>
    </ListPicker>
  );
}
