import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TatImageScore, TatSummaryReport as TatSummaryReportType, InsertTatSummaryReport } from "@shared/schema";

interface TATSummaryReportProps {
  submissionId: string;
}

export default function TATSummaryReport({ submissionId }: TATSummaryReportProps) {
  const { toast } = useToast();
  const [clinicalSummary, setClinicalSummary] = useState("");
  const [recommendations, setRecommendations] = useState("");

  const { data: scores = [], isLoading: loadingScores } = useQuery<TatImageScore[]>({
    queryKey: ["/api/tat-image-scores", submissionId],
  });

  const { data: existingReport, isLoading: loadingReport } = useQuery<TatSummaryReportType>({
    queryKey: ["/api/tat-summary-report", submissionId],
  });

  useEffect(() => {
    if (existingReport) {
      setClinicalSummary(existingReport.clinicalSummary || "");
      setRecommendations(existingReport.recommendations || "");
    }
  }, [existingReport]);

  const generateReportMutation = useMutation({
    mutationFn: async (reportData: InsertTatSummaryReport) => {
      if (existingReport) {
        return await apiRequest("PATCH", `/api/tat-summary-reports/${existingReport.id}`, reportData);
      } else {
        return await apiRequest("POST", "/api/tat-summary-reports", reportData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tat-summary-report", submissionId] });
      toast({
        title: "Success",
        description: "Summary report saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save summary report",
        variant: "destructive",
      });
    },
  });

  const finalizeMutation = useMutation({
    mutationFn: async () => {
      if (!existingReport) return;
      return await apiRequest("PATCH", `/api/tat-summary-reports/${existingReport.id}`, {
        isFinal: true,
        finalizedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tat-summary-report", submissionId] });
      queryClient.invalidateQueries({ queryKey: ["/api/tat-submissions"] });
      toast({
        title: "Success",
        description: "Report finalized successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to finalize report",
        variant: "destructive",
      });
    },
  });

  const calculateAggregates = () => {
    if (scores.length === 0) {
      return {
        totalThemes: 0,
        themeBreakdown: {},
        primaryMotive: null,
        primaryAffect: null,
        primaryConflict: null,
        primaryDefense: null,
        primaryInterpersonal: null,
        primaryOutcome: null,
        avgLengthFluency: 0,
        avgPerspectiveTaking: 0,
        avgReparativeCapacity: 0,
        avgCoherence: 0,
      };
    }

    const themeKeys = [
      'themeAchievement',
      'themeAttachment',
      'themeSeparation',
      'themeAggression',
      'themeGuilt',
      'themeCaregiving',
      'themeControl',
      'themeLoss',
      'themeRomantic',
      'themeEscape',
      'themeSelfCriticism',
      'themeHope',
    ];

    const themeBreakdown: Record<string, number> = {};
    let totalThemes = 0;

    themeKeys.forEach(key => {
      const count = scores.filter(s => s[key as keyof TatImageScore] === true).length;
      if (count > 0) {
        themeBreakdown[key] = count;
        totalThemes += count;
      }
    });

    const getMode = (arr: (string | null)[]) => {
      const filtered = arr.filter(x => x !== null) as string[];
      if (filtered.length === 0) return null;
      const counts = filtered.reduce((acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    };

    const primaryMotive = getMode(scores.map(s => s.motiveType));
    const primaryAffect = getMode(scores.map(s => s.affectType));
    const primaryConflict = getMode(scores.map(s => s.conflictCategory));
    const primaryDefense = getMode(scores.map(s => s.defenseType));
    const primaryInterpersonal = getMode(scores.map(s => s.interpersonalType));
    const primaryOutcome = getMode(scores.map(s => s.outcomeType));

    const avgLengthFluency = Math.round(
      scores.reduce((sum, s) => sum + s.narrativeLengthFluency, 0) / scores.length
    );
    const avgPerspectiveTaking = Math.round(
      scores.reduce((sum, s) => sum + s.narrativePerspectiveTaking, 0) / scores.length
    );
    const avgReparativeCapacity = Math.round(
      scores.reduce((sum, s) => sum + s.narrativeReparativeCapacity, 0) / scores.length
    );
    const avgCoherence = Math.round(
      scores.reduce((sum, s) => sum + s.narrativeCoherence, 0) / scores.length
    );

    return {
      totalThemes,
      themeBreakdown,
      primaryMotive,
      primaryAffect,
      primaryConflict,
      primaryDefense,
      primaryInterpersonal,
      primaryOutcome,
      avgLengthFluency,
      avgPerspectiveTaking,
      avgReparativeCapacity,
      avgCoherence,
    };
  };

  const handleSaveReport = () => {
    const aggregates = calculateAggregates();

    const reportData: InsertTatSummaryReport = {
      submissionId,
      totalThemes: aggregates.totalThemes,
      themeBreakdown: JSON.stringify(aggregates.themeBreakdown),
      primaryMotive: aggregates.primaryMotive,
      primaryAffect: aggregates.primaryAffect,
      primaryConflict: aggregates.primaryConflict,
      primaryDefense: aggregates.primaryDefense,
      primaryInterpersonal: aggregates.primaryInterpersonal,
      primaryOutcome: aggregates.primaryOutcome,
      avgLengthFluency: aggregates.avgLengthFluency,
      avgPerspectiveTaking: aggregates.avgPerspectiveTaking,
      avgReparativeCapacity: aggregates.avgReparativeCapacity,
      avgCoherence: aggregates.avgCoherence,
      clinicalSummary,
      recommendations,
    };

    generateReportMutation.mutate(reportData);
  };

  if (loadingScores || loadingReport) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (scores.length === 0) {
    return <p className="text-sm text-muted-foreground">No scores available yet</p>;
  }

  const aggregates = calculateAggregates();
  const themeLabels: Record<string, string> = {
    themeAchievement: 'Achievement/Ambition',
    themeAttachment: 'Attachment/Longing',
    themeSeparation: 'Separation/Abandonment',
    themeAggression: 'Aggression/Hostility',
    themeGuilt: 'Guilt/Shame',
    themeCaregiving: 'Caregiving/Helping',
    themeControl: 'Control vs. Helplessness',
    themeLoss: 'Loss/Bereavement',
    themeRomantic: 'Romantic/Sexual Theme',
    themeEscape: 'Escape/Avoidance',
    themeSelfCriticism: 'Self-criticism/Low Self-worth',
    themeHope: 'Hope/Positive Resolution',
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-serif">TAT Summary Report</CardTitle>
              <CardDescription>
                Aggregate analysis across all {scores.length} scored responses
              </CardDescription>
            </div>
            {existingReport?.isFinal && (
              <Badge variant="default" data-testid="badge-finalized">Finalized</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Content Themes Summary</h3>
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium">Total Themes Identified:</span>
                <Badge variant="secondary" data-testid="text-total-themes">{aggregates.totalThemes}</Badge>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {Object.entries(aggregates.themeBreakdown).map(([key, count]) => (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span>{themeLabels[key]}</span>
                    <Badge variant="outline" data-testid={`text-theme-${key}`}>{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4">Dominant Patterns</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Motive:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-motive">
                  {aggregates.primaryMotive || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Affect:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-affect">
                  {aggregates.primaryAffect || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Conflict:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-conflict">
                  {aggregates.primaryConflict || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Defense:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-defense">
                  {aggregates.primaryDefense || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Interpersonal Style:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-interpersonal">
                  {aggregates.primaryInterpersonal || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Primary Outcome:</span>
                <p className="mt-2 text-lg capitalize" data-testid="text-primary-outcome">
                  {aggregates.primaryOutcome || "N/A"}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4">Average Narrative Structure Scores</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Length/Fluency:</span>
                <Badge variant="secondary" data-testid="text-avg-length">{aggregates.avgLengthFluency}/3</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Perspective Taking:</span>
                <Badge variant="secondary" data-testid="text-avg-perspective">{aggregates.avgPerspectiveTaking}/3</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Reparative Capacity:</span>
                <Badge variant="secondary" data-testid="text-avg-reparative">{aggregates.avgReparativeCapacity}/3</Badge>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Coherence/Flow:</span>
                <Badge variant="secondary" data-testid="text-avg-coherence">{aggregates.avgCoherence}/3</Badge>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <Label htmlFor="clinical-summary">Clinical Summary</Label>
              <Textarea
                id="clinical-summary"
                placeholder="Enter clinical summary and interpretation of the TAT results..."
                value={clinicalSummary}
                onChange={(e) => setClinicalSummary(e.target.value)}
                className="mt-2 min-h-32"
                disabled={existingReport?.isFinal}
                data-testid="textarea-clinical-summary"
              />
            </div>

            <div>
              <Label htmlFor="recommendations">Recommendations</Label>
              <Textarea
                id="recommendations"
                placeholder="Enter clinical recommendations based on the assessment..."
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                className="mt-2 min-h-32"
                disabled={existingReport?.isFinal}
                data-testid="textarea-recommendations"
              />
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={() => toast({ title: "Export", description: "Export functionality coming soon" })}
              data-testid="button-export"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>

            <div className="flex gap-2">
              {!existingReport?.isFinal && (
                <>
                  <Button
                    onClick={handleSaveReport}
                    disabled={generateReportMutation.isPending}
                    variant="outline"
                    data-testid="button-save-report"
                  >
                    {generateReportMutation.isPending ? "Saving..." : "Save Draft"}
                  </Button>
                  <Button
                    onClick={() => {
                      handleSaveReport();
                      setTimeout(() => finalizeMutation.mutate(), 500);
                    }}
                    disabled={generateReportMutation.isPending || finalizeMutation.isPending}
                    data-testid="button-finalize-report"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {finalizeMutation.isPending ? "Finalizing..." : "Finalize Report"}
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
