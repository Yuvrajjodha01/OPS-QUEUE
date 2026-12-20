# Ops Queue

This is a small request management and assignment application that I built as part of the Full Stack Engineer assessment for QuickOps.

The main purpose of this project is to allow a coordinator to add requests, view them and assign them to agents based on their skills and available capacity.

## Technologies Used

- Next.js
- TypeScript
- SQLite
- sqlite3
- Tailwind CSS
- Vitest (for testing)

## Features

- Loads the given agents and requests from `seed.json` when the database is first initialized.
- Stores requests and assignments in SQLite.
- Shows all agents and their available capacity.
- Shows requests with their priority, skill, effort and assignment status.
- Allows the coordinator to create new requests.
- Allows filtering requests by priority and assignment status.
- Has a Run Assignment button to assign requests automatically.
- Shows why a request could not be assigned.
- Does not change requests that are already assigned.

## How to Run the Project

### Requirements

- Node.js installed
- npm installed

### 1. Clone the project

```bash
git clone <your-repository-url>
cd ops-queue
```

### 2. Install packages

```bash
npm install
```

### 3. Start the application

```bash
npm run dev
```

Open the following URL in your browser:

http://localhost:3000

The application initializes the database and inserts the seed data on the first run.

The SQLite database is stored in the `data` folder.

### 4. Run tests

```bash
npm test
```

### 5. Build the project

```bash
npm run build
```

## API Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/init` | Initializes the database |
| GET | `/api/agents` | Gets all agents |
| GET | `/api/requests` | Gets all requests |
| POST | `/api/requests` | Creates a new request |
| POST | `/api/assignments/run` | Runs the assignment process |

## How Assignment Works

I created a separate file called `assignment.ts` for the assignment logic.

The logic works like this:

1. First, it gets all the requests that are not assigned.
2. It sorts them by priority, creation date and request ID.
3. It checks which agents have the required skill.
4. It checks whether those agents have enough remaining capacity.
5. It selects the agent who will have the most capacity remaining after taking the request.
6. If two agents have the same remaining capacity, it selects the agent with the lower ID.
7. If no agent has the required skill, the reason is saved as `no_matching_skill`.
8. If agents have the skill but do not have enough capacity, the reason is saved as `no_capacity`.

Already assigned requests are not changed when the assignment process is run again.

## Database Design

I have used two tables in SQLite.

**Agents table**

Stores:
- Agent ID
- Name
- Skills
- Capacity points

**Requests table**

Stores:
- Request ID
- Title
- Priority
- Created date
- Required skill
- Effort points
- Assigned agent ID
- Unassigned reason

I have kept the database structure simple because the project only needs agents and requests.

## Tests

I used Vitest to test the assignment logic.

The tests currently cover:

- When no agent has the required skill.
- When agents do not have enough capacity.
- When two agents have equal remaining capacity.
- When the assignment function is run again.

All four assignment tests passed when I ran `npm test`.

## One Thing I Would Improve

If I had more time, I would add more tests for API validation and database operations. I would also improve the handling of multiple assignment requests running at the same time.

## Submission Details

- Time spent: [228 minutes]
- Incomplete items: [The main features of the application have been implemented. The following things are still pending final verification:

                        Additional automated tests for request validation.

                        Testing malformed JSON and invalid API inputs.

                        Verifying data persistence after restarting the server.

                        Checking the UI on smaller screen sizes.

                        Final production build verification.]
- Screenshot: [queue.png]