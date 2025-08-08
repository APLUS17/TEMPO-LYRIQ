import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Recording } from "@/contexts/SongContext";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  isOpen: boolean;
  onClose: () => void;
  sectionId: string;
  recordings: Recording[];
  onSaveRecording: (recording: Omit<Recording, "id">) => void;
  onDeleteRecording: (recordingId: string) => void;
}

export default function VoiceRecorder({
  isOpen,
  onClose,
  sectionId,
  recordings,
  onSaveRecording,
  onDeleteRecording,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [waveformData, setWaveformData] = useState<number[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const { toast } = useToast();

  const sectionRecordings = recordings.filter((r) => r.sectionId === sectionId);

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
        updateWaveform();
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording]);

  const updateWaveform = () => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setWaveformData((prev) => [...prev.slice(-50), average / 255]);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Set up audio context for waveform
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      mediaRecorderRef.current = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/wav" });
        setAudioBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      setWaveformData([]);
    } catch (error) {
      toast({
        title: "Recording failed",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    }
  };

  const saveRecording = () => {
    if (audioBlob) {
      onSaveRecording({
        sectionId,
        audioBlob,
        duration: recordingTime / 10, // Convert to seconds
        createdAt: new Date(),
      });
      setAudioBlob(null);
      setRecordingTime(0);
      setWaveformData([]);
      toast({ title: "Recording saved!" });
    }
  };

  const discardRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    setWaveformData([]);
  };

  const playRecording = (recording: Recording) => {
    const existingAudio = audioElementsRef.current.get(recording.id);

    if (existingAudio) {
      if (playingId === recording.id) {
        existingAudio.pause();
        setPlayingId(null);
      } else {
        // Stop other playing audio
        audioElementsRef.current.forEach((audio, id) => {
          if (id !== recording.id) {
            audio.pause();
          }
        });

        existingAudio.play();
        setPlayingId(recording.id);
      }
    } else {
      const audio = new Audio(URL.createObjectURL(recording.audioBlob));
      audioElementsRef.current.set(recording.id, audio);

      audio.onended = () => setPlayingId(null);
      audio.play();
      setPlayingId(recording.id);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="bg-gray-900 border-gray-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Voice Recorder</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Recording controls */}
            <div className="text-center">
              {!audioBlob ? (
                <div className="space-y-4">
                  <Button
                    onClick={isRecording ? stopRecording : startRecording}
                    size="lg"
                    className={cn(
                      "w-20 h-20 rounded-full",
                      isRecording
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700",
                    )}
                  >
                    {isRecording ? (
                      <Square className="h-8 w-8" />
                    ) : (
                      <Mic className="h-8 w-8" />
                    )}
                  </Button>

                  <div className="text-2xl font-mono text-white">
                    {formatTime(recordingTime / 10)}
                  </div>

                  {isRecording && (
                    <div className="text-sm text-red-400 animate-pulse">
                      Recording...
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-lg text-white">Recording complete!</div>
                  <div className="text-sm text-gray-400">
                    Duration: {formatTime(recordingTime / 10)}
                  </div>
                  <div className="flex justify-center space-x-2">
                    <Button
                      onClick={saveRecording}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                    <Button
                      onClick={discardRecording}
                      variant="outline"
                      className="border-gray-600 text-gray-300"
                    >
                      Discard
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Waveform visualization */}
            {(isRecording || waveformData.length > 0) && (
              <div className="h-16 bg-gray-800 rounded-lg p-2 flex items-end justify-center space-x-1">
                {waveformData.map((amplitude, index) => (
                  <div
                    key={index}
                    className="bg-blue-500 w-1 transition-all duration-100"
                    style={{ height: `${Math.max(2, amplitude * 48)}px` }}
                  />
                ))}
              </div>
            )}

            {/* Existing recordings */}
            {sectionRecordings.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-300">
                  Recordings for this section:
                </h3>
                {sectionRecordings.map((recording) => (
                  <div
                    key={recording.id}
                    className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => playRecording(recording)}
                        className="text-gray-400 hover:text-white"
                      >
                        {playingId === recording.id ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <div className="text-sm text-gray-300">
                        {formatTime(recording.duration)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {recording.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(recording.id)}
                      className="text-gray-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-gray-800 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete Recording?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This will permanently delete this
              recording.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  onDeleteRecording(deleteId);
                  setDeleteId(null);
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
