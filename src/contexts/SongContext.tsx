import React, { createContext, useContext, useReducer, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";

export interface Recording {
  id: string;
  sectionId: string;
  audioBlob: Blob;
  duration: number;
  createdAt: Date;
}

export interface Section {
  id: string;
  type:
    | "verse"
    | "chorus"
    | "bridge"
    | "outro"
    | "verse-1"
    | "verse-2"
    | "verse-3"
    | "chorus-1"
    | "chorus-2";
  content: string;
  isCollapsed: boolean;
}

export interface Song {
  id: string;
  title: string;
  sections: Section[];
  recordings: Recording[];
  createdAt: Date;
  updatedAt: Date;
}

interface SongState {
  songs: Song[];
  currentSong: Song | null;
  isLoading: boolean;
  searchQuery: string;
  history: Song[];
  historyIndex: number;
}

type SongAction =
  | { type: "SET_SONGS"; payload: Song[] }
  | { type: "SET_CURRENT_SONG"; payload: Song | null }
  | { type: "CREATE_SONG"; payload: Song }
  | { type: "UPDATE_SONG"; payload: Song }
  | { type: "DELETE_SONG"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "ADD_TO_HISTORY"; payload: Song }
  | { type: "UNDO" }
  | { type: "REDO" };

const initialState: SongState = {
  songs: [],
  currentSong: null,
  isLoading: false,
  searchQuery: "",
  history: [],
  historyIndex: -1,
};

function songReducer(state: SongState, action: SongAction): SongState {
  switch (action.type) {
    case "SET_SONGS":
      return { ...state, songs: action.payload };
    case "SET_CURRENT_SONG":
      return { ...state, currentSong: action.payload };
    case "CREATE_SONG":
      return {
        ...state,
        songs: [action.payload, ...state.songs],
        currentSong: action.payload,
      };
    case "UPDATE_SONG":
      const updatedSongs = state.songs.map((song) =>
        song.id === action.payload.id ? action.payload : song,
      );
      return {
        ...state,
        songs: updatedSongs,
        currentSong:
          state.currentSong?.id === action.payload.id
            ? action.payload
            : state.currentSong,
      };
    case "DELETE_SONG":
      const filteredSongs = state.songs.filter(
        (song) => song.id !== action.payload,
      );
      return {
        ...state,
        songs: filteredSongs,
        currentSong:
          state.currentSong?.id === action.payload ? null : state.currentSong,
      };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "ADD_TO_HISTORY":
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(action.payload);
      return {
        ...state,
        history: newHistory.slice(-50), // Keep last 50 states
        historyIndex: Math.min(newHistory.length - 1, 49),
      };
    case "UNDO":
      if (state.historyIndex > 0) {
        const previousSong = state.history[state.historyIndex - 1];
        return {
          ...state,
          currentSong: previousSong,
          historyIndex: state.historyIndex - 1,
        };
      }
      return state;
    case "REDO":
      if (state.historyIndex < state.history.length - 1) {
        const nextSong = state.history[state.historyIndex + 1];
        return {
          ...state,
          currentSong: nextSong,
          historyIndex: state.historyIndex + 1,
        };
      }
      return state;
    default:
      return state;
  }
}

const SongContext = createContext<{
  state: SongState;
  dispatch: React.Dispatch<SongAction>;
  createNewSong: () => void;
  updateCurrentSong: (updates: Partial<Song>) => void;
  deleteSong: (id: string) => void;
  saveSong: (song: Song) => void;
  loadSongs: () => void;
  exportSong: (song: Song) => void;
  importSong: (file: File) => void;
  undo: () => void;
  redo: () => void;
} | null>(null);

export function SongProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(songReducer, initialState);
  const { toast } = useToast();

  // Load songs from localStorage on mount
  useEffect(() => {
    loadSongs();
  }, []);

  // Auto-save current song
  useEffect(() => {
    if (state.currentSong) {
      const timeoutId = setTimeout(() => {
        saveSong(state.currentSong);
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentSong]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "s":
            e.preventDefault();
            if (state.currentSong) {
              saveSong(state.currentSong);
              toast({ title: "Song saved!" });
            }
            break;
          case "z":
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
          case "n":
            e.preventDefault();
            createNewSong();
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state.currentSong]);

  const createNewSong = () => {
    const newSong: Song = {
      id: Date.now().toString(),
      title: "Untitled Song",
      sections: [
        {
          id: Date.now().toString(),
          type: "verse",
          content: "",
          isCollapsed: false,
        },
      ],
      recordings: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    dispatch({ type: "CREATE_SONG", payload: newSong });
    dispatch({ type: "ADD_TO_HISTORY", payload: newSong });
    toast({ title: "New song created!" });
  };

  const updateCurrentSong = (updates: Partial<Song>) => {
    if (state.currentSong) {
      const updatedSong = {
        ...state.currentSong,
        ...updates,
        updatedAt: new Date(),
      };
      dispatch({ type: "UPDATE_SONG", payload: updatedSong });
      dispatch({ type: "ADD_TO_HISTORY", payload: updatedSong });
    }
  };

  const deleteSong = (id: string) => {
    dispatch({ type: "DELETE_SONG", payload: id });
    const updatedSongs = state.songs.filter((song) => song.id !== id);
    localStorage.setItem("lyriq-songs", JSON.stringify(updatedSongs));
    toast({ title: "Song deleted" });
  };

  const saveSong = (song: Song) => {
    const existingIndex = state.songs.findIndex((s) => s.id === song.id);
    let updatedSongs;

    if (existingIndex >= 0) {
      updatedSongs = [...state.songs];
      updatedSongs[existingIndex] = song;
    } else {
      updatedSongs = [song, ...state.songs];
    }

    localStorage.setItem("lyriq-songs", JSON.stringify(updatedSongs));
    dispatch({ type: "SET_SONGS", payload: updatedSongs });
  };

  const loadSongs = () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const savedSongs = localStorage.getItem("lyriq-songs");
      if (savedSongs) {
        const songs = JSON.parse(savedSongs).map((song: any) => ({
          ...song,
          createdAt: new Date(song.createdAt),
          updatedAt: new Date(song.updatedAt),
        }));
        dispatch({ type: "SET_SONGS", payload: songs });
      }
    } catch (error) {
      toast({ title: "Error loading songs", variant: "destructive" });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const exportSong = (song: Song) => {
    const dataStr = JSON.stringify(song, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${song.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Song exported!" });
  };

  const importSong = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const songData = JSON.parse(e.target?.result as string);
        const importedSong: Song = {
          ...songData,
          id: Date.now().toString(), // New ID to avoid conflicts
          createdAt: new Date(songData.createdAt),
          updatedAt: new Date(),
        };
        dispatch({ type: "CREATE_SONG", payload: importedSong });
        toast({ title: "Song imported successfully!" });
      } catch (error) {
        toast({ title: "Error importing song", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  };

  const undo = () => {
    dispatch({ type: "UNDO" });
    toast({ title: "Undone" });
  };

  const redo = () => {
    dispatch({ type: "REDO" });
    toast({ title: "Redone" });
  };

  return (
    <SongContext.Provider
      value={{
        state,
        dispatch,
        createNewSong,
        updateCurrentSong,
        deleteSong,
        saveSong,
        loadSongs,
        exportSong,
        importSong,
        undo,
        redo,
      }}
    >
      {children}
    </SongContext.Provider>
  );
}

export function useSong() {
  const context = useContext(SongContext);
  if (!context) {
    throw new Error("useSong must be used within a SongProvider");
  }
  return context;
}
