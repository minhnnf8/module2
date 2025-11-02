import httpRequest from "./utils/httpRequest.js";
import { initTooltips } from "./utils/tooltip.js";

import { qs, setTip } from "./utils/dom.js";
import { isValidEmail, isValidPassword } from "./utils/validation.js";
import { showToast } from "./utils/toast.js";

// Tooltips
document.addEventListener("DOMContentLoaded", function () {
  initTooltips();
  // Header search icon
  const searchIcon = qs(".search-icon");
  setTip(searchIcon, "Search", "bottom");

  // Player controls (center)
  const controls = qs(".player-controls");
  if (controls) {
    const shuffleBtn = qs('[data-role="shuffle"]', controls);
    const prevBtn = qs('[data-role="previous"]', controls);
    const playBtn = qs('[data-role="play"]', controls) || qs(".play-btn", controls);
    const nextBtn = qs('[data-role="next"]', controls);
    const repeatBtn = qs('[data-role="repeat"]', controls);

    const setShuffleTip = () =>
      setTip(
        shuffleBtn,
        shuffleBtn?.classList.contains("active") ? "Disable shuffle" : "Enable shuffle"
      );

    const setRepeatTip = () =>
      setTip(
        repeatBtn,
        repeatBtn?.classList.contains("active") ? "Disable repeat" : "Enable repeat"
      );

    const setPlayTip = () => {
      const icon = playBtn?.querySelector("i");
      const isPause = icon?.classList.contains("fa-pause");
      setTip(playBtn, isPause ? "Pause" : "Play");
    };

    // Initial labels
    setTip(prevBtn, "Previous");
    setTip(nextBtn, "Next");
    setShuffleTip();
    setRepeatTip();
    setPlayTip();

    // Interactions -> update labels
    shuffleBtn?.addEventListener("click", () => {
      shuffleBtn.classList.toggle("active");
      setShuffleTip();
    });
    repeatBtn?.addEventListener("click", () => {
      repeatBtn.classList.toggle("active");
      setRepeatTip();
    });
    playBtn?.addEventListener("click", () => {
      const i = playBtn.querySelector("i");
      if (i) {
        i.classList.toggle("fa-play");
        i.classList.toggle("fa-pause");
      }
      setPlayTip();
    });
  }

  // Player-left: Like toggle
  const likeBtn = qs('[data-role="like"]');
  const setLikeTip = () =>
    setTip(
      likeBtn,
      likeBtn?.classList.contains("active") ? "Remove from Liked Songs" : "Add to Liked Songs",
      "top"
    );
  setLikeTip();
  likeBtn?.addEventListener("click", () => {
    likeBtn.classList.toggle("active");
    setLikeTip();
  });

  // Player-right: Lyrics (static)
  setTip(qs('[data-role="lyrics"]'), "Lyrics", "top");

  // Player-right: Volume toggle
  const volumeBtn = qs('[data-role="volume"]');
  const setVolumeTip = () =>
    setTip(volumeBtn, volumeBtn?.classList.contains("muted") ? "Unmute" : "Mute", "top");
  setVolumeTip();
  volumeBtn?.addEventListener("click", () => {
    volumeBtn.classList.toggle("muted");
    setVolumeTip();
  });

  // Player-right: Fullscreen toggle
  const fsBtn = qs('[data-role="fullscreen"]');
  const setFsTip = () =>
    setTip(fsBtn, fsBtn?.classList.contains("active") ? "Exit full screen" : "Full screen", "top");
  setFsTip();
  fsBtn?.addEventListener("click", () => {
    fsBtn.classList.toggle("active");
    setFsTip();
  });

  // Sidebar actions
  setTip(qs('[data-role="create-playlist"]'), "Create playlist", "top");
  setTip(qs('[data-role="search-library"]'), "Search in Your Library", "top");
})

// Auth Modal Functionality
document.addEventListener("DOMContentLoaded", function () {

    // Get DOM elements
    const signupBtn = document.querySelector(".signup-btn");
    const loginBtn = document.querySelector(".login-btn");
    const authModal = document.getElementById("authModal");
    const modalClose = document.getElementById("modalClose");
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");
    const showLoginBtn = document.getElementById("showLogin");
    const showSignupBtn = document.getElementById("showSignup");

    // Function to show signup form
    function showSignupForm() {
        signupForm.style.display = "block";
        loginForm.style.display = "none";
    }

    // Function to show login form
    function showLoginForm() {
        signupForm.style.display = "none";
        loginForm.style.display = "block";
    }

    // Function to open modal
    function openModal() {
        authModal.classList.add("show");
        document.body.style.overflow = "hidden"; // Prevent background scrolling
    }

    // Open modal with Sign Up form when clicking Sign Up button
    signupBtn.addEventListener("click", function () {
        showSignupForm();
        openModal();
    });

    // Open modal with Login form when clicking Login button
    loginBtn.addEventListener("click", function () {
        showLoginForm();
        openModal();
    });

    // Close modal function
    function closeModal() {
        authModal.classList.remove("show");
        document.body.style.overflow = "auto"; // Restore scrolling
    }

    // Close modal when clicking close button
    modalClose.addEventListener("click", closeModal);

    // Close modal when clicking overlay (outside modal container)
    authModal.addEventListener("click", function (e) {
        if (e.target === authModal) {
            closeModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && authModal.classList.contains("show")) {
            closeModal();
        }
    });

    // Switch to Login form
    showLoginBtn.addEventListener("click", function () {
        showLoginForm();
    });

    // Switch to Signup form
    showSignupBtn.addEventListener("click", function () {
        showSignupForm();
    });

    // SIGN UP submit
    signupForm.querySelector(".auth-form-content").addEventListener('submit', async (e) => {
        e.preventDefault();

        const emailInput = e.target.querySelector('#signupEmail');
        const passwordInput = e.target.querySelector('#signupPassword');
        const email = emailInput?.value?.trim();
        const password = passwordInput?.value || "";

        // Basic validation
        if (!isValidEmail(email)) {
            showToast("Please enter a valid email.", "error");
            emailInput?.focus();
            return;
        }
        if (!isValidPassword(password)) {
            showToast("Password must be 6+ chars, include upper, lower, and a number.", "error");
            passwordInput?.focus();
            return;
        }

        const credentials = {
            email,
            password
        };
        try {
            const { user, access_token } = await httpRequest.post("auth/register", credentials);
            localStorage.setItem("accessToken", access_token);
            localStorage.setItem("currentUser", JSON.stringify(user));

            showToast("Signed up successfully!", "success");
            // Close modal
            authModal.classList.remove("show");
            document.body.style.overflow = "auto";
            updateCurrentUser(user);

            console.log(user, access_token)
        } catch (error) {
            const code = error?.response?.error?.code;
            if (code === "EMAIL_EXISTS") {
                showToast("Email already exists.", "error");
            } else {
                showToast("Registration failed. Please try again.", "error");
            }
            console.dir(error);
        }
    })
    // LOGIN submit
    const loginContent = loginForm.querySelector(".auth-form-content");
    loginContent?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const emailInput = e.target.querySelector("#loginEmail");
        const passwordInput = e.target.querySelector("#loginPassword");
        const email = emailInput?.value?.trim();
        const password = passwordInput?.value || "";

        // Basic validation
        if (!isValidEmail(email)) {
            showToast("Please enter a valid email.", "error");
            emailInput?.focus();
            return;
        }
        if (!password) {
            showToast("Please enter your password.", "error");
            passwordInput?.focus();
            return;
        }

        try {
            const { user, access_token } = await httpRequest.post("auth/login", { email, password });
            localStorage.setItem("accessToken", access_token);
            localStorage.setItem("currentUser", JSON.stringify(user));

            showToast("Logged in successfully!", "success");
            authModal.classList.remove("show");
            document.body.style.overflow = "auto";
            updateCurrentUser(user);
        } catch (error) {
            const code = error?.response?.error?.code;
            const status = error?.response?.status;
            if (code === "INVALID_CREDENTIALS" || status === 401) {
                showToast("Email or password is incorrect.", "error");
            } else {
                showToast("Login failed. Please try again.", "error");
            }
            console.dir(error);
        }
    });

});

// User Menu Dropdown Functionality
document.addEventListener("DOMContentLoaded", function () {
    const userAvatar = document.getElementById("userAvatar");
    const userDropdown = document.getElementById("userDropdown");
    const logoutBtn = document.getElementById("logoutBtn");

    // Toggle dropdown when clicking avatar
    userAvatar.addEventListener("click", function (e) {
        e.stopPropagation();
        userDropdown.classList.toggle("show");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", function (e) {
        if (
            !userAvatar.contains(e.target) &&
            !userDropdown.contains(e.target)
        ) {
            userDropdown.classList.remove("show");
        }
    });

    // Close dropdown when pressing Escape
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && userDropdown.classList.contains("show")) {
            userDropdown.classList.remove("show");
        }
    });

    // Handle logout button click
    logoutBtn.addEventListener("click", function () {
        // Close dropdown first
        userDropdown.classList.remove("show");

        console.log("Logout clicked");
        // TODO: Students will implement logout logic here
    });
});

// Other functionality
document.addEventListener("DOMContentLoaded", async () => {
    // TODO: Implement other functionality here

    // ============ Today's biggest hits ============
    const hitsGrid = document.getElementById("hits-grid");
    if (hitsGrid) {
        try {
            const { playlists } = await httpRequest.get("playlists");
            if (!playlists?.length) {
                hitsGrid.innerHTML = `<p class="empty-state">No hits found.</p>`;
            } else {
                hitsGrid.innerHTML = playlists.slice(0, 6).map((p) => {
                    const id = p.id;
                    const name = p.name || "Untitled playlist";
                    const image = p.image_url || "placeholder.svg?height=160&width=160";
                    const owner = p.user_display_name || p.user_username || "Unknown";
                    return `
                        <div class="hit-card" data-playlist-id="${id}">
                            <div class="hit-card-cover">
                                <img src="${image}" alt="${name}" />
                                <button class="hit-play-btn" data-role="playlist-play" data-id="${id}">
                                    <i class="fas fa-play"></i>
                                </button>
                            </div>
                            <div class="hit-card-info">
                                <h3 class="hit-card-title">${name}</h3>
                                <p class="hit-card-artist">${owner}</p>
                            </div>
                        </div>
                    `;
                }).join("");
            }
        } catch (error) {
            console.error("Failed to load hits:", error);
            hitsGrid.innerHTML = `<p class="empty-state">Failed to load hits.</p>`;
        }
    }

    // ============ Popular Artists ============
    const artistsGrid = document.getElementById("artistsGrid");
    // console.log(artistsGrid)
    if (!artistsGrid) return;
    try {
        const { artists } = await httpRequest.get("artists");
        if (artists.length === 0) {
            artistsGrid.innerHTM = `<p class="empty-state">No artists found.</p>`;
            return;
        }

        artistsGrid.innerHTML = artists.map((a) => {
            const id = a.id;
            const name = a.name || "Unknown Artist";
            const image = a.image_url || "placeholder.svg?height=160&width=160";
            return `
                <div class="artist-card" data-artist-id="${id}">
                    <div class="artist-card-cover">
                        <img src="${image}" alt="${name}" />
                        <button class="artist-play-btn">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                    <div class="artist-card-info">
                        <h3 class="artist-card-name">${name}</h3>
                        <p class="artist-card-type">Artist</p>
                    </div>
                </div>
            `;
        }).join("");
    } catch (error){
        console.error("Failed to load artists: ", error);
        artistsGrid.innerHTML = `<p class="empty-state">Failed to load artists.</p>`;
    }

    // ============ Popular Track List ============
    const trackList = document.querySelector(".popular-section .track-list")
    if (trackList) {
        try {
            const { tracks } = await httpRequest.get("tracks/popular");
            // console.log(tracks);
            if (tracks.length === 0){
                trackList.innerHTML = `<p class="empty-state">No tracks found.</p>`;
                return;
            }

            const fmtTime = (secs) => {
                const s = Math.max(0, Number(secs) || 0);
                const m = Math.floor(s / 60);
                const ss = String(s % 60).padStart(2, "0");
                return `${m}:${ss}`;
            };
            
            let currentPlayingId = tracks[0]?.id;


            trackList.innerHTML = tracks.map((t, idx) => `
                <div class="track-item ${idx === 0 ? 'playing': ''}">
                    <div class="track-number">
                        ${idx === 0 ? '<i class="fas fa-volume-up playing-icon"></i>' : (idx + 1)}
                    </div>
                    <div class="track-image">
                        <img src="${t.image_url || album_cover_image_url || 'placeholder.svg?height=40&width=40'}" alt="${t.title || 'Track'}" />
                    </div>
                    <div class="track-info">
                        <div class="track-name ${idx === 0 ? 'playing-text' : ''}">
                            ${t.title || 'Unknown Track'}
                        </div>
                    </div>
                    <div class="track-plays">${(t.play_count ?? 0).toLocaleString('en-US')}</div>
                    <div class="track-duration">${fmtTime(t.duration)}</div>
                    <button class="track-menu-btn"><i class="fas fa-ellipsis-h"></i></button>
                </div>
            `).join("");

        } catch(error){
            console.error("Failed to load tracks:", e);
            trackList.innerHTML = `<p class="empty-state">Failed to load tracks.</p>`;
        }
    }
    // ============ Detail View wiring ============
    const detailView = document.getElementById("detailView");
    const detailCover = document.getElementById("detailCover");
    const detailType = document.getElementById("detailType");
    const detailTitle = document.getElementById("detailTitle");
    const detailSubtitle = document.getElementById("detailSubtitle");
    const detailTracks = document.getElementById("detailTracks");
    const detailBackBtn = document.getElementById("detailBackBtn");

    const hitsSection = hitsGrid?.closest("section");
    const artistsSection = artistsGrid?.closest("section");

    function showDetail() {
        if (hitsSection) hitsSection.style.display = "none";
        if (artistsSection) artistsSection.style.display = "none";
        detailView.style.display = "block";
    }
    function showHome() {
        if (hitsSection) hitsSection.style.display = "";
        if (artistsSection) artistsSection.style.display = "";
        detailView.style.display = "none";
        // optionally clear tracks
        detailTracks.innerHTML = "";
    }

    detailBackBtn?.addEventListener("click", showHome);
    document.querySelector(".home-btn")?.addEventListener("click", showHome);

    // Open playlist details from hits grid
    hitsGrid?.addEventListener("click", async (e) => {
        const card = e.target.closest(".hit-card");
        if (!card) return;
        const id = card.dataset.playlistId;
        try {
            const data = await httpRequest.get(`playlists/${id}`);
            const p = data.playlist || data;
            detailCover.src = p.image_url || "placeholder.svg?height=240&width=240";
            detailType.textContent = "Playlist";
            detailTitle.textContent = p.name || "Playlist";
            detailSubtitle.textContent = `${p.user_display_name || p.user_username || "Unknown"} • ${p.total_tracks ?? 0} songs`;
            const tracks = p.tracks || data.tracks || [];
            detailTracks.innerHTML = tracks.length
              ? tracks.map((t, idx) => `
                    <div class="track-item">
                        <div class="track-number">${idx + 1}</div>
                        <div class="track-info">
                            <div class="track-name">${t.title || "Unknown Track"}</div>
                        </div>
                        <div class="track-duration">${t.duration ? Math.floor(t.duration/60)+':'+String(Math.floor(t.duration%60)).padStart(2,'0') : ""}</div>
                    </div>
                `).join("")
              : `<p class="empty-state">No tracks in this playlist.</p>`;
            showDetail();
        } catch (error) {
            console.error("Failed to load playlist detail:", error);
        }
    });

    // Open artist details from artists grid
    artistsGrid?.addEventListener("click", async (e) => {
        const card = e.target.closest(".artist-card");
        if (!card) return;
        const id = card.dataset.artistId;
        try {
            const data = await httpRequest.get(`artists/${id}`);
            const a = data.artist || data;
            detailCover.src = a.image_url || "placeholder.svg?height=240&width=240";
            detailType.textContent = "Artist";
            detailTitle.textContent = a.name || "Artist";
            detailSubtitle.textContent = `${(a.monthly_listeners ?? 0).toLocaleString('en-US')} monthly listeners`;
            // You may render top tracks/albums if API includes them
            detailTracks.innerHTML = "";
            showDetail();
        } catch (error) {
            console.error("Failed to load artist detail:", error);
        }
    });
    // ============ Register/Login ============
    const authButtons = document.querySelector('.auth-buttons')
    
    try {
        const { user } = await httpRequest.get("users/me");
        updateCurrentUser(user);
        
        console.log(user);
    } catch (error) {
        authButtons.classList.add("show");
    }
    // ============ Logout ============
    logoutBtn.addEventListener("click", async () => {
        userDropdown.classList.remove("show");

        try {
            await httpRequest.post("auth/logout");
        }catch (error){
            console.dir(error);
        }
        finally {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("currentUser");
            clearAuthUI();
            showToast("Logged out successfully!", "success");
            // Go home
            window.location.href = "index.html";
        }
    })

});

function updateCurrentUser(user) {
    const userName = document.querySelector("#user-name");
    const userAvatar = document.querySelector("#user-avatar");
    const userInfo = document.querySelector('.user-info');
    const authButtons = document.querySelector('.auth-buttons');

    if (!user) return;

    if (user.avatar_url && userAvatar) userAvatar.src = user.avatar_url;
    if (user.email && userName) userName.textContent = user.email;

    // Show user info
    userInfo?.classList.add("show");
    userInfo && (userInfo.style.display = "flex");

    // Hide auth buttons
    if (authButtons) {
        authButtons.classList.remove("show");
        authButtons.style.display = "none";
    }
}

function clearAuthUI() {
    const userInfo = document.querySelector(".user-info");
    const authButtons = document.querySelector(".auth-buttons");
    const userName = document.querySelector("#user-name");
    const userAvatar = document.querySelector("#user-avatar");

    if (userInfo) {
        userInfo.classList.remove("show");
        userInfo.style.display = "none";
    }
    if (userAvatar) userAvatar.src = "";
    if (userName) userName.textContent = "";

    if (authButtons) {
        authButtons.classList.add("show");
        authButtons.style.display = "flex";
    }
}