import { useState } from 'react';
import { parseExportFile } from './utils/parser';
import { 
  Upload, 
  FileCode, 
  Database, 
  Zap, 
  Calculator, 
  Layers,
  CheckCircle2,
  RotateCcw,
  Search,
  Network,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft
} from 'lucide-react';
import LeftSidebar from './components/Layout/LeftSidebar';
import EntityDetail from './components/DetailViews/EntityDetail';
import RuleDetail from './components/DetailViews/RuleDetail';
import CalculationDetail from './components/DetailViews/CalculationDetail';
import GlobalSearch from './components/Search/GlobalSearch';
import { Badge } from '@/components/ui/badge';

function App() {
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const parsed = parseExportFile(content);
        setParsedData(parsed);
        setSelectedItem(null);
        console.log('Parsed successfully:', parsed);
      } catch (err) {
        setError(err.message);
        console.error('Parse error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    console.log('Selected:', item);
  };

  const renderDetailView = () => {
    if (!selectedItem) return null;

    switch (selectedItem.type) {
      case 'entity':
        return <EntityDetail entity={selectedItem.data} parsedData={parsedData} />;
      case 'rule':
        return <RuleDetail rule={selectedItem.data} parsedData={parsedData} />;
      case 'calculation':
        return <CalculationDetail calculation={selectedItem.data} parsedData={parsedData} />;
      case 'availability':
        return (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200/60 p-8">
            <h3 className="text-2xl font-bold mb-4">{selectedItem.data.name}</h3>
            <Badge>AVAILABILITY</Badge>
            <pre className="mt-4 bg-slate-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(selectedItem.data, null, 2)}
            </pre>
          </div>
        );
      case 'layout':
        return (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200/60 p-8">
            <h3 className="text-2xl font-bold mb-4">{selectedItem.data['current.name']}</h3>
            <Badge>LAYOUT</Badge>
            <pre className="mt-4 bg-slate-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(selectedItem.data, null, 2)}
            </pre>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-50 shadow-sm">
  <div className="px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-3">
      {parsedData && (
        <button
          onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          title={leftSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {leftSidebarOpen ? (
            <PanelLeftClose className="h-5 w-5 text-slate-600" />
          ) : (
            <PanelLeftOpen className="h-5 w-5 text-slate-600" />
          )}
        </button>
      )}
      
      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
        <Database className="h-6 w-6 text-white" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">SubProduct Explorer</h1>
        <p className="text-xs text-slate-500 font-medium">Boomer Configuration Analysis Tool</p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      {/* ADD GLOBAL SEARCH HERE */}
      {parsedData && (
        <GlobalSearch 
          parsedData={parsedData} 
          onSelectItem={handleSelectItem}
        />
      )}
      
      {parsedData && (
        <button 
          onClick={() => {
            setParsedData(null);
            setSelectedItem(null);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 shadow-sm font-medium"
        >
          <RotateCcw className="h-4 w-4" />
          Upload New File
        </button>
      )}
    </div>
  </div>
</header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {parsedData ? (
          <>
            {/* Left Sidebar */}
            <LeftSidebar 
              parsedData={parsedData} 
              isOpen={leftSidebarOpen}
              onSelectItem={handleSelectItem}
            />

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
              <div className="p-8">
                {!selectedItem ? (
                  /* Dashboard View */
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900 mb-1 tracking-tight">
                        {parsedData.subProduct.name}
                      </h2>
                      <p className="text-slate-500 font-medium">
                        {parsedData.subProduct.dictionaryKey}
                      </p>
                    </div>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {/* Attributes Card */}
                      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-blue-100 text-sm font-semibold uppercase tracking-wide">Attributes</span>
                          <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Database className="h-5 w-5 text-white" strokeWidth={2} />
                          </div>
                        </div>
                        <p className="text-4xl font-bold mb-1">
                          {Object.keys(parsedData._indexes.attributesByKey).length}
                        </p>
                        <p className="text-blue-100 text-sm">Total fields tracked</p>
                      </div>

                      {/* Rules Card */}
                      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg p-6 text-white hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-orange-100 text-sm font-semibold uppercase tracking-wide">Rules</span>
                          <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Zap className="h-5 w-5 text-white" strokeWidth={2} />
                          </div>
                        </div>
                        <p className="text-4xl font-bold mb-1">
                          {parsedData.rules.length}
                        </p>
                        <p className="text-orange-100 text-sm">Business logic rules</p>
                      </div>

                      {/* Calculations Card */}
                      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-purple-100 text-sm font-semibold uppercase tracking-wide">Calculations</span>
                          <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Calculator className="h-5 w-5 text-white" strokeWidth={2} />
                          </div>
                        </div>
                        <p className="text-4xl font-bold mb-1">
                          {parsedData.calculations.length}
                        </p>
                        <p className="text-purple-100 text-sm">Formula computations</p>
                      </div>

                      {/* Entities Card */}
                      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white hover:shadow-xl transition-all duration-200 hover:-translate-y-1 cursor-pointer">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-green-100 text-sm font-semibold uppercase tracking-wide">Entities</span>
                          <div className="h-10 w-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Layers className="h-5 w-5 text-white" strokeWidth={2} />
                          </div>
                        </div>
                        <p className="text-4xl font-bold mb-1">
                          {parsedData.riskEntities.length}
                        </p>
                        <p className="text-green-100 text-sm">Risk entity models</p>
                      </div>
                    </div>

                    {/* Details Card */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200/60 p-8">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="h-6 w-6 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Configuration Loaded Successfully</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">SubProduct Name</p>
                          <p className="text-slate-900 font-medium">{parsedData.subProduct.name}</p>
                        </div>
                        
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Dictionary Key</p>
                          <p className="text-slate-900 font-mono text-sm">{parsedData.subProduct.dictionaryKey}</p>
                        </div>
                        
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Reference</p>
                          <p className="text-slate-900 font-mono text-sm">{parsedData.subProduct.reference}</p>
                        </div>
                        
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Revision Number</p>
                          <p className="text-slate-900 font-medium">{parsedData.subProduct.revisionNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Detail View - for selected item */
                  <div>
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm mb-6 hover:gap-3 transition-all"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back to Dashboard
                    </button>
                    {renderDetailView()}
                  </div>
                )}
              </div>
            </main>
          </>
        ) : (
          /* Upload Screen */
          <main className="flex-1 flex items-center justify-center p-8">
            <div className="max-w-3xl w-full">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/60 p-10 text-center">
                <div className="mb-8">
                  <div className="h-24 w-24 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
                    <FileCode className="h-12 w-12 text-white" strokeWidth={1.5} />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                    Upload Boomer Export File
                  </h2>
                  <p className="text-slate-600 text-lg max-w-xl mx-auto">
                    Select a <span className="font-semibold text-slate-700">.export</span> file to analyze its configuration, attributes, rules, and relationships
                  </p>
                </div>

                <label className="block">
                  <input
                    type="file"
                    accept=".export,*"
                    onChange={handleFileUpload}
                    disabled={isLoading}
                    className="hidden"
                    id="file-upload"
                  />
                  <div className="cursor-pointer inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-5 w-5" />
                        <span>Choose File to Upload</span>
                      </>
                    )}
                  </div>
                </label>

                {error && (
                  <div className="mt-8 p-5 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-red-800 font-semibold mb-1 flex items-center gap-2 justify-center">
                      <span className="text-xl">⚠️</span>
                      Parse Error
                    </p>
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 shadow-md">
                    <Search className="h-6 w-6 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2 text-lg">Explore Relationships</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Discover which rules and calculations reference each attribute instantly</p>
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 shadow-md">
                    <Network className="h-6 w-6 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2 text-lg">Visual Dependency Graph</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Interactive visualization of attribute and rule dependencies</p>
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-slate-200/60 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 shadow-md">
                    <FileText className="h-6 w-6 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2 text-lg">Export & Share</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Download your analysis as JSON or CSV to share with stakeholders</p>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;