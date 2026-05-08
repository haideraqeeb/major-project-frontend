import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useTemplate, useUpdateTemplateFields } from '@/hooks/use-templates';
import { formatDate } from '@/lib/format';
import { toast } from 'sonner';
import type { TemplateField } from '@/types';

const FIELD_TYPES = ['text', 'date', 'boolean', 'number', 'array'] as const;

const TemplateDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: template, isLoading } = useTemplate(id!);
  const updateFields = useUpdateTemplateFields();
  const [editedFields, setEditedFields] = useState<TemplateField[] | null>(null);

  const fields = editedFields ?? template?.fields ?? [];

  // Process HTML to replace Jinja2 syntax with blank underlines for preview
  const previewHtml = useMemo(() => {
    if (!template?.template_html) return '';
    return template.template_html
      // Replace {{ field_name or '_'*N }} patterns with underline span
      .replace(/\{\{\s*[\w_]+\s+or\s+['"]_['"]\s*\*\s*\d+\s*\}\}/g, '<span style="display:inline-block;min-width:100px;border-bottom:1px solid #000">&nbsp;</span>')
      // Replace {{ field_name or '' }} patterns with underline span
      .replace(/\{\{\s*[\w_]+\s+or\s+['"]['"]?\s*\}\}/g, '<span style="display:inline-block;min-width:100px;border-bottom:1px solid #000">&nbsp;</span>')
      // Replace remaining {{ field_name }} patterns
      .replace(/\{\{\s*[\w_]+\s*\}\}/g, '<span style="display:inline-block;min-width:100px;border-bottom:1px solid #000">&nbsp;</span>');
  }, [template?.template_html]);

  const updateField = (index: number, updates: Partial<TemplateField>) => {
    const next = [...fields];
    next[index] = { ...next[index], ...updates };
    setEditedFields(next);
  };

  const handleSave = () => {
    if (!id) return;
    updateFields.mutate(
      { id, fields: { fields } },
      {
        onSuccess: () => {
          toast.success('Fields updated');
          setEditedFields(null);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!template) {
    return <p className="text-muted-foreground">Template not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/templates"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{template.name}</h1>
          <p className="text-sm text-muted-foreground">
            {template.field_count} fields · Created {formatDate(template.created_at)}
          </p>
        </div>
        {editedFields && (
          <Button onClick={handleSave} disabled={updateFields.isPending}>
            {updateFields.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        )}
      </div>

      {template.description && (
        <p className="text-sm text-muted-foreground">{template.description}</p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Fields</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {fields.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No fields detected.</p>
          ) : (
            fields.map((field, i) => (
              <div key={field.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="outline" className="text-xs font-mono shrink-0">{field.id}</Badge>
                  <div className="flex items-center gap-2 ml-auto">
                    <Switch
                      id={`required-${field.id}`}
                      checked={field.required}
                      onCheckedChange={(v) => updateField(i, { required: v })}
                    />
                    <Label htmlFor={`required-${field.id}`} className="text-xs text-muted-foreground">Required</Label>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    value={field.label}
                    onChange={(e) => updateField(i, { label: e.target.value })}
                    placeholder="Field label"
                    className="flex-1"
                  />
                  <Select value={field.type} onValueChange={(v) => updateField(i, { type: v as TemplateField['type'] })}>
                    <SelectTrigger className="w-28 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FIELD_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {template.template_html && (
        <Card>
          <CardHeader>
            <CardTitle>HTML Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center p-6 bg-muted/20">
            <iframe
              srcDoc={previewHtml}
              className="w-full max-w-[595px] h-[842px] bg-white"
              title="HTML Preview"
              sandbox="allow-same-origin"
              style={{ border: 'none' }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TemplateDetail;
