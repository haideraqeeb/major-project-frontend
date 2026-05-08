import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';

interface ArrayFieldEditorProps {
  fieldId: string;
  itemFields: string[];
  value: any[];
  onChange: (value: any[]) => void;
  isMissing: boolean;
}

export function ArrayFieldEditor({ fieldId, itemFields, value, onChange, isMissing }: ArrayFieldEditorProps) {
  const rows = Array.isArray(value) ? value : [];

  const addRow = () => {
    const newRow: Record<string, string> = {};
    itemFields.forEach((f) => (newRow[f] = ''));
    onChange([...rows, newRow]);
  };

  const removeRow = (index: number) => {
    onChange(rows.filter((_, i) => i !== index));
  };

  const updateCell = (rowIndex: number, field: string, val: string) => {
    const updated = rows.map((row, i) =>
      i === rowIndex ? { ...row, [field]: val } : row
    );
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                {itemFields.map((f) => (
                  <th key={f} className="px-3 py-2 text-left font-medium text-muted-foreground">
                    {f}
                  </th>
                ))}
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b last:border-0">
                  {itemFields.map((f) => (
                    <td key={f} className="px-3 py-1.5">
                      <Input
                        value={row[f] ?? ''}
                        onChange={(e) => updateCell(ri, f, e.target.value)}
                        className="h-8 text-sm"
                      />
                    </td>
                  ))}
                  <td className="px-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeRow(ri)}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length === 0 && isMissing && (
        <p className="text-sm text-warning">No items extracted</p>
      )}
      <Button type="button" variant="outline" size="sm" onClick={addRow}>
        <Plus className="mr-1 h-3.5 w-3.5" /> Add Row
      </Button>
    </div>
  );
}
