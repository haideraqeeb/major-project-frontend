import { Link } from 'react-router-dom';
import { Zap, ClipboardList, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useExtractionsWithNames, useDeleteExtraction, downloadPdf } from '@/hooks/use-extractions';
import { formatDate } from '@/lib/format';
import { toast } from 'sonner';

const Extractions = () => {
  const { extractions, isLoading } = useExtractionsWithNames();
  const deleteExtraction = useDeleteExtraction();
  const total = extractions.length;

  const handleDelete = (id: string) => {
    deleteExtraction.mutate(id, {
      onSuccess: () => toast.success('Extraction deleted'),
    });
  };

  const statusColor = (s: string) => {
    if (s === 'completed') return 'default';
    if (s === 'failed') return 'destructive';
    return 'secondary';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Extractions</h1>
          <p className="text-muted-foreground">Data extracted from conversations using templates.</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" className="border-border/60">
              {total} total
            </Badge>
            <span>Generate court-ready PDFs with one click.</span>
          </div>
        </div>
        <Button size="lg" asChild>
          <Link to="/extractions/new">
            <Zap className="mr-2 h-5 w-5" /> New Extraction
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : extractions.length === 0 ? (
        <Card className="soft-panel">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No extractions yet</p>
            <p className="text-sm text-muted-foreground">Extract data from a conversation using a template.</p>
            <Button asChild className="mt-4">
              <Link to="/extractions/new"><Zap className="mr-2 h-4 w-4" /> New Extraction</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="soft-panel overflow-hidden">
          <Table className="text-base">
            <TableHeader>
              <TableRow>
                <TableHead>Template</TableHead>
                <TableHead>Conversation</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>PDF</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {extractions.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.template_name}</TableCell>
                  <TableCell>{e.conversation_name}</TableCell>
                  <TableCell><Badge variant={statusColor(e.status)}>{e.status}</Badge></TableCell>
                  <TableCell>{e.pdf_generated ? <Badge variant="outline">Ready</Badge> : '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(e.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/extractions/${e.id}`}><Eye className="h-4 w-4" /></Link>
                      </Button>
                      {e.pdf_generated && (
                        <Button variant="ghost" size="icon" onClick={() => downloadPdf(e.id)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <ConfirmDialog
                        title="Delete extraction?"
                        description="This extraction will be permanently deleted."
                        onConfirm={() => handleDelete(e.id)}
                        isLoading={deleteExtraction.isPending}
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

export default Extractions;
