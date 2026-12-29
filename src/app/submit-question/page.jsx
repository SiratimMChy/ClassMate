import ProtectedRoute from "@/components/ProtectedRoute";
import SubmitQuestionPage from "@/views/SubmitQuestionPage";

export default function Page() {
  return (
    <ProtectedRoute message="You must be logged in to submit a question.">
      <SubmitQuestionPage />
    </ProtectedRoute>
  );
}
