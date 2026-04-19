import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Dashboard from "./components/Dashboard";
import DownloadPage from "./components/DownloadPage";
import { ThemeProvider } from "./components/ThemeProvider";

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="cipher-theme">
      <div className="min-h-screen bg-background font-sans antialiased dark">
        <Router>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/download/:id" element={<DownloadPage />} />
          </Routes>
        </Router>
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

