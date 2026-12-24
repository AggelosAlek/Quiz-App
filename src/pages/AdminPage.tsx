import { useEffect, useState } from "react";
import { Alert, Button, Spinner, Toast, ToastContainer } from "react-bootstrap";
import { CategoryIcon } from "../components/CategoryIcon";
import CategoryForm from "../components/admin/CategoryForm";
import CompetitionForm from "../components/admin/CompetitionForm";
import QuestionForm from "../components/admin/QuestionForm";
import { useAppDispatch, useAppSelector } from "../hooks";
import { logOut } from "../services/authApi";
import { fetchCompetitions } from "../services/competitionsApi";
import { fetchQuestionsByCategory } from "../services/questionsApi";
import { loadCategories } from "../store/quiz";
import type { Competition, Question } from "../types/types";

interface QuestionList {
  categoryId: number; // which category these questions belong to
  questions: Question[];
}

function AdminPage() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.quiz.categories);
  const categoriesError = useAppSelector((state) => state.quiz.error);

  const [pickedId, setPickedId] = useState<number | null>(null);
  const [list, setList] = useState<QuestionList | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0); // +1 loads the list again
  const [editing, setEditing] = useState<Question | null>(null); // null = adding
  // which "new ..." form replaces the question form, if any
  const [adding, setAdding] = useState<"category" | "competition" | null>(null);
  // Only the admin page needs these for now, so they're local state.
  // When /configure needs them too, they belong in the quiz slice instead.
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [competitionsError, setCompetitionsError] = useState<string | null>(
    null,
  );
  const [competitionsReload, setCompetitionsReload] = useState(0);
  const [showSaved, setShowSaved] = useState(false);
  // kept after the toast closes, so it doesn't go blank while fading out
  const [savedMessage, setSavedMessage] = useState("");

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

  useEffect(() => {
    let ignore = false;

    fetchCompetitions()
      .then((loaded) => {
        if (ignore) return;
        setCompetitions(loaded);
        setCompetitionsError(null);
      })
      .catch((err) => {
        if (ignore) return;
        setCompetitionsError(
          err instanceof Error ? err.message : "Couldn't load competitions",
        );
      });

    return () => {
      ignore = true;
    };
  }, [competitionsReload]);

  const handlePickCategory = (id: number) => {
    setPickedId(id);
    setEditing(null);
    setListError(null);
    setAdding(null);
  };

  const handleSaved = () => {
    setEditing(null);
    setSavedMessage("Question saved");
    setShowSaved(true);
    setReloadCount((prev) => prev + 1);
  };

  const handleCategorySaved = async (id: number) => {
    setAdding(null);
    setSavedMessage("Category saved");
    setShowSaved(true);
    // the store only reads categories once, so fetch them again to show it.
    // Waiting first means the new id is in the list when it's picked.
    await dispatch(loadCategories());
    handlePickCategory(id);
  };

  const handleCompetitionSaved = () => {
    setAdding(null);
    setSavedMessage("Competition saved");
    setShowSaved(true);
    setCompetitionsReload((prev) => prev + 1);
  };

  const competitionName = (id: string) =>
    competitions.find((competition) => competition.id === id)?.name ?? id;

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
            {question.competitionIds && (
              <p className="admin-question-competitions">
                {question.competitionIds.map(competitionName).join(" · ")}
              </p>
            )}
          </div>
          <Button
            variant="outline-light"
            size="sm"
            onClick={() => {
              setEditing(question);
              setAdding(null); // show the question form again
            }}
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
          variant="outline-success"
          size="sm"
          className="mt-2"
          aria-pressed={adding === "category"}
          onClick={() => setAdding("category")}
        >
          + New category
        </Button>

        <h5 className="mt-4">Competitions</h5>
        {competitionsError && (
          <Alert variant="danger" className="small p-2">
            {competitionsError}
          </Alert>
        )}
        {competitions.map((competition) => (
          <p key={competition.id} className="mb-0 px-3">
            {competition.name}
          </p>
        ))}
        <Button
          variant="outline-success"
          size="sm"
          className="mt-2"
          aria-pressed={adding === "competition"}
          onClick={() => setAdding("competition")}
        >
          + New competition
        </Button>
        <Button
          variant="outline-light"
          size="sm"
          className="mt-3"
          onClick={() => logOut()}
        >
          Log out
        </Button>
      </aside>

      {adding === "category" && (
        <CategoryForm
          categories={categories}
          onSaved={handleCategorySaved}
          onCancel={() => setAdding(null)}
        />
      )}
      {adding === "competition" && (
        <CompetitionForm
          competitions={competitions}
          onSaved={handleCompetitionSaved}
          onCancel={() => setAdding(null)}
        />
      )}
      {adding === null && (
        <QuestionForm
          key={editing?.id ?? "new"}
          categories={categories}
          competitions={competitions}
          categoryId={categoryId}
          question={editing}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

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
          <Toast.Body>{savedMessage}</Toast.Body>
        </Toast>
      </ToastContainer>
    </section>
  );
}

export default AdminPage;
