"""Runs Lesson Logic on your computer and asks the AI for fun lessons
and messages to parents.

The AI is a free model that runs on this computer with Ollama.
There is no key, it costs nothing, and your words do not leave this computer.
"""

import json
import os
import re
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 1614
MODEL = "gemma3:4b"  # the free AI model. See your models with: ollama list
OLLAMA = "http://127.0.0.1:11434"  # where Ollama listens on this computer
FOLDER = os.path.dirname(os.path.abspath(__file__))
# Only these files can be opened in the browser.
PAGES = {
    "/": ("index.html", "text/html"),
    "/index.html": ("index.html", "text/html"),
    "/style.css": ("style.css", "text/css"),
    "/logo.png": ("logo.png", "image/png"),
    "/ai.js": ("ai.js", "text/javascript"),
    "/app.js": ("app.js", "text/javascript"),
    "/game.js": ("game.js", "text/javascript"),
    "/signin.js": ("signin.js", "text/javascript"),
    "/lesson.js": ("lesson.js", "text/javascript"),
}
INSTRUCTIONS = (
    "You create fun interactive lessons for US students in grades K-5. Write to the kid in "
    "friendly words that fit the grade. Give a catchy title, a short story or mission that "
    "uses what the kid loves (under 60 words), a simple explanation with one correct "
    "example (under 80 words), and 5 multiple-choice questions that practice exactly what "
    "was taught. Each question has 3 different short choices, an answer that is copied "
    "exactly from the choices, and a one-sentence reason. Check every answer carefully. "
    "Keep everything safe and kind. Do not use Markdown or describe pictures."
)
TEXT = {"type": "string"}
LESSON_SHAPE = {  # tells the AI exactly how to lay out its answer
    "type": "object",
    "required": ["title", "story", "learn", "questions"],
    "properties": {
        "title": TEXT, "story": TEXT, "learn": TEXT,
        "questions": {"type": "array", "minItems": 5, "maxItems": 5, "items": {
            "type": "object",
            "required": ["question", "choices", "answer", "why"],
            "properties": {
                "question": TEXT, "answer": TEXT, "why": TEXT,
                "choices": {"type": "array", "minItems": 3, "maxItems": 3, "items": TEXT},
            },
        }},
    },
}
# For parent messages the AI only rewords the teacher's notes.
# Our code writes the greeting and goodbye, so the AI can't make those up.
MESSAGE_INSTRUCTIONS = (
    "Rewrite a teacher's notes as polite, complete sentences to a student's family. "
    "Keep exactly the same facts, including any praise in the notes. Add nothing: no feelings, reasons, events, dates, "
    "praise, greeting or goodbye. Write one sentence for each sentence in the notes, "
    "or fewer. Use the student's first name, never he or she. Reply with only the sentences."
)
KINDS = ("email", "text", "update")
TIP_INSTRUCTIONS = (
    "Suggest 3 short, easy things a family can do at home with a young child. Every idea "
    "must be about the same topic as the teacher's notes. For example, if the notes are "
    "about kindness, every idea is about being kind. These are ideas only. Do not say anything about what happened at "
    "school or about how the child is doing. Do not use he, she or any name; say 'your child'. "
    "Reply with only 3 lines, each starting with '- '."
)
SORRY = "Sorry, the AI could not write that. "


def ask_ollama(path, data=None):
    """Sends a request to Ollama and returns its answer."""
    request = urllib.request.Request(
        OLLAMA + path,
        data=None if data is None else json.dumps(data).encode(),
        headers={"Content-Type": "application/json"},
    )
    # Talk straight to this computer, never through a proxy.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    with opener.open(request, timeout=300) as reply:
        return json.load(reply)


def ai_is_on():
    try:
        return any(m["name"] == MODEL for m in ask_ollama("/api/tags")["models"])
    except (OSError, ValueError, KeyError):
        return False


def check_math(question, choices, answer, why):
    """For plain problems like "What is 6 x 7?", the computer checks the AI's math."""
    problem = re.search(r"(?:what is\s+)(\d+)\s*([+\-−x×*÷])\s*(\d+)\s*(?:\?|=|$)"
                        r"|(\d+)\s*([+\-−x×*÷])\s*(\d+)\s*=", question, re.IGNORECASE)
    if not problem or len(re.findall(r"\d+", question)) != 2:
        return choices, answer, why
    a, sign, b = [part for part in problem.groups() if part is not None]
    a, b = int(a), int(b)
    if sign == "÷":
        if b == 0 or a % b:
            return choices, answer, why
        result = a // b
    elif sign == "+":
        result = a + b
    elif sign in "-−":
        result = a - b
    else:
        result = a * b
    right = str(result)
    if right in choices:
        if choices[answer] != right:
            why = f"{a} {sign} {b} = {right}."
        return choices, choices.index(right), why
    choices = choices[:answer] + [right] + choices[answer + 1:]
    return choices, answer, f"{a} {sign} {b} = {right}."


def clean_lesson(data):
    """Keeps only complete questions. Returns None if the lesson is not usable."""
    def tidy(value):
        return str(value).replace("**", "").strip()

    try:
        questions = []
        for item in data["questions"]:
            question, why = tidy(item["question"]), tidy(item["why"])
            choices = [tidy(c) for c in item["choices"]]
            answer = tidy(item["answer"])
            if not question or len(set(choices)) != 3 or not all(choices) or answer not in choices:
                continue
            choices, number, why = check_math(question, choices, choices.index(answer), why)
            questions.append({"question": question, "choices": choices, "answer": number, "why": why})
        lesson = {key: tidy(data[key]) for key in ("title", "story", "learn")}
    except (KeyError, TypeError):
        return None
    if len(questions) < 3 or not all(lesson.values()):
        return None
    return {**lesson, "questions": questions}


def make_lesson(grade, subject, topic, love):
    request = (
        f"Grade: {grade}\nSubject: {subject}\nTeach: {topic}\n"
        f"The kid loves: {love or 'surprise me'}"
    )
    status, answer = ask_ai(INSTRUCTIONS, request, temperature=0.4, shape=LESSON_SHAPE)
    if status != 200:
        return status, answer
    try:
        lesson = clean_lesson(json.loads(answer["text"]))
    except ValueError:
        lesson = None
    if not lesson:
        return 502, {"error": SORRY + "Please click the button to try again."}
    return 200, {"lesson": lesson}


def sentences(text):
    return len([part for part in re.split(r"[.!?]+", text) if part.strip()])


def added_something(notes, rewrite):
    """A simple check for extra things the AI may have made up."""
    def found(pattern, text):
        return set(re.findall(pattern, text.lower()))

    guesses = r"\d+|\b(?:he|she|him|his|her|hers|mr|mrs)\b"
    return (
        sentences(rewrite) > sentences(notes)
        or len(rewrite.split()) > len(notes.split()) * 1.5 + 8
        or bool(found(guesses, rewrite) - found(guesses, notes))
    )


def home_ideas(notes):
    """General ideas for the family. Returns "" if the AI's answer looks wrong."""
    status, answer = ask_ai(TIP_INSTRUCTIONS, f"Notes: {notes}", temperature=0.4)
    if status != 200:
        return ""
    lines = [l.strip() for l in answer["text"].splitlines() if l.strip().startswith(("-", "*", "•"))]
    ideas = "\n".join("- " + l.lstrip("-*• ") for l in lines[:3])
    if re.search(r"\b(?:he|she|him|his|her|hers)\b", ideas, re.IGNORECASE):
        return ""
    return ideas


def make_message(student, kind, notes, teacher):
    first = (student.split() or ["your student"])[0]
    request = f"Student's first name: {first}\nNotes: {notes}"
    # Temperature 0 asks the AI to be careful instead of creative.
    status, answer = ask_ai(MESSAGE_INSTRUCTIONS, request, temperature=0)
    if status != 200:
        return status, answer
    body = answer["text"]
    exact = added_something(notes, body)
    if exact:
        body = notes  # safer to use the teacher's own words
    teacher = teacher or "Your teacher"
    if kind == "text":
        text = f"Hi! This is {teacher} with a note about {student}: {body} Thank you!"
        return 200, {"text": text, "exact": exact}
    ideas = home_ideas(notes)
    extra = f"\n\nIdeas you can try at home:\n{ideas}" if ideas else ""
    if kind == "update":
        text = (f"Weekly update for the family of {student}\n\nHello! Here is what I want to share:"
                f"\n\n{body}{extra}\n\nThank you for being part of our team,\n{teacher}")
    else:
        text = (f"Subject: A note about {student}\n\nDear family of {student},\n\n"
                f"I hope you are doing well. I wanted to share an update with you.\n\n{body}{extra}\n\n"
                f"Working together helps {student} learn and grow. Please reply if you have any "
                f"questions or would like to talk.\n\nThank you for your support,\n{teacher}")
    return 200, {"text": text, "exact": exact}


def ask_ai(instructions, request, temperature=None, shape=None):
    """Returns (status number, answer for the browser)."""
    try:
        reply = ask_ollama("/api/chat", {
            **({"format": shape} if shape else {}),
            "model": MODEL,
            "stream": False,
            "options": {
                "num_predict": 1500,  # a length limit, so the AI can't ramble forever
                **({} if temperature is None else {"temperature": temperature}),
            },
            "messages": [
                {"role": "system", "content": instructions},
                {"role": "user", "content": request},
            ],
        })
        text = reply["message"]["content"]
    except (OSError, ValueError, KeyError) as error:
        print("AI error:", error)
        return 502, {"error": SORRY + "Please try again, or ask a grown-up."}
    # Remove Markdown symbols, which look messy in a plain text box.
    if not shape:
        text = re.sub(r"\*\*|^#+ *", "", text, flags=re.MULTILINE)
    text = text.strip()
    if not text:
        return 502, {"error": SORRY + "Please try again."}
    return 200, {"text": text}


class App(BaseHTTPRequestHandler):
    def send(self, status, kind, body):
        self.send_response(status)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status, data):
        self.send(status, "application/json", json.dumps(data).encode())

    def from_this_computer(self):
        # Stops other websites from using our app (and spending AI money).
        return self.headers.get("Host") in (f"localhost:{PORT}", f"127.0.0.1:{PORT}")

    def do_GET(self):
        page = PAGES.get(self.path.split("?")[0])
        if not page or not self.from_this_computer():
            return self.send(404, "text/plain", b"Not found")
        with open(os.path.join(FOLDER, page[0]), "rb") as file:
            self.send(200, page[1], file.read())

    def do_POST(self):
        if (self.path not in ("/lesson", "/message") or not self.from_this_computer()
                or self.headers.get("Content-Type") != "application/json"):
            return self.send_json(404, {"error": "Not found"})
        if self.path == "/lesson":
            keys, needed, make = ("grade", "subject", "topic", "love"), "topic", make_lesson
            missing = "Please type what the lesson should teach."
        else:
            keys, needed, make = ("student", "kind", "notes", "teacher"), "notes", make_message
            missing = "Please add a few notes for the family."
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 5000:
                raise ValueError
            data = json.loads(self.rfile.read(size))
            details = {key: str(data.get(key, "")).strip()[:500] for key in keys}
        except (ValueError, AttributeError):
            return self.send_json(400, {"error": "Something looked wrong. Please try again."})
        if not details[needed]:
            return self.send_json(400, {"error": missing})
        if self.path == "/message" and details["kind"] not in KINDS:
            return self.send_json(400, {"error": "Please pick a kind of message."})
        if not ai_is_on():
            return self.send_json(200, {"practice": True})
        self.send_json(*make(**details))


if __name__ == "__main__":
    print(f"Open http://localhost:{PORT}")
    print("Real AI: " + (f"ON ({MODEL})" if ai_is_on() else "OFF (practice lessons)"))
    ThreadingHTTPServer(("127.0.0.1", PORT), App).serve_forever()
