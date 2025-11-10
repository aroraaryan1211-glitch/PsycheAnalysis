import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, Plus, Trash2, Eye, Check, X } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type {
  TestImage,
  ImageResponse,
  DreamQuestion,
  DreamSubmission,
  YesNoQuestion,
  MemoryCard,
  DissonanceSubmission,
} from "@shared/schema";

export default function AdminDashboard() {
  const { toast } = useToast();

  // State for forms
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageType, setNewImageType] = useState<"rorschach" | "tat">("rorschach");
  const [newDreamQuestion, setNewDreamQuestion] = useState("");
  const [newYesNoQuestion, setNewYesNoQuestion] = useState("");
  const [newYesNoIdealAnswer, setNewYesNoIdealAnswer] = useState(true); // Default to "yes"
  const [newMemoryCardContent, setNewMemoryCardContent] = useState("");
  const [newMemoryCardCategory, setNewMemoryCardCategory] = useState<"similar" | "dissimilar">("similar");

  // Queries for Rorschach images
  const { data: rorschachImages = [], isLoading: loadingRorschach } = useQuery<TestImage[]>({
    queryKey: ["/api/test-images/rorschach"],
  });

  // Queries for TAT images
  const { data: tatImages = [], isLoading: loadingTat } = useQuery<TestImage[]>({
    queryKey: ["/api/test-images/tat"],
  });

  // Queries for Dream questions
  const { data: dreamQuestions = [], isLoading: loadingDreamQuestions } = useQuery<DreamQuestion[]>({
    queryKey: ["/api/dream-questions"],
  });

  // Queries for Yes/No questions
  const { data: yesNoQuestions = [], isLoading: loadingYesNoQuestions } = useQuery<YesNoQuestion[]>({
    queryKey: ["/api/yesno-questions"],
  });

  // Queries for Memory cards
  const { data: memoryCards = [], isLoading: loadingMemoryCards } = useQuery<MemoryCard[]>({
    queryKey: ["/api/memory-cards"],
  });

  // Queries for Dream submissions
  const { data: dreamSubmissions = [], isLoading: loadingDreamSubmissions } = useQuery<DreamSubmission[]>({
    queryKey: ["/api/dream-submissions"],
  });

  // Queries for Dissonance submissions
  const { data: dissonanceSubmissions = [], isLoading: loadingDissonanceSubmissions } = useQuery<DissonanceSubmission[]>({
    queryKey: ["/api/dissonance-submissions"],
  });

  // Queries for Image responses (Rorschach/TAT)
  const { data: imageResponses = [], isLoading: loadingImageResponses } = useQuery<ImageResponse[]>({
    queryKey: ["/api/image-responses"],
  });

  // Mutation for adding test images
  const addImageMutation = useMutation({
    mutationFn: async (data: { type: string; imageUrl: string; orderIndex: number }) => {
      return await apiRequest("POST", "/api/test-images", data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/test-images/${variables.type}`] });
      toast({
        title: "Success",
        description: "Image added successfully",
      });
      setNewImageUrl("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add image",
        variant: "destructive",
      });
    },
  });

  // Mutation for deleting test images
  const deleteImageMutation = useMutation({
    mutationFn: async ({ id, type }: { id: string; type: string }) => {
      return await apiRequest("DELETE", `/api/test-images/${id}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/test-images/${variables.type}`] });
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      });
    },
  });

  // Mutation for adding dream questions
  const addDreamQuestionMutation = useMutation({
    mutationFn: async (data: { question: string; orderIndex: number }) => {
      return await apiRequest("POST", "/api/dream-questions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dream-questions"] });
      toast({
        title: "Success",
        description: "Dream question added successfully",
      });
      setNewDreamQuestion("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add dream question",
        variant: "destructive",
      });
    },
  });

  // Mutation for deleting dream questions
  const deleteDreamQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/dream-questions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dream-questions"] });
      toast({
        title: "Success",
        description: "Dream question deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete dream question",
        variant: "destructive",
      });
    },
  });

  // Mutation for adding yes/no questions
  const addYesNoQuestionMutation = useMutation({
    mutationFn: async (data: { question: string; idealAnswer: boolean; orderIndex: number }) => {
      return await apiRequest("POST", "/api/yesno-questions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/yesno-questions"] });
      toast({
        title: "Success",
        description: "Yes/No question added successfully",
      });
      setNewYesNoQuestion("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add yes/no question",
        variant: "destructive",
      });
    },
  });

  // Mutation for deleting yes/no questions
  const deleteYesNoQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/yesno-questions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/yesno-questions"] });
      toast({
        title: "Success",
        description: "Yes/No question deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete yes/no question",
        variant: "destructive",
      });
    },
  });

  // Mutation for adding memory cards
  const addMemoryCardMutation = useMutation({
    mutationFn: async (data: { content: string; category: string; orderIndex: number }) => {
      return await apiRequest("POST", "/api/memory-cards", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memory-cards"] });
      toast({
        title: "Success",
        description: "Memory card added successfully",
      });
      setNewMemoryCardContent("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add memory card",
        variant: "destructive",
      });
    },
  });

  // Mutation for deleting memory cards
  const deleteMemoryCardMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/memory-cards/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memory-cards"] });
      toast({
        title: "Success",
        description: "Memory card deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete memory card",
        variant: "destructive",
      });
    },
  });

  // Mutation for updating dream submissions
  const updateDreamSubmissionMutation = useMutation({
    mutationFn: async ({ id, reviewed, adminNotes }: { id: string; reviewed: boolean; adminNotes?: string }) => {
      return await apiRequest("PATCH", `/api/dream-submissions/${id}`, { reviewed, adminNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dream-submissions"] });
      toast({
        title: "Success",
        description: "Submission updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update submission",
        variant: "destructive",
      });
    },
  });

  // Mutation for updating dissonance submissions
  const updateDissonanceSubmissionMutation = useMutation({
    mutationFn: async ({ id, reviewed, adminNotes }: { id: string; reviewed: boolean; adminNotes?: string }) => {
      return await apiRequest("PATCH", `/api/dissonance-submissions/${id}`, { reviewed, adminNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dissonance-submissions"] });
      toast({
        title: "Success",
        description: "Submission updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update submission",
        variant: "destructive",
      });
    },
  });

  // Handler functions
  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      const orderIndex = newImageType === "rorschach" ? rorschachImages.length : tatImages.length;
      addImageMutation.mutate({
        type: newImageType,
        imageUrl: newImageUrl,
        orderIndex,
      });
    }
  };

  const handleAddDreamQuestion = () => {
    if (newDreamQuestion.trim()) {
      addDreamQuestionMutation.mutate({
        question: newDreamQuestion,
        orderIndex: dreamQuestions.length,
      });
    }
  };

  const handleAddYesNoQuestion = () => {
    if (newYesNoQuestion.trim()) {
      addYesNoQuestionMutation.mutate({
        question: newYesNoQuestion,
        idealAnswer: newYesNoIdealAnswer,
        orderIndex: yesNoQuestions.length,
      });
    }
  };

  const handleAddMemoryCard = () => {
    if (newMemoryCardContent.trim()) {
      addMemoryCardMutation.mutate({
        content: newMemoryCardContent,
        category: newMemoryCardCategory,
        orderIndex: memoryCards.length,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <OmSymbol size="sm" className="text-secondary" />
            <h1 className="text-xl font-serif font-semibold">Administrator Dashboard</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="images" className="space-y-8">
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-4">
            <TabsTrigger value="images" data-testid="tab-images">Images</TabsTrigger>
            <TabsTrigger value="questions" data-testid="tab-questions">Questions</TabsTrigger>
            <TabsTrigger value="memory" data-testid="tab-memory">Memory Cards</TabsTrigger>
            <TabsTrigger value="submissions" data-testid="tab-submissions">Submissions</TabsTrigger>
          </TabsList>

          <TabsContent value="images" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Manage Test Images</CardTitle>
                <CardDescription>
                  Upload and manage Rorschach Inkblot and TAT images
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add new image form */}
                <div className="space-y-4 p-4 rounded-lg border bg-card/50">
                  <h3 className="font-medium">Add New Image</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Select value={newImageType} onValueChange={(value: "rorschach" | "tat") => setNewImageType(value)}>
                      <SelectTrigger data-testid="select-image-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rorschach">Rorschach</SelectItem>
                        <SelectItem value="tat">TAT</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Image URL..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="md:col-span-2"
                      data-testid="input-image-url"
                    />
                  </div>
                  <Button
                    onClick={handleAddImage}
                    disabled={addImageMutation.isPending || !newImageUrl.trim()}
                    data-testid="button-add-image"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {addImageMutation.isPending ? "Adding..." : "Add Image"}
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Rorschach Images */}
                  <div className="space-y-4">
                    <h3 className="font-medium flex items-center justify-between">
                      <span>Rorschach Inkblots</span>
                      <Badge variant="secondary">{rorschachImages.length}</Badge>
                    </h3>
                    {loadingRorschach ? (
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : rorschachImages.length > 0 ? (
                      <div className="space-y-3">
                        {rorschachImages.map((image) => (
                          <div
                            key={image.id}
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                          >
                            <img
                              src={image.imageUrl}
                              alt="Rorschach"
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{image.imageUrl}</p>
                              <p className="text-xs text-muted-foreground">Order: {image.orderIndex}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteImageMutation.mutate({ id: image.id, type: "rorschach" })}
                              disabled={deleteImageMutation.isPending}
                              data-testid={`button-delete-image-${image.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                    )}
                  </div>

                  {/* TAT Images */}
                  <div className="space-y-4">
                    <h3 className="font-medium flex items-center justify-between">
                      <span>TAT Images</span>
                      <Badge variant="secondary">{tatImages.length}</Badge>
                    </h3>
                    {loadingTat ? (
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : tatImages.length > 0 ? (
                      <div className="space-y-3">
                        {tatImages.map((image) => (
                          <div
                            key={image.id}
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                          >
                            <img
                              src={image.imageUrl}
                              alt="TAT"
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{image.imageUrl}</p>
                              <p className="text-xs text-muted-foreground">Order: {image.orderIndex}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteImageMutation.mutate({ id: image.id, type: "tat" })}
                              disabled={deleteImageMutation.isPending}
                              data-testid={`button-delete-image-${image.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            {/* Dream Questions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Dream Report Questions</CardTitle>
                <CardDescription>
                  Manage questions for the dream report assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Textarea
                      placeholder="Enter a new dream question..."
                      value={newDreamQuestion}
                      onChange={(e) => setNewDreamQuestion(e.target.value)}
                      className="flex-1"
                      data-testid="input-new-dream-question"
                    />
                    <Button
                      onClick={handleAddDreamQuestion}
                      disabled={addDreamQuestionMutation.isPending || !newDreamQuestion.trim()}
                      data-testid="button-add-dream-question"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium flex items-center justify-between">
                      <span>Current Questions</span>
                      <Badge variant="secondary">{dreamQuestions.length}</Badge>
                    </p>
                    {loadingDreamQuestions ? (
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : dreamQuestions.length > 0 ? (
                      dreamQuestions.map((question) => (
                        <div
                          key={question.id}
                          className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                        >
                          <div className="flex-1">
                            <p className="text-sm">{question.question}</p>
                            <p className="text-xs text-muted-foreground mt-1">Order: {question.orderIndex}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteDreamQuestionMutation.mutate(question.id)}
                            disabled={deleteDreamQuestionMutation.isPending}
                            data-testid={`button-delete-dream-question-${question.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No questions added yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Yes/No Questions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Yes/No Tendency Questions</CardTitle>
                <CardDescription>
                  Manage questions for the yes/no tendency assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <Textarea
                      placeholder="Enter a new yes/no question..."
                      value={newYesNoQuestion}
                      onChange={(e) => setNewYesNoQuestion(e.target.value)}
                      className="flex-1"
                      data-testid="input-new-yesno-question"
                    />
                    <div className="flex flex-col gap-3 min-w-[140px]">
                      <div className="flex items-center gap-2 p-2 rounded-lg border bg-card">
                        <Switch
                          id="ideal-answer-switch"
                          checked={newYesNoIdealAnswer}
                          onCheckedChange={setNewYesNoIdealAnswer}
                          data-testid="switch-ideal-answer"
                        />
                        <Label 
                          htmlFor="ideal-answer-switch" 
                          className="text-xs font-medium cursor-pointer"
                        >
                          Ideal: {newYesNoIdealAnswer ? "Yes" : "No"}
                        </Label>
                      </div>
                      <Button
                        onClick={handleAddYesNoQuestion}
                        disabled={addYesNoQuestionMutation.isPending || !newYesNoQuestion.trim()}
                        data-testid="button-add-yesno-question"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium flex items-center justify-between">
                      <span>Current Questions</span>
                      <Badge variant="secondary">{yesNoQuestions.length}</Badge>
                    </p>
                    {loadingYesNoQuestions ? (
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : yesNoQuestions.length > 0 ? (
                      yesNoQuestions.map((question) => (
                        <div
                          key={question.id}
                          className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                        >
                          <div className="flex-1">
                            <p className="text-sm">{question.question}</p>
                            <div className="flex items-center gap-4 mt-1">
                              <p className="text-xs text-muted-foreground">Order: {question.orderIndex}</p>
                              <Badge variant={question.idealAnswer ? "default" : "secondary"} className="text-xs">
                                Ideal: {question.idealAnswer ? "Yes" : "No"}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteYesNoQuestionMutation.mutate(question.id)}
                            disabled={deleteYesNoQuestionMutation.isPending}
                            data-testid={`button-delete-yesno-question-${question.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No questions added yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="memory" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Memory Game Cards</CardTitle>
                <CardDescription>
                  Manage cards for the memory game assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 p-4 rounded-lg border bg-card/50">
                  <h3 className="font-medium">Add New Card</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Select value={newMemoryCardCategory} onValueChange={(value: "similar" | "dissimilar") => setNewMemoryCardCategory(value)}>
                      <SelectTrigger data-testid="select-card-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="similar">Similar</SelectItem>
                        <SelectItem value="dissimilar">Dissimilar</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Card content..."
                      value={newMemoryCardContent}
                      onChange={(e) => setNewMemoryCardContent(e.target.value)}
                      className="md:col-span-2"
                      data-testid="input-card-content"
                    />
                  </div>
                  <Button
                    onClick={handleAddMemoryCard}
                    disabled={addMemoryCardMutation.isPending || !newMemoryCardContent.trim()}
                    data-testid="button-add-memory-card"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {addMemoryCardMutation.isPending ? "Adding..." : "Add Card"}
                  </Button>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium flex items-center justify-between">
                    <span>Current Cards</span>
                    <Badge variant="secondary">{memoryCards.length}</Badge>
                  </p>
                  {loadingMemoryCards ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : memoryCards.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-3">
                      {memoryCards.map((card) => (
                        <div
                          key={card.id}
                          className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                        >
                          <div className="flex-1">
                            <p className="text-sm font-medium">{card.content}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={card.category === "similar" ? "default" : "secondary"} className="text-xs">
                                {card.category}
                              </Badge>
                              <span className="text-xs text-muted-foreground">Order: {card.orderIndex}</span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMemoryCardMutation.mutate(card.id)}
                            disabled={deleteMemoryCardMutation.isPending}
                            data-testid={`button-delete-memory-card-${card.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No cards added yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-6">
            {/* Dream Submissions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Dream Report Submissions</CardTitle>
                <CardDescription>
                  Review and analyze user dream report responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm font-medium flex items-center justify-between">
                    <span>Submissions</span>
                    <Badge variant="secondary">{dreamSubmissions.length}</Badge>
                  </p>
                  {loadingDreamSubmissions ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : dreamSubmissions.length > 0 ? (
                    dreamSubmissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="p-4 rounded-lg border bg-card space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-sm font-medium">Submission ID: {submission.id}</p>
                            <p className="text-xs text-muted-foreground">
                              Submitted: {new Date(submission.submittedAt).toLocaleString()}
                            </p>
                            {submission.adminNotes && (
                              <p className="text-sm mt-2">
                                <span className="font-medium">Notes: </span>
                                {submission.adminNotes}
                              </p>
                            )}
                          </div>
                          <Badge variant={submission.reviewed ? "default" : "secondary"}>
                            {submission.reviewed ? "Reviewed" : "Pending"}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          {!submission.reviewed && (
                            <Button
                              size="sm"
                              onClick={() => updateDreamSubmissionMutation.mutate({
                                id: submission.id,
                                reviewed: true,
                              })}
                              disabled={updateDreamSubmissionMutation.isPending}
                              data-testid={`button-mark-reviewed-${submission.id}`}
                            >
                              <Check className="w-4 h-4 mr-2" />
                              Mark Reviewed
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            data-testid={`button-view-submission-${submission.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>No submissions yet</p>
                      <p className="text-sm mt-2">User responses will appear here for review</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Dissonance Submissions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Cognitive Dissonance Submissions</CardTitle>
                <CardDescription>
                  Review and analyze user cognitive dissonance responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm font-medium flex items-center justify-between">
                    <span>Submissions</span>
                    <Badge variant="secondary">{dissonanceSubmissions.length}</Badge>
                  </p>
                  {loadingDissonanceSubmissions ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : dissonanceSubmissions.length > 0 ? (
                    dissonanceSubmissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="p-4 rounded-lg border bg-card space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-sm font-medium">Submission ID: {submission.id}</p>
                            <p className="text-xs text-muted-foreground">
                              Submitted: {new Date(submission.submittedAt).toLocaleString()}
                            </p>
                            <div className="mt-2 space-y-2">
                              <div>
                                <span className="text-xs font-medium">Cognition 1: </span>
                                <p className="text-sm">{submission.cognition1}</p>
                              </div>
                              <div>
                                <span className="text-xs font-medium">Cognition 2: </span>
                                <p className="text-sm">{submission.cognition2}</p>
                              </div>
                            </div>
                            {submission.adminNotes && (
                              <p className="text-sm mt-2">
                                <span className="font-medium">Notes: </span>
                                {submission.adminNotes}
                              </p>
                            )}
                          </div>
                          <Badge variant={submission.reviewed ? "default" : "secondary"}>
                            {submission.reviewed ? "Reviewed" : "Pending"}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          {!submission.reviewed && (
                            <Button
                              size="sm"
                              onClick={() => updateDissonanceSubmissionMutation.mutate({
                                id: submission.id,
                                reviewed: true,
                              })}
                              disabled={updateDissonanceSubmissionMutation.isPending}
                              data-testid={`button-mark-dissonance-reviewed-${submission.id}`}
                            >
                              <Check className="w-4 h-4 mr-2" />
                              Mark Reviewed
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>No submissions yet</p>
                      <p className="text-sm mt-2">User responses will appear here for review</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Image Responses (Rorschach/TAT) */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Image Test Submissions</CardTitle>
                <CardDescription>
                  Review Rorschach Inkblot Test and TAT (Thematic Apperception Test) responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm font-medium flex items-center justify-between">
                    <span>Submissions</span>
                    <Badge variant="secondary">{imageResponses.length}</Badge>
                  </div>
                  {loadingImageResponses ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : imageResponses.length > 0 ? (
                    imageResponses.map((response) => {
                      // Find the test image to get type info
                      const testImage = [...rorschachImages, ...tatImages].find(img => img.id === response.imageId);
                      const testType = testImage?.type === 'rorschach' ? 'Rorschach' : 'TAT';
                      
                      return (
                        <div
                          key={response.id}
                          className="p-4 rounded-lg border bg-card space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant={testImage?.type === 'rorschach' ? "default" : "secondary"}>
                                  {testType}
                                </Badge>
                                <p className="text-xs text-muted-foreground">
                                  Image #{testImage?.orderIndex || 'Unknown'}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Submitted: {new Date(response.submittedAt).toLocaleString()}
                              </p>
                              <div className="mt-2">
                                <p className="text-sm font-medium mb-1">Response:</p>
                                <p className="text-sm bg-muted/30 p-3 rounded-md">{response.response}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>No submissions yet</p>
                      <p className="text-sm mt-2">User responses will appear here for review</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
