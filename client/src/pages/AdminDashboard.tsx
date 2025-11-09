import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, Upload, Plus, Trash2 } from "lucide-react";
import { Link } from "wouter";

export default function AdminDashboard() {
  const [questions, setQuestions] = useState([
    "Do you often agree with others to avoid conflict?",
    "Do you find it difficult to say no to requests?",
  ]);
  const [newQuestion, setNewQuestion] = useState("");

  const handleAddQuestion = () => {
    if (newQuestion.trim()) {
      setQuestions([...questions, newQuestion]);
      setNewQuestion("");
      console.log("Question added:", newQuestion);
    }
  };

  const handleDeleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
    console.log("Question deleted at index:", index);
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
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="images" data-testid="tab-images">Images</TabsTrigger>
            <TabsTrigger value="questions" data-testid="tab-questions">Questions</TabsTrigger>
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
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Rorschach Inkblots</h3>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        data-testid="input-upload-rorschach"
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Uploaded Images (0)</p>
                      <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium">TAT Images</h3>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        data-testid="input-upload-tat"
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Uploaded Images (0)</p>
                      <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Manage Test Questions</CardTitle>
                <CardDescription>
                  Add, edit, or remove questions for various assessments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Textarea
                      placeholder="Enter a new question..."
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      className="flex-1"
                      data-testid="input-new-question"
                    />
                    <Button onClick={handleAddQuestion} data-testid="button-add-question">
                      <Plus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium">Current Questions ({questions.length})</p>
                    {questions.map((question, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                      >
                        <div className="flex-1">
                          <p className="text-sm">{question}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteQuestion(index)}
                          data-testid={`button-delete-question-${index}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">User Submissions</CardTitle>
                <CardDescription>
                  Review and analyze user test responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-12 text-muted-foreground">
                    <p>No submissions yet</p>
                    <p className="text-sm mt-2">User responses will appear here for review</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
