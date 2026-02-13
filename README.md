# Midterm Exam: Bowling Scoring Application

## 📥 Submission Instructions

1. **Clone the Repository**
2. **Rename the Folder** to follow this format: `MIDTERM_EXAM_{SECTION}_{LASTNAME}_{FIRSTNAME}`
   - Example: `MIDTERM_EXAM_BSIT3A_DOE_JOHN`

## 🎳 Bowling Mechanics (The Rules)

### Game Structure
- A game has **10 Frames**
- Each frame has **2 Rolls** (chances to knock down 10 pins)

### Scoring Rules

| Type | Description | Score Calculation |
|------|-------------|-------------------|
| **Open Frame** | Don't knock down all pins in 2 rolls | Sum of pins from both rolls (e.g., [4, 5] = 9) |
| **Spare (/)** | Knock down all 10 pins in 2 rolls | 10 + next 1 roll |
| **Strike (X)** | Knock down all 10 pins in 1 roll | 10 + next 2 rolls |

### The 10th Frame (Bonus)
- **Strike in 10th** = 2 more rolls
- **Spare in 10th** = 1 more roll
- **Max Score**: A Perfect Game is **300**

## 🖥️ Application Structure

```
MIDTERM_EXAM_BOWLING/
├── BowlingApp.API/      # .NET 8 Web API (Backend)
└── BowlingApp.Web/      # React + Vite (Frontend)
```

## 📝 Student Tasks

### Part 1: Backend Implementation (BowlingApp.API)

1. **Database Setup**: Run migrations
   ```bash
   cd BowlingApp.API
   dotnet ef database update
   ```

2. **Code GameController.cs**:
   - `POST /api/game` - Create a new game, initialize players with empty frames
   - `GET /api/game/{id}` - Return the game with all players and current scores
   - `POST /api/game/{id}/roll` - Accept PlayerId and Pins, apply bowling logic

### Part 2: Frontend Integration (BowlingApp.Web)

1. **Switch to Live Mode**:
   - Open `.env.local` (or create it)
   - Set `VITE_APP_MODE=LIVE`

2. **Implement API Calls**:
   - Open `src/api/gameService.js`
   - Refactor `createGame`, `getGame`, and `rollBall` functions
