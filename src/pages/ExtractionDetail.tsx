import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Loader2, MessageSquare, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { FormEditor } from '@/components/FormEditor';
import { useExtraction, useUpdateExtraction, useGeneratePdf, downloadPdf } from '@/hooks/use-extractions';
import { useTemplate } from '@/hooks/use-templates';
import { formatDate } from '@/lib/format';
import { toast } from 'sonner';
import api from '@/lib/api';

function usePdfBlobUrl(id: string | undefined, pdfGenerated: boolean) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !pdfGenerated) return;

    let url: string | null = null;

    api.get(`/api/extractions/${id}/pdf`, { responseType: 'blob' })
      .then((response) => {
        const blob = new Blob([response.data], { type: 'application/pdf' });
        url = URL.createObjectURL(blob);
        setBlobUrl(url);
      })
      .catch(() => {
        setBlobUrl(null);
      });

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, pdfGenerated]);

  return blobUrl;
}

const ExtractionDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: extraction, isLoading: eLoading } = useExtraction(id!);
  const { data: template, isLoading: tLoading } = useTemplate(extraction?.template_id ?? '');
  const updateExtraction = useUpdateExtraction();
  const generatePdf = useGeneratePdf();
  const pdfBlobUrl = usePdfBlobUrl(id, extraction?.pdf_generated ?? false);
  const [formData, setFormData] = useState<Record<string, any>>({});

  // Sync form data when extraction loads
  useEffect(() => {
    if (extraction?.data) {
      setFormData(extraction.data);
    }
  }, [extraction?.data]);

  const isLoading = eLoading || tLoading;

  const handleSave = (data: Record<string, any>) => {
    if (!id) return;
    setFormData(data);
    updateExtraction.mutate(
      { id, body: { data } },
      { onSuccess: () => toast.success('Data saved') }
    );
  };

  const handleGenerate = () => {
    if (!id) return;
    // First save current form data, then generate PDF
    updateExtraction.mutate(
      { id, body: { data: formData } },
      {
        onSuccess: () => {
          generatePdf.mutate(id, {
            onSuccess: () => toast.success('PDF generated'),
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!extraction) {
    return <p className="text-muted-foreground">Extraction not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/extractions"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Extraction Detail</h1>
          <p className="text-sm text-muted-foreground">Created {formatDate(extraction.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleGenerate} disabled={generatePdf.isPending} variant="outline">
            {generatePdf.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            Generate PDF
          </Button>
          {extraction.pdf_generated && (
            <Button onClick={() => downloadPdf(extraction.id)}>
              <Download className="mr-2 h-4 w-4" /> Download PDF
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Badge variant={extraction.status === 'completed' ? 'default' : extraction.status === 'failed' ? 'destructive' : 'secondary'}>
          {extraction.status}
        </Badge>
        {extraction.pdf_generated && <Badge variant="outline">PDF Ready</Badge>}
        {extraction.missing_fields.length > 0 && (
          <Badge variant="secondary">{extraction.missing_fields.length} missing fields</Badge>
        )}
      </div>

      <div className="flex gap-3 text-sm text-muted-foreground">
        <Link to={`/templates/${extraction.template_id}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
          <FileText className="h-3.5 w-3.5" /> {template?.name ?? 'Template'}
        </Link>
        <Link to={`/conversations/${extraction.conversation_id}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
          <MessageSquare className="h-3.5 w-3.5" /> Conversation
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Extracted Data</CardTitle>
        </CardHeader>
        <CardContent>
          {template ? (
            <FormEditor
              fields={template.fields}
              data={extraction.data}
              missingFields={extraction.missing_fields}
              onSave={handleSave}
              onChange={setFormData}
              isLoading={updateExtraction.isPending}
            />
          ) : (
            <p className="text-muted-foreground">Template not found. Cannot display form.</p>
          )}
        </CardContent>
      </Card>

      {extraction.pdf_generated && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              PDF Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center p-6 bg-muted/20">
            {pdfBlobUrl ? (
              <iframe
                src={`${pdfBlobUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                className="w-full max-w-[595px] h-[842px] bg-white"
                title="PDF Preview"
              />
            ) : (
              <div className="flex items-center justify-center w-full max-w-[595px] h-[842px] bg-white">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExtractionDetailPage;
