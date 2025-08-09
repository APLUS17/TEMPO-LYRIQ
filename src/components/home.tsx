import React, { useState } from "react";
import { SongProvider } from "@/contexts/SongContext";
import Sidebar from "./Sidebar";
import Header from "./Header";
import LyricEditor from "./LyricEditor";
import { Toaster } from "@/components/ui/toaster";

function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <SongProvider>
      <div className="bg-gray-900 flex flex-col min-h-screen">
        <Header onToggleSidebar={toggleSidebar} />
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            onToggle={toggleSidebar}
            isOpen={sidebarOpen}
          />
          <LyricEditor />
        </div>
        <Toaster />
      </div>
    </SongProvider>
  );
}

export default Home;