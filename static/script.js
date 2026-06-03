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
    let isForgotMode = false;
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
        const mobileProfileBtn = document.getElementById('mobile-profile-btn');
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
            if (mobileProfileBtn) {
                mobileProfileBtn.onclick = () => window.openProfileModal();
            }
            if (sidebarAuthBtn) {
                sidebarAuthBtn.style.display = 'flex';
                sidebarAuthBtn.onclick = () => performLogout();
                sidebarAuthBtn.innerHTML = '<i data-feather="log-out"></i>';
            }
            
            const mobileAuthRowBtn = document.getElementById('mobile-auth-row-btn');
            if (mobileAuthRowBtn) {
                mobileAuthRowBtn.innerHTML = '<i data-feather="log-out"></i>';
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
            
            const mobileAuthRowBtn = document.getElementById('mobile-auth-row-btn');
            if (mobileAuthRowBtn) {
                mobileAuthRowBtn.innerHTML = '<i data-feather="log-in"></i>';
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
        
        // Automatically close the sidebar on mobile when starting a new chat
        document.querySelector('.history-sidebar')?.classList.remove('mobile-open');

        if (!skipWelcome) {
            chatContainer.appendChild(chatWelcome);
            chatWelcome.style.display = 'flex';
            document.body.classList.add('welcome-active');
            if (document.getElementById('prompt-suggestions')) {
                document.getElementById('prompt-suggestions').style.display = 'flex';
            }
        } else {
            document.body.classList.remove('welcome-active');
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

        // Set avatar initials
        const profileAvatarInitials = document.getElementById('profile-avatar-initials');
        const profileAvatarImg = document.getElementById('profile-avatar-img');
        if (profileAvatarInitials && currentUsername) {
            const names = currentUsername.trim().split(/\s+/);
            const initials = names.length >= 2
                ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
                : currentUsername.substring(0, 2).toUpperCase();
            profileAvatarInitials.textContent = initials;
        }

        try {
            const res = await fetch('/api/user/profile', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                profileEmailInput.value = data.username;
                profileFullNameInput.value = data.full_name;

                // Update initials from fetched data
                if (profileAvatarInitials && data.full_name) {
                    const names = data.full_name.trim().split(/\s+/);
                    const initials = names.length >= 2
                        ? (names[0][0] + names[names.length - 1][0]).toUpperCase()
                        : data.full_name.substring(0, 2).toUpperCase();
                    profileAvatarInitials.textContent = initials;
                }

                // Show saved profile picture
                const deleteBtn = document.getElementById('profile-avatar-delete');
                if (data.profile_picture && profileAvatarImg) {
                    profileAvatarImg.src = data.profile_picture;
                    profileAvatarImg.classList.remove('hidden');
                    if (profileAvatarInitials) profileAvatarInitials.style.display = 'none';
                    if (deleteBtn) deleteBtn.classList.remove('hidden');
                } else if (profileAvatarImg) {
                    profileAvatarImg.classList.add('hidden');
                    profileAvatarImg.src = '';
                    if (profileAvatarInitials) profileAvatarInitials.style.display = '';
                    if (deleteBtn) deleteBtn.classList.add('hidden');
                }
            }
        } catch (e) { console.error("Could not fetch profile", e); }
    }

    window.closeProfileModal = function () {
        if (profileModal) profileModal.classList.add('hidden');
    }

    if (profileLogoutBtn) {
        profileLogoutBtn.addEventListener('click', () => {
            window.closeProfileModal();
        });
    }

    // --- PROFILE PHOTO UPLOAD ---
    let pendingProfilePictureUrl = null;
    let pendingProfilePictureDelete = false;

    const profileAvatarClick = document.getElementById('profile-avatar-click');
    const profilePhotoUpload = document.getElementById('profile-photo-upload');
    const profileAvatarImg = document.getElementById('profile-avatar-img');
    const profileAvatarInitialsEl = document.getElementById('profile-avatar-initials');
    const profileAvatarDelete = document.getElementById('profile-avatar-delete');

    if (profileAvatarClick) {
        profileAvatarClick.addEventListener('click', (e) => {
            // Don't open file picker if delete button was clicked
            if (e.target.closest('.profile-avatar-delete')) return;
            profilePhotoUpload.click();
        });
    }

    // Delete photo button
    if (profileAvatarDelete) {
        profileAvatarDelete.addEventListener('click', (e) => {
            e.stopPropagation();
            profileAvatarImg.src = '';
            profileAvatarImg.classList.add('hidden');
            profileAvatarInitialsEl.style.display = '';
            profileAvatarDelete.classList.add('hidden');
            profilePhotoUpload.value = '';
            pendingProfilePictureUrl = null;
            pendingProfilePictureDelete = true;
        });
    }

    if (profilePhotoUpload) {
        profilePhotoUpload.addEventListener('change', async (e) => {
            if (!e.target.files || !e.target.files[0]) return;
            const file = e.target.files[0];

            // Show preview immediately
            const reader = new FileReader();
            reader.onload = (ev) => {
                profileAvatarImg.src = ev.target.result;
                profileAvatarImg.classList.remove('hidden');
                profileAvatarInitialsEl.style.display = 'none';
                if (profileAvatarDelete) profileAvatarDelete.classList.remove('hidden');
                pendingProfilePictureDelete = false;
            };
            reader.readAsDataURL(file);

            // Upload to Cloudinary
            const formData = new FormData();
            formData.append('image', file);

            try {
                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (uploadRes.ok) {
                    const uploadData = await uploadRes.json();
                    pendingProfilePictureUrl = uploadData.url;
                } else {
                    showToast('Failed to upload photo', 'warning');
                }
            } catch (err) {
                console.error('Photo upload error', err);
                showToast('Error uploading photo', 'warning');
            }
        });
    }

    if (profileSaveBtn) {
        profileSaveBtn.addEventListener('click', async () => {
            const fullName = profileFullNameInput.value.trim();

            profileErrorMsg.classList.add('hidden');
            profileSuccessMsg.classList.add('hidden');

            const payload = { full_name: fullName };
            if (pendingProfilePictureUrl) {
                payload.profile_picture = pendingProfilePictureUrl;
            } else if (pendingProfilePictureDelete) {
                payload.profile_picture = '';
            }

            try {
                const res = await fetch('/api/user/profile', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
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

                    // Save profile picture URL
                    if (data.profile_picture) {
                        localStorage.setItem('profilePicture', data.profile_picture);
                    } else {
                        localStorage.removeItem('profilePicture');
                    }

                    pendingProfilePictureUrl = null;
                    pendingProfilePictureDelete = false;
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
        if (isForgotMode) document.getElementById('auth-back-link').click(); // Reset state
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
                    const forgotPw = document.getElementById('forgot-password-link');
                    if (forgotPw) forgotPw.style.display = '';
                } else {
                    authModalTitle.textContent = "Create an account";
                    authToggleText.innerHTML = "Already have an account? <a href='#' id='auth-toggle-link'>Sign in</a>";
                    if (authNameFields) authNameFields.classList.remove('hidden');
                    const forgotPw = document.getElementById('forgot-password-link');
                    if (forgotPw) forgotPw.style.display = 'none';
                }
                authErrorMsg.classList.add('hidden');
            }
            if (e.target.id === 'auth-back-link') {
                e.preventDefault();
                isForgotMode = false;
                authModalTitle.textContent = isLoginMode ? "Sign in to Gemini" : "Create an account";
                document.getElementById('auth-main-fields').classList.remove('hidden');
                document.getElementById('auth-forgot-fields').classList.add('hidden');
                document.getElementById('auth-toggle-text').classList.remove('hidden');
                document.getElementById('auth-back-text').classList.add('hidden');
                authSubmitBtn.textContent = "Continue";
                authErrorMsg.classList.add('hidden');
            }
        });
    }

    const forgotPasswordLink = document.getElementById('forgot-password-link');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            isForgotMode = true;
            authModalTitle.textContent = "Reset Password";
            document.getElementById('auth-main-fields').classList.add('hidden');
            document.getElementById('auth-forgot-fields').classList.remove('hidden');
            document.getElementById('auth-toggle-text').classList.add('hidden');
            document.getElementById('auth-back-text').classList.remove('hidden');
            authSubmitBtn.textContent = "Reset Password";
            authErrorMsg.classList.add('hidden');
        });
    }

    if (authSubmitBtn) {
        authSubmitBtn.addEventListener('click', async () => {
            authErrorMsg.classList.add('hidden');

            if (isForgotMode) {
                const email = document.getElementById('forgot-email').value.trim();
                const fullName = document.getElementById('forgot-fullname').value.trim();
                const newPassword = document.getElementById('forgot-new-password').value.trim();

                if (!email || !fullName || !newPassword) {
                    authErrorMsg.textContent = "Please fill in all fields.";
                    authErrorMsg.classList.remove('hidden');
                    return;
                }

                authSubmitBtn.textContent = "Resetting...";
                try {
                    const res = await fetch('/api/auth/reset-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username: email, full_name: fullName, new_password: newPassword })
                    });
                    const data = await res.json();

                    if (res.ok) {
                        showToast('Password reset successfully! Please sign in.', 'success');
                        document.getElementById('auth-back-link').click(); // Go back to sign in
                        authEmailInput.value = email;
                    } else {
                        authErrorMsg.textContent = data.message || "Failed to reset password.";
                        authErrorMsg.classList.remove('hidden');
                    }
                } catch (err) {
                    authErrorMsg.textContent = "An error occurred. Please try again.";
                    authErrorMsg.classList.remove('hidden');
                } finally {
                    if (isForgotMode) {
                        authSubmitBtn.textContent = "Reset Password";
                    }
                }
                return;
            }

            const email = authEmailInput.value.trim();
            const password = authPasswordInput.value.trim();
            const fullName = authFullNameInput ? authFullNameInput.value.trim() : '';

            if (!email || !password || (!isLoginMode && !fullName)) {
                authErrorMsg.textContent = "Please fill in all fields.";
                authErrorMsg.classList.remove('hidden');
                return;
            }

            authSubmitBtn.textContent = "Authenticating...";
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
            } finally {
                authSubmitBtn.textContent = "Continue";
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

    // --- PINNED CHATS (localStorage) ---
    function getPinnedChats() {
        try {
            return JSON.parse(localStorage.getItem('pinnedChats') || '[]');
        } catch { return []; }
    }

    function setPinnedChats(pinned) {
        localStorage.setItem('pinnedChats', JSON.stringify(pinned));
    }

    function renderSidebarHistory(chats) {
        const pinnedIds = getPinnedChats();

        // Separate pinned and unpinned
        const pinned = chats.filter(c => pinnedIds.includes(c._id));
        const unpinned = chats.filter(c => !pinnedIds.includes(c._id));

        historyList.innerHTML = '';

        if (pinned.length > 0) {
            const pinnedLabel = document.createElement('div');
            pinnedLabel.className = 'history-label';
            pinnedLabel.textContent = '📌 Pinned';
            historyList.appendChild(pinnedLabel);

            pinned.forEach(chat => historyList.appendChild(createHistoryItem(chat, true)));
        }

        const unpinnedLabel = document.createElement('div');
        unpinnedLabel.className = 'history-label';
        unpinnedLabel.textContent = 'Your chats';
        historyList.appendChild(unpinnedLabel);

        unpinned.forEach(chat => historyList.appendChild(createHistoryItem(chat, false)));
    }

    function createHistoryItem(chat, isPinned) {
        const container = document.createElement('div');
        container.className = 'history-item-container';

        const btn = document.createElement('button');
        btn.className = 'history-btn';
        if (isPinned) btn.classList.add('pinned');
        if (chat._id === currentChatId) btn.classList.add('active');
        btn.textContent = chat.title;
        btn.addEventListener('click', () => loadChatMessages(chat._id));

        const moreBtn = document.createElement('button');
        moreBtn.className = 'chat-more-btn';
        moreBtn.innerHTML = '⋯';
        moreBtn.title = 'More options';
        moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openContextMenu(e, chat._id, chat.title, moreBtn);
        });

        container.appendChild(btn);
        container.appendChild(moreBtn);
        return container;
    }

    // --- CONTEXT MENU SYSTEM ---
    const contextMenu = document.getElementById('chat-context-menu');
    let ctxChatId = null;
    let ctxChatTitle = '';
    let activeMoreBtn = null;

    function openContextMenu(e, chatId, chatTitle, btnEl) {
        ctxChatId = chatId;
        ctxChatTitle = chatTitle;

        // Deactivate previous
        if (activeMoreBtn) activeMoreBtn.classList.remove('active');
        activeMoreBtn = btnEl;
        btnEl.classList.add('active');

        // Update pin label
        const pinnedIds = getPinnedChats();
        const pinItem = contextMenu.querySelector('[data-action="pin"] span');
        if (pinItem) {
            pinItem.textContent = pinnedIds.includes(chatId) ? 'Unpin chat' : 'Pin chat';
        }

        // Position
        contextMenu.classList.remove('hidden');
        feather.replace();

        const rect = btnEl.getBoundingClientRect();
        let top = rect.bottom + 4;
        let left = rect.left;

        // Make sure it doesn't go off screen
        const menuRect = contextMenu.getBoundingClientRect();
        if (top + menuRect.height > window.innerHeight - 10) {
            top = rect.top - menuRect.height - 4;
        }
        if (left + menuRect.width > window.innerWidth - 10) {
            left = window.innerWidth - menuRect.width - 10;
        }

        contextMenu.style.top = top + 'px';
        contextMenu.style.left = left + 'px';
    }

    function closeContextMenu() {
        contextMenu.classList.add('hidden');
        ctxChatId = null;
        ctxChatTitle = '';
        if (activeMoreBtn) {
            activeMoreBtn.classList.remove('active');
            activeMoreBtn = null;
        }
    }

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!contextMenu.contains(e.target) && (!activeMoreBtn || !activeMoreBtn.contains(e.target))) {
            closeContextMenu();
        }
    });

    // Handle context menu actions
    contextMenu.addEventListener('click', async (e) => {
        const item = e.target.closest('.ctx-menu-item');
        if (!item) return;

        const action = item.dataset.action;
        const chatId = ctxChatId;
        const chatTitle = ctxChatTitle;
        closeContextMenu();

        switch (action) {
            case 'share':
                // Copy shareable link
                const shareUrl = `${window.location.origin}${window.location.pathname}?chat=${chatId}`;
                try {
                    await navigator.clipboard.writeText(shareUrl);
                    showToast('Chat link copied to clipboard!', 'success');
                } catch {
                    // Fallback
                    const input = document.createElement('input');
                    input.value = shareUrl;
                    document.body.appendChild(input);
                    input.select();
                    document.execCommand('copy');
                    document.body.removeChild(input);
                    showToast('Chat link copied!', 'success');
                }
                break;

            case 'rename':
                openRenameModal(chatId, chatTitle);
                break;

            case 'pin':
                togglePinChat(chatId);
                break;

            case 'archive':
                showToast('Archive feature coming soon!', 'info');
                break;

            case 'delete':
                deleteChatAction(chatId, chatTitle);
                break;
        }
    });

    // --- RENAME MODAL ---
    let chatToRenameId = null;

    function openRenameModal(chatId, currentTitle) {
        chatToRenameId = chatId;
        const renameModal = document.getElementById('rename-modal');
        const renameInput = document.getElementById('rename-input');
        renameInput.value = currentTitle;
        renameModal.classList.remove('hidden');
        feather.replace();
        setTimeout(() => {
            renameInput.focus();
            renameInput.select();
        }, 100);
    }

    window.closeRenameModal = function () {
        document.getElementById('rename-modal').classList.add('hidden');
        chatToRenameId = null;
    };

    document.getElementById('confirm-rename-btn').addEventListener('click', async () => {
        if (!chatToRenameId || !token) return;

        const renameInput = document.getElementById('rename-input');
        const newTitle = renameInput.value.trim();
        if (!newTitle) {
            showToast('Please enter a chat name', 'warning');
            return;
        }

        const btn = document.getElementById('confirm-rename-btn');
        btn.textContent = 'Saving...';
        btn.disabled = true;

        try {
            const res = await fetch(`/api/chats/${chatToRenameId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ title: newTitle })
            });

            if (res.ok) {
                showToast('Chat renamed!', 'success');
                loadHistory();
                window.closeRenameModal();
            } else {
                showToast('Failed to rename chat', 'warning');
            }
        } catch (e) {
            showToast('Error renaming chat', 'warning');
        } finally {
            btn.textContent = 'Save';
            btn.disabled = false;
        }
    });

    // Enter key to submit rename
    document.getElementById('rename-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('confirm-rename-btn').click();
        }
    });

    // --- PIN CHAT ---
    function togglePinChat(chatId) {
        let pinnedIds = getPinnedChats();
        if (pinnedIds.includes(chatId)) {
            pinnedIds = pinnedIds.filter(id => id !== chatId);
            showToast('Chat unpinned', 'info');
        } else {
            pinnedIds.unshift(chatId);
            showToast('Chat pinned!', 'success');
        }
        setPinnedChats(pinnedIds);
        loadHistory();
    }

    // --- DELETE CHAT ---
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
                // Remove from pinned if was pinned
                let pinnedIds = getPinnedChats();
                pinnedIds = pinnedIds.filter(id => id !== chatToDeleteId);
                setPinnedChats(pinnedIds);

                if (currentChatId === chatToDeleteId) {
                    resetChatUI();
                }
                loadHistory();
                window.closeDeleteModal();
                showToast('Chat deleted', 'info');
            } else {
                showToast('Failed to delete chat', 'warning');
            }
        } catch (e) {
            console.error("Delete chat error", e);
            showToast('Error deleting chat', 'warning');
        } finally {
            deleteBtn.textContent = 'Delete';
            deleteBtn.disabled = false;
        }
    });

    newChatBtn.addEventListener('click', () => resetChatUI(true));

    async function loadChatMessages(chatId) {
        if (!token) return;

        // Automatically close the sidebar on mobile when a chat is selected
        document.querySelector('.history-sidebar')?.classList.remove('mobile-open');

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
                    document.body.classList.add('welcome-active');
                    if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'flex';
                } else {
                    document.body.classList.remove('welcome-active');
                    messages.forEach(msg => {
                        appendMessageToUI(msg.content, msg.role, msg.emotion, msg._id, msg.image_url);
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

    const attachBtn = document.getElementById('attach-btn');
    const imageUpload = document.getElementById('image-upload');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreviewImg = document.getElementById('image-preview-img');
    const removeImageBtn = document.getElementById('remove-image-btn');

    attachBtn.addEventListener('click', () => {
        if (!token) {
            showToast('Please sign in to upload images', 'info');
            return;
        }
        imageUpload.click();
    });

    imageUpload.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreviewImg.src = e.target.result;
                imagePreviewContainer.classList.remove('hidden');
                sendBtn.removeAttribute('disabled');
                userInput.focus();
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    });

    removeImageBtn.addEventListener('click', () => {
        imageUpload.value = '';
        imagePreviewContainer.classList.add('hidden');
        imagePreviewImg.src = '';
        if (!userInput.value.trim()) {
            sendBtn.setAttribute('disabled', 'true');
        }
    });

    sendBtn.addEventListener('click', async () => {
        const text = userInput.value.trim();
        const file = imageUpload.files[0];

        if (!text && !file) return;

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

        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.setAttribute('disabled', 'true');

        let uploadedImageUrl = window._pendingEditImageUrl || null;
        window._pendingEditImageUrl = null;
        if (file) {
            sendBtn.querySelector('.sound-wave-icon').innerText = 'Uploading...';
            const formData = new FormData();
            formData.append('image', file);

            try {
                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });

                if (uploadRes.ok) {
                    const uploadData = await uploadRes.json();
                    uploadedImageUrl = uploadData.url;
                } else {
                    showToast('Failed to upload image', 'error');
                    sendBtn.removeAttribute('disabled');
                    sendBtn.querySelector('.sound-wave-icon').innerText = 'Send';
                    return;
                }
            } catch (err) {
                console.error(err);
                showToast('Upload error', 'error');
                sendBtn.removeAttribute('disabled');
                sendBtn.querySelector('.sound-wave-icon').innerText = 'Send';
                return;
            }
        }

        imageUpload.value = '';
        imagePreviewContainer.classList.add('hidden');
        imagePreviewImg.src = '';
        sendBtn.querySelector('.sound-wave-icon').innerText = 'Send';

        chatWelcome.style.display = 'none';
        document.body.classList.remove('welcome-active');
        if (document.getElementById('prompt-suggestions')) document.getElementById('prompt-suggestions').style.display = 'none';

        // Append User Msg
        const userRow = appendMessageToUI(text, 'user', null, null, uploadedImageUrl);

        // Append Empty Bot Msg for streaming
        const botMsgContent = appendEmptyBotMessage();
        let fullGeneratedText = ""; // Keep track of the full raw markdown string here

        try {
            // Prepare Request Headers
            const reqHeaders = { 'Content-Type': 'application/json' };
            if (token) reqHeaders['Authorization'] = `Bearer ${token}`;

            const payload = { chat_id: currentChatId, message: text };
            if (uploadedImageUrl) {
                payload.image_url = uploadedImageUrl;
            }

            // Request the SSE stream endpoint
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: reqHeaders,
                body: JSON.stringify(payload)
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
                        if (data.emotion) {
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
                            if (data.user_message_id && userRow) {
                                userRow.dataset.id = data.user_message_id;
                            }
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

    function appendMessageToUI(text, role, emotion = null, msgId = null, imageUrl = null) {
        const row = document.createElement('div');
        row.className = `message-row ${role}`;
        if (msgId) row.dataset.id = msgId;
        if (imageUrl) row.dataset.imageUrl = imageUrl;

        let emotionBadge = '';
        if (role === 'bot' && emotion) {
            emotionBadge = `<div class="msg-emotion">Detected tone: <span>${emotion}</span></div>`;
        }

        let imageHtml = '';
        if (imageUrl) {
            imageHtml = `<img src="${imageUrl}" alt="Attached image" />`;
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
                    <div class="msg-content ${role === 'bot' ? 'markdown-body' : ''}">${imageHtml}${contentHtml}</div>
                    ${emotionBadge}
                    ${role === 'user' ? `
                    <div class="msg-actions">
                        <button class="msg-action-btn edit-msg-btn" title="Edit text">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="msg-action-btn copy-msg-btn" title="Copy text">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;

        chatContainer.appendChild(row);
        scrollToBottom();
        return row;
    }

    // --- CHAT MESSAGE ACTIONS (Copy/Edit) ---
    chatContainer.addEventListener('click', async (e) => {
        const copyBtn = e.target.closest('.copy-msg-btn');
        const editBtn = e.target.closest('.edit-msg-btn');

        if (copyBtn) {
            const row = copyBtn.closest('.message-row');
            const contentDiv = row.querySelector('.msg-content');
            if (contentDiv) {
                const text = contentDiv.innerText;
                try {
                    await navigator.clipboard.writeText(text);
                    showToast('Text copied to clipboard!', 'success');
                } catch {
                    // Fallback
                    const input = document.createElement('textarea');
                    input.value = text;
                    document.body.appendChild(input);
                    input.select();
                    document.execCommand('copy');
                    document.body.removeChild(input);
                    showToast('Text copied!', 'success');
                }
            }
        }

        if (editBtn) {
            const row = editBtn.closest('.message-row');
            if (row.classList.contains('editing')) return;

            const contentWrapper = row.querySelector('.msg-content-wrapper');
            row.dataset.originalHtml = contentWrapper.innerHTML;

            const contentDiv = row.querySelector('.msg-content');
            // Extract text without image alt text
            const cloned = contentDiv.cloneNode(true);
            cloned.querySelectorAll('img').forEach(img => img.remove());
            const text = (cloned.innerText || cloned.textContent).trim();

            // Check if this message has an attached image
            const imageUrl = row.dataset.imageUrl || '';
            let imagePreviewHtml = '';
            if (imageUrl) {
                imagePreviewHtml = `
                    <div class="edit-image-preview">
                        <img src="${imageUrl}" alt="Attached image" />
                    </div>
                `;
            }

            row.classList.add('editing');
            contentWrapper.innerHTML = `
                <div class="edit-container">
                    ${imagePreviewHtml}
                    <textarea class="edit-textarea"></textarea>
                    <div class="edit-actions">
                        <button class="edit-cancel-btn">Cancel</button>
                        <button class="edit-save-btn">Update</button>
                    </div>
                </div>
            `;
            const textarea = contentWrapper.querySelector('textarea');
            textarea.value = text;
            textarea.style.height = textarea.scrollHeight + 'px';
            textarea.addEventListener('input', function () {
                this.style.height = 'auto';
                this.style.height = this.scrollHeight + 'px';
            });
            textarea.focus();
        }

        if (e.target.closest('.edit-cancel-btn')) {
            const row = e.target.closest('.message-row');
            const contentWrapper = row.querySelector('.msg-content-wrapper');
            contentWrapper.innerHTML = row.dataset.originalHtml;
            row.classList.remove('editing');
        }

        if (e.target.closest('.edit-save-btn')) {
            const row = e.target.closest('.message-row');
            const msgId = row.dataset.id;
            const newText = row.querySelector('.edit-textarea').value.trim();
            if (!newText) return;

            if (row.dataset.imageUrl) {
                window._pendingEditImageUrl = row.dataset.imageUrl;
            } else {
                window._pendingEditImageUrl = null;
            }

            const saveBtn = e.target.closest('.edit-save-btn');
            saveBtn.textContent = 'Saving...';
            saveBtn.disabled = true;

            if (msgId && currentChatId && token) {
                try {
                    await fetch(`/api/chats/${currentChatId}/messages_after/${msgId}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                } catch (err) { console.error(err); }
            }

            // Remove all subsequent messages from DOM
            let nextRow = row.nextElementSibling;
            while (nextRow) {
                const toRemove = nextRow;
                nextRow = nextRow.nextElementSibling;
                toRemove.remove();
            }
            row.remove(); // remove this one too

            // Trigger send
            userInput.value = newText;
            userInput.style.height = 'auto';
            userInput.style.height = userInput.scrollHeight + 'px';
            sendBtn.removeAttribute('disabled');
            sendBtn.click();
        }
    });

    // XSS Prevention helper
    function escapeHTML(str) {
        const p = document.createElement('p');
        p.appendChild(document.createTextNode(str));
        return p.innerHTML;
    }

    // --- TOAST NOTIFICATION SYSTEM ---
    function showToast(message, type = 'info') {
        // Remove any existing toast
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => {
            toast.classList.add('toast-show');
        });

        // Auto-remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('toast-show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    // --- SIDEBAR ICON BUTTONS FUNCTIONALITY ---

    // 1. Toggle History Sidebar Button (users icon)
    const toggleHistoryBtn = document.getElementById('toggle-history-btn');
    if (toggleHistoryBtn) {
        toggleHistoryBtn.addEventListener('click', () => {
            const historySidebar = document.querySelector('.history-sidebar');
            if (!historySidebar) return;

            const isVisible = historySidebar.style.display !== 'none';
            historySidebar.style.display = isVisible ? 'none' : 'flex';
            toggleHistoryBtn.classList.toggle('active', !isVisible);

            showToast(isVisible ? 'Chat history hidden' : 'Chat history shown', 'info');
        });
    }

    // 2. New Chat Button (message-square icon)
    const newChatSidebarBtn = document.getElementById('new-chat-sidebar-btn');
    const mobileNewChatRowBtn = document.getElementById('mobile-new-chat-row-btn');

    function handleNewChat() {
        resetChatUI(true);
        showToast('New chat started', 'info');
        const historySidebar = document.querySelector('.history-sidebar');
        if (historySidebar) historySidebar.classList.remove('mobile-open');
    }

    if (newChatSidebarBtn) newChatSidebarBtn.addEventListener('click', handleNewChat);
    if (mobileNewChatRowBtn) mobileNewChatRowBtn.addEventListener('click', handleNewChat);

    // 2.5. Search Chat Button (search icon)
    const searchChatBtn = document.getElementById('search-chat-btn');
    const mobileSearchBtn = document.getElementById('mobile-search-btn');
    const searchBarContainer = document.getElementById('search-bar-container');
    const searchInput = document.getElementById('search-input');
    const searchClearBtn = document.getElementById('search-clear-btn');

    function handleSearchClick() {
        const isHidden = searchBarContainer.classList.contains('hidden');
        searchBarContainer.classList.toggle('hidden');
        if (searchChatBtn) searchChatBtn.classList.toggle('active', isHidden);
        if (mobileSearchBtn) mobileSearchBtn.classList.toggle('active', isHidden);

        if (isHidden) {
            // Make sure history sidebar is visible
            const historySidebar = document.querySelector('.history-sidebar');
            if (historySidebar) {
                if (historySidebar.style.display === 'none') {
                    historySidebar.style.display = 'flex';
                    if (toggleHistoryBtn) toggleHistoryBtn.classList.add('active');
                }
                if (window.innerWidth <= 768) {
                    historySidebar.classList.add('mobile-open');
                }
            }
            // Focus the input
            setTimeout(() => searchInput.focus(), 100);
            feather.replace();
        } else {
            // Clear search when hiding
            searchInput.value = '';
            clearSearchFilter();
            if (searchClearBtn) searchClearBtn.classList.add('hidden');
        }
    }

    if (searchChatBtn && searchBarContainer && searchInput) {
        searchChatBtn.addEventListener('click', handleSearchClick);
        if (mobileSearchBtn) mobileSearchBtn.addEventListener('click', handleSearchClick);
        const mobileSearchRowBtn = document.getElementById('mobile-search-row-btn');
        if (mobileSearchRowBtn) mobileSearchRowBtn.addEventListener('click', handleSearchClick);

        // Real-time filtering
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();

            // Show/hide clear button
            if (searchClearBtn) {
                searchClearBtn.classList.toggle('hidden', query.length === 0);
            }

            if (!query) {
                clearSearchFilter();
                return;
            }

            // Filter the history items
            const historyItems = historyList.querySelectorAll('.history-item-container');
            let matchCount = 0;
            historyItems.forEach(item => {
                const btn = item.querySelector('.history-btn');
                if (!btn) return;
                const title = btn.textContent.toLowerCase();
                const matches = title.includes(query);
                item.classList.toggle('search-hidden', !matches);
                if (matches) matchCount++;
            });
        });

        // Clear button
        if (searchClearBtn) {
            searchClearBtn.addEventListener('click', () => {
                searchInput.value = '';
                searchClearBtn.classList.add('hidden');
                clearSearchFilter();
                searchInput.focus();
            });
        }

        // Escape key to close search
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchBarContainer.classList.add('hidden');
                searchChatBtn.classList.remove('active');
                searchInput.value = '';
                clearSearchFilter();
                if (searchClearBtn) searchClearBtn.classList.add('hidden');
            }
        });
    }

    function clearSearchFilter() {
        const historyItems = historyList.querySelectorAll('.history-item-container');
        historyItems.forEach(item => item.classList.remove('search-hidden'));
    }

    // 3. Export Chat Button (file-text icon)
    const exportChatBtn = document.getElementById('export-chat-btn');
    const mobileExportRowBtn = document.getElementById('mobile-export-row-btn');

    function handleExportChat() {
        const messages = chatContainer.querySelectorAll('.message-row');
        if (!messages || messages.length === 0) {
            showToast('No messages to export', 'warning');
            return;
        }

            let exportText = '=== Ask AI - Chat Export ===\n';
            exportText += `Date: ${new Date().toLocaleString()}\n`;
            exportText += '================================\n\n';

            messages.forEach(row => {
                const isUser = row.classList.contains('user');
                const isBot = row.classList.contains('bot');
                const contentEl = row.querySelector('.msg-content');
                if (!contentEl) return;

                const sender = isUser ? '🧑 You' : (isBot ? '🤖 Ask AI' : 'System');
                // Get text content, preserving line breaks
                const text = contentEl.innerText || contentEl.textContent;

                exportText += `${sender}:\n${text}\n\n---\n\n`;
            });

            // Create and trigger download
            const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ask-ai-chat-${new Date().toISOString().slice(0, 10)}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showToast('Chat exported successfully!', 'success');
    }

    if (exportChatBtn) exportChatBtn.addEventListener('click', handleExportChat);
    if (mobileExportRowBtn) mobileExportRowBtn.addEventListener('click', handleExportChat);

    // Profile and Auth Row Buttons (Mobile)
    const mobileProfileRowBtn = document.getElementById('mobile-profile-row-btn');
    if (mobileProfileRowBtn) {
        mobileProfileRowBtn.addEventListener('click', () => {
            window.openProfileModal();
            document.querySelector('.history-sidebar')?.classList.remove('mobile-open');
        });
    }

    const mobileLogoutRowBtn = document.getElementById('mobile-logout-row-btn');
    if (mobileLogoutRowBtn) {
        mobileLogoutRowBtn.addEventListener('click', () => {
            if (typeof performLogout === 'function') performLogout();
            document.querySelector('.history-sidebar')?.classList.remove('mobile-open');
        });
    }

    const mobileAuthRowBtn = document.getElementById('mobile-auth-row-btn');
    if (mobileAuthRowBtn) {
        mobileAuthRowBtn.addEventListener('click', () => {
            if (currentUsername) {
                performLogout();
            } else {
                window.openAuthModal();
            }
            document.querySelector('.history-sidebar')?.classList.remove('mobile-open');
        });
    }

    // --- HEADER BUTTONS FUNCTIONALITY ---

    // 1. Share Chat Button (user-plus icon)
    const headerShareBtn = document.getElementById('header-share-btn');
    if (headerShareBtn) {
        headerShareBtn.addEventListener('click', async () => {
            if (!currentChatId) {
                showToast('Start a conversation first!', 'warning');
                return;
            }
            const shareUrl = `${window.location.origin}${window.location.pathname}?chat=${currentChatId}`;
            try {
                await navigator.clipboard.writeText(shareUrl);
                showToast('Chat link copied to clipboard!', 'success');
            } catch {
                const input = document.createElement('input');
                input.value = shareUrl;
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
                showToast('Chat link copied!', 'success');
            }
        });
    }

    // 2. Refresh Chat Button (refresh-cw icon)
    const headerRefreshBtn = document.getElementById('header-refresh-btn');
    if (headerRefreshBtn) {
        headerRefreshBtn.addEventListener('click', () => {
            if (currentChatId) {
                loadChatMessages(currentChatId);
                showToast('Chat refreshed', 'info');
            } else {
                showToast('Nothing to refresh', 'warning');
            }
        });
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
