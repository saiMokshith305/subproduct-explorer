import { ChevronRight, ChevronDown, Database, Layers, Zap, Calculator, FileText, Layout as LayoutIcon } from 'lucide-react';
import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LeftSidebar({ parsedData, isOpen, onSelectItem }) {
  const [expandedSections, setExpandedSections] = useState({
    entities: true,
    rules: false,
    calculations: false,
    availabilities: false,
    layouts: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-white border-r border-slate-200 flex flex-col h-full">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Database className="h-5 w-5 text-blue-600" />
          Configuration Tree
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {parsedData.subProduct.name}
        </p>
      </div>

      {/* Tree Navigation */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          
          {/* Risk Entities Section */}
          <div>
            <button
              onClick={() => toggleSection('entities')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left group"
            >
              {expandedSections.entities ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              <Layers className="h-4 w-4 text-green-600" />
              <span className="font-semibold text-slate-700 text-sm flex-1">
                Risk Entities
              </span>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                {parsedData.riskEntities.length}
              </span>
            </button>

            {expandedSections.entities && (
              <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                {parsedData.riskEntities.map((entity) => (
                  <div key={entity.uniqueId}>
                    <button
                      onClick={() => onSelectItem({ type: 'entity', data: entity })}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-left text-sm group"
                    >
                      <div className="h-2 w-2 rounded-full bg-green-400"></div>
                      <span className="text-slate-700 group-hover:text-slate-900 font-medium">
                        {entity.name}
                      </span>
                      <span className="text-xs text-slate-400 ml-auto">
                        {entity.attributeModels?.length || 0} attrs
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rules Section */}
          <div>
            <button
              onClick={() => toggleSection('rules')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left group"
            >
              {expandedSections.rules ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              <Zap className="h-4 w-4 text-amber-600" />
              <span className="font-semibold text-slate-700 text-sm flex-1">
                Rules
              </span>
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                {parsedData.rules.length}
              </span>
            </button>

            {expandedSections.rules && (
              <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                {parsedData.rules.map((rule) => (
                  <button
                    key={rule.uniqueId}
                    onClick={() => onSelectItem({ type: 'rule', data: rule })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-left text-sm group"
                  >
                    <div className="h-2 w-2 rounded-full bg-amber-400"></div>
                    <span className="text-slate-700 group-hover:text-slate-900 font-medium truncate">
                      {rule.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Calculations Section */}
          <div>
            <button
              onClick={() => toggleSection('calculations')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left group"
            >
              {expandedSections.calculations ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              <Calculator className="h-4 w-4 text-purple-600" />
              <span className="font-semibold text-slate-700 text-sm flex-1">
                Calculations
              </span>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                {parsedData.calculations.length}
              </span>
            </button>

            {expandedSections.calculations && (
              <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                {parsedData.calculations.map((calc) => (
                  <button
                    key={calc.uniqueId}
                    onClick={() => onSelectItem({ type: 'calculation', data: calc })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-left text-sm group"
                  >
                    <div className="h-2 w-2 rounded-full bg-purple-400"></div>
                    <span className="text-slate-700 group-hover:text-slate-900 font-medium truncate">
                      {calc.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Availabilities Section */}
          <div>
            <button
              onClick={() => toggleSection('availabilities')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left group"
            >
              {expandedSections.availabilities ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="font-semibold text-slate-700 text-sm flex-1">
                Availabilities
              </span>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                {parsedData.availabilities.length}
              </span>
            </button>

            {expandedSections.availabilities && (
              <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                {parsedData.availabilities.map((avail) => (
                  <button
                    key={avail.uniqueId}
                    onClick={() => onSelectItem({ type: 'availability', data: avail })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-left text-sm group"
                  >
                    <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                    <span className="text-slate-700 group-hover:text-slate-900 font-medium truncate">
                      {avail.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Layouts Section */}
          <div>
            <button
              onClick={() => toggleSection('layouts')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left group"
            >
              {expandedSections.layouts ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              <LayoutIcon className="h-4 w-4 text-slate-600" />
              <span className="font-semibold text-slate-700 text-sm flex-1">
                Layouts
              </span>
              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">
                {parsedData.layouts.length}
              </span>
            </button>

            {expandedSections.layouts && (
              <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                {parsedData.layouts.map((layout) => (
                  <button
                    key={layout.uniqueId}
                    onClick={() => onSelectItem({ type: 'layout', data: layout })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-left text-sm group"
                  >
                    <div className="h-2 w-2 rounded-full bg-slate-400"></div>
                    <span className="text-slate-700 group-hover:text-slate-900 font-medium truncate">
                      {layout['current.name'] || 'Layout'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      </ScrollArea>
    </div>
  );
}