import React, { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  Trash2,
  Copy,
  MoreVertical,
  Mic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Section } from "@/contexts/SongContext";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  section: Section;
  onUpdate: (updates: Partial<Section>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onOpenRecorder: () => void;
}

const sectionTypes = [
  { value: "verse", label: "Verse" },
  { value: "verse-1", label: "Verse 1" },
  { value: "verse-2", label: "Verse 2" },
  { value: "verse-3", label: "Verse 3" },
  { value: "chorus", label: "Chorus" },
  { value: "chorus-1", label: "Chorus 1" },
  { value: "chorus-2", label: "Chorus 2" },
  { value: "bridge", label: "Bridge" },
  { value: "outro", label: "Outro" },
] as const;

export default function SectionCard({
  section,
  onUpdate,
  onDelete,
  onDuplicate,
  onOpenRecorder,
}: SectionCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const words = section.content
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
    setWordCount(section.content.trim() === "" ? 0 : words);
    setCharCount(section.content.length);
  }, [section.content]);

  const handleContentChange = (value: string) => {
    onUpdate({ content: value });
  };

  const handleTypeChange = (newType: Section["type"]) => {
    onUpdate({ type: newType });
  };

  const toggleCollapse = () => {
    onUpdate({ isCollapsed: !section.isCollapsed });
  };

  const getSectionLabel = () => {
    return (
      sectionTypes.find((type) => type.value === section.type)?.label ||
      "Section"
    );
  };

  const getPlaceholder = () => {
    switch (section.type) {
      case "verse":
      case "verse-1":
      case "verse-2":
      case "verse-3":
        return "Write your verse here...";
      case "chorus":
      case "chorus-1":
      case "chorus-2":
        return "Write your chorus here...";
      case "bridge":
        return "Write your bridge here...";
      case "outro":
        return "Write your outro here...";
      default:
        return "Write your lyrics here...";
    }
  };

  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="text-gray-400 hover:text-white h-6 w-6"
          >
            {section.isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="text-white hover:bg-gray-700 font-medium bg-gray-700 rounded-lg px-4 py-2"
              >
                {getSectionLabel()}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-gray-800 border-gray-600">
              {sectionTypes.map((type) => (
                <DropdownMenuItem
                  key={type.value}
                  onClick={() => handleTypeChange(type.value)}
                  className={cn(
                    "text-white hover:bg-gray-700",
                    section.type === type.value && "bg-gray-600",
                  )}
                >
                  {type.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white h-10 w-10"
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h2v2H3V3zm4 0h2v2H7V3zm4 0h2v2h-2V3zm4 0h2v2h-2V3zm4 0h2v2h-2V3zM3 7h2v2H3V7zm4 0h2v2H7V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zM3 11h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zM3 15h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zM3 19h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Content */}
      {!section.isCollapsed && (
        <div className="p-4 pt-0">
          <Textarea
            ref={textareaRef}
            value={section.content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder={getPlaceholder()}
            className="min-h-[120px] bg-transparent border-none resize-none text-gray-400 placeholder-gray-500 focus:ring-0 focus:outline-none text-base leading-relaxed"
            style={{ height: "auto" }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = target.scrollHeight + "px";
            }}
          />
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-600">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete {getSectionLabel()}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This will permanently delete this
              section and all its content.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
