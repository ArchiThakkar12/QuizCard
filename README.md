# 🃏 QuizCard

Master your knowledge, one flashcard at a time.

## 🏷️ Overview

QuizCard is a dynamic web application that transforms your study materials into engaging, interactive quizzes. Simply upload a CSV file containing your questions and answers, and the app instantly generates a flashcard-style quiz to help you learn and retain information effectively. The application features an AI-powered performance analysis to provide insights into your learning patterns, a sleek and modern UI built with Next.js and ShadCN, and a fun, gamified results page to make studying more rewarding.

## ✨ Key Features

- **📄 Easy CSV Upload:** Seamlessly upload your quiz content in a simple CSV format.
- **⚡ Instant Quiz Generation:** Automatically creates interactive flashcard quizzes from your data.
- **🃏 Interactive Flashcards:** Engage with questions and multiple-choice answers in a clean, focused interface.
- **💡 Hints & Explanations:** Get a little help with hints or review detailed explanations after answering.
- **🚩 Flag for Review:** Mark challenging questions during the quiz to easily revisit them later.
- **🗺️ Easy Navigation:** A slide-out panel allows you to jump to any question in the quiz.
- **🧠 AI-Powered Analysis:** After a quiz, get AI-driven feedback on your performance, highlighting areas for improvement and suggesting questions to review.
- **📈 Detailed Results:** Review your score, see a detailed breakdown of your answers, and identify flagged questions on the results page.
- **🔁 Retake Quizzes:** Easily retake any quiz to reinforce your learning.
- **🎉 Gamified Experience:** A confetti-filled results screen for passing scores makes learning more fun!

## 🛠️ Tech Stack

- **Frontend:** [Next.js](https://nextjs.org/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/), [ShadCN/UI](https://ui.shadcn.com/)
- **AI Integration:** [Google AI (Gemini)](https://ai.google/gemini/) via [Genkit](https://firebase.google.com/docs/genkit)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Form Handling:** [React Hook Form](https://react-hook-form.com/)
- **Data Parsing:** [PapaParse](https://www.papaparse.com/)
- **Date & Time:** [date-fns](https://date-fns.org/)
- **Icons:** [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

Follow these steps to get the project up and running on your local machine.

### Prerequisites

- [Node.js](https://nodejs.org/en) (v20 or later)
- A Google AI API key for Genkit features.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <your-repository-name>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Environment Variable Setup

1.  Create a `.env` file in the root of the project.
2.  Add your Google AI API key to the file:

    ```env
    GEMINI_API_KEY=your_google_ai_api_key
    ```

### Running the Application

1.  **Start the development server:**
    ```bash
    npm run dev
    ```
    This will run the Next.js frontend on `http://localhost:9002`.

2.  **Start the Genkit development server (in a separate terminal):**
    ```bash
    npm run genkit:dev
    ```
    This runs the Genkit AI flows and makes them available to the frontend.

## 📂 Project Structure

```
.
├── src
│   ├── ai                  # Genkit AI configuration and flows
│   │   ├── flows           # Defines specific AI tasks (e.g., performance analysis)
│   │   └── genkit.ts       # Genkit initialization and configuration
│   │
│   ├── app                 # Next.js App Router pages and layouts
│   │   ├── dashboard       # Future home for saved quiz history and user stats
│   │   ├── quiz            # Quiz session and results pages
│   │   ├── (layout & page) # Root layout and home page
│   │
│   ├── components          # Reusable React components
│   │   ├── layout          # Header and Footer components
│   │   ├── ui              # ShadCN UI components (Button, Card, etc.)
│   │   └── (app-specific)  # Flashcard, QuizUploader, etc.
│   │
│   ├── hooks               # Custom React hooks (e.g., useToast)
│   │
│   └── lib                 # Core utilities, types, and server actions
│       ├── placeholder-images.ts # Manages placeholder image data
│       ├── types.ts        # TypeScript type definitions for the app
│       └── utils.ts        # Utility functions (e.g., cn for Tailwind)
│
├── public                  # Static assets (images, fonts)
│
├── package.json            # Project dependencies and scripts
└── tailwind.config.ts      # Tailwind CSS configuration
```

## 🔮 Future Improvements

- **Firebase Integration:** Store quiz results and user data in Firestore to track long-term progress.
- **User Authentication:** Add user accounts to save quiz history and create personalized learning paths.
- **Dashboard:** Build out the dashboard to visualize quiz performance over time with charts and statistics.
- **More Quiz Formats:** Expand beyond multiple-choice to include formats like fill-in-the-blank or matching.
- **Public/Private Quizzes:** Allow users to share their quizzes with others.
