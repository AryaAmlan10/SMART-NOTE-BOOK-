
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('notebookAPI', {

    // Save and retrieve notes
    saveNote: (note) => ipcRenderer.invoke('save-note', note),

    getNotes: () => ipcRenderer.invoke('get-notes'),

    // Move note to Trash
    deleteNote: (noteId) =>
        ipcRenderer.invoke('delete-note', noteId),

    // Favorites
    toggleFavorite: (noteId) =>
        ipcRenderer.invoke('toggle-favorite', noteId),

    // Restore note
    restoreNote: (noteId) =>
        ipcRenderer.invoke('restore-note', noteId),

    // Permanently delete note
    permanentlyDeleteNote: (noteId) =>
        ipcRenderer.invoke('permanently-delete-note', noteId),

  // Empty Trash
emptyTrash: () =>
    ipcRenderer.invoke('empty-trash'),

// =====================================
// FLASHCARD OPERATIONS
// =====================================

// Save flashcard
saveFlashcard: (flashcard) =>
    ipcRenderer.invoke('save-flashcard', flashcard),

// Get all flashcards
getFlashcards: () =>
    ipcRenderer.invoke('get-flashcards'),

// Delete flashcard
deleteFlashcard: (flashcardId) =>
    ipcRenderer.invoke('delete-flashcard', flashcardId)

});
