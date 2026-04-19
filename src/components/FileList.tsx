import React, { useState, useEffect } from "react";
import { FileText, Copy, ExternalLink, Trash2, Clock, Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

import { API_ENDPOINTS } from "@/src/lib/api";

interface SecureFile {
  id: string;
  fileName: string;
  contentType: string;
  expiryTime: string | null;
  maxDownloads: number;
  currentDownloads: number;
  createdAt: string;
  hasPassword: boolean;
}

export default function FileList() {
  const [files, setFiles] = useState<SecureFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFiles = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.MY_FILES);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setFiles(data);
    } catch (err) {
      toast.error("Could not load vault records");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const copyLink = (id: string) => {
    const link = `${window.location.origin}/download/${id}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard", {
      description: "You can now share this secure URL.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
        <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        <p className="font-mono text-sm tracking-widest">DECRYPTING RECORDS...</p>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="text-center py-20 border-2 border-dotted rounded-xl">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
        <h3 className="text-lg font-medium text-muted-foreground">Vault is currently empty</h3>
        <p className="text-sm text-muted-foreground">Upload files to generate secure links.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[500px] w-full rounded-md border p-4 bg-card/20">
      <div className="space-y-4">
        {files.map((file) => {
          const isExpired = file.expiryTime && new Date(file.expiryTime) < new Date();
          const isLimitReached = file.currentDownloads >= file.maxDownloads;
          const isActive = !isExpired && !isLimitReached;

          return (
            <div key={file.id} className="p-4 rounded-lg bg-card border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-all hover:border-primary/50">
              <div className="flex items-start gap-3">
                 <div className={`p-2 rounded-lg ${isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                   <FileText className="w-5 h-5" />
                 </div>
                 <div>
                   <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-sm">{file.fileName}</h4>
                    {file.hasPassword && (
                      <Badge variant="outline" className="text-[10px] h-4 gap-1">
                        <Lock className="w-2.5 h-2.5" /> PW Protected
                      </Badge>
                    )}
                    {!isActive && (
                      <Badge variant="destructive" className="text-[10px] h-4">INACTIVE</Badge>
                    )}
                   </div>
                   <div className="flex items-center gap-4 mt-1 text-[11px] text-muted-foreground font-mono">
                     <span className="flex items-center gap-1">
                       <Download className="w-3 h-3" /> {file.currentDownloads}/{file.maxDownloads}
                     </span>
                     <span className="flex items-center gap-1">
                       <Clock className="w-3 h-3" /> 
                       {file.expiryTime ? new Date(file.expiryTime).toLocaleString() : "Permanent"}
                     </span>
                   </div>
                 </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <Button variant="outline" size="sm" onClick={() => copyLink(file.id)} disabled={!isActive} className="gap-2">
                  <Copy className="w-3.5 h-3.5" /> Copy Link
                </Button>
                <Button variant="secondary" size="icon" className="h-8 w-8" asChild disabled={!isActive}>
                  <a href={`/download/${file.id}`} target="_blank" rel="noreferrer">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
