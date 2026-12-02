// Sample questions for every quiz (Huey Lym): 15 single-answer questions on forms and validation.
// seed.ts calls seedQuizQuestions() for each Quiz, so any quiz's Start button works.
import type { PrismaClient } from "../generated/prisma";

type SeedQuestion = {
  text: string;
  code?: string;
  options: [string, string, string, string]; // A, B, C, D
  answer: "A" | "B" | "C" | "D";
};

export const QUIZ_QUESTIONS: SeedQuestion[] = [
  {
    text: "Which attribute sets the URL that a form sends its data to?",
    options: ["method", "target", "action", "href"],
    answer: "C",
  },
  {
    text: "A login form sends a password. Which method keeps it out of the URL?",
    options: ["POST", "GET", "HEAD", "OPTIONS"],
    answer: "A",
  },
  {
    text: "Which input type shows a number keypad on phones and only accepts numbers?",
    options: ['type="text"', 'type="tel"', 'type="digits"', 'type="number"'],
    answer: "D",
  },
  {
    text: "Which attribute stops this form from being submitted while the email field is empty?",
    code: [
      '<form action="/register">',
      '  <input type="email" ___>',
      "  <button>Sign up</button>",
      "</form>",
    ].join("\n"),
    options: ["novalidate", "required", 'pattern=".*"', 'autocomplete="off"'],
    answer: "B",
  },
  {
    text: "Which value is valid for this input?",
    code: '<input name="postcode" pattern="[0-9]{5}">',
    options: ["8640", "86400", "864000", "86 400"],
    answer: "B",
  },
  {
    text: "What goes in the blank to connect this label to the input?",
    code: ["<label ___>Email</label>", '<input id="email" type="email">'].join(
      "\n",
    ),
    options: ['for="email"', 'name="email"', 'id="email"', 'type="email"'],
    answer: "A",
  },
  {
    text: "What does this return while a required field in the form is empty?",
    code: "form.checkValidity()",
    options: ['"required"', "null", "false", "true"],
    answer: "C",
  },
  {
    text: "Which line stops the browser from sending the form, so JavaScript can check it first?",
    code: ['form.addEventListener("submit", (event) => {', "  ___", "});"].join(
      "\n",
    ),
    options: [
      "event.stopPropagation();",
      "return true;",
      "event.preventDefault();",
      "form.reset();",
    ],
    answer: "C",
  },
  {
    text: "Which attribute limits a text field to 10 characters?",
    options: ['max="10"', 'size="10"', 'limit="10"', 'maxlength="10"'],
    answer: "D",
  },
  {
    text: "Which method shows your own error message for a field?",
    code: [
      'const phone = document.querySelector("#phone");',
      'phone.___("Use a Malaysian number");',
    ].join("\n"),
    options: ["setCustomValidity", "setError", "alert", "reportError"],
    answer: "A",
  },
  {
    text: "Which event fires every time the user types a character in an input?",
    options: ["change", "submit", "input", "blur"],
    answer: "C",
  },
  {
    text: "Which CSS pseudo-class styles a field that fails validation?",
    options: [":checked", ":error", ":wrong", ":invalid"],
    answer: "D",
  },
  {
    text: "Why must the server check the data again, even when the browser already validated it?",
    options: [
      "Browser checks are too slow",
      "Anyone can send a request without using your form",
      "HTML validation only works offline",
      "The server can't read the form otherwise",
    ],
    answer: "B",
  },
  {
    text: "What must this form have so the file is actually uploaded?",
    code: [
      '<form action="/upload" method="post" ___>',
      '  <input type="file" name="photo">',
      "  <button>Upload</button>",
      "</form>",
    ].join("\n"),
    options: [
      'enctype="multipart/form-data"',
      'type="file"',
      'accept="image/*"',
      'upload="true"',
    ],
    answer: "A",
  },
  {
    text: "The user types 21 into this input. What is input.value?",
    code: '<input type="number" name="age">',
    options: ["21 (a number)", '"21" (a string)', "null", "NaN"],
    answer: "B",
  },
];

const LABELS = ["A", "B", "C", "D"] as const;

export async function seedQuizQuestions(db: PrismaClient, quizId: string) {
  for (const [i, q] of QUIZ_QUESTIONS.entries()) {
    await db.question.create({
      data: {
        quizId,
        order: i + 1,
        text: q.text,
        code: q.code ?? null,
        options: {
          create: q.options.map((text, n) => ({
            label: LABELS[n]!,
            text,
            isCorrect: LABELS[n] === q.answer,
          })),
        },
      },
    });
  }
}
