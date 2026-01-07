import { Calculator, FileCode, Hash, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function CalculationDetail({ calculation, parsedData }) {
  // Find which attributes are referenced in this calculation's script
  const referencedAttributes = [];
  if (calculation.script) {
    Object.keys(parsedData._indexes.attributesByKey).forEach(attrKey => {
      const regex = new RegExp(`\\b${attrKey}\\b`);
      if (regex.test(calculation.script)) {
        const attr = parsedData._indexes.attributesByKey[attrKey];
        referencedAttributes.push(attr);
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900">{calculation.name}</h2>
            <p className="text-slate-500 font-mono text-sm">{calculation.dictionaryKey}</p>
          </div>
        </div>
        <Badge variant="secondary" className="mt-2">CALCULATION</Badge>
      </div>

      {/* Calculation Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Calculation Information
          </CardTitle>
          <CardDescription>{calculation.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Reference</p>
              <p className="text-slate-900 font-mono text-sm break-all">{calculation.reference}</p>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Version Range</p>
              <p className="text-slate-900 font-medium">
                v{calculation.startVersionNumber} - {calculation.endVersionNumber || 'current'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referenced Attributes */}
      {referencedAttributes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Referenced Attributes ({referencedAttributes.length})
            </CardTitle>
            <CardDescription>Attributes used in this calculation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {referencedAttributes.map((attr) => (
                <div 
                  key={attr.uniqueId}
                  className="bg-purple-50 border border-purple-200 rounded-lg p-3 hover:shadow-md transition-all"
                >
                  <p className="font-semibold text-slate-900 text-sm mb-1">
                    {attr.defaultDescription || attr.dictionaryKey}
                  </p>
                  <p className="text-xs text-slate-500 font-mono">{attr.dictionaryKey}</p>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {attr.typeCode}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Script */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCode className="h-5 w-5" />
            Calculation Script
          </CardTitle>
          <CardDescription>Formula implementation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-green-400 font-mono">
              {calculation.script || '// No script content'}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}