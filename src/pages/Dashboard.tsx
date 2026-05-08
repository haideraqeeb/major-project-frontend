import { Link } from 'react-router-dom';
import { FileText, MessageSquare, ClipboardList, Plus, Upload, Zap, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTemplates } from '@/hooks/use-templates';
import { useConversations } from '@/hooks/use-conversations';
import { useExtractions } from '@/hooks/use-extractions';
import { formatDateTime, formatDuration } from '@/lib/format';

const quickActions = [
  {
    title: 'Create a template',
    description: 'Upload a PDF and mark the fields you want extracted.',
    icon: FileText,
    href: '/templates/new',
    cta: 'New Template',
  },
  {
    title: 'Upload a conversation',
    description: 'Add an audio recording to transcribe and label speakers.',
    icon: Upload,
    href: '/conversations/new',
    cta: 'Upload Audio',
  },
  {
    title: 'Run an extraction',
    description: 'Generate a filled PDF from a conversation in minutes.',
    icon: Zap,
    href: '/extractions/new',
    cta: 'New Extraction',
  },
  {
    title: 'Browse templates',
    description: 'Review existing forms and reuse them in new drafts.',
    icon: FileText,
    href: '/templates',
    cta: 'View Templates',
  },
  {
    title: 'Review conversations',
    description: 'See recent uploads and open transcripts instantly.',
    icon: MessageSquare,
    href: '/conversations',
    cta: 'View Conversations',
  },
];

const workflowSteps = [
  {
    title: 'Add a template',
    description: 'Upload a PDF form and identify the fields you need.',
  },
  {
    title: 'Upload audio',
    description: 'Bring in a client conversation or hearing recording.',
  },
  {
    title: 'Generate the PDF',
    description: 'Run an extraction to produce a court-ready document.',
  },
];

const Dashboard = () => {
  const { data: templatesData, isLoading: tLoading } = useTemplates();
  const { data: convsData, isLoading: cLoading } = useConversations();
  const { data: extrsData, isLoading: eLoading } = useExtractions();

  const stats = [
    { label: 'Templates', value: templatesData?.total ?? 0, icon: FileText, loading: tLoading },
    { label: 'Conversations', value: convsData?.total ?? 0, icon: MessageSquare, loading: cLoading },
    { label: 'Extractions', value: extrsData?.total ?? 0, icon: ClipboardList, loading: eLoading },
  ];

  const templates = templatesData?.templates ?? [];
  const conversations = convsData?.conversations ?? [];
  const extractions = extrsData?.extractions ?? [];

  const sortByDateDesc = <T extends { created_at: string }>(items: T[]) =>
    [...items].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const templateMap = new Map(templates.map((t) => [t.id, t.name]));
  const conversationMap = new Map(
    conversations.map((c) => [c.id, c.filename || 'Untitled'])
  );

  const recentTemplates = sortByDateDesc(templates).slice(0, 2);
  const recentConversations = sortByDateDesc(conversations).slice(0, 2);
  const recentExtractions = sortByDateDesc(extractions).slice(0, 2);

  const activityItems = [
    ...recentTemplates.map((t) => ({
      id: `template-${t.id}`,
      title: t.name,
      subtitle: `${t.field_count} fields`,
      date: t.created_at,
      href: `/templates/${t.id}`,
      icon: FileText,
      badge: { label: 'Template', variant: 'outline' as const },
    })),
    ...recentConversations.map((c) => ({
      id: `conversation-${c.id}`,
      title: c.filename || 'Untitled',
      subtitle: `${formatDuration(c.duration_seconds)} · ${c.speaker_count} speakers`,
      date: c.created_at,
      href: `/conversations/${c.id}`,
      icon: MessageSquare,
      badge: { label: 'Conversation', variant: 'outline' as const },
    })),
    ...recentExtractions.map((e) => ({
      id: `extraction-${e.id}`,
      title: templateMap.get(e.template_id) || 'Unknown template',
      subtitle: conversationMap.get(e.conversation_id) || 'Unknown conversation',
      date: e.created_at,
      href: `/extractions/${e.id}`,
      icon: Zap,
      badge: {
        label: e.status,
        variant: (e.status === 'completed'
          ? 'default'
          : e.status === 'failed'
          ? 'destructive'
          : 'secondary') as 'default' | 'secondary' | 'destructive',
      },
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Convert audio conversations into filled PDF forms.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/templates">Browse Templates</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="surface-card group relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
            <CardHeader className="relative z-10 flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/10">
                <s.icon className="h-5 w-5 text-cyan-500" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              {s.loading ? (
                <Skeleton className="h-9 w-20" />
              ) : (
                <div className="text-3xl font-bold">{s.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Quick Actions</h2>
            <div className="text-sm text-muted-foreground">Fast paths into your workflow</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.href}
                className="surface-card group min-h-[190px] p-6 focus-visible:outline-none"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">
                    <action.icon className="h-5 w-5 text-cyan-500" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-500" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
                <div className="mt-4 inline-flex items-center text-sm font-medium text-cyan-500">
                  {action.cta}
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="soft-panel">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Guided Setup</CardTitle>
              <CardDescription>Follow a simple flow to get your first draft.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {workflowSteps.map((step, index) => (
                <div key={step.title} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/10 text-sm font-semibold text-cyan-500">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
              <Button variant="secondary" className="w-full" asChild>
                <Link to="/templates/new">
                  <Plus className="h-4 w-4" /> Start with a template
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="soft-panel">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/extractions">View all</Link>
                </Button>
              </div>
              <CardDescription>Latest templates, conversations, and extractions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activityItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/70 px-4 py-6 text-center text-sm text-muted-foreground">
                  Activity will show here once you upload your first file.
                </div>
              ) : (
                activityItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.href}
                    className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition hover:border-border/60 hover:bg-background"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10">
                      <item.icon className="h-5 w-5 text-cyan-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-right">
                      <Badge variant={item.badge.variant}>{item.badge.label}</Badge>
                      <span className="text-xs text-muted-foreground">{formatDateTime(item.date)}</span>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
