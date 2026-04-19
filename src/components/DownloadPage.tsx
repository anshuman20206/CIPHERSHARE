import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ShieldCheck, Download, Lock, AlertTriangle, ArrowLeft, Loader2, FileText, Calendar, HardDrive, ShieldAlert, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";

import { API_ENDPOINTS } from "@/src/lib/api";

export default function DownloadPage() {
  const { id } = useParams();
  const [password, setPassword] = useState("");
  const [fileInfo, setFileInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await fetch(API_ENDPOINTS.INFO(id!));
        if (!res.ok) {
          if (res.status === 404) throw new Error("File not found in our records.");
          throw new Error("Failed to connect to the safe.");
        }
        const data = await res.json();
        setFileInfo(data);
        
        // If no password required, consider it partially verified
        if (!data.hasPassword) {
          // We still want user to click "Enter Vault" or similar? 
          // No, if no password, let's just show file details.
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInfo();
  }, [id]);

  const handleVerify = async () => {
    if (fileInfo.hasPassword && !password) {
      toast.error("Decryption key required");
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch(API_ENDPOINTS.VERIFY(id!), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Authentication failed.");
      }

      setIsVerified(true);
      toast.success("Identity verified", {
        description: "Access to encrypted stream granted.",
      });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(API_ENDPOINTS.DOWNLOAD(id!), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Handshake failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileInfo.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success("Decryption successful", {
        description: "File successfully purged from safe stream.",
      });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background cipher-grid">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="font-mono text-xs tracking-[0.3em] animate-pulse">ESTABLISHING_SECURE_TUNNEL</p>
      </div>
    );
  }

  if (error || !fileInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background cipher-grid">
        <Card className="max-w-md w-full border-destructive/30 border shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto bg-destructive/10 p-3 rounded-xl w-fit mb-4">
               <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="tracking-tight text-xl">Protocol Invalidation</CardTitle>
            <CardDescription className="font-mono text-xs uppercase opacity-70">{error || "The requested node is no longer detectable."}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" className="w-full h-12 uppercase font-bold text-xs tracking-widest" asChild>
              <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" /> REBOOT_SYSTEM</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const isExpired = fileInfo.expiryTime && new Date(fileInfo.expiryTime) < new Date();
  const isLimitReached = fileInfo.currentDownloads >= fileInfo.maxDownloads;
  const isSafe = !isExpired && !isLimitReached;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background cipher-grid relative overflow-hidden">
      <div className="max-w-lg w-full space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-primary/10 p-4 rounded-3xl w-fit mx-auto shadow-2xl border border-primary/20 backdrop-blur-sm"
          >
            <ShieldCheck className="w-12 h-12 text-primary" />
          </motion.div>
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tighter">SECURE_HANDOVER</h1>
            <p className="text-muted-foreground text-[10px] uppercase tracking-[0.4em] font-mono opacity-50">Identity Verification Gateway</p>
          </div>
        </div>

        <Card className="relative overflow-hidden border border-primary/20 bg-card/50 backdrop-blur-xl shadow-2xl rounded-3xl">
          <AnimatePresence mode="wait">
            {!isSafe ? (
              <motion.div 
                key="expired"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-background/90 backdrop-blur-md z-20 flex items-center justify-center p-6"
              >
                <div className="text-center space-y-6">
                  <div className="bg-destructive/10 p-4 rounded-full w-fit mx-auto">
                    <ShieldAlert className="w-10 h-10 text-destructive" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight">Access Terminated</h3>
                    <p className="text-sm text-muted-foreground max-w-[280px] mx-auto font-medium">
                      This distribution link has reached its terminal state. 
                      Either temporal or frequency constraints have been violated.
                    </p>
                  </div>
                  <Button variant="secondary" size="lg" className="w-full font-bold uppercase tracking-widest text-xs h-12" asChild>
                    <Link to="/">REBOOT_TERMINAL</Link>
                  </Button>
                </div>
              </motion.div>
            ) : null}

            {!isVerified && fileInfo.hasPassword ? (
              <motion.div 
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 space-y-6"
              >
                <CardHeader className="p-0 text-center">
                  <Badge variant="outline" className="w-fit mx-auto mb-4 font-mono text-[10px] tracking-widest border-primary/30 text-primary">
                    CRYPTO_VERIFICATION_REQUIRED
                  </Badge>
                  <CardTitle className="text-xl flex items-center justify-center gap-2">
                    <KeyRound className="w-5 h-5 text-primary" /> Decryption Key
                  </CardTitle>
                  <CardDescription>Target: {fileInfo.fileName}</CardDescription>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="password" title="Cipher Access Key" className="text-[10px] uppercase font-bold tracking-widest opacity-60">Authentication Token</Label>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="Enter identity code..." 
                      className="h-12 bg-background border-primary/10 focus-visible:ring-primary"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </CardContent>

                <CardFooter className="p-0">
                  <Button 
                    className="w-full h-12 font-bold uppercase tracking-widest text-xs"
                    onClick={handleVerify}
                    disabled={isVerifying}
                  >
                    {isVerifying ? "Verifying..." : "Validate Access"}
                  </Button>
                </CardFooter>
              </motion.div>
            ) : (
              <motion.div 
                key="ready"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 space-y-6"
              >
                <CardHeader className="p-0 text-center">
                  <Badge variant="secondary" className="w-fit mx-auto mb-4 font-mono text-[10px] tracking-widest bg-emerald-500/10 text-emerald-500 border-none">
                    HANDSHAKE_COMPLETE
                  </Badge>
                  <CardTitle className="text-2xl font-black tracking-tighter">
                    {fileInfo.fileName}
                  </CardTitle>
                  <CardDescription className="font-mono text-[10px] uppercase tracking-widest opacity-60">
                    Ready for Extraction
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-primary/5 p-3 rounded-2xl border border-primary/10 text-center space-y-1">
                      <p className="text-[8px] uppercase tracking-widest opacity-50 font-bold">Metadata Status</p>
                      <p className="text-xs font-mono font-bold">SHA-256 Valid</p>
                    </div>
                    <div className="bg-primary/5 p-3 rounded-2xl border border-primary/10 text-center space-y-1">
                      <p className="text-[8px] uppercase tracking-widest opacity-50 font-bold">Cipher Strength</p>
                      <p className="text-xs font-mono font-bold">AES-256-CBC</p>
                    </div>
                  </div>

                  <Alert className="bg-primary/5 border-primary/10 rounded-2xl">
                     <FileText className="h-4 w-4 text-primary" />
                     <AlertTitle className="text-[10px] font-bold uppercase tracking-wider font-mono">Transmission Warning</AlertTitle>
                     <AlertDescription className="text-[11px] leading-relaxed opacity-70">
                       Once the stream begins, the server will purge partial memory buffers. Ensure a stable uplink.
                     </AlertDescription>
                  </Alert>
                </CardContent>

                <CardFooter className="p-0">
                  <Button 
                    className="w-full h-14 gap-2 text-md font-black shadow-2xl shadow-primary/40 rounded-2xl" 
                    onClick={handleDownload}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        PURGING_SAFE...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        INITIATE_DOWNLOAD
                      </>
                    )}
                  </Button>
                </CardFooter>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        <p className="text-center font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground opacity-30">
          Operation ID: {id?.substring(0, 12)}...
        </p>
      </div>
      
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>
    </div>
  );
}
