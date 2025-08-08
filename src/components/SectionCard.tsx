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
    <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:shadow-xl hover:shadow-blue-500/10">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="text-gray-400 hover:text-white hover:bg-white/10 h-6 w-6 transition-all duration-200"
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
                className="text-white hover:bg-gray-800 font-medium"
              >
                {getSectionLabel()}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black/80 backdrop-blur-xl border-white/20">
              {sectionTypes.map((type) => (
                <DropdownMenuItem
                  key={type.value}
                  onClick={() => handleTypeChange(type.value)}
                  className={cn(
                    "text-white hover:bg-gray-700",
                    section.type === type.value && "bg-blue-600/20",
                  )}
                >
                  {type.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center space-x-2">
          {/* Recording button */}
          <Button
            onClick={onOpenRecorder}
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 h-8 w-8 transition-all duration-200"
            title="Record voice note"
          >
            <Mic className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-white hover:bg-white/10 h-8 w-8 transition-all duration-200"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-black/80 backdrop-blur-xl border-white/20"
            >
              <DropdownMenuItem
                onClick={onDuplicate}
                className="text-white hover:bg-gray-700"
              >
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-400 hover:bg-red-900/20"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content */}
      {!section.isCollapsed && (
        <div className="p-4">
          <Textarea
            ref={textareaRef}
            value={section.content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder={getPlaceholder()}
            className="min-h-[120px] bg-transparent border-none resize-none text-white placeholder-gray-500 focus:ring-0 focus:outline-none text-base leading-relaxed selection:bg-blue-500/30"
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
        <AlertDialogContent className="bg-black/80 backdrop-blur-xl border-white/20">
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
