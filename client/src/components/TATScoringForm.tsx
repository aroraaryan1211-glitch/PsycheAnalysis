import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ImageResponse, TestImage, TatImageScore, InsertTatImageScore } from "@shared/schema";
import TATSummaryReport from "./TATSummaryReport";

interface TATScoringFormProps {
  submissionId: string;
}

interface ScoreFormData {
  themeAchievement: boolean;
  themeAttachment: boolean;
  themeSeparation: boolean;
  themeAggression: boolean;
  themeGuilt: boolean;
  themeCaregiving: boolean;
  themeControl: boolean;
  themeLoss: boolean;
  themeRomantic: boolean;
  themeEscape: boolean;
  themeSelfCriticism: boolean;
  themeHope: boolean;
  dominantMotive: number;
  motiveType: string | null;
  affectTone: number;
  affectType: string | null;
  conflictType: number;
  conflictCategory: string | null;
  defenseMechanism: number;
  defenseType: string | null;
  interpersonalStyle: number;
  interpersonalType: string | null;
  outcomeExpectancy: number;
  outcomeType: string | null;
  narrativeLengthFluency: number;
  narrativePerspectiveTaking: number;
  narrativeReparativeCapacity: number;
  narrativeCoherence: number;
}

const DEFAULT_FORM_DATA: ScoreFormData = {
  themeAchievement: false,
  themeAttachment: false,
  themeSeparation: false,
  themeAggression: false,
  themeGuilt: false,
  themeCaregiving: false,
  themeControl: false,
  themeLoss: false,
  themeRomantic: false,
  themeEscape: false,
  themeSelfCriticism: false,
  themeHope: false,
  dominantMotive: 0,
  motiveType: null,
  affectTone: 0,
  affectType: null,
  conflictType: 0,
  conflictCategory: null,
  defenseMechanism: 0,
  defenseType: null,
  interpersonalStyle: 0,
  interpersonalType: null,
  outcomeExpectancy: 0,
  outcomeType: null,
  narrativeLengthFluency: 0,
  narrativePerspectiveTaking: 0,
  narrativeReparativeCapacity: 0,
  narrativeCoherence: 0,
};

export default function TATScoringForm({ submissionId }: TATScoringFormProps) {
  const { toast } = useToast();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [formData, setFormData] = useState<ScoreFormData>(DEFAULT_FORM_DATA);
  const [showSummary, setShowSummary] = useState(false);

  const { data: submission } = useQuery<{ sessionId: string }>({
    queryKey: ["/api/tat-submissions", submissionId],
  });

  const { data: responses = [], isLoading: loadingResponses } = useQuery<ImageResponse[]>({
    queryKey: ["/api/image-responses/session", submission?.sessionId],
    enabled: !!submission?.sessionId,
  });

  const { data: existingScores = [], isLoading: loadingScores } = useQuery<TatImageScore[]>({
    queryKey: ["/api/tat-image-scores", submissionId],
  });

  const { data: images = [] } = useQuery<TestImage[]>({
    queryKey: ["/api/test-images/tat"],
  });

  const currentResponse = responses[currentImageIndex];
  const currentImage = currentResponse ? images.find(img => img.id === currentResponse.imageId) : null;
  const currentScore = currentResponse ? existingScores.find(s => s.responseId === currentResponse.id) : null;

  useEffect(() => {
    if (currentScore) {
      setFormData({
        themeAchievement: currentScore.themeAchievement,
        themeAttachment: currentScore.themeAttachment,
        themeSeparation: currentScore.themeSeparation,
        themeAggression: currentScore.themeAggression,
        themeGuilt: currentScore.themeGuilt,
        themeCaregiving: currentScore.themeCaregiving,
        themeControl: currentScore.themeControl,
        themeLoss: currentScore.themeLoss,
        themeRomantic: currentScore.themeRomantic,
        themeEscape: currentScore.themeEscape,
        themeSelfCriticism: currentScore.themeSelfCriticism,
        themeHope: currentScore.themeHope,
        dominantMotive: currentScore.dominantMotive,
        motiveType: currentScore.motiveType,
        affectTone: currentScore.affectTone,
        affectType: currentScore.affectType,
        conflictType: currentScore.conflictType,
        conflictCategory: currentScore.conflictCategory,
        defenseMechanism: currentScore.defenseMechanism,
        defenseType: currentScore.defenseType,
        interpersonalStyle: currentScore.interpersonalStyle,
        interpersonalType: currentScore.interpersonalType,
        outcomeExpectancy: currentScore.outcomeExpectancy,
        outcomeType: currentScore.outcomeType,
        narrativeLengthFluency: currentScore.narrativeLengthFluency,
        narrativePerspectiveTaking: currentScore.narrativePerspectiveTaking,
        narrativeReparativeCapacity: currentScore.narrativeReparativeCapacity,
        narrativeCoherence: currentScore.narrativeCoherence,
      });
    } else {
      setFormData(DEFAULT_FORM_DATA);
    }
  }, [currentScore]);

  const saveScoreMutation = useMutation({
    mutationFn: async (scoreData: InsertTatImageScore) => {
      if (currentScore) {
        return await apiRequest("PATCH", `/api/tat-image-scores/${currentScore.id}`, scoreData);
      } else {
        return await apiRequest("POST", "/api/tat-image-scores", scoreData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tat-image-scores", submissionId] });
      toast({
        title: "Success",
        description: "Score saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save score",
        variant: "destructive",
      });
    },
  });

  const handleSaveScore = () => {
    if (!currentResponse) return;

    const scoreData: InsertTatImageScore = {
      submissionId,
      imageId: currentResponse.imageId,
      responseId: currentResponse.id,
      ...formData,
    };

    saveScoreMutation.mutate(scoreData);
  };

  const handleNext = () => {
    if (currentImageIndex < responses.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  const allScored = responses.length > 0 && existingScores.length === responses.length;

  if (showSummary) {
    return (
      <div>
        <Button
          variant="outline"
          onClick={() => setShowSummary(false)}
          className="mb-4"
          data-testid="button-back-to-scoring"
        >
          ← Back to Scoring
        </Button>
        <TATSummaryReport submissionId={submissionId} />
      </div>
    );
  }

  if (loadingResponses || loadingScores) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (responses.length === 0) {
    return <p className="text-sm text-muted-foreground">No responses found for this submission</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-serif">Score TAT Response</CardTitle>
              <CardDescription>
                Image {currentImageIndex + 1} of {responses.length}
              </CardDescription>
            </div>
            {allScored && (
              <Button
                onClick={() => setShowSummary(true)}
                data-testid="button-view-summary"
              >
                View Summary Report
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentImage && currentImage.imageUrl !== "blank" && (
            <div className="flex justify-center">
              <img
                src={currentImage.imageUrl}
                alt="TAT Image"
                className="max-w-md rounded-lg border"
              />
            </div>
          )}

          <div className="p-4 rounded-lg bg-muted/50">
            <Label className="text-sm font-medium">User Response:</Label>
            <p className="mt-2 text-sm leading-relaxed">{currentResponse?.response}</p>
          </div>

          <Separator />

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Content Themes</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: 'themeAchievement', label: 'Achievement/Ambition' },
                  { key: 'themeAttachment', label: 'Attachment/Longing' },
                  { key: 'themeSeparation', label: 'Separation/Abandonment' },
                  { key: 'themeAggression', label: 'Aggression/Hostility' },
                  { key: 'themeGuilt', label: 'Guilt/Shame' },
                  { key: 'themeCaregiving', label: 'Caregiving/Helping' },
                  { key: 'themeControl', label: 'Control vs. Helplessness' },
                  { key: 'themeLoss', label: 'Loss/Bereavement' },
                  { key: 'themeRomantic', label: 'Romantic/Sexual Theme' },
                  { key: 'themeEscape', label: 'Escape/Avoidance' },
                  { key: 'themeSelfCriticism', label: 'Self-criticism/Low Self-worth' },
                  { key: 'themeHope', label: 'Hope/Positive Resolution' },
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData[key as keyof ScoreFormData] as boolean}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, [key]: checked })
                      }
                      data-testid={`checkbox-${key}`}
                    />
                    <Label className="text-sm cursor-pointer" onClick={() => 
                      setFormData({ ...formData, [key]: !formData[key as keyof ScoreFormData] })
                    }>
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Dominant Motive & Affect Ratings</h3>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Dominant Motive</Label>
                    <Badge variant="secondary" data-testid="text-dominant-motive-value">{formData.dominantMotive}</Badge>
                  </div>
                  <Slider
                    value={[formData.dominantMotive]}
                    onValueChange={([value]) => setFormData({ ...formData, dominantMotive: value })}
                    max={3}
                    step={1}
                    data-testid="slider-dominant-motive"
                  />
                  <Select
                    value={formData.motiveType || ""}
                    onValueChange={(value) => setFormData({ ...formData, motiveType: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-motive-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="achievement">Achievement</SelectItem>
                      <SelectItem value="affiliation">Affiliation</SelectItem>
                      <SelectItem value="power">Power</SelectItem>
                      <SelectItem value="intimacy">Intimacy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Affect Tone</Label>
                    <Badge variant="secondary" data-testid="text-affect-tone-value">{formData.affectTone}</Badge>
                  </div>
                  <Slider
                    value={[formData.affectTone]}
                    onValueChange={([value]) => setFormData({ ...formData, affectTone: value })}
                    max={3}
                    step={1}
                    data-testid="slider-affect-tone"
                  />
                  <Select
                    value={formData.affectType || ""}
                    onValueChange={(value) => setFormData({ ...formData, affectType: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-affect-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="joy">Joy</SelectItem>
                      <SelectItem value="anger">Anger</SelectItem>
                      <SelectItem value="sadness">Sadness</SelectItem>
                      <SelectItem value="fear">Fear</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Conflict Type</Label>
                    <Badge variant="secondary" data-testid="text-conflict-type-value">{formData.conflictType}</Badge>
                  </div>
                  <Slider
                    value={[formData.conflictType]}
                    onValueChange={([value]) => setFormData({ ...formData, conflictType: value })}
                    max={3}
                    step={1}
                    data-testid="slider-conflict-type"
                  />
                  <Select
                    value={formData.conflictCategory || ""}
                    onValueChange={(value) => setFormData({ ...formData, conflictCategory: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-conflict-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approach-approach">Approach-Approach</SelectItem>
                      <SelectItem value="approach-avoidance">Approach-Avoidance</SelectItem>
                      <SelectItem value="avoidance-avoidance">Avoidance-Avoidance</SelectItem>
                      <SelectItem value="moral">Moral</SelectItem>
                      <SelectItem value="power">Power</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Defense Mechanism</Label>
                    <Badge variant="secondary" data-testid="text-defense-mechanism-value">{formData.defenseMechanism}</Badge>
                  </div>
                  <Slider
                    value={[formData.defenseMechanism]}
                    onValueChange={([value]) => setFormData({ ...formData, defenseMechanism: value })}
                    max={3}
                    step={1}
                    data-testid="slider-defense-mechanism"
                  />
                  <Select
                    value={formData.defenseType || ""}
                    onValueChange={(value) => setFormData({ ...formData, defenseType: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-defense-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="denial">Denial</SelectItem>
                      <SelectItem value="projection">Projection</SelectItem>
                      <SelectItem value="rationalization">Rationalization</SelectItem>
                      <SelectItem value="repression">Repression</SelectItem>
                      <SelectItem value="intellectualization">Intellectualization</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Interpersonal Style</Label>
                    <Badge variant="secondary" data-testid="text-interpersonal-style-value">{formData.interpersonalStyle}</Badge>
                  </div>
                  <Slider
                    value={[formData.interpersonalStyle]}
                    onValueChange={([value]) => setFormData({ ...formData, interpersonalStyle: value })}
                    max={3}
                    step={1}
                    data-testid="slider-interpersonal-style"
                  />
                  <Select
                    value={formData.interpersonalType || ""}
                    onValueChange={(value) => setFormData({ ...formData, interpersonalType: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-interpersonal-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dependent">Dependent</SelectItem>
                      <SelectItem value="avoidant">Avoidant</SelectItem>
                      <SelectItem value="hostile">Hostile</SelectItem>
                      <SelectItem value="caretaking">Caretaking</SelectItem>
                      <SelectItem value="controlling">Controlling</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Outcome Expectancy</Label>
                    <Badge variant="secondary" data-testid="text-outcome-expectancy-value">{formData.outcomeExpectancy}</Badge>
                  </div>
                  <Slider
                    value={[formData.outcomeExpectancy]}
                    onValueChange={([value]) => setFormData({ ...formData, outcomeExpectancy: value })}
                    max={3}
                    step={1}
                    data-testid="slider-outcome-expectancy"
                  />
                  <Select
                    value={formData.outcomeType || ""}
                    onValueChange={(value) => setFormData({ ...formData, outcomeType: value })}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-outcome-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="positive">Positive</SelectItem>
                      <SelectItem value="negative">Negative</SelectItem>
                      <SelectItem value="ambiguous">Ambiguous</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Narrative Structure</h3>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Length/Fluency</Label>
                  <Badge variant="secondary" data-testid="text-narrative-length-value">{formData.narrativeLengthFluency}</Badge>
                </div>
                <Slider
                  value={[formData.narrativeLengthFluency]}
                  onValueChange={([value]) => setFormData({ ...formData, narrativeLengthFluency: value })}
                  max={3}
                  step={1}
                  data-testid="slider-narrative-length"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Perspective Taking</Label>
                  <Badge variant="secondary" data-testid="text-narrative-perspective-value">{formData.narrativePerspectiveTaking}</Badge>
                </div>
                <Slider
                  value={[formData.narrativePerspectiveTaking]}
                  onValueChange={([value]) => setFormData({ ...formData, narrativePerspectiveTaking: value })}
                  max={3}
                  step={1}
                  data-testid="slider-narrative-perspective"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Reparative Capacity</Label>
                  <Badge variant="secondary" data-testid="text-narrative-reparative-value">{formData.narrativeReparativeCapacity}</Badge>
                </div>
                <Slider
                  value={[formData.narrativeReparativeCapacity]}
                  onValueChange={([value]) => setFormData({ ...formData, narrativeReparativeCapacity: value })}
                  max={3}
                  step={1}
                  data-testid="slider-narrative-reparative"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Coherence/Flow</Label>
                  <Badge variant="secondary" data-testid="text-narrative-coherence-value">{formData.narrativeCoherence}</Badge>
                </div>
                <Slider
                  value={[formData.narrativeCoherence]}
                  onValueChange={([value]) => setFormData({ ...formData, narrativeCoherence: value })}
                  max={3}
                  step={1}
                  data-testid="slider-narrative-coherence"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentImageIndex === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <Button
              onClick={handleSaveScore}
              disabled={saveScoreMutation.isPending}
              data-testid="button-save-score"
            >
              <Save className="w-4 h-4 mr-2" />
              {saveScoreMutation.isPending ? "Saving..." : "Save Score"}
            </Button>

            <Button
              variant="outline"
              onClick={handleNext}
              disabled={currentImageIndex === responses.length - 1}
              data-testid="button-next"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
