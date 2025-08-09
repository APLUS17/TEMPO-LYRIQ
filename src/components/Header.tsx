import React from "react";
import {
  Save,
  Undo2,
  Redo2,
  Download,
  Upload,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSong } from "@/contexts/SongContext";
import { useToast } from "@/components/ui/use-toast";

export default function Header() {
  const { state, saveSong, exportSong, importSong, undo, redo } = useSong();
  const { toast } = useToast();

  const handleSave = () => {
    if (state.currentSong) {
      saveSong(state.currentSong);
      toast({ title: "Song saved!" });
    }
  };

  const handleExport = () => {
    if (state.currentSong) {
      exportSong(state.currentSong);
    }
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        importSong(file);
      }
    };
    input.click();
  };

  return (
    <header className="h-16 bg-gray-900 flex items-center justify-between px-6">
      <div className="flex items-center">
        <h1 className="text-2xl font-bold text-white tracking-tight">LYRIQ</h1>
      </div>
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-white h-10 w-10"
        >
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
          </svg>
        </Button>
      </div>
    </header>
  );
}
