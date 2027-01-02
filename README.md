ORDERLY 

Don't Let Me Forget

A small AI-powered planner for a student who forgets things.

Live link: [(https://ordely-cf9t.onrender.com/)] The app runs on a free server, so the first visit can be slow.

What it does:

Turns messy notes or voice-note transcripts into a short summary and action items, with an owner and due date where the notes give them.
Keeps tasks from all notes in one place: Today, Tasks, Overdue and Completed.
Lets me set priority, hours and time, and filter tasks by person.
Breaks a project into steps, using an optional role or assignment PDF.
Saves my notes in a Locker, and warns me in the app when a project is due within an hour.
Downloads a calendar reminder for a project with a submission date.

How to run it locally:

You need the .NET 11 SDK, Node.js and your own Google Gemini API key.

git clone https://github.com/OpHlongwane/Ordely.git
cd Ordely/backend/OrganiserApi
dotnet user-secrets set "Gemini:Key" "YOUR-KEY"
dotnet run

In a second terminal:

cd Ordely/frontend
npm install
npm run dev

Open the link that npm run dev prints.

Decisions and why:

Personal, not shared. I built it for my own projects and schoolwork. The owner is a name taken from the notes.
React and C# ASP.NET Core. I am learning C#, and I wanted to learn React by building with it.
The browser stores the data (localStorage). It needs no database or login.
The API key stays on the server, never in the front end or the repository.
The AI reads text; ordinary code handles dates. Moving a task to Overdue is a date comparison, not an AI guess.
I choose the priority. High-priority tasks get a red border.
Fallback models. If one Gemini model is busy or slow, the next one is tried.
How I used AI

AI tools were a big part of this build. I used Claude (an AI assistant) to break the project into steps and to write most of the code, including the C# back end, the React front end and the Dockerfile. I chose the idea, features, colours and layout, and set the project up on my laptop. I tested it, found what was wrong, worked through the errors with Claude and deployed it. Inside the app, Google Gemini reads the notes and suggests project steps.

Where the AI got it wrong:

1. Duplicate projects. While testing, I clicked "Break it down" more than once and got a copy of the project for every click. The AI-written code did not lock the button while it was waiting. It now shows "Working on it..." and stays locked, refuses a project with the same name and date, and lets me delete projects.

2. Priority. My first task was shown as the most important, although I had not chosen it. Priority should be my decision, so new tasks from notes now start as medium, and the automatic "Matters most" line was removed.

3. Relying on one AI model. The app first depended on a single Gemini model, which was sometimes busy or too slow, so sorting failed. It now has a time limit and automatically tries other Gemini models.

Test samples

See the samples folder: meeting notes, a voice note, information with no tasks, and unclear notes with missing owners and dates.

What does not work yet, and what I would improve:

Data stays on one device and is lost if browser data is cleared. I would add a database and login.
In-app warnings only appear while the app is open, and only for projects.
A task becomes overdue by date; its time is shown but not used.
There is no in-app voice recording; voice notes are pasted as transcripts.
AI results can be wrong or slow, so they should be checked.
I would add automated tests and CI/CD.
