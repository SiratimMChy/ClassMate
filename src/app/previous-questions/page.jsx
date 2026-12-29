import ProtectedRoute from "@/components/ProtectedRoute";
import PreviousQuestionsPage from "@/views/PreviousQuestionsPage";

export default function Page() {
  return (
    <ProtectedRoute message="You must be logged in to view previous questions.">
      <PreviousQuestionsPage />
    </ProtectedRoute>
  );
}
