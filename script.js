// --- Utility Functions ---
function debounce(fn, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
}

function showToast(message) {
    console.log('showToast:', message); // Debug log
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => (toast.style.display = 'none'), 2000);
}

function downloadFile(filename, content) {
    console.log('downloadFile:', filename); // Debug log
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// --- Theme and Vibe ---
const themeToggle = document.getElementById('theme-toggle');
const menuToggle = document.getElementById('menu-toggle');
const themeSidebar = document.getElementById('theme-sidebar');
const vibeSelect = document.getElementById('vibe-select');

themeToggle.addEventListener('click', () => {
    console.log('Theme toggle clicked'); // Debug log
    document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme');
    themeToggle.querySelector('.icon').className = document.body.classList.contains('dark-theme') ? 'fas fa-sun icon' : 'fas fa-moon icon';
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
});

menuToggle.addEventListener('click', () => {
    console.log('Menu toggle clicked'); // Debug log
    themeSidebar.classList.toggle('open');
    themeSidebar.style.right = themeSidebar.classList.contains('open') ? '0' : '-350px';
});

vibeSelect.addEventListener('change', () => {
    console.log('Vibe changed:', vibeSelect.value); // Debug log
    const vibe = vibeSelect.value;
    document.body.classList.remove('cutesy-theme', 'techy-theme', 'minimal-theme');
    if (vibe !== 'custom') {
        document.body.classList.add(`${vibe}-theme`);
        localStorage.setItem('vibe', vibe);
    }
    document.getElementById('custom-theme').style.display = vibe === 'custom' ? 'block' : 'none';
});

function applyCustomTheme() {
    console.log('Applying custom theme'); // Debug log
    const bgStart = document.getElementById('bg-start').value;
    const bgEnd = document.getElementById('bg-end').value;
    const btnColor = document.getElementById('btn-color').value;
    document.body.style.background = `linear-gradient(135deg, ${bgStart}, ${bgEnd})`;
    document.querySelectorAll('button:not(.copy-hex-btn)').forEach(btn => (btn.style.background = btnColor));
    localStorage.setItem('vibe', 'custom');
    localStorage.setItem('customTheme', JSON.stringify({ bgStart, bgEnd, btnColor }));
}

// Initialize theme
const savedTheme = localStorage.getItem('theme');
const savedVibe = localStorage.getItem('vibe');
if (savedTheme === 'dark') {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    themeToggle.querySelector('.icon').className = 'fas fa-sun icon';
}
if (savedVibe && savedVibe !== 'custom') {
    document.body.classList.add(`${savedVibe}-theme`);
    vibeSelect.value = savedVibe;
} else if (savedVibe === 'custom') {
    const customTheme = JSON.parse(localStorage.getItem('customTheme'));
    if (customTheme) {
        document.body.style.background = `linear-gradient(135deg, ${customTheme.bgStart}, ${customTheme.bgEnd})`;
        document.querySelectorAll('button:not(.copy-hex-btn)').forEach(btn => (btn.style.background = customTheme.btnColor));
        vibeSelect.value = 'custom';
        document.getElementById('custom-theme').style.display = 'block';
    }
}

// --- Color Palette Generator ---
let lockedColors = [null, null, null, null, null]; // Initialize with null for 5 slots

function generatePalette() {
    console.log('generatePalette called'); // Debug log
    const palette = document.getElementById('palette-preview');
    if (!palette) {
        console.error('palette-preview element not found');
        return;
    }
    palette.innerHTML = ''; // Clear previous colors
    const colors = [];
    
    console.log('Current lockedColors:', lockedColors); // Debug log
    // Generate or use locked colors
    for (let i = 0; i < 5; i++) {
        const color = lockedColors[i] || '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        colors.push(color);
        console.log(`Color ${i}: ${color}`); // Debug log
        
        // Create color box
        const div = document.createElement('div');
        div.className = 'color-box' + (lockedColors[i] ? ' locked' : '');
        div.style.backgroundColor = color;
        div.title = color;
        div.dataset.index = i;

        // Lock/Unlock toggle
        div.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-hex-btn')) return;
            console.log(`Toggling lock for color ${i}: ${color}`); // Debug log
            div.classList.toggle('locked');
            lockedColors[i] = div.classList.contains('locked') ? color : null;
            console.log('Updated lockedColors:', lockedColors); // Debug log
        });

        // Copy Hex Button
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-hex-btn tooltip';
        copyBtn.dataset.tooltip = 'Copy Hex Code';
        copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
        copyBtn.addEventListener('click', () => {
            console.log(`Copying hex: ${color}`); // Debug log
            navigator.clipboard.writeText(color).then(() => {
                showToast(`Hex ${color} copied!`);
                if (typeof confetti === 'function') {
                    confetti({ particleCount: 50, spread: 40 });
                }
            });
        });
        div.appendChild(copyBtn);

        palette.appendChild(div);
    }
    
    console.log('Generated colors:', colors); // Debug log
    applyPalette(colors);
}

function applyPalette(colors) {
    console.log('applyPalette called with colors:', colors); // Debug log
    document.body.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[4]})`;
    document.querySelectorAll('button:not(.copy-hex-btn)').forEach(btn => {
        btn.style.background = `linear-gradient(135deg, ${colors[1]}, ${colors[2]})`;
    });
    document.querySelectorAll('input, textarea').forEach(el => {
        el.style.borderColor = colors[2];
    });
    document.querySelectorAll('.tool').forEach(tool => {
        tool.style.border = `3px solid ${colors[3]}`;
    });
}

function downloadPalette() {
    console.log('downloadPalette called'); // Debug log
    const colors = Array.from(document.querySelectorAll('#palette-preview .color-box')).map(box => box.style.backgroundColor);
    console.log('Downloading colors:', colors); // Debug log
    const format = document.getElementById('palette-format').value;
    let content;
    switch (format) {
        case 'css':
            content = `:root {\n${colors.map((c, i) => `  --color${i + 1}: ${c};`).join('\n')}\n}`;
            break;
        case 'json':
            content = JSON.stringify(colors, null, 2);
            break;
        case 'scss':
            content = colors.map((c, i) => `$color${i + 1}: ${c};`).join('\n');
            break;
        default:
            content = colors.join('\n');
    }
    downloadFile(`palette.${format}`, content);
}

function sharePalette() {
    console.log('sharePalette called'); // Debug log
    const colors = Array.from(document.querySelectorAll('#palette-preview .color-box')).map(box => box.style.backgroundColor.replace('#', ''));
    const url = `${window.location.origin}${window.location.pathname}?colors=${colors.join(',')}`;
    navigator.clipboard.writeText(url).then(() => showToast('Link copied! Share the love!'));
}

function exportPaletteImage() {
    console.log('exportPaletteImage called'); // Debug log
    const colors = Array.from(document.querySelectorAll('#palette-preview .color-box')).map(box => box.style.backgroundColor);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    colors.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, i * 216, 1080, 216);
    });
    ctx.fillStyle = '#fff';
    ctx.font = '50px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('Made with Elora Dev Toolset', 540, 1040);
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette.png';
    a.click();
}

// Load shared palette from URL
const params = new URLSearchParams(window.location.search);
if (params.has('colors')) {
    console.log('Loading shared palette from URL'); // Debug log
    const colors = params.get('colors').split(',').map(c => `#${c}`);
    lockedColors = [null, null, null, null, null]; // Reset locked colors
    const palette = document.getElementById('palette-preview');
    palette.innerHTML = '';
    colors.forEach((color, i) => {
        const div = document.createElement('div');
        div.className = 'color-box';
        div.style.backgroundColor = color;
        div.title = color;
        div.dataset.index = i;
        div.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-hex-btn')) return;
            console.log(`Toggling lock for shared color ${i}: ${color}`); // Debug log
            div.classList.toggle('locked');
            lockedColors[i] = div.classList.contains('locked') ? color : null;
        });
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-hex-btn tooltip';
        copyBtn.dataset.tooltip = 'Copy Hex Code';
        copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
        copyBtn.addEventListener('click', () => {
            console.log(`Copying shared hex: ${color}`); // Debug log
            navigator.clipboard.writeText(color).then(() => {
                showToast(`Hex ${color} copied!`);
                if (typeof confetti === 'function') {
                    confetti({ particleCount: 50, spread: 40 });
                }
            });
        });
        div.appendChild(copyBtn);
        palette.appendChild(div);
    });
    applyPalette(colors);
}

// --- CSS Gradient Generator ---
function generateGradient() {
    console.log('generateGradient called'); // Debug log
    const colors = ['#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'), '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')];
    const angle = Math.floor(Math.random() * 360);
    const gradient = `linear-gradient(${angle}deg, ${colors[0]}, ${colors[1]})`;
    document.getElementById('gradient-preview').style.background = gradient;
    document.getElementById('gradient-code').value = `background: ${gradient};`;
}

// --- Dummy Text Generator ---
const loremVibes = {
    classic: ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do'],
    corporate: ['synergy', 'leverage', 'stakeholder', 'paradigm', 'scalable', 'metrics', 'engagement', 'proactive', 'strategy', 'alignment'],
    tech: ['cloud', 'blockchain', 'agile', 'devops', 'microservices', 'scalability', 'api', 'frontend', 'backend', 'framework'],
    fantasy: ['dragon', 'quest', 'realm', 'sorcerer', 'enchanted', 'mystic', 'legend', 'hero', 'artifact', 'destiny']
};

function generateLorem() {
    console.log('generateLorem called'); // Debug log
    const spinner = document.getElementById('lorem-spinner');
    spinner.style.display = 'block';
    setTimeout(() => {
        const paragraphs = parseInt(document.getElementById('lorem-paragraphs').value) || 1;
        const wordsPerParagraph = parseInt(document.getElementById('lorem-words').value) || 20;
        const vibe = document.getElementById('lorem-vibe').value;
        const words = loremVibes[vibe];
        let text = '';
        for (let i = 0; i < paragraphs; i++) {
            let paragraph = '';
            for (let j = 0; j < wordsPerParagraph; j++) {
                paragraph += words[Math.floor(Math.random() * words.length)] + ' ';
            }
            text += paragraph.trim() + '\n\n';
        }
        document.getElementById('lorem-text').value = text.trim();
        spinner.style.display = 'none';
    }, 300);
}

function copyLorem() {
    console.log('copyLorem called'); // Debug log
    const text = document.getElementById('lorem-text').value;
    navigator.clipboard.writeText(text).then(() => showToast('Copied!'));
}

// Debounce inputs
document.getElementById('lorem-paragraphs').addEventListener('input', debounce(generateLorem, 300));
document.getElementById('lorem-words').addEventListener('input', debounce(generateLorem, 300));
document.getElementById('lorem-vibe').addEventListener('change', generateLorem);

// --- JSON Formatter ---
let jsonHistory = [];

function formatJSON() {
    console.log('formatJSON called'); // Debug log
    const spinner = document.getElementById('json-spinner');
    spinner.style.display = 'block';
    setTimeout(() => {
        try {
            const input = document.getElementById('json-input').value;
            jsonHistory.push(input);
            const parsed = JSON.parse(input);
            const output = JSON.stringify(parsed, null, 2);
            document.getElementById('json-output').value = output;
            spinner.style.display = 'none';
        } catch (e) {
            document.getElementById('json-output').value = 'Invalid JSON: ' + e.message;
            spinner.style.display = 'none';
        }
    }, 300);
}

function undoJSON() {
    console.log('undoJSON called'); // Debug log
    if (jsonHistory.length > 1) {
        jsonHistory.pop();
        document.getElementById('json-input').value = jsonHistory[jsonHistory.length - 1] || '';
        formatJSON();
    }
}

// --- Code Snippet Saver ---
let snippetHistory = [];

function saveSnippet() {
    console.log('saveSnippet called'); // Debug log
    const spinner = document.getElementById('snippet-spinner');
    spinner.style.display = 'block';
    setTimeout(() => {
        const name = document.getElementById('snippet-name').value;
        const code = document.getElementById('snippet-code').value;
        const category = document.getElementById('snippet-category').value;
        if (!name || !code) {
            alert('Please provide name and code');
            spinner.style.display = 'none';
            return;
        }
        const snippets = JSON.parse(localStorage.getItem('snippets') || '[]');
        snippetHistory.push([...snippets]);
        snippets.push({ name, code, category });
        localStorage.setItem('snippets', JSON.stringify(snippets));
        displaySnippets();
        spinner.style.display = 'none';
    }, 300);
}

function undoSnippet() {
    console.log('undoSnippet called'); // Debug log
    if (snippetHistory.length) {
        const lastState = snippetHistory.pop();
        localStorage.setItem('snippets', JSON.stringify(lastState));
        displaySnippets();
    }
}

function displaySnippets(filter = '') {
    console.log('displaySnippets called with filter:', filter); // Debug log
    const list = document.getElementById('snippet-list');
    list.innerHTML = '';
    const snippets = JSON.parse(localStorage.getItem('snippets') || '[]').filter(s => !filter || s.category === filter);
    snippets.forEach((snippet, index) => {
        const li = document.createElement('li');
        li.textContent = `${snippet.name} (${snippet.category || 'Uncategorized'})`;
        li.addEventListener('click', () => {
            console.log('Snippet clicked:', snippet.name); // Debug log
            document.getElementById('snippet-modal').style.display = 'flex';
            document.getElementById('snippet-preview').textContent = snippet.code;
            Prism.highlightElement(document.getElementById('snippet-preview'));
        });
        list.appendChild(li);
    });
}

function filterSnippets() {
    console.log('filterSnippets called'); // Debug log
    const filter = document.getElementById('snippet-filter').value;
    displaySnippets(filter);
}

function importSnippets() {
    console.log('importSnippets called'); // Debug log
    const input = document.getElementById('snippet-import');
    input.addEventListener('change', () => {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const snippets = JSON.parse(reader.result);
                    localStorage.setItem('snippets', JSON.stringify(snippets));
                    displaySnippets();
                    showToast('Snippets imported!');
                } catch (e) {
                    alert('Invalid JSON file');
                }
            };
            reader.readAsText(file);
        }
    });
}

function downloadSnippets() {
    console.log('downloadSnippets called'); // Debug log
    const snippets = JSON.parse(localStorage.getItem('snippets') || '[]');
    const text = JSON.stringify(snippets, null, 2);
    downloadFile('snippets.json', text);
}

function closeModal() {
    console.log('closeModal called'); // Debug log
    document.getElementById('snippet-modal').style.display = 'none';
}

// Initialize snippets
displaySnippets();

// --- Regex Tester ---
function applyCheatsheet() {
    console.log('applyCheatsheet called'); // Debug log
    const cheatsheet = document.getElementById('regex-cheatsheet').value;
    if (cheatsheet) {
        document.getElementById('regex-input').value = cheatsheet;
        testRegex();
    }
}

function testRegex() {
    console.log('testRegex called'); // Debug log
    const regexInput = document.getElementById('regex-input').value;
    const testText = document.getElementById('regex-test').value;
    const results = document.getElementById('regex-results');
    try {
        const regex = new RegExp(regexInput, 'g');
        const matches = testText.match(regex) || [];
        results.innerHTML = matches.length ? `Found ${matches.length} matches: ${matches.join(', ')}` : 'No matches found.';
        results.style.color = matches.length ? '#00b894' : '#ff7675';
        const highlighted = testText.replace(regex, match => `<span class="highlight">${match}</span>`);
        document.getElementById('regex-test').innerHTML = highlighted;
    } catch (e) {
        results.innerHTML = `Invalid regex: ${e.message}`;
        results.style.color = '#ff7675';
    }
}

// --- UUID Generator ---
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

function generateUUIDs() {
    console.log('generateUUIDs called'); // Debug log
    const list = document.getElementById('uuid-list');
    list.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const uuid = generateUUID();
        const li = document.createElement('li');
        li.textContent = uuid;
        const copyBtn = document.createElement('button');
        copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
        copyBtn.addEventListener('click', () => {
            console.log('Copying UUID:', uuid); // Debug log
            navigator.clipboard.writeText(uuid).then(() => {
                showToast('UUID Copied!');
                if (typeof confetti === 'function') {
                    confetti({ particleCount: 100, spread: 70 });
                }
            });
        });
        li.appendChild(copyBtn);
        list.appendChild(li);
    }
}