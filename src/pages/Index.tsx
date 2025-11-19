import { useState } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { AnalysisResults } from "@/components/AnalysisResults";
import { FileUpload } from "@/components/FileUpload";
import { Building2, TrendingUp } from "lucide-react";

export type AnalysisData = {
  summary: string;
  chartData: Array<{ year: number; price: number; demand: number }>;
  tableData: Array<Record<string, any>>;
};

const Index = () => {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-secondary">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Real Estate Analyzer</h1>
              <p className="text-sm text-muted-foreground">AI-powered property insights & trends</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Left Column - Chat & Upload */}
          <div className="space-y-6">
            <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden">
              <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-secondary/5">
                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Query Assistant
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Ask about localities, compare areas, or analyze trends
                </p>
              </div>
              <div className="p-6">
                <FileUpload onFileUpload={setUploadedFile} />
                <div className="mt-4">
                  <ChatInterface
                    onAnalysisComplete={setAnalysisData}
                    setIsLoading={setIsLoading}
                    uploadedFile={uploadedFile}
                  />
                </div>
              </div>
            </div>

            {/* Sample Queries */}
            <div className="bg-card/50 rounded-xl p-6 border border-border/30">
              <h3 className="font-semibold text-foreground mb-3">Try these queries:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>"Give me analysis of Wakad"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>"Compare Ambegaon Budruk and Aundh demand trends"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>"Show price growth for Akurdi over the last 3 years"</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column - Results */}
          <div>
            <AnalysisResults data={analysisData} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
