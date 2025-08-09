import React, { useState } from "react";
import { Search, Plus, Music, Calendar, X, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSong } from "@/contexts/SongContext";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const { state, createNewSong, dispatch } = useSong();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSongs = state.songs.filter((song) =>
    song.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSongSelect = (song: any) => {
    dispatch({ type: "SET_CURRENT_SONG", payload: song });
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      {/* Sidebar */}
      <div
        className={cn(
          "fixed left-0 top-0 h-full w-64 bg-black/40 backdrop-blur-xl border-r border-white/10 z-50 transform transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:relative lg:translate-x-0",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Songs</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggle}
                className="lg:hidden text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Button
              onClick={createNewSong}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg transition-all duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Song
            </Button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search songs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/20 text-white placeholder-gray-400 focus:border-blue-500 focus:bg-white/10 transition-all duration-200"
              />
            </div>
          </div>

          {/* Songs list */}
          <div className="flex-1 overflow-y-auto">
            {state.isLoading ? (
              <div className="p-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="mb-3 p-3 bg-white/5 rounded-lg animate-pulse"
                  >
                    <div className="h-4 bg-white/10 rounded mb-2"></div>
                    <div className="h-3 bg-white/10 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                {searchQuery ? "No songs found" : "No songs yet"}
              </div>
            ) : (
              <div className="p-2">
                {filteredSongs.map((song) => (
                  <button
                    key={song.id}
                    onClick={() => handleSongSelect(song)}
                    className={cn(
                      "w-full p-3 mb-2 rounded-lg text-left transition-all duration-200",
                      "hover:bg-white/10 hover:scale-[1.02]",
                      state.currentSong?.id === song.id
                        ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 shadow-lg"
                        : "bg-white/5",
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center mb-1">
                          <Music className="h-3 w-3 text-gray-400 mr-2 flex-shrink-0" />
                          <h3 className="text-sm font-medium text-white truncate">
                            {song.title}
                          </h3>
                        </div>
                        <div className="flex items-center text-xs text-gray-400">
                          <Calendar className="h-3 w-3 mr-1" />
                          {formatDate(song.updatedAt)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {song.sections.length} section
                          {song.sections.length !== 1 ? "s" : ""}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="fixed z-30 lg:hidden bg-black/40 backdrop-blur-xl hover:bg-black/60 text-white border border-white/20 transition-all duration-200 left-4 top-[53px]"
      >
        <Menu className="h-4 w-4" />
      </Button>
    </>
  );
}
