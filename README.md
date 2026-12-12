# 📚 Gutendex Reading List

A simple and responsive book discovery and reading list application built with React, TypeScript, and the Gutendex API.

Explore books, search for your favourite titles, and manage your personal reading list.

## ✨ Features

- **Book Discovery:** Browse books using the Gutendex API.
- **Search Books:** Find books by title, author, and other available details.
- **Reading List:** Add and remove books from your personal reading list.
- **Duplicate Prevention:** Prevent the same book from being added multiple times.
- **Local Storage:** Persist your reading list across page refreshes.
- **Error Handling:** Handle invalid or corrupted localStorage data gracefully.
- **Loading States:** Display loading indicators while fetching books.
- **API Error Handling:** Handle API failures and network errors.
- **Responsive Design:** Works across desktop and mobile devices.

## 🛠️ Tech Stack

- React
- TypeScript
- Vite
- Gutendex API
- HTML5
- CSS3
- Browser LocalStorage

## 🌐 API

This project uses the free Gutendex API to retrieve book information.

API Endpoint:

https://gutendex.com/books/

API Documentation:

https://gutendex.com/

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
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

### 5. Open in browser

Visit the local URL provided by Vite, usually:

http://localhost:5173

## 📂 Project Structure

```text
gutendex-reading-list/
├── public/
├── src/
│   ├── components/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*Note: Update the structure above if your actual project folders differ.*

## 💾 Local Storage

The application uses browser localStorage to persist the user's reading list.

It includes:
- Duplicate entry validation.
- Safe JSON parsing.
- Invalid data handling.
- Default empty state when data is unavailable.
- Persistence after refreshing the page.

## 🔮 Future Improvements

- Book details page.
- Reading progress tracking.
- Favourite books filter.
- Pagination and infinite scrolling.
- Improved offline support.
- Unit and integration tests.

## 👨‍💻 Author

**Shiva Kumar**

GitHub: https://github.com/Shiva-cmd

---

*Built with React, TypeScript, and Gutendex API.*
