document.addEventListener('DOMContentLoaded', () => {

    // --- AUTH MODAL ELEMENTS ---
    const authModal = document.getElementById('auth-modal');
    const authModalTitle = document.getElementById('auth-modal-title');
    const authErrorMsg = document.getElementById('auth-error-msg');
    const authEmailInput = document.getElementById('auth-email');
    const authPasswordInput = document.getElementById('auth-password');
    const authFullNameInput = document.getElementById('auth-fullname');
    const authNameFields = document.getElementById('auth-name-fields');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authToggleLink = document.getElementById('auth-toggle-link');
    const authToggleText = document.getElementById('auth-toggle-text');

    // --- PROFILE MODAL ELEMENTS ---
    const profileModal = document.getElementById('profile-modal');
    const profileErrorMsg = document.getElementById('profile-error-msg');
    const profileSuccessMsg = document.getElementById('profile-success-msg');
    const profileEmailInput = document.getElementById('profile-email');
    const profileFullNameInput = document.getElementById('profile-fullname');
    const profileSaveBtn = document.getElementById('profile-save-btn');
    const profileLogoutBtn = document.getElementById('profile-logout-btn');

    // App Elements
    const appContainer = document.getElementById('app-container');
    const chatContainer = document.getElementById('chat-container');
    const chatWelcome = document.getElementById('chat-welcome');
    const historyList = document.getElementById('history-list');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const newChatBtn = document.getElementById('new-chat-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const profileName = document.getElementById('profile-name');
    const avatarInitial = document.getElementById('avatar-initial');
    const userMenu = document.getElementById('user-menu');

    // State
    let isLoginMode = true;
    let token = localStorage.getItem('token');
    let currentUsername = localStorage.getItem('username');
    let currentChatId = null;

    // --- INITIALIZATION ---
    function init() {
        const urlParams = new URLSearchParams(window.location.search);
        const chatIdFromUrl = urlParams.get('chat');

        showApp(!!chatIdFromUrl);

        if (token) {
            loadHistory().then(() => {
                if (chatIdFromUrl) {
                    loadChatMessages(chatIdFromUrl);
                }
            });
        }
    }

    function showApp(skipWelcome = false) {
        appContainer.classList.remove('hidden');

        const topSigninBtn = document.getElementById('top-signin-btn');
        const authItems = document.querySelectorAll('.auth-item');
        const sidebar = document.querySelector('.history-sidebar');
        const sidebarProfileBtn = document.getElementById('sidebar-profile-btn');
        const sidebarAuthBtn = document.getElementById('sidebar-auth-btn');

        if (currentUsername) {
            userMenu.style.cursor = 'pointer';
            userMenu.onclick = () => window.openProfileModal();

            profileName.textContent = currentUsername.toUpperCase();
            avatarInitial.textContent = currentUsername.charAt(0).toUpperCase();

            const profileAction = document.getElementById('profile-action-text');
            profileAction.textContent = ''; // Hide "Profile" text
            profileAction.onclick = null;

            if (sidebarProfileBtn) {
                sidebarProfileBtn.style.display = 'flex';
                sidebarProfileBtn.onclick = () => window.openProfileModal();
            }
            if (sidebarAuthBtn) {
                sidebarAuthBtn.style.display = 'flex';
                sidebarAuthBtn.onclick = () => performLogout();
                sidebarAuthBtn.innerHTML = '<i data-feather="log-out"></i>';
            }

            if (topSigninBtn) topSigninBtn.classList.add('hidden');
            authItems.forEach(item => item.classList.remove('hidden'));
            if (sidebar) sidebar.style.display = 'flex';
        } else {
            userMenu.style.cursor = 'default';
            userMenu.onclick = null;

            profileName.textContent = 'Guest';
            avatarInitial.textContent = 'G';
            const profileAction = document.getElementById('profile-action-text');
            profileAction.textContent = 'Sign up or Log in';
            profileAction.style.cursor = 'pointer';
            profileAction.onclick = () => window.openAuthModal();

            if (sidebarProfileBtn) {
                sidebarProfileBtn.style.display = 'none';
            }
            if (sidebarAuthBtn) {
                sidebarAuthBtn.style.display = 'none';
            }

            if (topSigninBtn) topSigninBtn.classList.remove('hidden');
            authItems.forEach(item => item.classList.add('hidden'));
            if (sidebar) sidebar.style.display = 'none';
        }
        resetChatUI(false, skipWelcome);
        if (typeof feather !== 'undefined') {
            feather.replace();
        }
    }

    function resetChatUI(clearUrl = false, skipWelcome = false) {
        currentChatId = null;
        chatContainer.innerHTML = '';

        if (!skipWelcome) {
            chatContainer.appendChild(chatWelcome);
            chatWelcome.style.display = 'flex';
            if (document.getElementById('prompt-suggestions')) {
                document.getElementById('prompt-suggestions').style.display = 'flex';
            }
        } else {
            // Show loader if we are skipping welcome (means we are about to load a chat)
            chatWelcome.style.display = 'none';
            if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'none';
            chatContainer.innerHTML = '<div class="chat-loader"><i data-feather="loader" class="spin"></i></div>';
            feather.replace();
        }

        document.querySelectorAll('.history-btn').forEach(btn => btn.classList.remove('active'));

        if (clearUrl) {
            // Remove chat from URL without reloading
            const url = new URL(window.location);
            url.searchParams.delete('chat');
            window.history.pushState({}, '', url);
        }
    }

    function scrollToBottom() {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // --- AUTH EVENTS ---

    function performLogout() {
        token = null;
        currentUsername = null;
        currentChatId = null;
        localStorage.removeItem('token');
        localStorage.removeItem('username');

        // Refresh the page without auth params to drop the user back into standard Guest mode
        window.location.href = window.location.pathname;
    }

    // --- PROFILE EVENTS ---
    window.openProfileModal = async function () {
        if (!token) return;
        if (profileModal) profileModal.classList.remove('hidden');
        profileErrorMsg.classList.add('hidden');
        profileSuccessMsg.classList.add('hidden');

        try {
            const res = await fetch('/api/user/profile', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                profileEmailInput.value = data.username;
                profileFullNameInput.value = data.full_name;
            }
        } catch (e) { console.error("Could not fetch profile", e); }
    }

    window.closeProfileModal = function () {
        if (profileModal) profileModal.classList.add('hidden');
    }

    if (profileLogoutBtn) {
        profileLogoutBtn.addEventListener('click', () => {
            window.closeProfileModal();
            performLogout();
        });
    }

    if (profileSaveBtn) {
        profileSaveBtn.addEventListener('click', async () => {
            const fullName = profileFullNameInput.value.trim();

            profileErrorMsg.classList.add('hidden');
            profileSuccessMsg.classList.add('hidden');

            try {
                const res = await fetch('/api/user/profile', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ full_name: fullName })
                });

                const data = await res.json();
                if (res.ok) {
                    profileSuccessMsg.textContent = "Profile saved successfully!";
                    profileSuccessMsg.classList.remove('hidden');

                    // Update Sidebar Nav
                    currentUsername = data.full_name || profileEmailInput.value;
                    localStorage.setItem('username', currentUsername);
                    profileName.textContent = currentUsername.toUpperCase();
                    avatarInitial.textContent = currentUsername.charAt(0).toUpperCase();
                } else {
                    profileErrorMsg.textContent = "Failed to update profile.";
                    profileErrorMsg.classList.remove('hidden');
                }
            } catch (err) {
                profileErrorMsg.textContent = "An error occurred.";
                profileErrorMsg.classList.remove('hidden');
            }
        });
    }

    window.openAuthModal = function () {
        if (authModal) authModal.classList.remove('hidden');
    }
    window.closeAuthModal = function () {
        if (authModal) authModal.classList.add('hidden');
        authErrorMsg.classList.add('hidden');
        authEmailInput.value = '';
        authPasswordInput.value = '';
        if (authFullNameInput) authFullNameInput.value = '';
    }

    if (authToggleLink) {
        // Use event delegation for the toggle link since it's rewritten
        document.querySelector('.auth-footer').addEventListener('click', (e) => {
            if (e.target.id === 'auth-toggle-link') {
                e.preventDefault();
                isLoginMode = !isLoginMode;
                if (isLoginMode) {
                    authModalTitle.textContent = "Sign in to Gemini";
                    authToggleText.innerHTML = "Don't have an account? <a href='#' id='auth-toggle-link'>Sign up</a>";
                    if (authNameFields) authNameFields.classList.add('hidden');
                } else {
                    authModalTitle.textContent = "Create an account";
                    authToggleText.innerHTML = "Already have an account? <a href='#' id='auth-toggle-link'>Sign in</a>";
                    if (authNameFields) authNameFields.classList.remove('hidden');
                }
                authErrorMsg.classList.add('hidden');
            }
        });
    }

    if (authSubmitBtn) {
        authSubmitBtn.addEventListener('click', async () => {
            const email = authEmailInput.value.trim();
            const password = authPasswordInput.value.trim();
            const fullName = authFullNameInput ? authFullNameInput.value.trim() : '';

            if (!email || !password || (!isLoginMode && !fullName)) {
                authErrorMsg.textContent = "Please fill in all fields.";
                authErrorMsg.classList.remove('hidden');
                return;
            }

            const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
            const payload = { username: email, password: password };
            if (!isLoginMode) {
                payload.full_name = fullName;
            }

            try {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();

                if (res.ok) {
                    token = data.token;
                    currentUsername = data.full_name || data.username;
                    localStorage.setItem('token', token);
                    localStorage.setItem('username', currentUsername);
                    window.closeAuthModal();
                    showApp();
                    loadHistory();
                } else {
                    authErrorMsg.textContent = data.message || "Authentication failed.";
                    authErrorMsg.classList.remove('hidden');
                }
            } catch (err) {
                authErrorMsg.textContent = "An error occurred. Please try again.";
                authErrorMsg.classList.remove('hidden');
            }
        });
    }

    // --- CHAT HISTORY ---
    async function loadHistory() {
        if (!token) return;
        try {
            const res = await fetch('/api/chats', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.status === 401) { logoutBtn.click(); return; }
            if (res.ok) {
                const chats = await res.json();
                renderSidebarHistory(chats);
            }
        } catch (e) { console.error("History fetch error", e); }
    }

    function renderSidebarHistory(chats) {
        historyList.innerHTML = '<div class="history-label">Your chats</div>';
        chats.forEach(chat => {
            const container = document.createElement('div');
            container.className = 'history-item-container';

            const btn = document.createElement('button');
            btn.className = 'history-btn';
            if (chat._id === currentChatId) btn.classList.add('active');
            btn.textContent = chat.title;
            btn.addEventListener('click', () => loadChatMessages(chat._id));

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-chat-btn';
            deleteBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" fill="currentColor"><path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"/></svg>';
            deleteBtn.title = "Delete Chat";
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent loading the chat when deleting
                deleteChatAction(chat._id, chat.title);
            });

            container.appendChild(btn);
            container.appendChild(deleteBtn);
            historyList.appendChild(container);
        });
    }

    let chatToDeleteId = null;
    let chatToDeleteTitle = "";

    window.closeDeleteModal = function () {
        document.getElementById('delete-modal').classList.add('hidden');
        chatToDeleteId = null;
        chatToDeleteTitle = "";
    };

    function deleteChatAction(chatId, chatTitle) {
        if (!token) return;

        chatToDeleteId = chatId;
        chatToDeleteTitle = chatTitle;

        const deleteModal = document.getElementById('delete-modal');
        deleteModal.classList.remove('hidden');
    }

    document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
        if (!chatToDeleteId || !token) return;

        const deleteBtn = document.getElementById('confirm-delete-btn');
        deleteBtn.textContent = 'Deleting...';
        deleteBtn.disabled = true;

        try {
            const res = await fetch(`/api/chats/${chatToDeleteId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                if (currentChatId === chatToDeleteId) {
                    resetChatUI();
                }
                loadHistory();
                window.closeDeleteModal();
            } else {
                alert("Failed to delete the chat. Please try again.");
            }
        } catch (e) {
            console.error("Delete chat error", e);
            alert("An error occurred while deleting the chat.");
        } finally {
            deleteBtn.textContent = 'Delete';
            deleteBtn.disabled = false;
        }
    });

    newChatBtn.addEventListener('click', () => resetChatUI(true));

    async function loadChatMessages(chatId) {
        if (!token) return;

        // Hide welcome screen immediately and show loader
        chatWelcome.style.display = 'none';
        if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'none';
        chatContainer.innerHTML = '<div class="chat-loader"><i data-feather="loader" class="spin"></i></div>';
        feather.replace();

        try {
            const res = await fetch(`/api/chats/${chatId}/messages`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const messages = await res.json();
                currentChatId = chatId;
                loadHistory();

                // Update URL to reflect current chat
                const url = new URL(window.location);
                url.searchParams.set('chat', chatId);
                window.history.pushState({}, '', url);

                chatContainer.innerHTML = '';
                if (messages.length === 0) {
                    chatContainer.appendChild(chatWelcome);
                    chatWelcome.style.display = 'flex';
                    if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'flex';
                } else {
                    messages.forEach(msg => {
                        appendMessageToUI(msg.content, msg.role, msg.emotion);
                    });
                }
            }
        } catch (e) { console.error("Load messages error", e); }
    }


    /* --- STREAMING LOGIC --- */
    userInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        if (this.value.trim()) {
            sendBtn.removeAttribute('disabled');
        } else {
            sendBtn.setAttribute('disabled', 'true');
        }
    });

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendBtn.click();
        }
    });

    sendBtn.addEventListener('click', async () => {
        const text = userInput.value.trim();
        if (!text) return;

        // Create Chat Session only if logged in
        if (!currentChatId && token) {
            try {
                const res = await fetch('/api/chats', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    currentChatId = data.chat_id;
                    loadHistory();

                    // Update URL to reflect new chat
                    const url = new URL(window.location);
                    url.searchParams.set('chat', currentChatId);
                    window.history.pushState({}, '', url);
                }
            } catch (e) { console.error(e); }
        }

        // Setup UI for new streaming msg
        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.setAttribute('disabled', 'true');
        chatWelcome.style.display = 'none';
        if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'none';

        // Append User Msg
        appendMessageToUI(text, 'user');

        // Append Empty Bot Msg for streaming
        const botMsgContent = appendEmptyBotMessage();
        let fullGeneratedText = ""; // Keep track of the full raw markdown string here

        try {
            // Prepare Request Headers
            const reqHeaders = { 'Content-Type': 'application/json' };
            if (token) reqHeaders['Authorization'] = `Bearer ${token}`;

            // Request the SSE stream endpoint
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: reqHeaders,
                body: JSON.stringify({ chat_id: currentChatId, message: text })
            });

            if (res.status === 401 && token) { performLogout(); return; }

            // Read the stream
            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let buffer = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const parts = buffer.split("\n\n");
                // keep the last part back in buffer, it might be incomplete
                buffer = parts.pop();

                for (let part of parts) {
                    part = part.trim();
                    if (!part.startsWith("data: ")) continue;

                    const jsonStr = part.substring(6);
                    try {
                        const data = JSON.parse(jsonStr);
                        if (data.emotion && data.emotion !== 'neutral') {
                            botMsgContent.parentElement.insertAdjacentHTML('beforeend', `<div class="msg-emotion">Detected tone: <span>${data.emotion}</span></div>`);
                        }
                        if (data.text) {
                            // Accumulate raw text
                            fullGeneratedText += data.text;
                            // Parse the entire accumulated text into HTML formatting
                            botMsgContent.innerHTML = DOMPurify.sanitize(marked.parse(fullGeneratedText, { breaks: true, gfm: true }));
                            scrollToBottom();
                        }
                        if (data.chat_id && !currentChatId) {
                            currentChatId = data.chat_id;
                        }
                        if (data.done) {
                            if (token) loadHistory(); // reload titles
                        }
                    } catch (e) {
                        // ignore malformed SSE chunks or [DONE] payloads that aren't JSON
                    }
                }
            }
        } catch (e) {
            botMsgContent.innerHTML = "Network error while streaming response.";
        }
    });

    // Render Helpers
    function appendEmptyBotMessage() {
        const row = document.createElement('div');
        row.className = `message-row bot`;
        row.innerHTML = `
            <div class="message-inner">
                <div class="msg-avatar bot">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="width: 24px; height: 24px;">
                        <line x1="16" y1="20" x2="16" y2="40" stroke="#37474F" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="16" cy="16" r="6" fill="#37474F"/>
                        <line x1="84" y1="20" x2="84" y2="40" stroke="#37474F" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="84" cy="16" r="6" fill="#37474F"/>
                        <path d="M12 50 C12 20, 88 20, 88 50 C88 80, 55 80, 40 95 C40 80, 12 80, 12 50 Z" fill="#CFD8DC"/>
                        <path d="M20 50 C20 20, 80 20, 80 50 C80 80, 20 80, 20 50 Z" fill="#37474F"/>
                        <circle cx="35" cy="45" r="6" fill="#03A9F4"/>
                        <circle cx="65" cy="45" r="6" fill="#03A9F4"/>
                        <path d="M36 58 Q50 80 64 58 Z" fill="#FFFFFF"/>
                        <path d="M42 65 Q50 76 58 65 Z" fill="#03A9F4"/>
                    </svg>
                </div>
                <div class="msg-content-wrapper">
                    <div class="msg-content markdown-body"></div>
                </div>
            </div>
        `;
        chatContainer.appendChild(row);
        scrollToBottom();
        return row.querySelector('.msg-content');
    }

    function appendMessageToUI(text, role, emotion = null) {
        const row = document.createElement('div');
        row.className = `message-row ${role}`;

        let emotionBadge = '';
        if (role === 'bot' && emotion && emotion !== 'neutral') {
            emotionBadge = `<div class="msg-emotion">Detected tone: <span>${emotion}</span></div>`;
        }

        // Only parse Markdown for bot, keep user text raw
        let contentHtml = role === 'bot'
            ? DOMPurify.sanitize(marked.parse(text, { breaks: true, gfm: true }))
            : escapeHTML(text).replace(/\n/g, '<br>');

        let avatarHtml = '';
        if (role === 'bot') {
            avatarHtml = `
                <div class="msg-avatar bot">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="width: 24px; height: 24px;">
                        <line x1="16" y1="20" x2="16" y2="40" stroke="#37474F" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="16" cy="16" r="6" fill="#37474F"/>
                        <line x1="84" y1="20" x2="84" y2="40" stroke="#37474F" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="84" cy="16" r="6" fill="#37474F"/>
                        <path d="M12 50 C12 20, 88 20, 88 50 C88 80, 55 80, 40 95 C40 80, 12 80, 12 50 Z" fill="#CFD8DC"/>
                        <path d="M20 50 C20 20, 80 20, 80 50 C80 80, 20 80, 20 50 Z" fill="#37474F"/>
                        <circle cx="35" cy="45" r="6" fill="#03A9F4"/>
                        <circle cx="65" cy="45" r="6" fill="#03A9F4"/>
                        <path d="M36 58 Q50 80 64 58 Z" fill="#FFFFFF"/>
                        <path d="M42 65 Q50 76 58 65 Z" fill="#03A9F4"/>
                    </svg>
                </div>
            `;
        }

        row.innerHTML = `
            <div class="message-inner">
                ${avatarHtml}
                <div class="msg-content-wrapper">
                    <div class="msg-content ${role === 'bot' ? 'markdown-body' : ''}">${contentHtml}</div>
                    ${emotionBadge}
                </div>
            </div>
        `;

        chatContainer.appendChild(row);
        scrollToBottom();
    }

    // XSS Prevention helper
    function escapeHTML(str) {
        const p = document.createElement('p');
        p.appendChild(document.createTextNode(str));
        return p.innerHTML;
    }

    // Mobile Sidebar Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const historySidebar = document.querySelector('.history-sidebar');
            if (historySidebar) {
                historySidebar.classList.toggle('mobile-open');
            }
        });
    }

    // Close sidebar if clicking outside on mobile
    document.addEventListener('click', (e) => {
        const historySidebar = document.querySelector('.history-sidebar');
        if (historySidebar && historySidebar.classList.contains('mobile-open')) {
            if (!historySidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                historySidebar.classList.remove('mobile-open');
            }
        }
    });

    init();
});
