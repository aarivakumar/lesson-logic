# Requirements

Our list of planned features for **Teaching Assistant**.

## The big idea

**US teachers who teach grades K–5** have too much extra work. It takes time away from their
students. Our web app uses AI (a computer helper that can write) to make fun lessons and write
messages to parents. Then teachers have more time for the students who need help.

## Rules for every feature

- The teacher always reads and can change what the AI writes, before anyone else sees it.
- Use **pretend students only** for now. Real student information is private.
- No passwords or AI keys in our files. Our code is public.
- Words on the screen are friendly and simple.

## Make a fun lesson
- **Status:** Building (uses a free AI model on our computer, with Ollama)
- **Asked by:** our team, 2026-12-02
- **Who it's for:** US teachers who teach grades K–5.
- **Problem or need:** Making a fun lesson for each kid takes a lot of time.
- **Why they have it:** Teachers have too much extra work, so they have less time for students who need more help.
- **Our idea:** The teacher picks a kid, types what to teach and what the kid loves. The AI creates a fun, interactive lesson (a bit like IXL) that the kid does in the app.
- **Other ideas we talked about:** A plan about what the student needs help with. We changed it because the team wants a fun lesson for the kid.
- **User flow:**
  1. The teacher opens the app and sees the "Fun lessons" screen.
  2. They pick a student and a subject.
  3. They type what the lesson should teach, and something the kid loves (like dinosaurs).
  4. They click "Make a fun lesson" and wait a moment.
  5. They read the lesson and change anything they want.
  6. They click "Assign to student".
     Then the kid signs in, clicks "Start lesson", reads the story and the teaching page,
     and drags answers into a box in a game world (or taps). A wrong answer shows why, and the question comes back later.
  7. If they forgot to type what to teach, a friendly note asks them to.
  8. If the AI has a problem, a friendly note says to try again.
- **Done when:**
  - [ ] With the real AI on, "Make a fun lesson" shows a new lesson about my topic and the thing the kid loves.
  - [ ] I can change the words and assign the lesson.
  - [ ] If the topic box is empty, a friendly note tells me what to do.
  - [ ] The student's name is not sent to the AI.
  - [ ] A kid can do the lesson in the app and see a score.
  - [ ] The teacher sees how many the kid got right on the first try.

## Assign a lesson to a student
- **Status:** Building
- **Asked by:** our team, 2026-12-02
- **Who it's for:** US teachers who teach grades K–5.
- **Problem or need:** After making a lesson, teachers need to give it to the right student and keep track of it.
- **Why they have it:** Making and handing out lessons takes time away from students.
- **Our idea:** One "Assign" button saves the lesson under the student's name.
- **Other ideas we talked about:** none yet
- **User flow:**
  1. The teacher makes a lesson and checks it.
  2. They click "Assign to student".
  3. The lesson shows up in the "Assigned lessons" list.
  4. If they made a mistake, they click "Remove".
- **Done when:**
  - [ ] When I click "Assign to student", the lesson shows up in the list with the student's name.
  - [ ] When I reload the page, the assigned lesson is still there.
  - [ ] When I click "Remove", the lesson goes away.

## Write a message to parents
- **Status:** Building (uses a free AI model on our computer, with Ollama)
- **Asked by:** our team, 2026-12-02
- **Who it's for:** US teachers who teach grades K–5.
- **Problem or need:** Writing emails, messages, and updates to parents takes too long.
- **Why they have it:** Our team found that teachers often take 2–3 hours to draft an email to parents.
- **Our idea:** The teacher picks a student and a kind of message, then types a few notes. The AI writes a draft.
- **Other ideas we talked about:** none yet
- **User flow:**
  1. The teacher clicks "Parent messages".
  2. They pick a student.
  3. They pick email, text message, or weekly update.
  4. They type a few notes and click "Write a draft".
  5. They read the draft and change anything they want.
  6. They click "Copy" and paste it where they send messages.
  7. If the notes box is empty, a friendly note asks them to add some.
- **Done when:**
  - [ ] When I type notes and click "Write a draft", a message with the student's name and my notes shows up.
  - [ ] Email, text message, and weekly update each look different.
  - [ ] Facts about the student only come from my notes.
  - [ ] Emails and weekly updates include ideas to help at home.
  - [ ] When I click "Copy", I can paste the message somewhere else.

## Later ideas (not planned yet)

- Teacher sign-in.
- Send emails right from the app.
- Messages in other languages for families.

## Math learning game with a score
- **Status:** Building
- **Asked by:** our team, 2026-12-02
- **Who it's for:** Kids in grades K–5, with a teacher who picks the game.
- **Problem or need:** Lessons should be more fun, with games kids can play.
- **Why they have it:** Reading a lesson is not as fun as playing it, and a score shows how the kid is doing.
- **Our idea:** A learning game with real math questions and a score, a bit like an IXL lesson.
- **Other ideas we talked about:** Games written inside the lesson words. We picked an on-screen game with a score.
- **User flow:**
  1. The teacher clicks "Math games".
  2. They pick a student and a math skill, then click "Assign game".
  3. The kid clicks "Play" next to their name.
  4. A math question shows up. The kid drags an answer into the box.
  5. Right answer: a cheer, and the score goes up 10.
  6. Wrong answer: the piece bounces, the kid tries again, and the score goes down 5 (never below 0).
  7. At 100 points the kid wins.
  8. The teacher sees each kid's best score in the list.
- **Done when:**
  - [ ] When I assign a game and click "Play", a math question shows up.
  - [ ] The score goes up for a right answer and down for a wrong one.
  - [ ] At 100 I see a winning message.
  - [ ] When I reload the page, the best score is still there.

## Sign in as a teacher or a student
- **Status:** Building (pretend sign-in, no passwords)
- **Asked by:** our team, 2026-12-02
- **Who it's for:** K–5 teachers and their students.
- **Problem or need:** Teachers and kids need to see different screens.
- **Why they have it:** Kids should see their own work, not the teacher tools.
- **Our idea:** Two buttons: "I'm a teacher" and "I'm a student". Students type a class code and pick their name.
- **Other ideas we talked about:** Real accounts with passwords. They need a grown-up's help to keep kids safe.
- **User flow:**
  1. A person opens the app and picks "I'm a teacher" or "I'm a student".
  2. A teacher types their name and sees the teacher tools.
  3. A student types the class code, picks their name, and sees only their lessons and games.
  4. A wrong code shows a friendly note.
  5. "Sign out" goes back to the start.
- **Done when:**
  - [ ] A teacher and a student see different screens.
  - [ ] A wrong class code shows a friendly note.

## Make a class and assign work to it
- **Status:** Building
- **Asked by:** our team, 2026-12-02
- **Who it's for:** K–5 teachers.
- **Problem or need:** Assigning work one kid at a time is slow.
- **Why they have it:** A teacher has a whole class.
- **Our idea:** The teacher makes a class, gets a class code, and assigns a lesson or game to everyone at once.
- **Other ideas we talked about:** none yet
- **User flow:**
  1. The teacher clicks "My classes", types a class name, and checks the students.
  2. They click "Make class" and see the class code.
  3. They pick the class and a math skill, then click "Assign to class".
  4. Each student in the class sees it after signing in.
- **Done when:**
  - [ ] A new class shows a code.
  - [ ] A game or lesson assigned to the class shows up for each student in it.

## Drag-and-drop video game world
- **Status:** Building
- **Asked by:** our team, 2026-12-02
- **Who it's for:** Kids in grades K–5.
- **Problem or need:** Games should be fun and interactive.
- **Why they have it:** Typing answers does not feel like a video game.
- **Our idea:** Video game worlds (space, dinosaur jungle, castle) where kids drag and drop answers to do math.
- **Other ideas we talked about:** Typing answers (what we have now).
- **User flow:**
  1. The kid signs in and clicks "Play".
  2. They see a game world with a math problem and answer pieces.
  3. They drag a piece to the right spot (or tap the piece, then tap the spot).
  4. Right: the character moves ahead. Wrong: the piece bounces back.
  5. They reach the finish and see their score.
- **Done when:**
  - [ ] I can drag an answer with a mouse and with a finger.
  - [ ] Right and wrong answers look different.
  - [ ] I can finish a level and see my score.

## Online demo
- **Status:** Building (waiting for a grown-up to turn on GitHub Pages)
- **Asked by:** our team, 2026-12-02
- **Who it's for:** People we want to show the app to.
- **Problem or need:** The app only opens on our computer.
- **Why they have it:** Other people can't visit a localhost link.
- **Our idea:** Put the app on GitHub Pages. The AI is pretend there, and the screen says so.
- **Other ideas we talked about:** Real AI online. GitHub Pages can't run our server or Ollama.
- **User flow:**
  1. A visitor opens the demo link.
  2. They see a note that this is a demo with a pretend AI.
  3. They sign in, make a class, play games, and try practice lessons and messages.
- **Done when:**
  - [ ] The demo link opens the app.
  - [ ] A note says the AI is pretend.
  - [ ] Making a lesson and a message works with practice patterns.
