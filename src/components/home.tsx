import React, { useState } from "react";
import { SongProvider } from "@/contexts/SongContext";
import Sidebar from "./Sidebar";
import Header from "./Header";
import LyricEditor from "./LyricEditor";
import { Toaster } from "@/components/ui/toaster";

function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SongProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black overflow-hidden flex flex-col">
        <Header />
        <div className="flex-1 flex overflow-hidden relative">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 25% 25%, #3b82f6 0%, transparent 50%), 
                               radial-gradient(circle at 75% 75%, #8b5cf6 0%, transparent 50%)`,
                backgroundSize: "400px 400px",
              }}
            />
          </div>

          <LyricEditor />
          <Sidebar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
          />
        </div>
        <Toaster />
      </div>
    </SongProvider>
  );
}

export default Home;
