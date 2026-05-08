import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Loader2, FileText, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MAX_FILE_SIZE } from '@/lib/format';
import { toast } from 'sonner';

interface FileDropzoneProps {
  accept: Record<string, string[]>;
  onFile: (file: File) => void;
  label: string;
  description?: string;
  maxSize?: number;
  isUploading?: boolean;
  type?: 'pdf' | 'audio';
}

export function FileDropzone({
  accept,
  onFile,
  label,
  description,
  maxSize = MAX_FILE_SIZE,
  isUploading = false,
  type = 'pdf',
}: FileDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      if (file.size > maxSize) {
        toast.error(`File is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB.`);
        return;
      }
      onFile(file);
    },
    [onFile, maxSize]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
    disabled: isUploading,
  });

  const Icon = type === 'audio' ? Music : FileText;

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center transition-colors cursor-pointer',
        isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
        isUploading && 'pointer-events-none opacity-60'
      )}
    >
      <input {...getInputProps()} />
      {isUploading ? (
        <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
      ) : (
        <div className="mb-4 rounded-full bg-muted p-4">
          {isDragActive ? (
            <Upload className="h-8 w-8 text-primary" />
          ) : (
            <Icon className="h-8 w-8 text-muted-foreground" />
          )}
        </div>
      )}
      <p className="text-lg font-medium text-foreground">{isUploading ? 'Uploading...' : label}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
