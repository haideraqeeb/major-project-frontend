import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Clock, Users, MessageSquare, FileText } from 'lucide-react';
import { FileDropzone } from '@/components/FileDropzone';
import { ConversationBubbles } from '@/components/ConversationBubbles';
import { useUploadConversation, useConversation } from '@/hooks/use-conversations';
import { useTemplates } from '@/hooks/use-templates';
import { useCreateExtraction } from '@/hooks/use-extractions';
import { AUDIO_ACCEPT, formatDuration } from '@/lib/format';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Step = 'upload' | 'transcription';

const ConversationNew = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('upload');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const upload = useUploadConversation();
  const { data: conversation, isLoading: isLoadingConversation } = useConversation(conversationId || '');
  const { data: templatesData, isLoading: isLoadingTemplates } = useTemplates();
  const createExtraction = useCreateExtraction();

  const handleFile = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    upload.mutate(formData, {
      onSuccess: (data) => {
        toast.success('Audio transcribed successfully');
        setConversationId(data.id);
        setStep('transcription');
      },
    });
  };

  const handleExtract = () => {
    if (!conversationId || !selectedTemplateId) return;

    createExtraction.mutate(
      { template_id: selectedTemplateId, conversation_id: conversationId },
      {
        onSuccess: (data) => {
          toast.success('Extraction completed');
          navigate(`/extractions/${data.id}`);
        },
      }
    );
  };

  if (step === 'upload') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upload Audio</h1>
          <p className="text-muted-foreground">
            Upload an audio recording to transcribe, then extract form data.
          </p>
        </div>

        <FileDropzone
          accept={AUDIO_ACCEPT}
          onFile={handleFile}
          label="Drop your audio file here"
          description="Supports WAV, MP3, M4A, OGG, FLAC, WebM (max 50MB)"
          type="audio"
          isUploading={upload.isPending}
        />

        {upload.isPending && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing audio... This may take a minute.
          </div>
        )}
      </div>
    );
  }

  // Step: transcription
  if (isLoadingConversation || !conversation) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transcription</h1>
        <p className="text-muted-foreground">
          Review the transcription and select a template to extract form data.
        </p>
      </div>

      {/* Conversation metadata */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(conversation.duration_seconds)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Speakers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversation.speaker_count}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utterances</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversation.utterance_count}</div>
          </CardContent>
        </Card>
      </div>

      {/* Template selection + Extract button */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Extract to Template
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">Select Template</label>
              <Select
                value={selectedTemplateId}
                onValueChange={setSelectedTemplateId}
                disabled={isLoadingTemplates}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a template..." />
                </SelectTrigger>
                <SelectContent>
                  {templatesData?.templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} ({template.field_count} fields)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {templatesData?.templates.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No templates available.{' '}
                  <a href="/templates/new" className="text-primary underline">
                    Create one first.
                  </a>
                </p>
              )}
            </div>
            <Button
              onClick={handleExtract}
              disabled={!selectedTemplateId || createExtraction.isPending}
            >
              {createExtraction.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Extracting...
                </>
              ) : (
                'Extract Data'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transcript */}
      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[500px] overflow-y-auto pr-2">
            <ConversationBubbles
              utterances={conversation.utterances}
              speakers={conversation.speakers}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConversationNew;
