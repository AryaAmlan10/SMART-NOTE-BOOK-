
const { app, BrowserWindow, ipcMain, Menu, MenuItem } = require('electron');
const path = require('path');
const fs = require('fs');

// =====================================
// SMART NOTEBOOK - LOCAL NOTE STORAGE
// =====================================

const notesFile = () => path.join(app.getPath('userData'), 'notes.json');
// =====================================
// SMART NOTEBOOK - FLASHCARD STORAGE
// =====================================

const flashcardsFile = () =>
    path.join(app.getPath('userData'), 'flashcards.json');

// Read saved flashcards
function readFlashcards() {
    try {
        if (!fs.existsSync(flashcardsFile())) {
            return [];
        }

        const data = fs.readFileSync(
            flashcardsFile(),
            'utf-8'
        );

        return JSON.parse(data);

    } catch (error) {
        console.error('Error reading flashcards:', error);
        return [];
    }
}

// Save flashcards
function writeFlashcards(flashcards) {
    fs.writeFileSync(
        flashcardsFile(),
        JSON.stringify(flashcards, null, 2),
        'utf-8'
    );
}
// Read saved notes
function readNotes() {
    try {
        if (!fs.existsSync(notesFile())) {
            return [];
        }

        const data = fs.readFileSync(notesFile(), 'utf-8');
        const notes = JSON.parse(data);

        return notes.map(note => ({
            ...note,
            isFavorite: note.isFavorite ?? false,
            isTrashed: note.isTrashed ?? false
        }));

    } catch (error) {
        console.error('Error reading notes:', error);
        return [];
    }
}

// Save notes
function writeNotes(notes) {
    fs.writeFileSync(
        notesFile(),
        JSON.stringify(notes, null, 2),
        'utf-8'
    );
}

// =====================================
// SAVE NOTE
// =====================================

ipcMain.handle('save-note', async (event, note) => {
    try {
        if (!note || !note.id) {
            throw new Error('Invalid note data.');
        }

        const notes = readNotes();

        const existingIndex = notes.findIndex(
            item => item.id === note.id
        );

        if (existingIndex !== -1) {
            notes[existingIndex] = {
                ...notes[existingIndex],
                ...note
            };
        } else {
            notes.push({
                isFavorite: false,
                isTrashed: false,
                ...note
            });
        }

        writeNotes(notes);

        return {
            success: true,
            message: 'Note saved successfully!'
        };

    } catch (error) {
        console.error('Save note error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// GET ALL NOTES
// =====================================

ipcMain.handle('get-notes', async () => {
    return readNotes();
});

// =====================================
// MOVE NOTE TO TRASH
// =====================================

ipcMain.handle('delete-note', async (event, noteId) => {
    try {
        const notes = readNotes();

        const note = notes.find(item => item.id === noteId);

        if (!note) {
            throw new Error('Note not found.');
        }

        note.isTrashed = true;

        writeNotes(notes);

        return {
            success: true,
            message: 'Note moved to Trash!'
        };

    } catch (error) {
        console.error('Move to Trash error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// TOGGLE FAVORITE
// =====================================

ipcMain.handle('toggle-favorite', async (event, noteId) => {
    try {
        const notes = readNotes();

        const note = notes.find(
            item => item.id === noteId && !item.isTrashed
        );

        if (!note) {
            throw new Error('Note not found.');
        }

        note.isFavorite = !note.isFavorite;

        writeNotes(notes);

        return {
            success: true,
            isFavorite: note.isFavorite
        };

    } catch (error) {
        console.error('Favorite error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// RESTORE NOTE FROM TRASH
// =====================================

ipcMain.handle('restore-note', async (event, noteId) => {
    try {
        const notes = readNotes();

        const note = notes.find(item => item.id === noteId);

        if (!note) {
            throw new Error('Note not found.');
        }

        note.isTrashed = false;

        writeNotes(notes);

        return {
            success: true,
            message: 'Note restored successfully!'
        };

    } catch (error) {
        console.error('Restore note error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// PERMANENTLY DELETE ONE NOTE
// =====================================

ipcMain.handle('permanently-delete-note', async (event, noteId) => {
    try {
        const notes = readNotes();

        const updatedNotes = notes.filter(
            note => note.id !== noteId || !note.isTrashed
        );

        writeNotes(updatedNotes);

        return {
            success: true,
            message: 'Note permanently deleted!'
        };

    } catch (error) {
        console.error('Permanent delete error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// EMPTY TRASH
// =====================================

ipcMain.handle('empty-trash', async () => {
    try {
        const notes = readNotes();

        const updatedNotes = notes.filter(
            note => !note.isTrashed
        );

        writeNotes(updatedNotes);

        return {
            success: true,
            message: 'Trash emptied successfully!'
        };

    } catch (error) {
        console.error('Empty trash error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});
// =====================================
// FLASHCARD - SAVE FLASHCARD
// =====================================

ipcMain.handle('save-flashcard', async (event, flashcard) => {
    try {
        if (!flashcard || !flashcard.id) {
            throw new Error('Invalid flashcard data.');
        }

        const flashcards = readFlashcards();

        const existingIndex = flashcards.findIndex(
            item => item.id === flashcard.id
        );

        if (existingIndex !== -1) {
            flashcards[existingIndex] = {
                ...flashcards[existingIndex],
                ...flashcard
            };
        } else {
            flashcards.push(flashcard);
        }

        writeFlashcards(flashcards);

        return {
            success: true,
            message: 'Flashcard saved successfully!'
        };

    } catch (error) {
        console.error('Save flashcard error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});

// =====================================
// FLASHCARD - GET ALL FLASHCARDS
// =====================================

ipcMain.handle('get-flashcards', async () => {
    return readFlashcards();
});

// =====================================
// FLASHCARD - DELETE FLASHCARD
// =====================================

ipcMain.handle('delete-flashcard', async (event, flashcardId) => {
    try {
        const flashcards = readFlashcards();

        const updatedFlashcards = flashcards.filter(
            item => item.id !== flashcardId
        );

        writeFlashcards(updatedFlashcards);

        return {
            success: true,
            message: 'Flashcard deleted successfully!'
        };

    } catch (error) {
        console.error('Delete flashcard error:', error);

        return {
            success: false,
            message: error.message
        };
    }
});
// =====================================
// CREATE APPLICATION WINDOW
// =====================================
const createWindow = () => {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        title: 'Smart Notebook',

        icon: path.join(__dirname, 'assets', 'icons', 'smart-notebook-icon.ico'),

        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            spellcheck: true
        }
    });

    mainWindow.loadFile('index.html');
    mainWindow.webContents.session.setSpellCheckerLanguages([
        'en-US'
    ]);

    console.log(
        'Available spell checker languages:',
        mainWindow.webContents.session.availableSpellCheckerLanguages
    );

    mainWindow.webContents.session.setSpellCheckerEnabled(true);

    console.log(
        'Spell checker enabled:',
        mainWindow.webContents.session.isSpellCheckerEnabled()
    );

    console.log(
        'Spell checker languages:',
        mainWindow.webContents.session.getSpellCheckerLanguages()
    );

    mainWindow.webContents.session.on(
        'spell-checker-dictionary-download-success',
        (event) => {
            console.log('English spell-check dictionary downloaded.');
        }
    );
// =====================================
// SPELL CHECKER - RIGHT CLICK SUGGESTIONS
// =====================================

mainWindow.webContents.on('context-menu', (event, params) => {
    console.log(
    'Spell checker enabled in session:',
    mainWindow.webContents.session.isSpellCheckerEnabled()
);

console.log(
    'Context spellcheck enabled:',
    params.spellcheckEnabled
);
          console.log('Right-click event detected');
console.log('Context menu details:', params);
    if (!params.isEditable || !params.misspelledWord) {
        return;
    }

    const suggestions = params.dictionarySuggestions || [];
    console.log('Misspelled word:', params.misspelledWord);
console.log('Suggested corrections:', params.dictionarySuggestions);

    const menuItems = suggestions.map(suggestion => ({
        label: suggestion,

        click: () => {
            mainWindow.webContents.replaceMisspelling(suggestion);
        }
    }));

    if (menuItems.length === 0) {
        menuItems.push({
            label: 'No suggestions available',
            enabled: false
        });
    }

    const spellingMenu = Menu.buildFromTemplate(menuItems);

    spellingMenu.popup();
});
mainWindow.webContents.on('did-finish-load', () => {
    console.log('Loaded HTML:', mainWindow.webContents.getURL());
});
};

// =====================================
// APPLICATION STARTUP
// =====================================

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// =====================================
// CLOSE APPLICATION
// =====================================

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
