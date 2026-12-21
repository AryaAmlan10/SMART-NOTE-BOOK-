# ✦ Smart Notebook

**Your Personal Notes & Study Workspace**

Smart Notebook is a desktop-based notebook application built with **Electron, HTML, CSS, and JavaScript**. It provides a simple and organized workspace for managing personal notes, study materials, and flashcards in one place.

Designed to work offline, Smart Notebook stores your data locally so you can access your saved notes and learning materials without depending on an internet connection.

---

## 🚀 Features

### 📝 Personal Notebook

- Create and manage personal notes.
- Edit and delete existing notes.
- Organize notes using categories and tags.
- Search notes quickly.
- Automatically save changes with autosave functionality.

### 📚 Study Notebook

- Maintain separate study notes.
- Organize learning materials using categories and tags.
- Search and filter study notes.
- Edit and manage saved study content.

### 🧠 Flashcards & Revision System

- Create flashcards with questions and answers.
- Flip flashcards to reveal answers.
- Organize flashcards by subject and difficulty.
- Search saved flashcards.
- Delete flashcards with confirmation.
- Store flashcards locally for future revision.

### ⭐ Favorites

- Mark important notes as favorites.
- Access favorite notes separately.

### 🗑️ Trash Management

- Move deleted notes to Trash.
- Restore deleted notes.
- Permanently delete individual notes.
- Empty the Trash when needed.

### ✍️ Rich Text Editor

- Bold, italic, and underline formatting.
- Heading styles.
- Bulleted and numbered lists.
- Text color customization.
- Undo and redo.
- Spell checking with spelling suggestions.

### 🎨 Customization & Settings

- Light and Dark themes.
- Multiple accent colors.
- Adjustable editor font size.
- Clean, modern, purple-inspired interface.

### 📤 Export Options

- Export notes as TXT files.
- Export notes as HTML files.
- Export notes as PDF using the print dialog.
- Export notes as JSON.

### 💾 Offline Data Storage

- Save notes and flashcards locally.
- Access saved content without an internet connection.
- Keep data available when reopening the application.

### 🖥️ Multiple Editor Modes

- Full Page Editor
- Popup Editor
- Side Panel Editor

---

## 🛠️ Tech Stack

| Technology   | Purpose                                         |
| ------------ | ----------------------------------------------- |
| Electron.js  | Desktop application framework                   |
| HTML5        | Application structure                           |
| CSS3         | Styling and responsive interface                |
| JavaScript   | Application functionality                       |
| Node.js      | Backend runtime                                 |
| Electron IPC | Communication between frontend and main process |
| JSON         | Local data storage                              |

---

## 📂 Project Structure

```text
SMART-NOTE-BOOK-/
│
├── index.html
├── main.js
├── preload.js
├── package.json
├── package-lock.json
├── README.md
├── LICENSE
│
└── src/
    ├── js/
    │   └── app.js
    │
    └── styles/
        └── style.css
```

---

## ⚙️ Installation & Setup

Follow these steps to run Smart Notebook on your computer.

### 1. Clone the Repository

```bash
git clone https://github.com/AryaAmlan10/SMART-NOTE-BOOK-.git
```

### 2. Open the Project Folder

```bash
cd SMART-NOTE-BOOK-
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Application

```bash
npm start
```

The Smart Notebook desktop application will launch.

---

## 💡 How It Works

Smart Notebook uses Electron to provide a desktop application experience.

- The frontend is built using HTML, CSS, and JavaScript.
- Electron's main process manages the desktop application.
- A preload script provides secure communication between the frontend and Electron.
- Local data is stored using JSON files in Electron's application data directory.
- The application uses local storage mechanisms for managing notes and flashcards.

---

## 🔐 Privacy & Data Storage

Smart Notebook is designed with local data storage in mind.

- Notes and flashcards are stored locally.
- Core note-taking and revision features do not require an internet connection.
- Data remains available when the application is reopened.

**Note:** Keep backups of important data, especially before reinstalling or resetting the application.

---

## 📸 Application Screenshots

Screenshots of the application will be added here.

\<!-- Add your screenshots below -->

\<!-- ![Dashboard]\(screenshots/dashboard.png) ![Personal Notebook]\(screenshots/personal-notebook.png) ![Study Notebook]\(screenshots/study-notebook.png) ![Flashcards]\(screenshots/flashcards.png) -->

---

## 🎯 Project Goals

The main goal of Smart Notebook is to bring personal note-taking and study organization together in a single desktop application.

It aims to make everyday note management easier while providing useful tools for learning, organizing information, and revising important concepts.

---

## 🔮 Future Improvements

- Cloud synchronization.
- Data backup and restore functionality.
- More advanced revision tools.
- Additional productivity features.
- Further improvements to the user interface.

---

## 👨‍💻 Developer

**Arya Amlan Gouda**

GitHub: [@AryaAmlan10](https://github.com/AryaAmlan10)

---

## 📄 License

This project is distributed under the license included in this repository. See the [LICENSE](LICENSE) file for details.

---

\<p align="center">
&#x20; Made with ❤️ using Electron, HTML, CSS, and JavaScript.
\</p>
