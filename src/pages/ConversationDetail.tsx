import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Users, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ConversationBubbles } from '@/components/ConversationBubbles';
import { useConversation } from '@/hooks/use-conversations';
import { formatDuration, formatDate } from '@/lib/format';

const ConversationDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: conversation, isLoading } = useConversation(id!);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!conversation) {
    return <p className="text-muted-foreground">Conversation not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/conversations"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{conversation.filename || 'Untitled'}</h1>
          <p className="text-sm text-muted-foreground">Created {formatDate(conversation.created_at)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Badge variant="secondary" className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {formatDuration(conversation.duration_seconds)}
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Users className="h-3 w-3" /> {conversation.speaker_count} speakers
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-1">
          <MessageSquare className="h-3 w-3" /> {conversation.utterance_count} utterances
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent>
          <ConversationBubbles utterances={conversation.utterances} speakers={conversation.speakers} />
        </CardContent>
      </Card>
    </div>
  );
};

export default ConversationDetailPage;
