import { useState, useEffect, useRef } from 'react';
import { Search, X, Database, Zap, Calculator, FileText, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function GlobalSearch({ parsedData, onSelectItem }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState({
    attributes: [],
    rules: [],
    calculations: [],
    availabilities: [],
    entities: []
  });
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  // Close search on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Search function
  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults({ attributes: [], rules: [], calculations: [], availabilities: [], entities: [] });
      return;
    }

    const query = searchQuery.toLowerCase();
    const newResults = {
      attributes: [],
      rules: [],
      calculations: [],
      availabilities: [],
      entities: []
    };

    // Search attributes
    Object.values(parsedData._indexes.attributesByKey).forEach(attr => {
      const matchesName = attr.defaultDescription?.toLowerCase().includes(query);
      const matchesKey = attr.dictionaryKey?.toLowerCase().includes(query);
      const matchesReference = attr.reference?.toLowerCase().includes(query);
      
      if (matchesName || matchesKey || matchesReference) {
        newResults.attributes.push(attr);
      }
    });

    // Search rules
    parsedData.rules.forEach(rule => {
      const matchesName = rule.name?.toLowerCase().includes(query);
      const matchesKey = rule.dictionaryKey?.toLowerCase().includes(query);
      const matchesDescription = rule.description?.toLowerCase().includes(query);
      
      if (matchesName || matchesKey || matchesDescription) {
        newResults.rules.push(rule);
      }
    });

    // Search calculations
    parsedData.calculations.forEach(calc => {
      const matchesName = calc.name?.toLowerCase().includes(query);
      const matchesKey = calc.dictionaryKey?.toLowerCase().includes(query);
      const matchesDescription = calc.description?.toLowerCase().includes(query);
      
      if (matchesName || matchesKey || matchesDescription) {
        newResults.calculations.push(calc);
      }
    });

    // Search entities
    parsedData.riskEntities.forEach(entity => {
      const matchesName = entity.name?.toLowerCase().includes(query);
      const matchesKey = entity.dictionaryKey?.toLowerCase().includes(query);
      
      if (matchesName || matchesKey) {
        newResults.entities.push(entity);
      }
    });

    // Search availabilities
    parsedData.availabilities.forEach(avail => {
      const matchesName = avail.name?.toLowerCase().includes(query);
      
      if (matchesName) {
        newResults.availabilities.push(avail);
      }
    });

    // Limit results
    newResults.attributes = newResults.attributes.slice(0, 5);
    newResults.rules = newResults.rules.slice(0, 5);
    newResults.calculations = newResults.calculations.slice(0, 5);
    newResults.entities = newResults.entities.slice(0, 5);
    newResults.availabilities = newResults.availabilities.slice(0, 5);

    setResults(newResults);
  }, [searchQuery, parsedData]);

  const handleSelectResult = (type, data) => {
    onSelectItem({ type, data });
    setIsOpen(false);
    setSearchQuery('');
  };

  const totalResults = 
    results.attributes.length +
    results.rules.length +
    results.calculations.length +
    results.entities.length +
    results.availabilities.length;

  return (
    <div ref={searchRef} className="relative">
      {/* Search Button/Input */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 shadow-sm"
        >
          <Search className="h-4 w-4 text-slate-400" />
          <span className="text-sm text-slate-500">Search...</span>
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono bg-slate-100 text-slate-600 rounded border border-slate-200">
            ⌘K
          </kbd>
        </button>

        {/* Search Modal/Dropdown */}
        {isOpen && (
          <div className="absolute top-full mt-2 right-0 w-[600px] bg-white rounded-xl shadow-2xl border border-slate-200 z-50 max-h-[600px] flex flex-col">
            {/* Search Input */}
            <div className="p-4 border-b border-slate-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search attributes, rules, calculations..."
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="overflow-y-auto flex-1 p-2">
              {!searchQuery.trim() ? (
                <div className="text-center py-12 text-slate-500">
                  <Search className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-medium">Start typing to search</p>
                  <p className="text-xs mt-1">Search by name, dictionary key, or reference</p>
                </div>
              ) : totalResults === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <p className="text-sm font-medium">No results found</p>
                  <p className="text-xs mt-1">Try a different search term</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Attributes */}
                  {results.attributes.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <Database className="h-3 w-3" />
                        Attributes ({results.attributes.length})
                      </div>
                      <div className="space-y-1">
                        {results.attributes.map((attr) => {
                          const usage = parsedData._crossRefs.attributeUsage[attr.dictionaryKey];
                          const totalUsage = usage ? usage.rules.length + usage.calculations.length + usage.availabilities.length : 0;
                          
                          return (
                            <button
                              key={attr.uniqueId}
                              onClick={() => handleSelectResult('attribute', attr)}
                              className="w-full flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors text-left group"
                            >
                              <div className="mt-1 h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                                <Database className="h-4 w-4 text-blue-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-slate-900 group-hover:text-blue-600 truncate">
                                  {attr.defaultDescription}
                                </p>
                                <p className="text-xs text-slate-500 font-mono truncate">{attr.dictionaryKey}</p>
                                <div className="flex gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">{attr.typeCode}</Badge>
                                  {totalUsage > 0 && (
                                    <Badge variant="secondary" className="text-xs">
                                      {totalUsage} reference{totalUsage !== 1 ? 's' : ''}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Rules */}
                  {results.rules.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <Zap className="h-3 w-3" />
                        Rules ({results.rules.length})
                      </div>
                      <div className="space-y-1">
                        {results.rules.map((rule) => (
                          <button
                            key={rule.uniqueId}
                            onClick={() => handleSelectResult('rule', rule)}
                            className="w-full flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-amber-50 transition-colors text-left group"
                          >
                            <div className="mt-1 h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                              <Zap className="h-4 w-4 text-amber-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 group-hover:text-amber-600 truncate">
                                {rule.name}
                              </p>
                              <p className="text-xs text-slate-500 font-mono truncate">{rule.dictionaryKey}</p>
                              <div className="flex gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">{rule.result}</Badge>
                                <Badge variant="secondary" className="text-xs">{rule.executionLevel}</Badge>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Calculations */}
                  {results.calculations.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <Calculator className="h-3 w-3" />
                        Calculations ({results.calculations.length})
                      </div>
                      <div className="space-y-1">
                        {results.calculations.map((calc) => (
                          <button
                            key={calc.uniqueId}
                            onClick={() => handleSelectResult('calculation', calc)}
                            className="w-full flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-purple-50 transition-colors text-left group"
                          >
                            <div className="mt-1 h-8 w-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                              <Calculator className="h-4 w-4 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 group-hover:text-purple-600 truncate">
                                {calc.name}
                              </p>
                              <p className="text-xs text-slate-500 font-mono truncate">{calc.dictionaryKey}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Entities */}
                  {results.entities.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <Layers className="h-3 w-3" />
                        Entities ({results.entities.length})
                      </div>
                      <div className="space-y-1">
                        {results.entities.map((entity) => (
                          <button
                            key={entity.uniqueId}
                            onClick={() => handleSelectResult('entity', entity)}
                            className="w-full flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-green-50 transition-colors text-left group"
                          >
                            <div className="mt-1 h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                              <Layers className="h-4 w-4 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 group-hover:text-green-600 truncate">
                                {entity.name}
                              </p>
                              <p className="text-xs text-slate-500 font-mono truncate">{entity.dictionaryKey}</p>
                              <Badge variant="secondary" className="text-xs mt-1">
                                {entity.attributeModels?.length || 0} attributes
                              </Badge>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Availabilities */}
                  {results.availabilities.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                        <FileText className="h-3 w-3" />
                        Availabilities ({results.availabilities.length})
                      </div>
                      <div className="space-y-1">
                        {results.availabilities.map((avail) => (
                          <button
                            key={avail.uniqueId}
                            onClick={() => handleSelectResult('availability', avail)}
                            className="w-full flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors text-left group"
                          >
                            <div className="mt-1 h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <FileText className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 group-hover:text-blue-600 truncate">
                                {avail.name}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 rounded-b-xl">
              <p className="text-xs text-slate-500 text-center">
                Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-xs font-mono">ESC</kbd> to close
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}