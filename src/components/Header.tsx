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
    <header className="h-16 bg-black/20 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 relative z-10">
      <div className="flex items-center space-x-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tracking-tight">
          LYRIQ
        </h1>
        {state.currentSong && (
          <div className="text-xs text-gray-500">{state.currentSong.title}</div>
        )}
      </div>
      <div className="flex items-center space-x-2">
        {/* Undo/Redo group */}
        <div className="flex items-center bg-white/5 rounded-lg p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={undo}
            disabled={state.historyIndex <= 0}
            className="text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-all duration-200 h-8 w-8"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={redo}
            disabled={state.historyIndex >= state.history.length - 1}
            className="text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-all duration-200 h-8 w-8"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>

        {/* More options */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200 h-8 w-8"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-black/80 backdrop-blur-xl border-white/20"
          >
            <DropdownMenuItem
              onClick={handleSave}
              disabled={!state.currentSong}
              className="text-white hover:bg-gray-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Song
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleExport}
              disabled={!state.currentSong}
              className="text-white hover:bg-gray-700"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Song
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleImport}
              className="text-white hover:bg-gray-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Song
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
