# **App Name**: QuizCard

## Core Features:

- CSV Upload: Allows users to upload CSV files containing quiz questions, answer options, and correct answers using drag-and-drop or file selection.
- CSV Parsing and Validation: Validates the uploaded CSV file format and shows appropriate error messages to the user if the file is invalid or has incorrect columns.
- Flashcard Generation: Parses the uploaded CSV data and converts each row into an interactive flashcard.
- Interactive Quiz Mode: Presents the flashcards to the user in quiz mode. Users can click on an answer, and the app will indicate whether the answer is correct or incorrect.
- Study Mode Toggle: Offers an optional study mode that immediately shows the correct answer for each flashcard to facilitate learning.
- Performance Analysis: Analyzes user performance to show them which questions have the lowest percentage correct rate. Uses an LLM tool that may reason to incorporate questions in the review which are both in the long tail of question performance and in categories where the user shows high proficiency.
- Score Tracking: Tracks the user's score during the quiz, providing a summary of correct answers at the end of the quiz session. Stores the quizzes and scores in Firestore.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to evoke a sense of trust and knowledge.
- Background color: Light gray (#F5F5F5) for a clean, distraction-free study environment.
- Accent color: Orange (#FF9800) to highlight important elements and provide visual contrast.
- Headline font: 'Space Grotesk' sans-serif for headlines; body font: 'Inter' sans-serif for body text
- Code font: 'Source Code Pro' for displaying CSV file samples.
- Use clear and intuitive icons to represent various actions, such as uploading, validating, and reviewing progress.
- Design a responsive, mobile-friendly card interface for the flashcards to ensure a consistent user experience across devices.
- Incorporate subtle transitions and animations when flipping cards or revealing answers to enhance interactivity and engagement.