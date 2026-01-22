import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Copy,
  Check,
  FileJson,
  Sparkles,
  AlignLeft,
} from "lucide-react";
import { sampleInput } from "@/lib/sampleInput";
import { apiRequest } from "@/lib/queryClient";
import type {
  FabricProposalOutput,
  GenerateResponse,
  GenerateError,
} from "@shared/schema";

const STORAGE_KEY = "fabric-proposal-state";

interface StoredState {
  input: string;
  output: GenerateResponse | null;
}

function loadStoredState(): StoredState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {}
  return { input: "", output: null };
}

function saveState(state: StoredState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export default function Home() {
  const { toast } = useToast();
  const [inputJson, setInputJson] = useState("");
  const [output, setOutput] = useState<GenerateResponse | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadStoredState();
    if (stored.input) {
      setInputJson(stored.input);
    }
    if (stored.output) {
      setOutput(stored.output);
    }
  }, []);

  useEffect(() => {
    saveState({ input: inputJson, output });
  }, [inputJson, output]);

  const generateMutation = useMutation({
    mutationFn: async (jsonInput: string) => {
      const parsed = JSON.parse(jsonInput);
      const response = await apiRequest("POST", "/api/generate", parsed);
      return (await response.json()) as GenerateResponse;
    },
    onSuccess: (data) => {
      setOutput(data);
      setInputError(null);
      toast({
        title: data.cached ? "Retrieved from cache" : "Proposal generated",
        description: data.cached
          ? "Using cached result for this input."
          : "Your fabric proposal has been generated successfully.",
      });
    },
    onError: (error: Error) => {
      let message = error.message;
      try {
        const parsed = JSON.parse(error.message);
        if (parsed.error) {
          message = parsed.error;
          if (parsed.details) {
            message += `: ${parsed.details}`;
          }
        }
      } catch {}
      setInputError(message);
      toast({
        title: "Generation failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleFormatJson = useCallback(() => {
    try {
      const parsed = JSON.parse(inputJson);
      setInputJson(JSON.stringify(parsed, null, 2));
      setInputError(null);
    } catch (e) {
      setInputError("Invalid JSON: Unable to parse");
    }
  }, [inputJson]);

  const handleLoadSample = useCallback(() => {
    setInputJson(JSON.stringify(sampleInput, null, 2));
    setInputError(null);
  }, []);

  const handleGenerate = useCallback(() => {
    if (!inputJson.trim()) {
      setInputError("Please enter JSON input");
      return;
    }
    try {
      JSON.parse(inputJson);
      setInputError(null);
      generateMutation.mutate(inputJson);
    } catch {
      setInputError("Invalid JSON: Unable to parse");
    }
  }, [inputJson, generateMutation]);

  const handleCopyText = useCallback(async () => {
    if (!output?.rendered_text) return;
    await navigator.clipboard.writeText(output.rendered_text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  }, [output]);

  const handleCopyJson = useCallback(async () => {
    if (!output?.structured_output) return;
    await navigator.clipboard.writeText(
      JSON.stringify(output.structured_output, null, 2),
    );
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  }, [output]);

  const isLoading = generateMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  Fabric Proposal Assistant
                </h1>
                <p className="text-xs text-muted-foreground">
                  Internal sales tool
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1800px] mx-auto px-4 md:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Card className="overflow-hidden">
              <div className="p-4 border-b bg-card">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileJson className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">JSON Input</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleFormatJson}
                      disabled={isLoading || !inputJson.trim()}
                      data-testid="button-format-json"
                    >
                      Format JSON
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLoadSample}
                      disabled={isLoading}
                      data-testid="button-load-sample"
                    >
                      Load Sample
                    </Button>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <textarea
                  value={inputJson}
                  onChange={(e) => {
                    setInputJson(e.target.value);
                    setInputError(null);
                  }}
                  placeholder='Paste your JSON here or click "Load Sample" to get started...'
                  className="w-full min-h-[500px] p-4 font-mono text-sm bg-muted/30 border rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  disabled={isLoading}
                  spellCheck={false}
                  data-testid="input-json-editor"
                />
                {inputError && (
                  <div
                    className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive"
                    data-testid="text-input-error"
                  >
                    {inputError}
                  </div>
                )}
                <Button
                  className="w-full mt-4"
                  size="lg"
                  onClick={handleGenerate}
                  disabled={isLoading || !inputJson.trim()}
                  data-testid="button-generate"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Proposal
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>

          <div>
            <Card className="overflow-hidden">
              <Tabs defaultValue="text" className="w-full">
                <div className="border-b bg-card">
                  <div className="flex items-center justify-between px-4">
                    <TabsList className="h-12 bg-transparent border-0 p-0">
                      <TabsTrigger
                        value="text"
                        className="data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4"
                        data-testid="tab-text-output"
                      >
                        <AlignLeft className="h-4 w-4 mr-2" />
                        Text Output
                      </TabsTrigger>
                      <TabsTrigger
                        value="json"
                        className="data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4"
                        data-testid="tab-structured-json"
                      >
                        <FileJson className="h-4 w-4 mr-2" />
                        Structured JSON
                      </TabsTrigger>
                    </TabsList>
                  </div>
                </div>

                <TabsContent value="text" className="m-0">
                  <div className="relative">
                    {output?.rendered_text && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyText}
                        className="absolute top-4 right-4 z-10"
                        data-testid="button-copy-text"
                      >
                        {copiedText ? (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" />
                            Copy All
                          </>
                        )}
                      </Button>
                    )}
                    <div className="p-4 min-h-[500px]">
                      {output?.rendered_text ? (
                        <div
                          className="prose prose-sm dark:prose-invert max-w-none"
                          data-testid="text-rendered-output"
                        >
                          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed bg-transparent p-0 m-0">
                            {output.rendered_text}
                          </pre>
                        </div>
                      ) : (
                        <div
                          className="flex flex-col items-center justify-center h-[400px] text-muted-foreground"
                          data-testid="text-empty-state"
                        >
                          <AlignLeft className="h-12 w-12 mb-4 opacity-30" />
                          <p className="text-sm">
                            Generated text output will appear here
                          </p>
                          <p className="text-xs mt-1">
                            Enter JSON input and click Generate
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="json" className="m-0">
                  <div className="relative">
                    {output?.structured_output && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyJson}
                        className="absolute top-4 right-4 z-10"
                        data-testid="button-copy-json"
                      >
                        {copiedJson ? (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" />
                            Copy JSON
                          </>
                        )}
                      </Button>
                    )}
                    <div className="p-4 min-h-[500px]">
                      {output?.structured_output ? (
                        <pre
                          className="font-mono text-xs bg-muted/30 p-4 rounded-lg overflow-auto max-h-[600px]"
                          data-testid="text-json-output"
                        >
                          {JSON.stringify(output.structured_output, null, 2)}
                        </pre>
                      ) : (
                        <div
                          className="flex flex-col items-center justify-center h-[400px] text-muted-foreground"
                          data-testid="text-json-empty-state"
                        >
                          <FileJson className="h-12 w-12 mb-4 opacity-30" />
                          <p className="text-sm">
                            Structured JSON output will appear here
                          </p>
                          <p className="text-xs mt-1">
                            Enter JSON input and click Generate
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
