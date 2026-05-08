import { Link } from 'react-router-dom';
import { Upload, MessageSquare, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useConversations, useDeleteConversation } from '@/hooks/use-conversations';
import { formatDate, formatDuration } from '@/lib/format';
import { toast } from 'sonner';

const Conversations = () => {
  const { data, isLoading } = useConversations();
  const deleteConversation = useDeleteConversation();
  const total = data?.conversations.length ?? 0;

  const handleDelete = (id: string) => {
    deleteConversation.mutate(id, {
      onSuccess: () => toast.success('Conversation deleted'),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Conversations</h1>
          <p className="text-muted-foreground">Audio recordings with transcriptions.</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" className="border-border/60">
              {total} total
            </Badge>
            <span>Capture, transcribe, and label speakers instantly.</span>
          </div>
        </div>
        <Button size="lg" asChild>
          <Link to="/conversations/new">
            <Upload className="mr-2 h-5 w-5" /> Upload Audio
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : data?.conversations.length === 0 ? (
        <Card className="soft-panel">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No conversations yet</p>
            <p className="text-sm text-muted-foreground">Upload an audio recording to get started.</p>
            <Button asChild className="mt-4">
              <Link to="/conversations/new"><Upload className="mr-2 h-4 w-4" /> Upload Audio</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="soft-panel overflow-hidden">
          <Table className="text-base">
            <TableHeader>
              <TableRow>
                <TableHead>Filename</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Speakers</TableHead>
                <TableHead>Utterances</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.conversations.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.filename || 'Untitled'}</TableCell>
                  <TableCell><Badge variant="outline">{formatDuration(c.duration_seconds)}</Badge></TableCell>
                  <TableCell>{c.speaker_count} speakers</TableCell>
                  <TableCell>{c.utterance_count} utterances</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(c.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/conversations/${c.id}`}><Eye className="h-4 w-4" /></Link>
                      </Button>
                      <ConfirmDialog
                        title="Delete conversation?"
                        description="This conversation and its transcript will be permanently deleted."
                        onConfirm={() => handleDelete(c.id)}
                        isLoading={deleteConversation.isPending}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

export default Conversations;
