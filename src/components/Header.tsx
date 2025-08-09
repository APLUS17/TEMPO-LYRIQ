import React from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  return (
    <header className="h-16 bg-gray-900 flex items-center justify-between px-6">
      <div className="flex items-center space-x-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="text-white hover:bg-gray-800 h-8 w-8 p-0"
        >
          <div className="flex flex-col space-y-1">
            <div className="w-4 h-0.5 bg-current"></div>
            <div className="w-4 h-0.5 bg-current"></div>
          </div>
        </Button>
        <h1 className="text-2xl font-bold text-white tracking-tight">LYRIQ</h1>
      </div>
    </header>
  );
}