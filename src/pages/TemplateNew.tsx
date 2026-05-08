import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { FileDropzone } from '@/components/FileDropzone';
import { useCreateTemplate } from '@/hooks/use-templates';
import { PDF_ACCEPT } from '@/lib/format';
import { toast } from 'sonner';

const TemplateNew = () => {
  const navigate = useNavigate();
  const createTemplate = useCreateTemplate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !file) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    if (description.trim()) formData.append('description', description.trim());
    formData.append('file', file);

    createTemplate.mutate(formData, {
      onSuccess: (data) => {
        toast.success('Template created successfully');
        navigate(`/templates/${data.id}`);
      },
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Template</h1>
        <p className="text-muted-foreground">Upload a PDF form to analyze and extract fields.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Template Name *</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Patient Intake Form" disabled={createTemplate.isPending} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="desc">Description</Label>
          <Input id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" disabled={createTemplate.isPending} />
        </div>

        <div className="space-y-2">
          <Label>PDF File *</Label>
          {file ? (
            <div className="flex items-center justify-between rounded-lg border p-3">
              <span className="text-sm">{file.name}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)} disabled={createTemplate.isPending}>Remove</Button>
            </div>
          ) : (
            <FileDropzone accept={PDF_ACCEPT} onFile={setFile} label="Drop your PDF here" description="or click to browse" type="pdf" isUploading={createTemplate.isPending} />
          )}
        </div>

        {createTemplate.isPending && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing PDF structure...
          </div>
        )}

        <Button type="submit" disabled={!name.trim() || !file || createTemplate.isPending}>
          {createTemplate.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Template
        </Button>
      </form>
    </div>
  );
};

export default TemplateNew;
