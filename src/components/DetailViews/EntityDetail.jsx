import { Database, Hash, Type, Key, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function EntityDetail({ entity, parsedData }) {
  const attributes = entity.attributeModels || [];

  // Get usage stats for this entity's attributes
  const getAttributeUsage = (attrKey) => {
    const usage = parsedData._crossRefs.attributeUsage[attrKey];
    if (!usage) return { rules: 0, calculations: 0, availabilities: 0 };
    return {
      rules: usage.rules.length,
      calculations: usage.calculations.length,
      availabilities: usage.availabilities.length
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
            <Database className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900">{entity.name}</h2>
            <p className="text-slate-500 font-mono text-sm">{entity.dictionaryKey}</p>
          </div>
        </div>
        <Badge variant="secondary" className="mt-2">RISK ENTITY</Badge>
      </div>

      {/* Entity Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Entity Information
          </CardTitle>
          <CardDescription>Basic configuration details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Reference</p>
              <p className="text-slate-900 font-mono text-sm">{entity.reference}</p>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Type Code</p>
              <p className="text-slate-900 font-medium">{entity.typeCode}</p>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Sort Order</p>
              <p className="text-slate-900 font-medium">{entity.sortOrder}</p>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Attributes</p>
              <p className="text-slate-900 font-medium">{attributes.length} fields</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attributes List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Attributes ({attributes.length})
          </CardTitle>
          <CardDescription>Fields and properties defined in this entity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {attributes.map((attr) => {
              const usage = getAttributeUsage(attr.dictionaryKey);
              const totalUsage = usage.rules + usage.calculations + usage.availabilities;
              
              return (
                <div 
                  key={attr.uniqueId}
                  className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 hover:border-blue-300"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-slate-900">{attr.defaultDescription}</h4>
                        {totalUsage > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {totalUsage} reference{totalUsage !== 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 font-mono">{attr.dictionaryKey}</p>
                    </div>
                    <Badge 
                      className={`
                        ${attr.typeCode === 'TEXT' ? 'bg-blue-100 text-blue-700' : ''}
                        ${attr.typeCode === 'DATE' ? 'bg-purple-100 text-purple-700' : ''}
                        ${attr.typeCode === 'CURRENCY' ? 'bg-green-100 text-green-700' : ''}
                        ${attr.typeCode === 'NUMBER' ? 'bg-orange-100 text-orange-700' : ''}
                      `}
                    >
                      {attr.typeCode}
                    </Badge>
                  </div>

                  <Separator className="my-2" />

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50 rounded p-2">
                      <p className="text-slate-500 mb-1">Reference</p>
                      <p className="font-mono text-slate-700">{attr.reference}</p>
                    </div>
                    <div className="bg-slate-50 rounded p-2">
                      <p className="text-slate-500 mb-1">Sort Order</p>
                      <p className="font-medium text-slate-700">{attr.sortOrder}</p>
                    </div>
                    <div className="bg-slate-50 rounded p-2">
                      <p className="text-slate-500 mb-1">Cardinality</p>
                      <p className="font-medium text-slate-700">{attr.cardinalityCode}</p>
                    </div>
                  </div>

                  {/* Usage Stats */}
                  {totalUsage > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-xs text-slate-500 mb-2 font-semibold">Used In:</p>
                      <div className="flex gap-2">
                        {usage.rules > 0 && (
                          <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                            {usage.rules} Rule{usage.rules !== 1 ? 's' : ''}
                          </Badge>
                        )}
                        {usage.calculations > 0 && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                            {usage.calculations} Calc{usage.calculations !== 1 ? 's' : ''}
                          </Badge>
                        )}
                        {usage.availabilities > 0 && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            {usage.availabilities} Avail{usage.availabilities !== 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}