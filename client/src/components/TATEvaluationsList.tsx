import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { format } from "date-fns";
import type { TatSubmission, ImageResponse } from "@shared/schema";
import TATScoringForm from "./TATScoringForm";

export default function TATEvaluationsList() {
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);

  const { data: submissions = [], isLoading } = useQuery<TatSubmission[]>({
    queryKey: ["/api/tat-submissions"],
  });

  if (selectedSubmissionId) {
    return (
      <div>
        <Button
          variant="outline"
          onClick={() => setSelectedSubmissionId(null)}
          className="mb-4"
          data-testid="button-back-to-list"
        >
          ← Back to List
        </Button>
        <TATScoringForm submissionId={selectedSubmissionId} />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif">TAT Evaluations</CardTitle>
        <CardDescription>
          Review and score TAT (Thematic Apperception Test) submissions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No TAT submissions yet</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead data-testid="header-session-id">Session ID</TableHead>
                <TableHead data-testid="header-submitted-at">Submitted At</TableHead>
                <TableHead data-testid="header-status">Status</TableHead>
                <TableHead data-testid="header-actions">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission) => (
                <TableRow key={submission.id} data-testid={`row-submission-${submission.id}`}>
                  <TableCell className="font-mono text-sm" data-testid={`text-session-${submission.id}`}>
                    {submission.sessionId.slice(0, 8)}...
                  </TableCell>
                  <TableCell data-testid={`text-date-${submission.id}`}>
                    {format(new Date(submission.submittedAt), "PPp")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={submission.reviewed ? "default" : "secondary"}
                      data-testid={`badge-status-${submission.id}`}
                    >
                      {submission.reviewed ? "Reviewed" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedSubmissionId(submission.id)}
                      data-testid={`button-view-${submission.id}`}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Score
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
