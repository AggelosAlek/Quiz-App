import { Button, Form } from "react-bootstrap";
import CategoryItem from "../components/CategoryItem";
import { useAppSelector } from "../hooks";
import { useState } from "react";
import { createQuestion } from "../services/questionsApi";

function AdminPage() {
  const [isChecked, setIsChecked] = useState(false);
  const categories = useAppSelector((state) => state.quiz.categories);

  const categoriesOptions = categories.map((cat) => {
    return (
      <option key={cat.id} value={cat.id}>
        {cat.name}
      </option>
    );
  });

  //   const setMultipliers = (e: any) => {
  //     const selectedId = e.target.value;

  //     const multiplier = categories.find((cat) => cat.id == selectedId);

  //     console.log(multiplier?.multipliers);
  //   };
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = Object.fromEntries(formData.entries());
    //  data.isMultiple = formData.get("isMultiple") === "on";
    data.multiplier = Number(data.multiplier);
    data.categoryId = Number(data.categoryId);
    console.log(data);
    createQuestion(data);
  };

  return (
    <section className="container ">
      <Form onSubmit={handleSubmit}>
        <Form.Label>Category</Form.Label>
        <Form.Select
          className="mb-3"
          name="categoryId"
          aria-label="Default select example"
        >
          {categoriesOptions}
        </Form.Select>

        <Form.Label>Multiplier </Form.Label>
        <Form.Select
          className="mb-3"
          name="multiplier"
          aria-label="Default select example"
        >
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </Form.Select>

        <Form.Group className="mb-3" controlId="question">
          <Form.Label>Question text</Form.Label>
          <Form.Control type="text" name="text" placeholder="Enter question" />
        </Form.Group>

        <Form.Group className="mb-3" controlId="answer">
          <Form.Label>Answer</Form.Label>
          <Form.Control type="text" name="answer" placeholder="Enter Answer" />
        </Form.Group>

        <Form.Group className="mb-3" controlId="formBasicCheckbox">
          <Form.Check
            type="checkbox"
            name="isMultiple"
            label="Multiple Options"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
          />
          {isChecked && (
            <>
              <Form.Label>options</Form.Label>
              <Form.Control
                type="text"
                name="options"
                placeholder="Enter Answer"
              />
            </>
          )}
        </Form.Group>

        {/* <Form.Group className="mb-3" controlId="answer">
          <Form.Label>Image</Form.Label>
          <Form.Control type="file" name="imageUrl" />
        </Form.Group> */}

        <Button variant="secondary" type="button" className="me-2">
          Preview
        </Button>
        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </section>
  );
}

export default AdminPage;
