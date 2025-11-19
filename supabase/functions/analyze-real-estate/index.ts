import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import * as XLSX from "npm:xlsx@0.18.5";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query, fileData } = await req.json();
    
    if (!query) {
      return new Response(
        JSON.stringify({ error: "Query is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Processing query:", query);

    // Parse Excel file if provided
    let worksheetData: any[] = [];
    if (fileData) {
      try {
        // Remove data URL prefix if present
        const base64Data = fileData.includes("base64,") 
          ? fileData.split("base64,")[1] 
          : fileData;
        
        // Convert base64 to array buffer
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const workbook = XLSX.read(bytes, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        worksheetData = XLSX.utils.sheet_to_json(firstSheet);
        console.log("Parsed Excel data:", worksheetData.length, "rows");
      } catch (parseError) {
        console.error("Excel parsing error:", parseError);
        return new Response(
          JSON.stringify({ error: "Failed to parse Excel file" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else {
      // Use sample data if no file provided
      worksheetData = generateSampleData();
      console.log("Using sample data");
    }

    // Extract area names from query (simple keyword extraction)
    const queryLower = query.toLowerCase();
    const areas = worksheetData
      .map(row => row.Area || row.area || "")
      .filter((area, index, self) => area && self.indexOf(area) === index);
    
    const mentionedAreas = areas.filter(area => 
      queryLower.includes(area.toLowerCase())
    );

    console.log("Mentioned areas:", mentionedAreas);

    // Filter data based on mentioned areas
    let filteredData = worksheetData;
    if (mentionedAreas.length > 0) {
      filteredData = worksheetData.filter(row => 
        mentionedAreas.some(area => 
          (row.Area || row.area || "").toLowerCase() === area.toLowerCase()
        )
      );
    }

    // Generate chart data
    const chartData = generateChartData(filteredData);

    // Generate AI summary using Lovable AI
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "You are a real estate analyst. Provide concise, insightful summaries of real estate data trends. Focus on key metrics like price trends, demand patterns, and growth potential."
          },
          {
            role: "user",
            content: `Analyze this real estate query: "${query}"

Data summary:
- Areas analyzed: ${mentionedAreas.join(", ") || "Multiple areas"}
- Total records: ${filteredData.length}
- Price range: ${Math.min(...filteredData.map(d => d.Price || d.price || 0))} - ${Math.max(...filteredData.map(d => d.Price || d.price || 0))}
- Time period: ${Math.min(...filteredData.map(d => d.Year || d.year || 2020))} - ${Math.max(...filteredData.map(d => d.Year || d.year || 2024))}

Provide a brief 2-3 sentence analysis focusing on trends and insights.`
          }
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const summary = aiData.choices[0]?.message?.content || "Analysis complete.";

    console.log("Analysis complete");

    return new Response(
      JSON.stringify({
        summary,
        chartData,
        tableData: filteredData.slice(0, 50), // Limit to 50 rows
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateChartData(data: any[]) {
  const yearGroups: Record<number, { price: number[], demand: number[] }> = {};
  
  data.forEach(row => {
    const year = row.Year || row.year || 2023;
    const price = parseFloat(row.Price || row.price || 0);
    const demand = parseFloat(row.Demand || row.demand || 0);
    
    if (!yearGroups[year]) {
      yearGroups[year] = { price: [], demand: [] };
    }
    
    if (price > 0) yearGroups[year].price.push(price);
    if (demand > 0) yearGroups[year].demand.push(demand);
  });

  return Object.entries(yearGroups)
    .map(([year, values]) => ({
      year: parseInt(year),
      price: values.price.length > 0 
        ? Math.round(values.price.reduce((a, b) => a + b, 0) / values.price.length)
        : 0,
      demand: values.demand.length > 0
        ? Math.round(values.demand.reduce((a, b) => a + b, 0) / values.demand.length)
        : 0,
    }))
    .sort((a, b) => a.year - b.year);
}

function generateSampleData() {
  const areas = ["Wakad", "Aundh", "Akurdi", "Ambegaon Budruk", "Hinjewadi"];
  const data = [];
  
  for (let year = 2021; year <= 2024; year++) {
    for (const area of areas) {
      const basePrice = 4000 + Math.random() * 2000;
      const baseDemand = 60 + Math.random() * 30;
      
      data.push({
        Year: year,
        Area: area,
        Price: Math.round(basePrice * (1 + (year - 2021) * 0.1)),
        Demand: Math.round(baseDemand * (1 + (year - 2021) * 0.05)),
        Size: Math.round(800 + Math.random() * 400),
      });
    }
  }
  
  return data;
}
