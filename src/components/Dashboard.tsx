import React, { useState, useEffect } from "react";
import { Shield, Lock, Share2, Server } from "lucide-react";
import FileUpload from "./FileUpload";
import FileList from "./FileList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground cipher-grid relative">
      <header className="border-b bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">CipherShare</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground font-mono">
           <span className="flex items-center gap-1.5">
             <Server className="w-4 h-4" />
             Status: <span className="text-emerald-500">Secure</span>
           </span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid gap-8">
          <section>
            <div className="mb-6">
              <h2 className="text-3xl font-bold tracking-tight mb-2">Vault Console</h2>
              <p className="text-muted-foreground">Securely upload and manage your encrypted assets.</p>
            </div>

            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full max-w-[400px] grid-cols-2 mb-8">
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Encrypt & Upload
                </TabsTrigger>
                <TabsTrigger value="files" className="flex items-center gap-2">
                  <Share2 className="w-4 h-4" />
                  Active Links
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="upload" className="space-y-4">
                <Card className="border-2 border-dashed bg-card/30">
                  <CardHeader>
                    <CardTitle>Security Configuration</CardTitle>
                    <CardDescription>
                      Files are encrypted client-side and served with AES-256-CBC at rest.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FileUpload onSuccess={handleUploadSuccess} />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="files" className="space-y-4">
                <FileList key={refreshKey} />
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </main>

      <footer className="border-t py-12 bg-card/30 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; 2026 CipherShare Security Systems. All protocols active.
          </p>
        </div>
      </footer>
    </div>
  );
}
