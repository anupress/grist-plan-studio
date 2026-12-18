# Plan Studio — a custom widget for Grist (by ANUPRESS)

[![License: MIT](https://img.shields.io/badge/License-MIT-2563EB.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.23.0-0F1B2D.svg)](CHANGELOG.md)
[![Live demo](https://img.shields.io/badge/live_demo-try_it-16a34a.svg)](https://anupress.github.io/grist-plan-studio/)

Plan Studio shows a table you already keep in Grist as a **Gantt chart**, a **timeline**, a
**board**, a **calendar**, a **booking grid**, a **workload** or an **agenda** for your phone, and writes every change
straight back to that table. It maps onto your own columns, follows Grist's filters and linking, prints to PDF,
and runs entirely in the viewer's browser: there is no server, and nothing leaves your document.

**The guide:** [anupress.com/grist-gantt-chart](https://anupress.com/grist-gantt-chart/) · **Overview video (3 minutes):** [youtu.be/PBQ60NiOPJk](https://youtu.be/PBQ60NiOPJk)

Paste this into Grist (**Add widget → Custom → Enter Custom URL**):

```
https://anupress.github.io/grist-plan-studio/
```

![A website relaunch as a Gantt chart: parent tasks, dependency arrows and the critical path](docs/images/gantt.png)

## Try it without Grist

Opened in a plain browser tab, the widget runs on sample data and saves nothing:

- **[A website relaunch](https://anupress.github.io/grist-plan-studio/)**: every view, switched
  from the toolbar
- **[Pop-up stores over weekends](https://anupress.github.io/grist-plan-studio/?example=stores)**:
  the booking grid, with no dates at all

## The eight views

| View | Rows are | What you do in it |
|---|---|---|
| **Gantt chart** | tasks, with parents and dependencies | drag bars and their ends, link tasks, fold parents, show the critical path |
| **Timeline** | a band per person, room or project | drag a bar to another band to reassign it, or along it to move its dates |
| **Board** | cards in a lane per status, person or any other column, optionally in rows (swimlanes) | drag cards between and within lanes and rows, add cards, set lane limits, fold a lane |
| **Calendar** | a month or a week, a bar for each task on its days | drag a bar to another day; the task keeps its length |
| **Booking grid** | resources × days, weeks, months or your own periods | see free cells counted per period, click one to book it, spot double bookings |
| **Workload** | people × days, weeks or months, hours against capacity | see who is over and when, list the tasks behind a cell, **Level** the plan |
| **Agenda** | open tasks under the day they need someone | late first, then today, tomorrow and the weeks ahead; **Mine** or **Everyone**; the first view on a phone |
| **Overview** | the plan in numbers: counts, and a bar for each value of a column | see how many tasks are open, late or done, by status, person or project; click a value to see only its tasks; print it as a one-page report |

![The same plan as a board, a lane per status](docs/images/board.png)

![Pop-up stores × weekends in the booking grid, free cells counted per weekend](docs/images/booking-grid.png)

![The timeline, a band per person](docs/images/timeline.png)

![The workload: hours against capacity per person and week, with the days over capacity said in words](docs/images/workload.png)

![The agenda: late tasks first, then today, tomorrow and the weeks ahead, each with its due day](docs/images/agenda.png)

![The calendar: a month, a bar for each task on the days it covers, today as a filled circle](docs/images/calendar.png)

## Workload and levelling

Each person gets a row, and each cell the hours asked of them against the hours they have. Hours come
from an **Hours of work** column (or person-days, when its name says days), spread over the task's
working days and split between its people; without one, each task takes a full working day of each of
its people, and the view says it assumes so. Capacity is 8 hours on every working day (set in
**Settings**), scaled by a column of the people table: hours a week (40, 24) or a share (0.5, 50 %).
Weekends, public holidays and a holidays table count as days off; a row of that table that names a
person is that person's day off.

With a time-entries table (see [Time tracking](#time-tracking)), the toolbar switches between
**Planned**, **Logged** and **Remaining** hours. Logged shows the time entries on their days, against
each person's capacity. Remaining takes the time logged on each task off its hours and spreads the rest
over its working days from today on; a task that should have ended puts what is left on the next
working day, and its cell says it is late.

**Level** moves tasks later until nobody is over capacity, in the plan or, in Remaining, in what is left of it. Only tasks that take part in an overload
move, each inside its slack: it still ends before anything that waits for it, before its due date and
by the end of the plan, so no other task has to move. Tasks that have started, are done, are milestones
or parents, or have dates from formulas stay where they are. You see the moves before anything is
written, and one Undo takes them all back.

## Use it in Grist

1. In your document, add a widget and choose **Custom**.
2. Paste the widget URL (above) into **Enter Custom URL**.
3. Accept **Full document access** when Grist asks.

Full access is needed because the widget reads more than its own table (the people a task is
assigned to, a holidays table, the periods of a booking grid), reads column types so it never writes
a formula, and writes your changes back. It shows the table you chose when adding the widget.

**Your columns, not ours.** Plan Studio never asks for a schema. It works out which column is the
start, the end, the due date, the assignee, the status and so on, and the **Settings** button shows
what it found and lets you change it:

- Grist's Project Management, Lab Project Management, Rental Management and Content Calendar
  templates are recognised whole and need no setup.
- Any other table is matched by column names in English, German and French. A role with no column
  offers **Add a column for it**.
- An empty table (Grist's new Table1) offers three starter templates: a project plan, an event
  booking plan and a room booking. Each asks first, and Grist's Undo takes it back.
- When it cannot tell which columns hold the dates, the message offers **Set up my plan**: three questions in plain
  words (which column says when a task starts, when it ends or is due, and who does it), the plan's own sentence
  and “3 of 4 tasks have a date and will be drawn” updating under them, and **Show my plan** saves the mapping as
  Settings would. **More options in Settings** is one click away.

### Settings

![The Settings panel: a sentence saying what the columns will do, then the name and the dates](docs/images/settings.png)

One panel, three tabs, so a beginner sees three questions and an expert still finds every option:

- **Columns** starts with a plain sentence about what your choices will do (“Each task is named by
  “Task” and drawn from “Start” to “End””), with how many columns are set and **Detect again**. Below it
  are the name and the dates; the other ways to give a date (a due date, a duration) sit in a fold that is
  open when you use them. The columns only other views read are one fold further down, each one saying
  which views use it.
- **This view** holds the options of the view on show: the Gantt chart's colours, how dates are read and
  which days count; the board's cards and lanes; the workload's day and capacity. It opens first the next
  time you come back to it, because the panel remembers its tab in your browser.
- **More** lists the options of the other views, in folds, and the interface language.
- **Find a setting** at the top searches all three at once, in the language you use, by the setting's
  name and its explanation; the results say which tab each one lives on.

Saving writes the column mapping and the options into the document for everyone who opens the page
(the panel says so); the language stays in your browser.

**Every change is one Grist action.** A drag writes one row, or one bundle when dependants move
with it, so one Ctrl+Z, in Grist or in the widget, takes the whole change back. Formula columns are
never written. When access rules refuse a write, the widget puts the bar back and shows Grist's
reason.

**Linking works both ways.** Select by a People or Projects list and the widget narrows to it; new
tasks, cards and bookings get the selected value so they stay in view. Picking a task moves Grist's
cursor, so a linked card shows it.

Plan Studio works the same in **Grist Desktop** (tested in 0.3.16 on Windows).

**Self-hosted Grist** takes the same address: paste `https://anupress.github.io/grist-plan-studio/` as above,
with no `.json`. An admin can also put Plan Studio, Advanced Charts and Invoice Studio in the Custom widget picker,
so nobody has to paste anything. There are two ways (Grist's own README, under `GRIST_WIDGET_LIST_URL` and Plugins):

- Start Grist with `GRIST_WIDGET_LIST_URL` set to `https://anupress.github.io/grist-plan-studio/manifest.json`.
  This replaces Grist's own list, which by default holds Grist Labs' widgets, so those leave the picker.
- To keep both lists, add ours as a plugin: a folder `plugins/anupress` (in Grist's `plugins` folder, or in
  `$GRIST_USER_ROOT/plugins`) holding our `manifest.json` saved as `widgets.json`, next to this `manifest.yml`.
  Restart Grist.

```yaml
name: ANUPRESS widgets
components:
  widgets: widgets.json
```

Either way the widgets still load from `anupress.github.io`, so the people who use them need to reach it.

## Printing

**Print** in the toolbar (or Ctrl+P in the widget) prints the view on show, A4 or A3 landscape. A
Gantt chart or timeline either fits the page width or keeps its zoom, split into page-wide slices.
Every page repeats the title and the header, and rows never split across a page edge. Choose "Save
as PDF" in the browser's print dialog for a PDF. **Save as PNG**, in the same panel, draws the same layout as
a picture for a slide or a message. It is drawn by the browser from the printout, so it is the layout of the
printout, in light colours whatever the theme; a plan too large for a picture says so and points to the PDF.
Tested in Chrome: a browser that will not draw it says so too. The agenda has no printout.

## First use and help

Each view opens with a one-sentence **tip** over it that says what to try (“Drag a bar to move a task, or its edge to
change its length”), with a **Help** button. It comes once per view, and stays away in this browser once it is closed or
the help has been opened. **?** (the key, the toolbar's button, or the tip's Help) opens the help: what the view is for,
what can be done in it, what search, Display and Settings do and do not do (they never change your table, and every
change is one step in Grist's Undo), and the keys.

## Languages and keys

English, German and French, following Grist's language (or chosen in Settings). Dates, week
numbers and key names follow the language.

The main actions have keys: arrows select, Alt+arrows move, Enter opens quick edit, Ctrl+Z
undoes. **/** goes to the search, **D** opens or closes Display, **?** opens the help: what the view is for, what to try, and the keys of the view on show. Dialogs keep the focus and give it back, a
selection is announced to screen readers, and the booking grid has a cell cursor.

## Time tracking

Hours worked go in a table of their own, beside the tasks: a row per entry, with the task, the person,
the day, a start and an end (from a timer) or just hours (logged by hand), and a note. Plan Studio
finds such a table by its columns, or picks one in **Settings**; without one, **Settings → More → Time
tracking → Add a time-entries table** makes it after asking (Task, Person, Date, Started, Stopped,
Hours, Note, named in the interface language).

- **A timer** starts from a task's quick edit (Enter on a bar or a card). It is a row with a start and
  no end, so it lives in the document: it keeps running through a reload, a closed laptop or another
  browser. The toolbar shows it with its task and time, and Stop. Starting another stops the first in
  the same step; a timer stopped within a minute logs nothing. Each start and stop is one Undo.
- **Logged against planned**: a card says "36 of 60 h logged", or how many hours over; the quick edit
  and the Gantt bar's tooltip say how many are left.
- **The workload** shows the hours logged, or what remains of the plan once they are taken off.
- **The timesheet** shows one person's week, or everyone's: a row per task, the hours of each day and
  the totals, against the hours that person has that week. A click on a day logs time there, and
  **Download CSV** hands the week's entries to a spreadsheet (semicolons and decimal commas where the
  language writes them so).

Grist does not tell a widget who is signed in, so Plan Studio asks whose timer it is the first time
and remembers the answer in this browser.

## Agenda, calendar and reminders

The **Agenda** lists the tasks that are not finished (Done ticked, progress full, or a status such as
Done, Erledigt or Terminé) under the day they next need someone: **Late**, with how many days, then
**Today**, **Tomorrow**, **Under way**, this week, next week, later, and the tasks with no date. A table
that cannot say a row is finished (no Done, Status or Progress column), such as bookings, has nothing
late. **Mine** shows the tasks of the person this browser says it is, asked once and the same answer the
timer uses; **Everyone** shows all. Under 600 px wide the Agenda is the first view, and the toolbar
folds into one menu and the controls a thumb can hit.

![The agenda on a phone](docs/images/agenda-phone.png)

- **Add to calendar**, from the Agenda (the dates it shows) or a task's quick edit, downloads an .ics
  file. A task that can be finished goes in as its due day (its end), a booking as the days it runs.
  You choose the reminder first: 9:00 the day before, 9:00 on the day, 9:00 three days before, or none.
  Each event keeps the same id, so importing the file again updates it instead of adding a copy.
  Whether a calendar app keeps an imported reminder is the app's choice; if yours does not, set its
  own notification.
- **Email reminders** (**Settings → This view** on the Agenda, or the Agenda's button) write a short Google Apps
  Script for your document. Grist's own email action is for paid plans and cannot run on a date, so
  this one runs in your Google account instead, free: every morning it emails each person the tasks
  that are late or due in the next few days, at the address in the Email column of their row in the
  people table, or everyone's to one address. It reads the document through Grist's REST API with your
  own API key, which you paste into Google's editor and never into Plan Studio. A free Google account
  can send 100 emails a day, a Workspace account 1,500. Anything else that can call that API and send
  mail, such as n8n or Make, can do the same.

## The calendar

A month or a week as seven columns, and a bar for each task on the days it covers: a task that runs over
several weeks is a bar on each row it touches, squared off where it continues. Weekends and holidays are
tinted, finished tasks struck through, today is a filled circle. A day with more bars than a month's cell holds
says `+3 more`, and a click on it (or on a day's number) opens that week, where every bar fits and carries
who and what state it is in.

**Drag a bar to another day** and the task keeps its length and moves there, by the rules the Gantt chart
uses: a task with only a due date moves its due date, dates that are formulas refuse, and what waits for the
task is asked about. Alt + arrows move it a day, Alt + up and down a week; PageUp and PageDown step the
month. A touch drags after half a second's rest, so a swipe still scrolls. The calendar has seven columns to
fill, so on a phone the Agenda opens instead, and a saved view of the calendar opens as the Agenda there.

## Overview

The plan in numbers, for a lead or a sponsor. A row of counts (**Open**, **Late**, **Due in 7 days**, **Done**, **No dates**),
then a bar for each value of a column, **By** one column and, if you like, **And by** another (the status and the person
to begin with; any Choice, Reference or yes/no column, and a Text column that is the person, the status or the project):

![The overview: counts, then a bar for each status and each person, done, open and late](docs/images/overview.png)

- A bar is as long as its group is big against the biggest one, and is split into **done** (green), **open** (blue) and
  **late** (red), with the same numbers in words beside it: “2 done · 1 late · 3 open”. Late is red and always says so.
- The tasks that count are the ones that do the work: a parent (its children carry it) is left out, and late is the
  agenda's: not finished, and its end has passed. A table that cannot say a task is finished has nothing late.
- Click a value (“Doing”, “Ann”): the view you came from opens with that filter on, and the strip above says “2 of 12 shown”.
  **Clear filters** brings the rest back. The overview counts what the search and chips leave, like every view.
- **Needs attention** lists the late tasks, the longest first, and **Next milestones** the ones coming up; click a task to edit it.
- **Print** (or Save as PNG) makes the one-page report. The columns chosen are kept in this browser and by a saved view.
  A task with several people counts under each of them, and the page says so.

## More fields in the edit window

The edit window shows the columns the widget uses (name, dates, status, who, progress ...). **Settings → More → Edit window**
lets you add up to eight more columns of the table (a sponsor, a budget, notes, a yes/no, a date, a Reference) under **More
fields**. Each is edited with the right control for its type, and only the cells you change are written, in the same step as
the rest. The choice is kept in the document with the other settings, so everyone who edits sees the same fields. A column a
role already uses is not offered twice, and a formula column is shown but locked.

A list with eight or more choices, such as **Parent task**, **Depends on** or any other Reference column, has a search box above it.
Type a few letters of a name, or several words in any order. What is chosen stays in view. **Enter** in the box does not save the
window, and **Esc** clears the words before it closes the window.

## Delete and duplicate

A task's edit window (double-click a bar, a card or a row, or select it and press Enter) has **Duplicate** and **Delete**,
and the **Del** key deletes the selected task. Both are one step in Grist's Undo, in every view.

- **Delete** asks first. A task with sub-tasks asks what happens to them: **keep them, one level up** (they take the
  deleted task's own parent) or **delete them too**. Anything that waited for a deleted task stops waiting for it, in the
  same step, so one Undo puts back the rows and the links together.
- **Duplicate** copies every column that is not a formula, with the name marked “(copy)”, and opens the copy so it can be
  renamed. A task with sub-tasks asks whether to copy them too: each copy sits under the copy of its parent, links between
  the copies point at the copies, and links to anything else stay as they were.
- **Cancel**, in the window of a task you have just made (**+ New task**, a day in the calendar, **Add sub-task**, a free cell in the
  booking grid), takes that task away again, with an Undo. The task is written at once so you can see it and drag it. **Save**, the
  **×** and **Esc** keep it. Cancel on a task that already existed changes nothing.
- Neither is offered to someone who cannot edit the document.

## Copy, repeat and add several tasks

- **Copy…** (in a task's menu and in its edit window) makes the task again on a later day, or every few days, weeks or months,
  or until a day you give: "every Monday until the end of the year". A task with sub-tasks is copied with them, every date
  moving by the same number of days. The copies start over (not started, no progress, no day it was done) unless you untick that.
  All the copies are one step in Grist's Undo. This is how to repeat a task and how to use a finished phase as a template.
  Months are calendar months: the 31st plus a month is the last day of the next one.
- **Add several tasks** (**More**) takes a list, one task a line, typed or pasted from a mail or a spreadsheet. A line indented
  under another becomes its sub-task; bullets, dashes, numbers and `[ ]` boxes at the start of a line are dropped. Give them a
  start day and a length and they can follow one another (each waiting for the one before) or all start together. It says how many
  tasks it will make, and between which days, before it writes. **Add several sub-tasks…** in a task's menu puts them under that task.
- **The menu on a task**: right-click a bar, a row, a card or a calendar chip, or press Shift+F10: edit, open Grist's card, add a
  sub-task, indent or outdent (also `]` and `[`), mark done or open again, duplicate, copy, delete. Done and open go through whatever
  the table has: the Done box, the status (the choice that means finished, or the first that does not), the progress and the day it
  was done.
- **More** in the toolbar also holds: Set baseline, Critical path and Close the gaps (once a task waits for another), Fold all and Unfold all,
  **Copy as text** (a table to paste into a mail or a spreadsheet), **Download as CSV** and Print. Both exports are the tasks on
  show with their outline number, dates, days, status, people and progress.
- **Outline numbers** (1, 1.1, 1.2.1) are a column beside the names in Display, in the Gantt chart.

## Links: which ends, and how many days between

A link has more than "finish to start". Click an arrow in the Gantt chart to say how the task that waits is tied to the one it
waits for: **finish to start** (the default), **start to start**, **finish to finish** or **start to finish**, and a **lag** in
days (working days when the plan counts working days), which may be negative to let them overlap. The sentence in the dialog
follows what you choose ("“B” starts 2 days after “A” starts."); arrows run between the ends they join, a link that is not kept turns
red, and the push that moves the tasks that wait, Level, and the critical path all follow the type and the lag.

The type and the lag are two columns of the task that waits (**Link type** and **Lag (days)**, found by name, or added after asking when
you save the dialog) and hold for everything it waits for: one setting a task. Without the columns every link is finish to start
with no lag, as before. The demo has three such links.

## Select several tasks

- **Ctrl (or Cmd) and click** adds a task to the selection or takes it out; **Shift and click** selects every task between this one and
  the one clicked before, in the order they are drawn. In the Gantt chart, **Shift and drag** over the empty part of the chart draws a
  box that selects every bar it touches. **Ctrl+A** selects everything drawn; **Esc** lets go; a plain click selects one task again.
- A strip above the view says how many are selected and offers: **Mark done** and **Mark open**, **Set…** (a column and a value, the
  same for all: status, person, project, a number, a yes/no, a date), **Move dates…** (the same number of days, working days when the
  plan counts them), **Delete…** (it asks, and says what happens to sub-tasks that are not selected) and **Clear**. A right-click on one of
  the selected tasks shows the same. Each is one action, one step in Undo.
- **A bar dragged from the selection takes the others along**, by the same number of days: the preview shows them moving. The tasks
  that wait for them are offered a move too, once for all.
- **On the board, a card of the selection dragged to a lane takes the others along**: each takes the lane's value (and the swimlane's),
  and they land one after the other where the card is dropped, in the order the board draws them; the others dim while it moves, and
  the lifted card says how many go with it. One Undo.
- Selecting works in the Gantt chart, the timeline, the board, the calendar and the agenda. **Copy as text** and **Download as CSV** then
  take only the selected tasks.

## Groups in two levels, and the overview's sums

- **Group** in the Gantt toolbar puts the rows under headings; **then** (it appears once there is a first group) lets each heading hold
  groups of its own: status, then person; project, then status. Each level folds on its own, and Fold all folds both. A sub-task stays
  under its parent only inside the same inner group. The choice is kept in this browser and by saved views.
- **Count** in the Overview's toolbar adds up a number column (hours, a budget, a price) instead of counting tasks: the key figures
  gain its total and how much of it is done, and every bar is that sum, in words, with the number of tasks beside it.
- **By** in the Overview also offers **the week** and **the month tasks end**: how many tasks, or how many hours or euros, end in each
  week, done, late and still open. (A week is not a column of your table, so a click on it filters nothing.)

## Close the gaps, blocked tasks, checklists, sorting, the calendar's bar edges

- **Close the gaps…** (in **More**, in the Gantt chart): every task that waits for others moves up to the first day its links allow
  (link type, lag and the working calendar all count) and keeps its length. Nothing moves before today; tasks already started or
  finished stay. A dialog lists the moves first; one Undo takes them all back.
- **Blocked**: a yes/no column (found by name, or added from Settings) marks a task that cannot go on until something else happens; a
  status such as “Blocked” counts too. The bar is striped, the card, the agenda and the edit window say so in words, and the Overview
  counts them among the tasks that need attention.
- **Checklist**: a text column with one item to a line, such as `[ ] book the room` and `[x] send the invitations`. The edit window shows a
  box for each item, a pencil to reword it, a cross to remove it and a line to add one; a card, a bar's tooltip and the agenda say
  “1 of 3 checked”. Nothing is written until **Save**, and only the lines you ticked, reworded, removed or added change in the cell.
- **Sort by, then by, and then by** (in **Display**): up to three keys, each a date, the name or any column; a row that ties on the
  first is told apart by the second. Empty values come last and the table's own order breaks the last tie, so sorting twice shuffles nothing.
- **In the calendar, drag the edge of a bar** to change the day a task starts or ends, **drag across empty days** to add a task that
  runs over them, or press **Alt+Shift+← →** to end it a day earlier or later. One Undo each.

## Dates like the table's, and deadlines

- **Display › Dates** writes the days the way the table writes them: the format of the **Start** column in Grist (`DD/MM/YYYY`,
  `MMM D, YYYY`, `dddd, D MMMM`…), with the month and weekday names in the interface's language. It applies to the lists, cards,
  tooltips, labels and dialogs; headers (months, weeks) keep the language's own names. The choice is kept in this browser, and by saved
  views. The format is read when the widget loads, so a changed column format shows after a reload.
- **Deadline**: a task with an end of its own and a different **Due** date has a deadline. The Gantt chart marks it with a thin flag at the end
  of that day, red when the plan ends after it; the tooltip and the screen-reader label say “Due 22 Oct, ends 1 day after it”, and a board
  card says “Ends 1 day after its due date”. A due date that is the end itself, or the only date a task has, is not a deadline.

## The files of a task

If the table has an **Attachments** column (found by its name, Files or Attachments or Anhänge or Pièces jointes, or as the table's only one), Plan Studio shows what is in it:

- **Hover a bar** in the Gantt chart, or a bar in the timeline or a booking in the grid: under the dates it shows the first three files, a small picture for each photo or drawing (PNG, JPEG, GIF, WebP, SVG, AVIF, BMP) and the type for the rest (PDF, Word…), each with its name, and "and 2 more" when there are more.
- **The edit window** lists up to twelve, larger; a click opens the file in a new tab.
- Read-only: files are added in Grist or with File Studio. A hover reads the attachments with a read-only link that Grist hands the widget and that runs out after a few minutes; the widget renews it, shows it to nobody, and keeps it only in memory. Nothing is written to the document.

## Search and filters

A strip under the toolbar, in the Gantt chart, timeline, board, calendar, agenda and workload (the booking grid has its own
filter for the resources). **Search by name** keeps the tasks whose name, or the name of a group above them, has every word
you typed at the start of a word (from three letters, anywhere in one); capitals and accents do not matter. Next to it a chip
for each of **who**, **status** and **project**, and **+ Filter** adds a chip for any other Choice, Reference, list or yes/no
column. A chip opens a list of its values, each with how many tasks it would show given the other filters, and a value none
are left of stays in the list at 0.

- **Mine** (first in the strip, in every view but the agenda, which has its own) keeps the tasks of the person this
  browser says it is: asked once, the same answer the timer and the agenda use. It is the person chip, set for you, so
  the counts, the saved views and **Clear filters** treat it like any other choice; a second click puts everyone back.
- **In words**: the strip says “5 of 22 shown” with **Clear filters**; a filter that leaves nothing says so and offers the
  way back. A printout says it is filtered.
- **Nothing is written.** The filters decide what a view draws and nothing else: they stay in this browser, per table, and
  a saved view carries them (applying a view with none clears them).
- **A task still follows its tasks.** In the Gantt chart, timeline, workload and agenda a group stays when any task under
  it stays, and a group's bar spans the tasks shown; on the board and the calendar each row stands on its own values.
  Moving a task still asks about every task that waits for it, shown or not; a board lane's limit still counts every
  open card (“2 of 13” says how many the filter hides); a task you add stays on show until you change the filters.
- **The workload counts only what is shown**, and says so; **Level** is off while a filter is on, because a move could
  run into a task the filter hides.

## Display

**Display** in the toolbar (every view; **D** is its key) opens a panel under it that leaves the view in
sight, so each choice shows at once. The same table can be a dense list for one person and a roomy plan for another:

- **Row height**: comfortable or compact (rows 24 px instead of 32, bars 16 px instead of 20; board cards, calendar bars, the
  agenda's rows, the workload's people (44 px instead of 58) and the booking grid's tracks sit closer too).
- **Sort rows by** (Gantt chart): start date, end date, name or any column; siblings are sorted among themselves,
  so a task stays under its parent; empty values go last, and a Choice goes by its own list (To do, Doing, Done).
- **Sort cards by** (board): the same choices, inside each lane. While it is on, a card can still go to another lane, but
  not up or down by hand, and the board says so; turn it off to put the cards in your own order again.
- **Sort lanes by** (timeline): by name, the busiest first, or whoever starts first; the lane of tasks with no value stays on top.
- **Colour by**: any Choice, Reference, list, text or yes/no column, in place of what Settings says.
- **Names on bars**: in the bar when they fit (else beside), always beside, or none.
- **Show**: week numbers, weekends and the today line, each on or off.
- **Columns beside the names** (Gantt chart): up to three, any column; the headings line up with the cells.
- In the calendar a day has its own **+** (shown where the pointer or the focus is, and faintly on a touch screen), and a
  double click on a day's empty part does the same: a task dated that day, with its quick edit open. **+ New task**
  in the toolbar makes one for today.
- The agenda has **+ New task** too (a task for today, with its quick edit open): in **Mine** it is yours, so it stays on your list.

These are this browser's choices, per table; a saved view keeps them; nothing is written to the document.
**Back to the defaults** undoes them all.

![Display: compact rows, Status and Owner beside the names, and the panel](docs/images/display.png)

## The board: swimlanes, folding, sub-tasks

- **Swimlanes** (the picker beside **Lanes**) split every lane into rows, one for each value of a second column: the person,
  the project, a priority. A card dropped in another row takes that row's value as well as the lane's, in one step you can
  undo; a card dropped on an empty row (a person with no task yet) assigns it. The lanes' titles stay on top while you scroll,
  each row says how many cards it holds, and **Add card** in any cell creates the task with both values already filled in.
  The choice is kept in this browser and by saved views; nothing is written to the document.
- **Fold a lane** with the arrow in its title: it shrinks to a strip with its count and its name standing up, which is still a
  place to drop a card (it goes to the end of the lane). Folded lanes are remembered in this browser.
- **Sub-tasks**: a card whose task has sub-tasks says how many are done, in words ("2 of 5 sub-tasks done") with a short bar.
- **Keys**: **Alt + Shift + ↑ ↓** moves the selected card to the next row; the other arrows work across rows as they did across lanes.
- A formula column cannot be written, so a lane or row column that is one only lets cards move where its value stays the same.

## Getting around

In the Gantt chart and the timeline:

- **Drag the empty part of the chart** to move across it, in any direction (with a mouse or a pen; a finger scrolls it as it
  always did). A drag that starts on a bar still moves the bar, so nothing is written by moving about.
- **Ctrl and the wheel** zoom, and so does a pinch on a trackpad, one step at a time. The day under the pointer stays under
  it, so you zoom into the week you are looking at. The plain wheel and Shift and the wheel scroll as before.
- **Drag the edge of the names**, in the heading, to widen or narrow them (the arrow keys do it too, Shift for big steps;
  a double click or Home puts the width back). The Gantt chart and the timeline each keep their own, in this browser, and
  a saved view carries them.

## Plan against actual

A plan slips. The Gantt chart can remember what each task was promised for and show how far it has drifted, and when it
really finished:

- **Set baseline** (in the Gantt chart's **More** menu) remembers today's start and end of every task as its plan, in two Date
  columns, **Planned start** and **Planned end** (or **Baseline start**, **Geplanter Beginn**, **Début prévu** and the like:
  they are found by name, and added after asking when the table has none). It is one step in Grist's Undo. When some tasks
  have a plan already it asks whether to set only the tasks without one, or all of them again.
- A bar that has moved from its plan shows the plan as a **thin line under it**, and the words say how far: “4 days later
  than planned”, “Starts 2 days earlier than planned”, in the tooltip, in the quick edit and to a screen reader. A task
  exactly on its plan draws nothing. In **Display**, “Plan under the bars” turns the lines off, and the column
  **Against the plan** puts “+4 d” or “−2 d” beside the names.
- **Done on** is a Date column (found by name too: Done on, Completed on, Erledigt am, Terminé le ...). The day it holds
  is a **✓ on the task's row**; drag it to another day and that one cell is written, one step in Undo. The tooltip says
  how many days after or before the task's end it finished. Moving the ✓ does not move the tasks that wait for it.
- A table that has only planned dates (no other start or end) uses them as its dates. Print and PNG carry the lines and
  the ✓.

## Saved views, and moving over from another widget

**Views** in the toolbar lists the views people saved for this widget: a name, and how the widget was set up
when it was saved: which view, the zoom, what to group by, the board's lane column, the booking grid's rows
and periods, the workload's measure, Mine or Everyone, month or week, the filters, and how it looks (Display). A click applies one (nothing is written
to the document); **Update** replaces it with how the widget looks now; the form saves the current view under
a name, and a name that exists is replaced. They are kept in the widget's options, so everyone who opens the
page sees them, and only people who can edit the document can save one. Grist holds a change of the widget's
options the way it holds a new sort: as a change of the widget, kept once someone presses the green **Save** at the
widget's top right. Plan Studio says so when it saves; a reload before that loses it (Grist asks first).

Plan Studio recognises the tables of **TaskFlow** (Team, Projects, Tasks) and **Gestion de Projet**
(`PM_Tasks`) by their columns, as it does Grist's own templates: add Plan Studio on the table and it draws
the plan with nothing mapped and nothing added to your document. Gestion de Projet's `archived` counts as
finished, its `Project_Id` reads as the project's name, and its hours (`Estimated_Hours`) feed the workload.

## Where settings live

- **In the widget's options**, saved in the document and shared by everyone, written only when
  someone presses Save in Settings, and then Grist's own green Save at the widget's top right: the column mapping, how dates are read, the view the widget
  opens in, what a card shows, lane limits, the booking grid's periods, the time-entries table and the
  saved views (when someone presses Save in Views).
- **In this browser**: zoom, grouping, folded rows, the lane column and the last view, the
  interface language, who you are for timers and for Mine, Mine or Everyone, the search and filters, and Display. Looking around never writes to the document.

## Privacy

Everything runs in the viewer's browser. ANUPRESS runs no server and receives nothing. The widget
makes no network requests of its own; its only link out is the ANUPRESS logo.

## Development

No build step. `index.html` loads `src/` as native ES modules, and the two libraries are vendored.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/serve.ps1 -Port 4181
# http://127.0.0.1:4181/ (the demo), or paste http://127.0.0.1:4181/index.html into Grist
```

```bash
npm install
npm test        # version check, shared-core check, 17 test suites, no framework
npm run build   # esbuild + obfuscator into dist/, which CI deploys to Pages
```

`node scripts/ui-strings.mjs` lists any interface string missing from the German or French table;
the tests run it too. `node scripts/fetch-template-schemas.mjs` refreshes the Grist templates that
role detection is tested against.

### The shared core

`src/core/` is copied from [Advanced Charts](https://github.com/anupress/grist-advanced-charts) by
`scripts/sync-core.mjs` and is read-only here.

```bash
npm run sync         # copy from ../WidgetIdea and refresh core.lock.json
npm run sync:check   # fail if src/core/ has been edited, or has moved on upstream
npm run sync:list    # what is shared, and where each file lands
```

`sync:check` runs in CI. To change a core file, change it upstream and re-sync.

## Repository

```
src/core/       copied from Advanced Charts, read-only
src/grist/      the connection to Grist: one ready(), rows in Grist's encoded form
src/data/       the document's tables, columns and references
src/model/      roles, tasks, edits, scheduling, lanes, board, booking, workload, templates (pure, tested)
src/views/      gantt/, timeline/, board/, booking/, workload/
src/print/      page layout and the printed views
src/ui/         toolbar, Settings panel, quick edit, dialogs, keys
src/i18n/       English keys, German and French tables
src/styles/     the stylesheets
src/demo/       the sample plans used outside Grist
vendor/         Grist plugin API, Sortable
tests/          plain ES modules, one verdict per file
```

## License

[MIT](LICENSE) © 2026 ANUPRESS. Bundled libraries: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
