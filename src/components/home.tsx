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
      <div className="bg-gray-900 flex flex-col min-h-screen">
        <Header />
        <Sidebar
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          className=" static"
        />
        <div className="flex-1 flex overflow-hidden">
          <LyricEditor />
        </div>
        <Toaster />
      </div>
    </SongProvider>
  );
}

export default Home;
