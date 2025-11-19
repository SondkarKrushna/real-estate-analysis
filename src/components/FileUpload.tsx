import { Upload, FileSpreadsheet, X } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onFileUpload: (file: File | null) => void;
}

export const FileUpload = ({ onFileUpload }: FileUploadProps) => {
  const { toast } = useToast();
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.match(/\.(xlsx|xls)$/)) {
        toast({
          title: "Invalid file type",
          description: "Please upload an Excel file (.xlsx or .xls)",
          variant: "destructive",
        });
        return;
      }
      onFileUpload(file);
      toast({
        title: "File uploaded",
        description: file.name,
      });
    }
  };

  return (
    <div className="space-y-3">
      <label
        htmlFor="file-upload"
        className="flex items-center justify-center gap-2 px-4 py-3 bg-muted hover:bg-muted/80 rounded-lg cursor-pointer transition-colors border-2 border-dashed border-border hover:border-primary/50 group"
      >
        <Upload className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
        <span className="text-sm font-medium text-foreground">Upload Excel Data</span>
        <input
          id="file-upload"
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
      <p className="text-xs text-muted-foreground text-center">
        Upload your real estate data or use sample data
      </p>
    </div>
  );
};
