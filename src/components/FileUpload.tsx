import React, { useState } from "react";
import { Upload, X, ShieldAlert, Key, Clock, Download, CheckCircle2, Copy, FileText, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "motion/react";

import { API_ENDPOINTS } from "@/src/lib/api";

interface FileUploadProps {
  onSuccess: () => void;
}

export default function FileUpload({ onSuccess }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [expiryHours, setExpiryHours] = useState("24");
  const [maxDownloads, setMaxDownloads] = useState("10");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedId, setUploadedId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    setUploadedId(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setProgress(10);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);
    formData.append("expiryHours", expiryHours);
    formData.append("maxDownloads", maxDownloads);

    try {
      setProgress(40);
      const response = await fetch(API_ENDPOINTS.UPLOAD, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const result = await response.json();
      setProgress(100);
      setUploadedId(result.fileId);
      
      toast.success("File encrypted and uploaded successfully", {
        description: "Your secure link is now active.",
      });
      
      onSuccess();
    } catch (err) {
      toast.error("Security violation or network error during upload");
      console.error(err);
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  const copyLink = () => {
    if (!uploadedId) return;
    const link = `${window.location.origin}/download/${uploadedId}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard");
  };

  const resetUpload = () => {
    setFile(null);
    setUploadedId(null);
    setPassword("");
    setExpiryHours("24");
    setMaxDownloads("10");
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {uploadedId ? (
          <motion.div 
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 text-center py-4"
          >
            <div className="bg-emerald-500/20 text-emerald-500 p-4 rounded-full w-fit mx-auto animate-bounce">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Protocol Active</h3>
              <p className="text-muted-foreground text-sm">Target asset encrypted and stored securely.</p>
            </div>

            <div className="bg-muted/30 p-4 rounded-lg border-2 border-primary/20 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                <Share2 className="w-3 h-3" /> Secure Distribution Link
              </div>
              <div className="flex gap-2">
                <Input 
                  readOnly 
                  value={`${window.location.origin}/download/${uploadedId}`} 
                  className="font-mono text-xs bg-background"
                />
                <Button onClick={copyLink} size="icon" className="shrink-0">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button variant="outline" className="flex-1" onClick={resetUpload}>
                Encrypt Another
              </Button>
              <Button variant="secondary" className="flex-1" asChild>
                <a href={`/download/${uploadedId}`} target="_blank" rel="noreferrer">
                  Preview Link
                </a>
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {!file ? (
              <div 
                className="border-2 border-dashed rounded-xl p-12 text-center hover:bg-accent/50 transition-colors cursor-pointer relative group"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    setFile(e.dataTransfer.files[0]);
                  }
                }}
              >
                <input 
                  type="file" 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={handleFileChange}
                />
                <div className="bg-primary/10 p-4 rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-1 tracking-tight">Intercept & Secure</h3>
                <p className="text-sm text-muted-foreground mb-4">Maximum payload: 50MB</p>
                <Button variant="secondary" className="shadow-sm">Select Archive</Button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border group animate-in slide-in-from-top-2">
                <div className="flex items-center gap-3">
                   <div className="bg-primary/20 p-2 rounded shadow-inner">
                     <ShieldAlert className="w-5 h-5 text-primary" />
                   </div>
                   <div>
                     <p className="font-medium text-sm truncate max-w-[200px]">{file.name}</p>
                     <p className="text-xs text-muted-foreground font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                   </div>
                </div>
                <Button variant="ghost" size="icon" onClick={clearFile} disabled={isUploading} className="hover:bg-destructive/10 hover:text-destructive">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="password" title="Optional password for added security" className="text-xs font-bold uppercase tracking-wider opacity-70">
                  <span className="flex items-center gap-2">
                    <Key className="w-3 h-3" /> Access Credentials
                  </span>
                </Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="Recommended protection"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isUploading}
                  className="bg-background/50"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry" className="text-xs font-bold uppercase tracking-wider opacity-70">
                    <span className="flex items-center gap-2">
                      <Clock className="w-3 h-3" /> Lifespan (H)
                    </span>
                  </Label>
                  <Input 
                    id="expiry" 
                    type="number" 
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(e.target.value)}
                    disabled={isUploading}
                    className="bg-background/50"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="downloads" className="text-xs font-bold uppercase tracking-wider opacity-70">
                    <span className="flex items-center gap-2">
                      <Download className="w-3 h-3" /> frequency
                    </span>
                  </Label>
                  <Input 
                    id="downloads" 
                    type="number" 
                    value={maxDownloads}
                    onChange={(e) => setMaxDownloads(e.target.value)}
                    disabled={isUploading}
                    className="bg-background/50"
                  />
                </div>
              </div>
            </div>

            {isUploading && (
              <div className="space-y-2">
                <Progress value={progress} className="h-1.5" />
                <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest animate-pulse font-mono">Initiating AES-256 Entropy Shift...</p>
              </div>
            )}

            <Button 
              className="w-full h-12 text-md font-bold shadow-lg shadow-primary/20 bg-primary hover:scale-[1.01] active:scale-95 transition-all" 
              onClick={handleUpload}
              disabled={!file || isUploading}
            >
              {isUploading ? "PROCESS_ACTIVE" : "INITIALIZE_VAULT"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
