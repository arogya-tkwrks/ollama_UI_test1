import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Trash2, File } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface FileItem {
  id: number;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  createdAt: Date;
}

interface FileListProps {
  sessionId?: number;
  onFileDeleted?: (fileId: number) => void;
}

export default function FileList({ sessionId, onFileDeleted }: FileListProps) {
  const getFilesQuery = sessionId
    ? trpc.files.getSessionFiles.useQuery({ sessionId })
    : trpc.files.getUserFiles.useQuery();

  const deleteFileMutation = trpc.files.deleteFile.useMutation();

  const handleDelete = async (fileId: number) => {
    if (confirm("Delete this file?")) {
      try {
        await deleteFileMutation.mutateAsync({ fileId });
        await getFilesQuery.refetch();
        if (onFileDeleted) {
          onFileDeleted(fileId);
        }
      } catch (error) {
        console.error("Failed to delete file:", error);
      }
    }
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const files = getFilesQuery.data || [];

  if (files.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">Files</h3>
      <div className="space-y-2">
        {files.map((file: FileItem) => (
          <Card key={file.id} className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <File className="w-4 h-4 flex-shrink-0 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {file.fileName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(file.fileSize / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <div className="flex gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(file.fileUrl, file.fileName)}
                className="gap-1"
              >
                <Download className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(file.id)}
                className="gap-1 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
