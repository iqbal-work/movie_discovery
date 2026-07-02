// Admin stat card component

import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const colorClasses = {
  primary: "bg-primary-500/10 text-primary-400 border-primary-500/20",
  green: "bg-green-500/10 text-green-400 border-green-500/20",
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
};

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  color = "primary",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  color?: keyof typeof colorClasses;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
        <div className={cn("p-2 rounded-lg border", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
