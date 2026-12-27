import { useEffect, useState } from "react";
import { Alert, Button, Spinner, Toast, ToastContainer } from "react-bootstrap";
import { MdOutlineEdit } from "react-icons/md";
import { CategoryIcon } from "../components/CategoryIcon";
import CategoryForm from "../components/admin/CategoryForm";
import CompetitionForm from "../components/admin/CompetitionForm";
import QuestionFilters from "../components/admin/QuestionFilters";
import QuestionForm from "../components/admin/QuestionForm";
import { useAppDispatch, useAppSelector } from "../hooks";
import { logOut } from "../services/authApi";
import { fetchCompetitions } from "../services/competitionsApi";
import { fetchQuestionsByCategory } from "../services/questionsApi";
import { loadCategories, loadCompetitions } from "../store/quiz";
import type { Competition, Question } from "../types/types";
import {
  hasFilters,
  matchesFilters,
  NO_FILTERS,
} from "../utils/questionFilters";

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
  // kept when another category is picked, to check the same thing in each one
  const [filters, setFilters] = useState(NO_FILTERS);
  const [editing, setEditing] = useState<Question | null>(null); // null = adding
  // which other form replaces the question form, if any
  const [otherForm, setOtherForm] = useState<"category" | "competition" | null>(
    null,
  );
  // the one in the competition form, null = adding a new one
  const [editingCompetition, setEditingCompetition] =
    useState<Competition | null>(null);
  // Local copy, so this page can show its own loading error. /configure reads
  // the ones in the quiz slice, see handleCompetitionSaved.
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
    setOtherForm(null);
  };

  const openCompetitionForm = (competition: Competition | null) => {
    setEditingCompetition(competition);
    setOtherForm("competition");
  };

  const handleSaved = () => {
    setEditing(null);
    setSavedMessage("Question saved");
    setShowSaved(true);
    setReloadCount((prev) => prev + 1);
  };

  const handleCategorySaved = async (id: number) => {
    setOtherForm(null);
    setSavedMessage("Category saved");
    setShowSaved(true);
    // the store only reads categories once, so fetch them again to show it.
    // Waiting first means the new id is in the list when it's picked.
    await dispatch(loadCategories());
    handlePickCategory(id);
  };

  const handleCompetitionSaved = () => {
    setOtherForm(null);
    setSavedMessage("Competition saved");
    setShowSaved(true);
    setCompetitionsReload((prev) => prev + 1);
    // the store only reads these once, so /configure would show the old name
    dispatch(loadCompetitions());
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

  const shownQuestions = questions?.filter((question) =>
    matchesFilters(question, filters),
  );

  const questionItems = shownQuestions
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
              setOtherForm(null); // show the question form again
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
          aria-pressed={otherForm === "category"}
          onClick={() => setOtherForm("category")}
        >
          + New category
        </Button>

        <h5 className="mt-4">Competitions</h5>
        {competitionsError && (
          <Alert variant="danger" className="small p-2">
            {competitionsError}
          </Alert>
        )}
        {competitions.map((competition) => {
          const isEditing =
            otherForm === "competition" &&
            editingCompetition?.id === competition.id;
          return (
            <button
              key={competition.id}
              type="button"
              className={`admin-sidebar-item ${isEditing ? "active" : ""}`}
              aria-label={`Edit ${competition.name}`}
              aria-pressed={isEditing}
              onClick={() => openCompetitionForm(competition)}
            >
              <MdOutlineEdit aria-hidden="true" />
              {competition.name}
            </button>
          );
        })}
        <Button
          variant="outline-success"
          size="sm"
          className="mt-2"
          aria-pressed={otherForm === "competition" && !editingCompetition}
          onClick={() => openCompetitionForm(null)}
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

      {otherForm === "category" && (
        <CategoryForm
          categories={categories}
          onSaved={handleCategorySaved}
          onCancel={() => setOtherForm(null)}
        />
      )}
      {otherForm === "competition" && (
        <CompetitionForm
          key={editingCompetition?.id ?? "new"}
          competitions={competitions}
          competition={editingCompetition}
          onSaved={handleCompetitionSaved}
          onCancel={() => setOtherForm(null)}
        />
      )}
      {otherForm === null && (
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
        <h4>
          Questions{" "}
          {questions &&
            (hasFilters(filters)
              ? `(${shownQuestions?.length} of ${questions.length})`
              : `(${questions.length})`)}
        </h4>
        <QuestionFilters
          filters={filters}
          competitions={competitions}
          onChange={setFilters}
        />
        {listError && <Alert variant="danger">{listError}</Alert>}
        {!questions && !listError && <p>Loading...</p>}
        {questions?.length === 0 && <p>No questions in this category yet.</p>}
        {questions && questions.length > 0 && shownQuestions?.length === 0 && (
          <p>No questions match these filters.</p>
        )}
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
