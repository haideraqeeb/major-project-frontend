import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTemplates } from '@/hooks/use-templates';
import { useConversations } from '@/hooks/use-conversations';
import { useCreateExtraction } from '@/hooks/use-extractions';
import { toast } from 'sonner';

const ExtractionNew = () => {
  const navigate = useNavigate();
  const { data: templatesData, isLoading: tLoading } = useTemplates();
  const { data: convsData, isLoading: cLoading } = useConversations();
  const createExtraction = useCreateExtraction();

  const [templateId, setTemplateId] = useState('');
  const [conversationId, setConversationId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateId || !conversationId) return;

    createExtraction.mutate(
      { template_id: templateId, conversation_id: conversationId },
      {
        onSuccess: (data) => {
          toast.success('Data extracted successfully');
          navigate(`/extractions/${data.id}`);
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Extraction</h1>
        <p className="text-muted-foreground">Select a template and conversation to extract form data.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label>Template *</Label>
          <Select value={templateId} onValueChange={setTemplateId} disabled={tLoading}>
            <SelectTrigger>
              <SelectValue placeholder={tLoading ? 'Loading...' : 'Select a template'} />
            </SelectTrigger>
            <SelectContent>
              {templatesData?.templates.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Conversation *</Label>
          <Select value={conversationId} onValueChange={setConversationId} disabled={cLoading}>
            <SelectTrigger>
              <SelectValue placeholder={cLoading ? 'Loading...' : 'Select a conversation'} />
            </SelectTrigger>
            <SelectContent>
              {convsData?.conversations.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.filename || c.id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {createExtraction.isPending && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
            <Loader2 className="h-4 w-4 animate-spin" />
            Extracting data...
          </div>
        )}

        <Button type="submit" disabled={!templateId || !conversationId || createExtraction.isPending}>
          {createExtraction.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
          Extract Data
        </Button>
      </form>
    </div>
  );
};

export default ExtractionNew;
