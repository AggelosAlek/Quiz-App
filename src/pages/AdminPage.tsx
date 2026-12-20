import { useEffect, useState } from "react";
import { Alert, Button, Spinner, Toast, ToastContainer } from "react-bootstrap";
import { CategoryIcon } from "../components/CategoryIcon";
import QuestionForm from "../components/admin/QuestionForm";
import { useAppSelector } from "../hooks";
import { logOut } from "../services/authApi";
import { fetchQuestionsByCategory } from "../services/questionsApi";
import type { Question } from "../types/types";

interface QuestionList {
  categoryId: number; // which category these questions belong to
  questions: Question[];
}

function AdminPage() {
  const categories = useAppSelector((state) => state.quiz.categories);
  const categoriesError = useAppSelector((state) => state.quiz.error);

  const [pickedId, setPickedId] = useState<number | null>(null);
  const [list, setList] = useState<QuestionList | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0); // +1 loads the list again
  const [editing, setEditing] = useState<Question | null>(null); // null = adding
  const [showSaved, setShowSaved] = useState(false);

  // start with the first category until the admin picks one
  const categoryId = pickedId ?? categories[0]?.id;

  useEffect(() => {
    if (categoryId === undefined) return;
    let ignore = false; // true when another category was picked in the meantime

    fetchQuestionsByCategory(categoryId)
      .then((questions) => {
        if (ignore) return;
        setList({ categoryId, questions });
        setListError(null);
      })
      .catch((err) => {
        if (ignore) return;
        setListError(
          err instanceof Error ? err.message : "Couldn't load questions",
        );
      });

    return () => {
      ignore = true;
    };
  }, [categoryId, reloadCount]);

  const handlePickCategory = (id: number) => {
    setPickedId(id);
    setEditing(null);
    setListError(null);
  };

  const handleSaved = () => {
    setEditing(null);
    setShowSaved(true);
    setReloadCount((prev) => prev + 1);
  };

  if (categoryId === undefined) {
    return (
      <section className="container my-5 text-center">
        {categoriesError ? (
          <Alert variant="danger">{categoriesError}</Alert>
        ) : (
          <Spinner animation="border" variant="success" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        )}
      </section>
    );
  }

  const sidebarItems = categories.map((cat) => {
    return (
      <button
        key={cat.id}
        type="button"
        className={`admin-sidebar-item ${cat.id === categoryId ? "active" : ""}`}
        aria-pressed={cat.id === categoryId}
        onClick={() => handlePickCategory(cat.id)}
      >
        <CategoryIcon iconName={cat.icon} />
        {cat.name}
      </button>
    );
  });

  // don't show the previous category's questions while the new ones load
  const questions = list?.categoryId === categoryId ? list.questions : null;

  const questionItems = questions
    ?.toSorted((a, b) => a.multiplier - b.multiplier)
    .map((question) => {
      return (
        <div
          key={question.id}
          className={`admin-question ${question.id === editing?.id ? "active" : ""}`}
        >
          <span className="green">{question.multiplier}x</span>
          <div className="admin-question-text">
            <p>{question.text}</p>
            <p className="green">{question.answer}</p>
          </div>
          <Button
            variant="outline-light"
            size="sm"
            onClick={() => setEditing(question)}
          >
            Edit
          </Button>
        </div>
      );
    });

  return (
    <section className="container admin" data-bs-theme="dark">
      <aside className="admin-sidebar">
        <h5>Categories</h5>
        {sidebarItems}
        <Button
          variant="outline-light"
          size="sm"
          className="mt-3"
          onClick={() => logOut()}
        >
          Log out
        </Button>
      </aside>

      <QuestionForm
        key={editing?.id ?? "new"}
        categories={categories}
        categoryId={categoryId}
        question={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />

      <div className="admin-card">
        <h4>Questions {questions && `(${questions.length})`}</h4>
        {listError && <Alert variant="danger">{listError}</Alert>}
        {!questions && !listError && <p>Loading...</p>}
        {questions?.length === 0 && <p>No questions in this category yet.</p>}
        <div className="admin-questions">{questionItems}</div>
      </div>

      <ToastContainer position="bottom-end" className="p-3 position-fixed">
        <Toast
          bg="success"
          show={showSaved}
          onClose={() => setShowSaved(false)}
          delay={3000}
          autohide
        >
          <Toast.Body>Question saved</Toast.Body>
        </Toast>
      </ToastContainer>
    </section>
  );
}

export default AdminPage;
