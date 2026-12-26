const express = require("express");
const app = express();
const PORT = 3002;

app.use(express.json());

// Data is kept in memory, so it resets when the server restarts
const students = [
  { id: 1, name: "Abel", age: 20 },
  { id: 2, name: "Meron", age: 21 },
];
let nextId = 3;

// Returns an error message if the body is invalid, otherwise null
function validateStudent(body) {
  const { name, age } = body || {};

  if (typeof name !== "string" || name.trim() === "") {
    return "name is required and must be text";
  }
  if (!Number.isInteger(age) || age <= 0) {
    return "age is required and must be a positive whole number";
  }
  return null;
}

// Finds a student using the id in the URL
function findStudent(id) {
  return students.find((s) => s.id === Number(id));
}

// CREATE a student
app.post("/api/students", (req, res) => {
  const error = validateStudent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const student = {
    id: nextId++,
    name: req.body.name.trim(),
    age: req.body.age,
  };
  students.push(student);
  res.status(201).json(student);
});

// READ all students
app.get("/api/students", (req, res) => {
  res.json(students);
});

// READ one student
app.get("/api/students/:id", (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }
  res.json(student);
});

// UPDATE a student
app.put("/api/students/:id", (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }

  const error = validateStudent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  student.name = req.body.name.trim();
  student.age = req.body.age;
  res.json(student);
});

// DELETE a student
app.delete("/api/students/:id", (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) {
    return res.status(404).json({ error: "student not found" });
  }

  students.splice(students.indexOf(student), 1);
  res.json({ message: "student deleted", student });
});

// Any other route
app.use((req, res) => {
  res.status(404).json({ error: "route not found" });
});

// Errors, such as invalid JSON in the request body
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = status === 400 ? "invalid JSON" : "something went wrong";
  res.status(status).json({ error: message });
});

app.listen(PORT, (error) => {
  if (error) {
    console.log(error.message);
    return;
  }
  console.log("server running at http://localhost:" + PORT);
});