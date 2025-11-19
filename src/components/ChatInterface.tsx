import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { AnalysisData } from "@/pages/Index";

interface ChatInterfaceProps {
  onAnalysisComplete: (data: AnalysisData) => void;
  setIsLoading: (loading: boolean) => void;
  uploadedFile: File | null;
}

export const ChatInterface = ({
  onAnalysisComplete,
  setIsLoading,
  uploadedFile,
}: ChatInterfaceProps) => {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsProcessing(true);
    setIsLoading(true);

    try {
      // Convert file to base64 if exists
      let fileData = null;
      if (uploadedFile) {
        const reader = new FileReader();
        fileData = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(uploadedFile);
        });
      }

      const { data, error } = await supabase.functions.invoke("analyze-real-estate", {
        body: {
          query,
          fileData,
        },
      });

      if (error) throw error;

      if (data.error) {
        if (data.error.includes("Rate limits")) {
          toast({
            title: "Rate limit exceeded",
            description: "Please try again in a moment",
            variant: "destructive",
          });
        } else if (data.error.includes("Payment required")) {
          toast({
            title: "Credits needed",
            description: "Please add credits to continue using AI features",
            variant: "destructive",
          });
        } else {
          throw new Error(data.error);
        }
        setIsLoading(false);
        setIsProcessing(false);
        return;
      }

      onAnalysisComplete(data);
      setQuery("");
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis failed",
        description: "Please try again or check your query",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about a locality or compare areas..."
          disabled={isProcessing}
          className="flex-1"
        />
        <Button
          type="submit"
          disabled={isProcessing || !query.trim()}
          size="icon"
          className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          {isProcessing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </form>
  );
};
