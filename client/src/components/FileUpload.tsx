import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, File, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface FileUploadProps {
  sessionId?: number;
  onFileUploaded?: (fileId: number, fileName: string, fileUrl: string) => void;
}

export default function FileUpload({ sessionId, onFileUploaded }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addFileMutation = trpc.files.addFile.useMutation();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        alert("File size must be less than 50MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const fileContent = e.target?.result as string;
          const base64Content = fileContent.split(",")[1];

          // Upload to S3 via tRPC (using storagePut helper)
          // For now, we'll create a simple file URL
          const fileKey = `${Date.now()}-${selectedFile.name}`;
          const fileUrl = `/files/${fileKey}`;

          // Save file metadata to database
          const result = await addFileMutation.mutateAsync({
            fileName: selectedFile.name,
            fileKey,
            fileUrl,
            mimeType: selectedFile.type,
            fileSize: selectedFile.size,
            sessionId,
          });

          if (result.success && onFileUploaded) {
            onFileUploaded(result.fileId, selectedFile.name, fileUrl);
          }

          // Reset
          setSelectedFile(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        } catch (error) {
          console.error("Failed to upload file:", error);
          alert("Failed to upload file");
        } finally {
          setIsUploading(false);
        }
      };

      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error("Upload error:", error);
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          disabled={isUploading}
          className="hidden"
          accept=".pdf,.txt,.doc,.docx,.md,.json,.csv,.xml"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="gap-2"
        >
          <Upload className="w-4 h-4" />
          Choose File
        </Button>

        {selectedFile && (
          <>
            <div className="flex-1 px-3 py-2 rounded-md border border-border bg-card text-sm truncate">
              <div className="flex items-center gap-2">
                <File className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{selectedFile.name}</span>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  ({(selectedFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              disabled={isUploading}
              className="gap-2"
            >
              <X className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              onClick={handleUpload}
              disabled={isUploading}
              className="gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading
                </>
              ) : (
                "Upload"
              )}
            </Button>
          </>
        )}
      </div>

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}
