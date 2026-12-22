
// =====================================
// SMART NOTEBOOK - NAVIGATION SYSTEM
// =====================================

const navigationItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

function navigateToPage(pageId) {

    const targetPage = document.getElementById(pageId);

    if (!targetPage) return;

    pages.forEach(page => {
        page.classList.remove('active');
    });

    targetPage.classList.add('active');

    navigationItems.forEach(item => {
        item.classList.remove('active');

        if (item.dataset.page === pageId) {
            item.classList.add('active');
        }
    });

    // Refresh management pages when opened
    if (pageId === 'favorites' || pageId === 'trash') {
        loadSavedNotes();
    }

    // Refresh Flashcards when opened
    if (pageId === 'flashcards') {
        loadFlashcards();
    }
}

navigationItems.forEach(item => {

    item.addEventListener('click', event => {
        event.preventDefault();
        navigateToPage(item.dataset.page);
    });

});

// =====================================
// SMART NOTEBOOK - SETTINGS ELEMENTS
// =====================================

const themeMode = document.getElementById('theme-mode');

const themeColor = document.getElementById('theme-color');

const editorFontSize =
    document.getElementById('editor-font-size');


// =====================================
// LOAD AND SAVE SETTINGS
// =====================================

function saveSettings() {

    const settings = {
        themeMode: themeMode.value,
        themeColor: themeColor.value,
        editorFontSize: editorFontSize.value
    };

    localStorage.setItem(
        'smartNotebookSettings',
        JSON.stringify(settings)
    );
}


function loadSettings() {

    const savedSettings = localStorage.getItem(
        'smartNotebookSettings'
    );

    if (!savedSettings) return;

    const settings = JSON.parse(savedSettings);

    themeMode.value = settings.themeMode || 'light';

    themeColor.value = settings.themeColor || 'purple';

    editorFontSize.value =
        settings.editorFontSize || '16';
}

// =====================================
// APPLY EDITOR FONT SIZE
// =====================================

function applyEditorFontSize() {

    if (!noteContent) return;

    noteContent.style.fontSize =
        `${editorFontSize.value}px`;
}

// =====================================
// APPLY THEME MODE
// =====================================

function applyThemeMode() {

    document.body.classList.toggle(
        'dark-mode',
        themeMode.value === 'dark'
    );

}

themeMode.addEventListener('change', () => {

    applyThemeMode();

    saveSettings();

});


editorFontSize.addEventListener('change', () => {

    applyEditorFontSize();

    saveSettings();

});
// =====================================
// APPLY ACCENT COLOR
// =====================================

function applyThemeColor() {

    const colors = {
        purple: {
            primary: '#7651d5',
            dark: '#5936b5',
            light: '#eee8ff'
        },

        blue: {
            primary: '#3478d4',
            dark: '#2459a8',
            light: '#e7f0ff'
        },

        green: {
            primary: '#2f9b69',
            dark: '#21754e',
            light: '#e6f7ee'
        },

        pink: {
            primary: '#d65a9e',
            dark: '#a93e78',
            light: '#fdeaf3'
        }
    };

    const selectedColor = colors[themeColor.value];

    if (!selectedColor) return;

    document.documentElement.style.setProperty(
        '--primary',
        selectedColor.primary
    );

    document.documentElement.style.setProperty(
        '--primary-dark',
        selectedColor.dark
    );

    document.documentElement.style.setProperty(
        '--primary-light',
        selectedColor.light
    );
}


themeColor.addEventListener('change', () => {

    applyThemeColor();

    saveSettings();

});
// =====================================
// SMART NOTEBOOK - EDITOR CONTROLS
// =====================================

const noteEditor = document.getElementById('note-editor');

const createNoteButton = document.querySelector('.primary-button');

const closeEditorButton = document.getElementById('close-editor');

const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
console.log('Editor spellcheck:', noteContent.spellcheck);
console.log('Editor editable:', noteContent.isContentEditable);
const saveNoteButton = document.getElementById('save-note');
const autoSaveStatus = document.getElementById('autosave-status');
const noteCategory = document.getElementById('note-category');
const noteTags = document.getElementById('note-tags');

let activeNoteType = 'personal';
let editingNoteId = null;
let autoSaveTimer = null;


// =====================================
// RICH TEXT EDITOR TOOLBAR
// =====================================

const editorToolbar = document.querySelector('.editor-toolbar');

const headingFormat = document.getElementById('heading-format');

const textColorPicker = document.getElementById('text-color-picker');
document.execCommand('styleWithCSS', false, true);
// Preserve text selection inside the editor
let savedEditorRange = null;

noteContent.addEventListener('keyup', saveEditorSelection);
noteContent.addEventListener('mouseup', saveEditorSelection);

function saveEditorSelection() {

    const selection = window.getSelection();

    if (selection.rangeCount > 0) {

        const range = selection.getRangeAt(0);

        if (noteContent.contains(range.commonAncestorContainer)) {
            savedEditorRange = range.cloneRange();
        }

    }

}
// Toolbar formatting buttons
editorToolbar.querySelectorAll('[data-command]').forEach(button => {

    button.addEventListener('click', () => {

        noteContent.focus();

        const command = button.dataset.command;

        document.execCommand(command, false, null);

        scheduleAutoSave();

    });

});

// Heading formatting
headingFormat.addEventListener('change', () => {

    noteContent.focus();

    document.execCommand(
        'formatBlock',
        false,
        headingFormat.value
    );

    scheduleAutoSave();

});

// Text Color
textColorPicker.addEventListener('pointerdown', () => {
    saveEditorSelection();
});

textColorPicker.addEventListener('change', () => {

    if (!savedEditorRange) return;

    if (!noteContent.contains(savedEditorRange.commonAncestorContainer)) {
        return;
    }

    const range = savedEditorRange.cloneRange();

    if (range.collapsed) return;

    const span = document.createElement('span');

    span.style.color = textColorPicker.value;

    try {

        const selectedContent = range.extractContents();

        span.appendChild(selectedContent);

        range.insertNode(span);

        noteContent.focus();

        const selection = window.getSelection();
        selection.removeAllRanges();

        scheduleAutoSave();

        savedEditorRange = null;

    } catch (error) {

        console.error('Text color error:', error);

    }

});
// =====================================
// RICH TEXT EDITOR HELPER FUNCTIONS
// =====================================

// Get plain text from editor
function getEditorText() {
    return noteContent.innerText.trim();
}

// Get formatted HTML from editor
function getEditorHTML() {
    return noteContent.innerHTML.trim();
}
function loadEditorContent(content) {

    noteContent.innerHTML = '';

    if (!content) return;

    const htmlTags = /<\/?(b|strong|i|em|u|p|div|br|h1|h2|ul|ol|li|span)\b/i;

    // Load old plain-text notes safely
    if (!htmlTags.test(content)) {
        noteContent.textContent = content;
        return;
    }

    const parser = new DOMParser();

    const parsedDocument = parser.parseFromString(
        content,
        'text/html'
    );

    const allowedTags = [
        'B', 'STRONG', 'I', 'EM', 'U',
        'P', 'DIV', 'BR', 'H1', 'H2',
        'UL', 'OL', 'LI', 'SPAN'
    ];

    const blockedTags = [
        'SCRIPT', 'STYLE', 'IFRAME',
        'OBJECT', 'EMBED', 'SVG',
        'MATH', 'TEMPLATE'
    ];

    function cleanNode(node) {

        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.textContent);
        }

        if (node.nodeType !== Node.ELEMENT_NODE) {
            return document.createDocumentFragment();
        }

        // Remove unsafe elements completely
        if (blockedTags.includes(node.tagName)) {
            return document.createDocumentFragment();
        }

        // Unwrap unsupported elements but keep their text
        if (!allowedTags.includes(node.tagName)) {

            const fragment = document.createDocumentFragment();

            node.childNodes.forEach(child => {
                fragment.appendChild(cleanNode(child));
            });

            return fragment;
        }

        const cleanElement = document.createElement(
            node.tagName.toLowerCase()
        );

        // Preserve safe formatting styles
        if (node.tagName === 'SPAN') {

            const color = node.style.color;

            if (color && CSS.supports('color', color)) {
                cleanElement.style.color = color;
            }

            const fontWeight = node.style.fontWeight;

            if (/^(bold|bolder|[6-9]00)$/i.test(fontWeight)) {
                cleanElement.style.fontWeight = fontWeight;
            }

            const fontStyle = node.style.fontStyle;

            if (/^(italic|oblique)$/i.test(fontStyle)) {
                cleanElement.style.fontStyle = fontStyle;
            }

            const textDecoration = node.style.textDecoration;

            if (/underline/i.test(textDecoration)) {
                cleanElement.style.textDecoration = 'underline';
            }
        }

        node.childNodes.forEach(child => {
            cleanElement.appendChild(cleanNode(child));
        });

        return cleanElement;
    }

    parsedDocument.body.childNodes.forEach(node => {
        noteContent.appendChild(cleanNode(node));
    });
}
// =====================================
// SEARCH INPUTS
// =====================================

const dashboardSearch = document.getElementById('dashboard-search');

const personalSearch = document.getElementById('personal-search');
const studySearch = document.getElementById('study-search');

const personalCategoryFilter =
    document.getElementById('personal-category-filter');

const personalTagFilter =
    document.getElementById('personal-tag-filter');

const studyCategoryFilter =
    document.getElementById('study-category-filter');

const studyTagFilter =
    document.getElementById('study-tag-filter');

const personalCard = document.querySelector('.personal-card');
const studyCard = document.querySelector('.study-card');

const popupEditorButton =
    document.getElementById('popup-editor-button');

const sideEditorButton =
    document.getElementById('side-editor-button');

const personalCreateNoteButton =
    document.getElementById('personal-create-note');

const studyCreateNoteButton =
    document.getElementById('study-create-note');


// =====================================
// FAVORITES AND TRASH PAGE ELEMENTS
// =====================================

const favoritesPage = document.getElementById('favorites');
const trashPage = document.getElementById('trash');

let favoritesNotesList = null;
let trashNotesList = null;
let emptyTrashButton = null;


// Create Favorites and Trash containers
// without changing index.html layout.

function setupManagementPages() {

    const favoritesEmptyState =
        favoritesPage.querySelector('.empty-state');

    if (favoritesEmptyState) {
        favoritesEmptyState.remove();
    }

    favoritesNotesList = document.createElement('div');
    favoritesNotesList.id = 'favorites-notes-list';
    favoritesNotesList.className = 'notes-grid';

    favoritesPage.appendChild(favoritesNotesList);


    const trashEmptyState =
        trashPage.querySelector('.empty-state');

    if (trashEmptyState) {
        trashEmptyState.remove();
    }

    const trashToolbar = document.createElement('div');
    trashToolbar.className = 'notes-toolbar';

    emptyTrashButton = document.createElement('button');
    emptyTrashButton.className = 'primary-button';
    emptyTrashButton.textContent = 'Empty Trash';

    trashToolbar.appendChild(emptyTrashButton);

    trashPage.appendChild(trashToolbar);

    trashNotesList = document.createElement('div');
    trashNotesList.id = 'trash-notes-list';
    trashNotesList.className = 'notes-grid';

    trashPage.appendChild(trashNotesList);

}

setupManagementPages();


// =====================================
// OPEN AND CLOSE EDITOR
// =====================================

function openNoteEditor(mode = 'full-page') {

    console.log('Editor mode:', mode);

    noteEditor.classList.remove(
        'full-page',
        'popup',
        'side-panel'
    );

    noteEditor.classList.add(mode);

}

function closeNoteEditor() {

    noteEditor.classList.remove(
        'full-page',
        'popup',
        'side-panel'
    );

}


// =====================================
// SMART NOTEBOOK - AUTO SAVE
// =====================================

async function autoSaveNote() {

  const title = noteTitle.value.trim();
const content = getEditorHTML();

if (!title && !getEditorText()) {
    return;
}

    if (!editingNoteId) {
        editingNoteId = Date.now().toString();
    }

    try {

        const notes = await window.notebookAPI.getNotes();

        const existingNote = notes.find(
            item => item.id === editingNoteId
        );

        const note = {

            id: editingNoteId,

            type: activeNoteType,

            category: noteCategory.value,

            tags: noteTags.value
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag !== ''),

            title: title || 'Untitled Note',

            content: content,

            createdAt: existingNote
                ? existingNote.createdAt
                : new Date().toISOString(),

            updatedAt: new Date().toISOString()

        };

        autoSaveStatus.textContent = 'Saving...';

        const result = await window.notebookAPI.saveNote(note);

        if (result.success) {

            autoSaveStatus.textContent = 'Saved';

            await loadSavedNotes();

        } else {

            autoSaveStatus.textContent = 'Save failed';

        }

    } catch (error) {

        console.error('Auto-save error:', error);

        autoSaveStatus.textContent = 'Save failed';

    }

}


// Auto-save helper

function scheduleAutoSave() {

    clearTimeout(autoSaveTimer);

    autoSaveStatus.textContent = 'Unsaved changes...';

    autoSaveTimer = setTimeout(() => {
        autoSaveNote();
    }, 1500);

}


// Auto-save event listeners

noteTitle.addEventListener('input', scheduleAutoSave);

noteContent.addEventListener('input', scheduleAutoSave);

noteCategory.addEventListener('change', scheduleAutoSave);

noteTags.addEventListener('input', scheduleAutoSave);


// =====================================
// EDITOR BUTTON EVENTS
// =====================================

// Full Page Editor

if (createNoteButton) {

    createNoteButton.addEventListener('click', () => {
        openNoteEditor('full-page');
    });

}


// Close Editor

if (closeEditorButton) {

    closeEditorButton.addEventListener('click', () => {
        clearTimeout(autoSaveTimer);
        closeNoteEditor();
    });

}


// Personal Notebook navigation

if (personalCard) {

    personalCard.addEventListener('click', () => {
        navigateToPage('personal');
    });

}


// Study Notebook navigation

if (studyCard) {

    studyCard.addEventListener('click', () => {
        navigateToPage('study');
    });

}


// Popup Editor

if (popupEditorButton) {

    popupEditorButton.addEventListener('click', () => {
        openNoteEditor('popup');
    });

}


// Side Panel Editor

if (sideEditorButton) {

    sideEditorButton.addEventListener('click', () => {
        openNoteEditor('side-panel');
    });

}


// =====================================
// SMART NOTEBOOK - SAVE NOTE SYSTEM
// =====================================

saveNoteButton.addEventListener('click', async () => {

    clearTimeout(autoSaveTimer);

    const title = noteTitle.value.trim();
    const content = getEditorHTML();
const plainContent = getEditorText();
if (!title && !plainContent) {
    alert('Please write something before saving!');
    return;
}

    try {

        const notes = await window.notebookAPI.getNotes();

        const existingNote = notes.find(
            item => item.id === editingNoteId
        );

        const note = {

            id: editingNoteId || Date.now().toString(),

            type: activeNoteType,

            category: noteCategory.value,

            tags: noteTags.value
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag !== ''),

            title: title || 'Untitled Note',

            content: content,

            createdAt: existingNote
                ? existingNote.createdAt
                : new Date().toISOString(),

            updatedAt: new Date().toISOString()

        };

        const result = await window.notebookAPI.saveNote(note);

        if (result.success) {

            alert('Note saved successfully!');

            noteTitle.value = '';
           noteContent.innerHTML = '';
            noteCategory.value = 'Uncategorized';
            noteTags.value = '';

            editingNoteId = null;

            await loadSavedNotes();

            closeNoteEditor();

        } else {

            alert('Save Error: ' + result.message);

        }

    } catch (error) {

        console.error('Error saving note:', error);

        alert('Save Error: ' + error.message);

    }

});


// =====================================
// PERSONAL AND STUDY NOTE CREATION
// =====================================

// Reset editor for a new note

function prepareNewNote(type) {

    clearTimeout(autoSaveTimer);

    activeNoteType = type;
    editingNoteId = null;

    noteTitle.value = '';
    noteContent.innerHTML = '';
    noteCategory.value = 'Uncategorized';
    noteTags.value = '';

    autoSaveStatus.textContent = '';

    openNoteEditor('full-page');

}


// Create Personal Note

if (personalCreateNoteButton) {

    personalCreateNoteButton.addEventListener('click', () => {
        prepareNewNote('personal');
    });

}


// Create Study Note

if (studyCreateNoteButton) {

    studyCreateNoteButton.addEventListener('click', () => {
        prepareNewNote('study');
    });

}


// =====================================
// EMPTY STATE CREATOR
// =====================================

function showEmptyState(container, icon, heading, description) {

    const emptyState = document.createElement('div');

    emptyState.className = 'empty-state';

    const iconElement = document.createElement('div');
    iconElement.textContent = icon;

    const headingElement = document.createElement('h3');
    headingElement.textContent = heading;

    const descriptionElement = document.createElement('p');
    descriptionElement.textContent = description;

    emptyState.appendChild(iconElement);
    emptyState.appendChild(headingElement);
    emptyState.appendChild(descriptionElement);

    container.appendChild(emptyState);

}


// =====================================
// CREATE NOTE CARD
// =====================================

function createNoteCard(note, location) {

    const noteCard = document.createElement('div');

    noteCard.className = 'note-card';

    const noteTitleElement = document.createElement('h3');
    noteTitleElement.textContent = note.title || 'Untitled Note';
const noteContentElement = document.createElement('p');

const previewDocument = new DOMParser().parseFromString(
    note.content || '',
    'text/html'
);

noteContentElement.textContent = previewDocument.body.textContent;

    // Category

    const categoryElement = document.createElement('small');

    categoryElement.className = 'note-category';

    categoryElement.textContent =
        'Category: ' + (note.category || 'Uncategorized');


    // Tags

    const tagsElement = document.createElement('small');

    tagsElement.className = 'note-tags';

    tagsElement.textContent =
        'Tags: ' +
        (Array.isArray(note.tags) && note.tags.length
            ? note.tags.join(', ')
            : 'None');


    // Timestamps

    const noteDateElement = document.createElement('small');

    noteDateElement.className = 'note-date';

    const createdDate = note.createdAt
        ? new Date(note.createdAt).toLocaleString()
        : 'Unknown';

    const updatedDate = note.updatedAt
        ? new Date(note.updatedAt).toLocaleString()
        : 'Unknown';

    const createdText = document.createElement('span');
    createdText.textContent = 'Created: ' + createdDate;

    const updatedText = document.createElement('span');
    updatedText.textContent = 'Last Updated: ' + updatedDate;

    noteDateElement.appendChild(createdText);
    noteDateElement.appendChild(document.createElement('br'));
    noteDateElement.appendChild(updatedText);


    // Add note information

    noteCard.appendChild(noteTitleElement);
    noteCard.appendChild(noteContentElement);
    noteCard.appendChild(categoryElement);
    noteCard.appendChild(tagsElement);
    noteCard.appendChild(noteDateElement);


    // =================================
    // EDIT BUTTON
    // =================================

    if (location !== 'trash') {

        const editButton = document.createElement('button');

        editButton.textContent = '✏️ Edit';
        editButton.className = 'edit-note-button';

        editButton.addEventListener('click', () => {

            clearTimeout(autoSaveTimer);

            editingNoteId = note.id;
            activeNoteType = note.type;

            noteTitle.value = note.title || '';
           loadEditorContent(note.content || '');

            noteCategory.value =
                note.category || 'Uncategorized';

            noteTags.value = Array.isArray(note.tags)
                ? note.tags.join(', ')
                : '';

            autoSaveStatus.textContent = '';

            openNoteEditor('full-page');

        });

        noteCard.appendChild(editButton);

    }


    // =================================
    // FAVORITE BUTTON
    // =================================

    if (location !== 'trash') {

        const favoriteButton = document.createElement('button');

        favoriteButton.className = 'favorite-note-button';

        favoriteButton.textContent = note.isFavorite
            ? '⭐ Remove Favorite'
            : '☆ Add Favorite';

        favoriteButton.addEventListener('click', async () => {

            const result =
                await window.notebookAPI.toggleFavorite(note.id);

            if (result.success) {

                await loadSavedNotes();

            } else {

                alert('Favorite Error: ' + result.message);

            }

        });

        noteCard.appendChild(favoriteButton);

    }


    // =================================
    // TRASH BUTTON
    // =================================

    if (location === 'personal' || location === 'study') {

        const deleteButton = document.createElement('button');

        deleteButton.textContent = '🗑️ Delete';
        deleteButton.className = 'delete-note-button';

        deleteButton.addEventListener('click', async () => {

            const confirmDelete = confirm(
                'Move this note to Trash?'
            );

            if (!confirmDelete) return;

            const result =
                await window.notebookAPI.deleteNote(note.id);

            if (result.success) {

                alert('Note moved to Trash!');

                await loadSavedNotes();

            } else {

                alert('Delete Error: ' + result.message);

            }

        });

        noteCard.appendChild(deleteButton);

    }


    // =================================
    // RESTORE AND PERMANENT DELETE
    // =================================

    if (location === 'trash') {

        const restoreButton = document.createElement('button');

        restoreButton.textContent = '↩️ Restore';
        restoreButton.className = 'edit-note-button';

        restoreButton.addEventListener('click', async () => {

            const result =
                await window.notebookAPI.restoreNote(note.id);

            if (result.success) {

                alert('Note restored successfully!');

                await loadSavedNotes();

            } else {

                alert('Restore Error: ' + result.message);

            }

        });

        noteCard.appendChild(restoreButton);


        const permanentDeleteButton =
            document.createElement('button');

        permanentDeleteButton.textContent = '❌ Delete Permanently';
        permanentDeleteButton.className = 'delete-note-button';

        permanentDeleteButton.addEventListener('click', async () => {

            const confirmDelete = confirm(
                'Permanently delete this note? This cannot be undone.'
            );

            if (!confirmDelete) return;

            const result =
                await window.notebookAPI.permanentlyDeleteNote(note.id);

            if (result.success) {

                alert('Note permanently deleted!');

                await loadSavedNotes();

            } else {

                alert('Delete Error: ' + result.message);

            }

        });

        noteCard.appendChild(permanentDeleteButton);

    }

    return noteCard;

}


// =====================================
// LOAD SAVED NOTES
// =====================================

async function loadSavedNotes() {

    try {

        const notes = await window.notebookAPI.getNotes();

        console.log('Saved notes:', notes);

        const personalNotesList =
            document.getElementById('personal-notes-list');

        const studyNotesList =
            document.getElementById('study-notes-list');

        const dashboardResults =
            document.getElementById('dashboard-search-results');


        // Clear existing cards

        personalNotesList.innerHTML = '';
        studyNotesList.innerHTML = '';
        dashboardResults.innerHTML = '';

        favoritesNotesList.innerHTML = '';
        trashNotesList.innerHTML = '';


        // Separate notes

        const activeNotes = notes.filter(note => !note.isTrashed);

        const personalNotes = activeNotes.filter(
            note => note.type === 'personal'
        );

        const studyNotes = activeNotes.filter(
            note => note.type === 'study'
        );

        const favoriteNotes = activeNotes.filter(
            note => note.isFavorite
        );

        const trashedNotes = notes.filter(
            note => note.isTrashed
        );


        // Personal Notes

        personalNotes.forEach(note => {

            personalNotesList.appendChild(
                createNoteCard(note, 'personal')
            );

        });


        // Study Notes

        studyNotes.forEach(note => {

            studyNotesList.appendChild(
                createNoteCard(note, 'study')
            );

        });


        // Favorite Notes

        favoriteNotes.forEach(note => {

            favoritesNotesList.appendChild(
                createNoteCard(note, 'favorites')
            );

        });


        // Trash Notes

        trashedNotes.forEach(note => {

            trashNotesList.appendChild(
                createNoteCard(note, 'trash')
            );

        });


        // Empty states

        if (personalNotes.length === 0) {

            showEmptyState(
                personalNotesList,
                '📝',
                'No personal notes yet',
                'Your saved personal notes will appear here.'
            );

        }

        if (studyNotes.length === 0) {

            showEmptyState(
                studyNotesList,
                '📚',
                'No study notes yet',
                'Your saved study notes will appear here.'
            );

        }

        if (favoriteNotes.length === 0) {

            showEmptyState(
                favoritesNotesList,
                '⭐',
                'No favorite notes yet',
                'Your favorite notes will appear here.'
            );

        }

        if (trashedNotes.length === 0) {

            showEmptyState(
                trashNotesList,
                '🗑',
                'Your trash is empty',
                'Deleted notes will appear here.'
            );

        }


        // Reapply active filters

        searchNotes(personalSearch, 'personal');
        searchNotes(studySearch, 'study');

    } catch (error) {

        console.error('Error loading notes:', error);

    }

}


// =====================================
// EMPTY TRASH BUTTON
// =====================================

emptyTrashButton.addEventListener('click', async () => {

    const notes = await window.notebookAPI.getNotes();

    const trashedNotes = notes.filter(note => note.isTrashed);

    if (trashedNotes.length === 0) {

        alert('Your Trash is already empty.');

        return;

    }

    const confirmEmpty = confirm(
        'Are you sure you want to permanently delete all notes in Trash?'
    );

    if (!confirmEmpty) return;

    const result = await window.notebookAPI.emptyTrash();

    if (result.success) {

        alert('Trash emptied successfully!');

        await loadSavedNotes();

    } else {

        alert('Error: ' + result.message);

    }

});


// Load notes when application starts

loadSavedNotes();


// =====================================
// SMART NOTEBOOK - SEARCH NOTES
// =====================================

function searchNotes(searchInput, noteType) {

    if (!searchInput) return;

    const searchText = searchInput.value.toLowerCase().trim();

    // Dashboard search intentionally does not
    // display note cards or messages.

    if (noteType === 'dashboard') {
        return;
    }


    // Personal and Study Search

    const listId = noteType === 'personal'
        ? 'personal-notes-list'
        : 'study-notes-list';

    const notesList = document.getElementById(listId);

    const noteCards = notesList.querySelectorAll('.note-card');


    // Category and Tag Filters

    const categoryFilter = noteType === 'personal'
        ? personalCategoryFilter
        : studyCategoryFilter;

    const tagFilter = noteType === 'personal'
        ? personalTagFilter
        : studyTagFilter;

    const selectedCategory =
        categoryFilter.value.toLowerCase();

    const selectedTag =
        tagFilter.value.toLowerCase().trim();

    let visibleCount = 0;


    noteCards.forEach(card => {

        const title =
            card.querySelector('h3').textContent.toLowerCase();

        const content =
            card.querySelector('p').textContent.toLowerCase();

        const category =
            card.querySelector('.note-category')
                .textContent
                .replace('Category: ', '')
                .toLowerCase()
                .trim();

        const tags =
            card.querySelector('.note-tags')
                .textContent
                .replace('Tags: ', '')
                .toLowerCase()
                .trim();


        const matchesSearch =
            title.includes(searchText) ||
            content.includes(searchText);

        const matchesCategory =
            selectedCategory === 'all' ||
            category === selectedCategory;

        const matchesTag =
            selectedTag === '' ||
            tags.includes(selectedTag);

        const matches =
            matchesSearch &&
            matchesCategory &&
            matchesTag;

        card.style.display = matches ? '' : 'none';

        if (matches) {
            visibleCount++;
        }

    });


    // No Results Message

    let message =
        notesList.querySelector('.no-results-message');

    const filtersActive =
        searchText !== '' ||
        selectedCategory !== 'all' ||
        selectedTag !== '';

    if (visibleCount === 0 && filtersActive) {

        if (!message) {

            message = document.createElement('div');

            message.className = 'no-results-message';

            const heading = document.createElement('h3');
            heading.textContent = '🔍 No Results Found';

            const description = document.createElement('p');
            description.textContent =
                'Try another search or filter.';

            message.appendChild(heading);
            message.appendChild(description);

            notesList.appendChild(message);

        }

    } else if (message) {

        message.remove();

    }

}


// =====================================
// SEARCH EVENT LISTENERS
// =====================================

// Dashboard Search

dashboardSearch.addEventListener('input', () => {
    searchNotes(dashboardSearch, 'dashboard');
});


// Personal Search

personalSearch.addEventListener('input', () => {
    searchNotes(personalSearch, 'personal');
});


// Personal Category Filter

personalCategoryFilter.addEventListener('change', () => {
    searchNotes(personalSearch, 'personal');
});


// Personal Tag Filter

personalTagFilter.addEventListener('input', () => {
    searchNotes(personalSearch, 'personal');
});


// Study Search

studySearch.addEventListener('input', () => {
    searchNotes(studySearch, 'study');
});


// Study Category Filter

studyCategoryFilter.addEventListener('change', () => {
    searchNotes(studySearch, 'study');
});


// Study Tag Filter
if (studyTagFilter) {
    studyTagFilter.addEventListener('input', () => {
        searchNotes(studySearch, 'study');
    });
}
// =====================================
// EXPORT NOTE AS TXT
// =====================================
// =====================================
// SMART NOTEBOOK - MULTI FORMAT EXPORT
// =====================================

// Export format selection
const exportFormatButtons =
    document.querySelectorAll('.export-format');

const exportFileButton =
    document.getElementById('export-file');

let selectedExportFormat = 'txt';


// =====================================
// FORMAT SELECTION
// =====================================

exportFormatButtons.forEach(button => {

    button.addEventListener('click', () => {

        exportFormatButtons.forEach(item => {
            item.classList.remove('active');
        });

        button.classList.add('active');

        selectedExportFormat = button.dataset.format;

        console.log('Selected format:', selectedExportFormat);

    });

});


// =====================================
// EXPORT FILE BUTTON
// =====================================

exportFileButton.addEventListener('click', () => {

    const title = noteTitle.value.trim() || 'Untitled Note';

    const textContent = getEditorText();
    const htmlContent = getEditorHTML();

    if (!noteTitle.value.trim() && !textContent.trim()) {
        alert('There is no content to export!');
        return;
    }

    // Safe filename
    const safeTitle = title.replace(/[<>:"/\\|?*]/g, '-');

    // Escape HTML title
    const escapedTitle = title.replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));

    // =================================
    // TXT EXPORT
    // =================================

    if (selectedExportFormat === 'txt') {

        downloadExportFile(
            `${title}\n\n${textContent}`,
            'text/plain;charset=utf-8',
            `${safeTitle}.txt`
        );

    }


    // =================================
    // HTML EXPORT
    // =================================

    else if (selectedExportFormat === 'html') {

        const htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>${escapedTitle}</title>

<style>
body {
    font-family: Arial, sans-serif;
    max-width: 850px;
    margin: 40px auto;
    padding: 20px;
    color: #302052;
    line-height: 1.7;
}

h1, h2 {
    color: #5936b5;
}
</style>

</head>

<body>

<h1>${escapedTitle}</h1>

${htmlContent}

</body>
</html>`;

        downloadExportFile(
            htmlDocument,
            'text/html;charset=utf-8',
            `${safeTitle}.html`
        );

    }


    // =================================
    // PDF EXPORT
    // =================================

    else if (selectedExportFormat === 'pdf') {

        const printFrame = document.createElement('iframe');

        printFrame.style.display = 'none';

        document.body.appendChild(printFrame);

        const pdfDocument = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">

<title>${escapedTitle}</title>

<style>
body {
    font-family: Arial, sans-serif;
    margin: 40px;
    line-height: 1.7;
    color: #302052;
}

h1, h2 {
    color: #5936b5;
}
</style>

</head>

<body>

<h1>${escapedTitle}</h1>

${htmlContent}

</body>
</html>`;

        printFrame.onload = () => {

            printFrame.contentWindow.print();

            printFrame.contentWindow.onafterprint = () => {
                printFrame.remove();
            };

        };

        printFrame.srcdoc = pdfDocument;

    }


    // =================================
    // JSON EXPORT
    // =================================

    else if (selectedExportFormat === 'json') {

        const noteData = {

            title: title,

            content: htmlContent,

            plainText: textContent,

            category: noteCategory.value,

            tags: noteTags.value,

            exportedAt: new Date().toISOString()

        };

        const jsonContent = JSON.stringify(
            noteData,
            null,
            4
        );

        downloadExportFile(
            jsonContent,
            'application/json;charset=utf-8',
            `${safeTitle}.json`
        );

    }

});


// =====================================
// DOWNLOAD FILE HELPER
// =====================================

function downloadExportFile(content, type, filename) {

    const blob = new Blob(
        [content],
        { type: type }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

}
// =====================================
// INITIALIZE SMART NOTEBOOK SETTINGS
// =====================================

loadSettings();

applyThemeMode();

applyEditorFontSize();
applyThemeColor();


// =====================================
// SMART NOTEBOOK - FLASHCARD SYSTEM
// =====================================

// Flashcard elements
const flashcardsList =
    document.getElementById('flashcards-list');

const flashcardSearch =
    document.getElementById('flashcard-search');

const createFlashcardButton =
    document.getElementById('create-flashcard');

// Flashcard data
let allFlashcards = [];
let editingFlashcardId = null;


// =====================================
// FLASHCARD FORM ELEMENTS
// =====================================

const flashcardFormContainer =
    document.getElementById('flashcard-form-container');

const flashcardQuestion =
    document.getElementById('flashcard-question');

const flashcardAnswer =
    document.getElementById('flashcard-answer');

const flashcardSubject =
    document.getElementById('flashcard-subject');

const flashcardDifficulty =
    document.getElementById('flashcard-difficulty');

const saveFlashcardButton =
    document.getElementById('save-flashcard');

const cancelFlashcardButton =
    document.getElementById('cancel-flashcard');

const flashcardFormTitle =
    document.getElementById('flashcard-form-title');


// =====================================
// OPEN FLASHCARD FORM
// =====================================

createFlashcardButton.addEventListener('click', () => {

    editingFlashcardId = null;

    flashcardFormTitle.textContent = 'Create Flashcard';

    flashcardQuestion.value = '';
    flashcardAnswer.value = '';
    flashcardSubject.value = '';
    flashcardDifficulty.value = 'Medium';

    flashcardFormContainer.hidden = false;

});


// =====================================
// CLOSE FLASHCARD FORM
// =====================================

cancelFlashcardButton.addEventListener('click', () => {

    flashcardFormContainer.hidden = true;

    editingFlashcardId = null;

});


// =====================================
// SAVE FLASHCARD
// =====================================

saveFlashcardButton.addEventListener('click', async () => {

    const question = flashcardQuestion.value.trim();
    const answer = flashcardAnswer.value.trim();
    const subject = flashcardSubject.value.trim();
    const difficulty = flashcardDifficulty.value;

    // Validate fields
    if (!question || !answer || !subject) {
        alert('Please fill in all flashcard fields.');
        return;
    }

    const now = new Date().toISOString();

    const flashcard = {
        id: editingFlashcardId || crypto.randomUUID(),
        question,
        answer,
        subject,
        difficulty,
        sourceNoteId: null,
        revisionStatus: 'New',
        createdAt: now,
        updatedAt: now
    };

    try {

        const result = await window.notebookAPI.saveFlashcard(flashcard);

        if (!result.success) {
            alert(result.message || 'Unable to save flashcard.');
            return;
        }

        flashcardFormContainer.hidden = true;
        editingFlashcardId = null;

        await loadFlashcards();

        alert('Flashcard saved successfully!');

    } catch (error) {

        console.error('Save flashcard error:', error);
        alert('Something went wrong while saving the flashcard.');

    }

});


// =====================================
// LOAD FLASHCARDS
// =====================================

async function loadFlashcards() {

    try {

        allFlashcards = await window.notebookAPI.getFlashcards();

        displayFlashcards(allFlashcards);

    } catch (error) {

        console.error('Load flashcards error:', error);
        alert('Unable to load flashcards.');

    }

}


// =====================================
// DISPLAY FLASHCARDS
// =====================================
function displayFlashcards(flashcards) {

    flashcardsList.innerHTML = '';

    if (flashcards.length === 0) {

        flashcardsList.innerHTML = `
            <div class="empty-state">
                <div>🗂️</div>
                <h3>No flashcards found</h3>
                <p>Create a flashcard or try another search.</p>
            </div>
        `;

        return;
    }

    flashcards.forEach(flashcard => {

        // Main card
        const card = document.createElement('div');
        card.className = 'flashcard-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'group');
        card.setAttribute(
            'aria-label',
            'Flashcard. Click to reveal the answer.'
        );

        // Delete button
        const deleteButton = document.createElement('button');
        deleteButton.className = 'flashcard-delete-button';
        deleteButton.textContent = '×';
        deleteButton.type = 'button';
        deleteButton.title = 'Delete flashcard';
        deleteButton.setAttribute('aria-label', 'Delete flashcard');

        deleteButton.addEventListener('click', async event => {

            event.stopPropagation();

            const confirmDelete = confirm(
                'Are you sure you want to delete this flashcard?'
            );

            if (!confirmDelete) return;

            try {

                const result =
                    await window.notebookAPI.deleteFlashcard(flashcard.id);

                if (result.success) {

                    allFlashcards = allFlashcards.filter(
                        item => item.id !== flashcard.id
                    );

                    const searchTerm = flashcardSearch.value
                        .toLowerCase()
                        .trim();

                    const filteredFlashcards = allFlashcards.filter(item => {

                        return (
                            (item.question || '').toLowerCase().includes(searchTerm) ||
                            (item.answer || '').toLowerCase().includes(searchTerm) ||
                            (item.subject || '').toLowerCase().includes(searchTerm)
                        );

                    });

                    displayFlashcards(filteredFlashcards);

                } else {

                    alert(result.message || 'Unable to delete flashcard.');

                }

            } catch (error) {

                console.error('Delete flashcard error:', error);
                alert('Something went wrong while deleting the flashcard.');

            }

        });

        // Inner flip container
        const inner = document.createElement('div');
        inner.className = 'flashcard-inner';

        // FRONT: Question
        const front = document.createElement('div');
        front.className = 'flashcard-front';

        const frontSubject = document.createElement('p');
        frontSubject.className = 'flashcard-card-subject';
        frontSubject.textContent = flashcard.subject || 'General';

        const difficulty = document.createElement('span');
        difficulty.className = 'flashcard-card-difficulty';
        difficulty.textContent = flashcard.difficulty || 'Medium';

        const question = document.createElement('h3');
        question.textContent = flashcard.question || '';

        const frontHint = document.createElement('p');
        frontHint.className = 'flashcard-hint';
        frontHint.textContent = 'Click to reveal answer';

        front.append(
            frontSubject,
            difficulty,
            question,
            frontHint
        );

        // BACK: Answer
        const back = document.createElement('div');
        back.className = 'flashcard-back';

        const backSubject = document.createElement('p');
        backSubject.className = 'flashcard-card-subject';
        backSubject.textContent = flashcard.subject || 'General';

        const answerHeading = document.createElement('h3');
        answerHeading.textContent = 'Answer';

        const answer = document.createElement('p');
        answer.className = 'flashcard-answer';
        answer.textContent = flashcard.answer || '';

        const backHint = document.createElement('p');
        backHint.className = 'flashcard-hint';
        backHint.textContent = 'Click to see question';

        back.append(
            backSubject,
            answerHeading,
            answer,
            backHint
        );

        inner.append(front, back);

        card.append(deleteButton, inner);

        // Flip card when clicked
        function flipCard() {

            card.classList.toggle('flipped');

            card.setAttribute(
                'aria-label',
                card.classList.contains('flipped')
                    ? 'Flashcard answer. Click to see the question.'
                    : 'Flashcard question. Click to reveal the answer.'
            );

        }

        card.addEventListener('click', event => {

            if (event.target.closest('.flashcard-delete-button')) {
                return;
            }

            flipCard();

        });

        // Keyboard support
        card.addEventListener('keydown', event => {

            if (event.target !== card) return;

            if (event.key === 'Enter' || event.key === ' ') {

                event.preventDefault();
                flipCard();

            }

        });

        flashcardsList.appendChild(card);

    });

}
// =====================================
// FLASHCARD SEARCH
// =====================================

flashcardSearch.addEventListener('input', () => {

    const searchTerm = flashcardSearch.value
        .toLowerCase()
        .trim();

    const filteredFlashcards = allFlashcards.filter(flashcard => {

        return (
            (flashcard.question || '').toLowerCase().includes(searchTerm) ||
            (flashcard.answer || '').toLowerCase().includes(searchTerm) ||
            (flashcard.subject || '').toLowerCase().includes(searchTerm)
        );

    });

    displayFlashcards(filteredFlashcards);

});
