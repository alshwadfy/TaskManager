import { Pagination } from "@nextui-org/react";
import React from "react";

interface PageControlsProps {
  page: number;
  totalPages: number;
  totalElements: number;
  onChange: (page: number) => void;
}

const PageControls: React.FC<PageControlsProps> = ({
  page,
  totalPages,
  totalElements,
  onChange,
}) => {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-slate-400">{totalElements} items</p>
      <Pagination
        total={totalPages}
        page={page + 1}
        onChange={(next) => onChange(next - 1)}
        showControls
        color="primary"
      />
    </div>
  );
};

export default PageControls;
