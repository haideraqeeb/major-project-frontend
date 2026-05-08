import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, AlertTriangle } from 'lucide-react';
import { ArrayFieldEditor } from './ArrayFieldEditor';
import type { TemplateField } from '@/types';

interface FormEditorProps {
  fields: TemplateField[];
  data: Record<string, any>;
  missingFields: string[];
  onSave: (data: Record<string, any>) => void;
  onChange?: (data: Record<string, any>) => void;
  isLoading?: boolean;
}

export function FormEditor({ fields, data, missingFields, onSave, onChange, isLoading }: FormEditorProps) {
  const [formData, setFormData] = useState<Record<string, any>>({ ...data });

  const updateField = (id: string, value: any) => {
    const newData = { ...formData, [id]: value };
    setFormData(newData);
    onChange?.(newData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isMissing = (id: string) => missingFields.includes(id);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {fields.map((field) => (
        <div key={field.id} className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Label htmlFor={field.id} className="text-sm font-medium">
              {field.label}
              {field.required && <span className="ml-0.5 text-destructive">*</span>}
            </Label>
            {isMissing(field.id) && (
              <span className="flex items-center gap-1 text-xs text-warning">
                <AlertTriangle className="h-3 w-3" /> Missing
              </span>
            )}
          </div>

          {field.type === 'text' && (
            <Input
              id={field.id}
              value={formData[field.id] ?? ''}
              onChange={(e) => updateField(field.id, e.target.value)}
              disabled={isLoading}
            />
          )}

          {field.type === 'number' && (
            <Input
              id={field.id}
              type="number"
              value={formData[field.id] ?? ''}
              onChange={(e) => updateField(field.id, e.target.value)}
              disabled={isLoading}
            />
          )}

          {field.type === 'date' && (
            <Input
              id={field.id}
              type="date"
              value={formData[field.id] ?? ''}
              onChange={(e) => updateField(field.id, e.target.value)}
              disabled={isLoading}
            />
          )}

          {field.type === 'boolean' && (
            <Switch
              id={field.id}
              checked={!!formData[field.id]}
              onCheckedChange={(checked) => updateField(field.id, checked)}
              disabled={isLoading}
            />
          )}

          {field.type === 'array' && (
            <ArrayFieldEditor
              fieldId={field.id}
              itemFields={field.item_fields ?? []}
              value={formData[field.id] ?? []}
              onChange={(val) => updateField(field.id, val)}
              isMissing={isMissing(field.id)}
            />
          )}
        </div>
      ))}

      <Button type="submit" disabled={isLoading} className="mt-4">
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  );
}
