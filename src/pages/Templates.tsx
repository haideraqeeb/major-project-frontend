import { Link } from 'react-router-dom';
import { Plus, FileText, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useTemplates, useDeleteTemplate } from '@/hooks/use-templates';
import { formatDate } from '@/lib/format';
import { toast } from 'sonner';

const Templates = () => {
  const { data, isLoading } = useTemplates();
  const deleteTemplate = useDeleteTemplate();
  const total = data?.templates.length ?? 0;

  const handleDelete = (id: string) => {
    deleteTemplate.mutate(id, {
      onSuccess: () => toast.success('Template deleted'),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
          <p className="text-muted-foreground">Manage your PDF form templates.</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" className="border-border/60">
              {total} total
            </Badge>
            <span>Build reusable templates for faster drafting.</span>
          </div>
        </div>
        <Button size="lg" asChild>
          <Link to="/templates/new">
            <Plus className="mr-2 h-5 w-5" /> New Template
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : data?.templates.length === 0 ? (
        <Card className="soft-panel">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No templates yet</p>
            <p className="text-sm text-muted-foreground">Upload a PDF to create your first template.</p>
            <Button asChild className="mt-4">
              <Link to="/templates/new"><Plus className="mr-2 h-4 w-4" /> Create Template</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="soft-panel overflow-hidden">
          <Table className="text-base">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Fields</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.templates.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell className="text-muted-foreground">{t.description || '—'}</TableCell>
                  <TableCell><Badge variant="outline">{t.field_count} fields</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(t.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/templates/${t.id}`}><Eye className="h-4 w-4" /></Link>
                      </Button>
                      <ConfirmDialog
                        title="Delete template?"
                        description={`"${t.name}" will be permanently deleted.`}
                        onConfirm={() => handleDelete(t.id)}
                        isLoading={deleteTemplate.isPending}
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

export default Templates;
