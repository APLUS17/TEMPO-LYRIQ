import React, { useState } from "react";
import { Plus, Mic, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSong, Section } from "@/contexts/SongContext";
import SectionCard from "./SectionCard";
import VoiceRecorder from "./VoiceRecorder";
import { useToast } from "@/components/ui/use-toast";

export default function LyricEditor() {
  const { state, updateCurrentSong } = useSong();
  const [isRecorderOpen, setIsRecorderOpen] = useState(false);
  const [recordingSectionId, setRecordingSectionId] = useState<string>("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const { toast } = useToast();

  const currentSong = state.currentSong;

  if (!currentSong) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent relative z-10">
        <div className="text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl" />
            <Edit3 className="h-16 w-16 text-gray-400 mx-auto relative z-10" />
          </div>
          <h2 className="text-3xl font-semibold bg-gradient-to-r from-gray-200 to-gray-400 bg-clip-text text-transparent mb-3">
            Start writing...
          </h2>
          <p className="text-gray-500 text-lg">
            Create a new song or select one from the sidebar to begin.
          </p>
        </div>
      </div>
    );
  }

  const handleTitleEdit = () => {
    setTitleValue(currentSong.title);
    setIsEditingTitle(true);
  };

  const handleTitleSave = () => {
    if (titleValue.trim()) {
      updateCurrentSong({ title: titleValue.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTitleSave();
    } else if (e.key === "Escape") {
      setIsEditingTitle(false);
    }
  };

  const addSection = () => {
    const newSection: Section = {
      id: Date.now().toString(),
      type: "verse",
      content: "",
      isCollapsed: false,
    };

    updateCurrentSong({
      sections: [...currentSong.sections, newSection],
    });

    toast({ title: "Section added!" });
  };

  const updateSection = (sectionId: string, updates: Partial<Section>) => {
    const updatedSections = currentSong.sections.map((section) =>
      section.id === sectionId ? { ...section, ...updates } : section,
    );
    updateCurrentSong({ sections: updatedSections });
  };

  const deleteSection = (sectionId: string) => {
    const updatedSections = currentSong.sections.filter(
      (section) => section.id !== sectionId,
    );
    updateCurrentSong({ sections: updatedSections });
    toast({ title: "Section deleted" });
  };

  const duplicateSection = (sectionId: string) => {
    const sectionToDuplicate = currentSong.sections.find(
      (s) => s.id === sectionId,
    );
    if (sectionToDuplicate) {
      const duplicatedSection: Section = {
        ...sectionToDuplicate,
        id: Date.now().toString(),
      };

      const sectionIndex = currentSong.sections.findIndex(
        (s) => s.id === sectionId,
      );
      const updatedSections = [...currentSong.sections];
      updatedSections.splice(sectionIndex + 1, 0, duplicatedSection);

      updateCurrentSong({ sections: updatedSections });
      toast({ title: "Section duplicated!" });
    }
  };

  const openRecorder = (sectionId: string) => {
    setRecordingSectionId(sectionId);
    setIsRecorderOpen(true);
  };

  const saveRecording = (recording: any) => {
    const newRecording = {
      ...recording,
      id: Date.now().toString(),
    };

    updateCurrentSong({
      recordings: [...currentSong.recordings, newRecording],
    });
  };

  const deleteRecording = (recordingId: string) => {
    const updatedRecordings = currentSong.recordings.filter(
      (r) => r.id !== recordingId,
    );
    updateCurrentSong({ recordings: updatedRecordings });
    toast({ title: "Recording deleted" });
  };

  const getTotalStats = () => {
    const totalWords = currentSong.sections.reduce((total, section) => {
      const words = section.content
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0).length;
      return total + (section.content.trim() === "" ? 0 : words);
    }, 0);

    const totalChars = currentSong.sections.reduce((total, section) => {
      return total + section.content.length;
    }, 0);

    return { totalWords, totalChars };
  };

  const { totalWords, totalChars } = getTotalStats();

  return (
    <div className="flex-1 bg-transparent overflow-hidden relative z-10">
      <div className="h-full flex flex-col">
        {/* Song header */}
        <div className="p-6 border-b border-white/10 bg-black/20 backdrop-blur-xl">
          <h1 className="text-3xl font-bold text-white flex">
            Lyrics + Structure
          </h1>
        </div>

        {/* Sections */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {currentSong.sections.map((section) => (
              <div key={section.id} className="relative group">
                <SectionCard
                  section={section}
                  onUpdate={(updates) => updateSection(section.id, updates)}
                  onDelete={() => deleteSection(section.id)}
                  onDuplicate={() => duplicateSection(section.id)}
                  onOpenRecorder={() => openRecorder(section.id)}
                />
              </div>
            ))}

            {/* Add section button */}
            <Button
              onClick={addSection}
              variant="outline"
              className="w-full h-12 border-dashed border-white/30 text-gray-400 hover:text-white hover:border-white/50 bg-white/5 hover:bg-white/10 transition-all duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              add section
            </Button>
          </div>
        </div>
      </div>
      {/* Voice recorder modal */}
      <VoiceRecorder
        isOpen={isRecorderOpen}
        onClose={() => setIsRecorderOpen(false)}
        sectionId={recordingSectionId}
        recordings={currentSong.recordings}
        onSaveRecording={saveRecording}
        onDeleteRecording={deleteRecording}
      />
    </div>
  );
}
