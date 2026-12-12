# Gutendex Reading List

A responsive book discovery application built with **React, TypeScript, and Vite**, using the [Gutendex API](https://gutendex.com/) to browse books from Project Gutenberg.

Users can explore books, search and filter results, and maintain a personal reading list that persists across page reloads.

## Features

### Book Discovery
- Browse popular books from the Gutendex API.
- Search books by title or author.
- Filter books by language and topic.
- Sort books by popularity and other available options.
- Navigate through results using pagination.
- View book covers, authors, and available reading links.

### Reading List
- Add books to your personal reading list.
- Remove books from the reading list.
- Prevent duplicate entries.
- View saved books in a separate Reading List section.
- Persist saved books using browser LocalStorage.
- Restore saved books when the application is reopened.
- Fetch book details by ID when a saved book is not present in the currently loaded results.

### Error Handling and Performance
- Display loading states while fetching books.
- Handle API errors with retry support.
- Handle empty search results and empty reading lists.
- Handle invalid or corrupted LocalStorage data.
- Use optimistic UI updates for reading-list actions.
- Roll back changes and display an error message if persistence fails.
- Use request cancellation to prevent outdated requests from updating the UI.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| TypeScript | Type safety |
| Vite | Development server and build tooling |
| Gutendex API | Book data |
| CSS | Styling and responsive layout |
| LocalStorage | Reading-list persistence |
| React Hooks | State and lifecycle management |

## API

This project uses the public Gutendex API.

**Base URL:** `https://gutendex.com/books/`

Examples:

- Fetch popular books: `https://gutendex.com/books/`
- Search books: `https://gutendex.com/books/?search=pride`
- Filter by language: `https://gutendex.com/books/?languages=en`
- Filter by topic: `https://gutendex.com/books/?topic=fiction`
- Fetch specific books by ID: `https://gutendex.com/books/?ids=1342,84`

API documentation: [Gutendex Documentation](https://gutendex.com/)

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Shiva-cmd/gutendex-reading-list.git
```

### 2. Navigate to the project

```bash
cd gutendex-reading-list
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 5. Create a production build

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

## Application Behavior

- Book data is retrieved from the Gutendex API.
- Reading-list IDs are stored in LocalStorage.
- Saved book details can be retrieved using the API's ID filter.
- Duplicate books are prevented.
- Reading-list changes are handled optimistically, with rollback on persistence errors.

## Future Improvements

- Automated unit and integration tests.
- Improved accessibility and keyboard navigation.
- Infinite scrolling as an alternative to pagination.
- More advanced book recommendations.
- Additional reading-list organization options.

## Author

**Shiva Kumar**

- GitHub: [Shiva-cmd](https://github.com/Shiva-cmd)
- Project: [Gutendex Reading List](https://github.com/Shiva-cmd/gutendex-reading-list)

---

Built with React, TypeScript, and the Gutendex API.