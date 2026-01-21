import type React from "react";

type StatCardProps = {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
};

export default function StatCart({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
      {icon && (
        <div className="text-3x1 text-blue-600">
          {icon}
        </div>
      )}

      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2x1 font-bold">{value}</p>
      </div>
    </div>
  );
}