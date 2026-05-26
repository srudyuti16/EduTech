/**
 * ========================================================================
 * EDUTECH CLIENT-SIDE APPLICATION SCRIPT (script.js)
 * Implements form validation, dynamic course rendering,
 * session management, interactive mock exams, and visual UI behaviors.
 * ========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- DYNAMIC HEADER SCROLL EFFECT (index.html & dashboard.html) ---
    const mainHeader = document.getElementById("mainHeader");
    if (mainHeader) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 50) {
                mainHeader.classList.add("scrolled");
            } else {
                mainHeader.classList.remove("scrolled");
            }
        });
    }

    // --- MOBILE RESPONSIVE NAVIGATION DRAWER TOGGLE ---
    const mobileToggle = document.getElementById("mobileToggle");
    const navMenu = document.getElementById("navMenu");
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener("click", () => {
            navMenu.classList.toggle("active");
            // Switch icon between hamburger and close
            const icon = mobileToggle.querySelector("i");
            if (navMenu.classList.contains("active")) {
                icon.className = "fa-solid fa-xmark";
            } else {
                icon.className = "fa-solid fa-bars";
            }
        });

        // Close menu drawer upon clicking any navigation link
        navMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("active");
                mobileToggle.querySelector("i").className = "fa-solid fa-bars";
            });
        });
    }

    // ========================================================================
    // REGISTRATION PAGE ROUTINES (login.html)
    // ========================================================================
    const regForm = document.getElementById("registrationForm");
    if (regForm) {
        const studentNameInput = document.getElementById("studentName");
        const studentPhoneInput = document.getElementById("studentPhone");
        const studentEmailInput = document.getElementById("studentEmail");
        const studentClassSelect = document.getElementById("studentClass");
        const studentBoardSelect = document.getElementById("studentBoard");
        const schoolNameInput = document.getElementById("schoolName");

        // PRE-FILL FORM VALUES FROM URL PARAMETERS (e.g., login.html?class=9&board=CBSE)
        const urlParams = new URLSearchParams(window.location.search);
        const classParam = urlParams.get("class");
        const boardParam = urlParams.get("board");

        if (classParam && ["6", "7", "8", "9", "10"].includes(classParam)) {
            studentClassSelect.value = classParam;
        }
        if (boardParam && ["CBSE", "ICSE"].includes(boardParam.toUpperCase())) {
            studentBoardSelect.value = boardParam.toUpperCase();
        }

        // REAL-TIME INPUT RESTRICTION: Phone input accepts only digits
        studentPhoneInput.addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(/\D/g, "");
        });

        // FORM SUBMISSION & VALIDATION ROUTINE
        regForm.addEventListener("submit", (e) => {
            e.preventDefault(); // Intercept browser native submission
            
            let isFormValid = true;

            // 1. Full Name Validation (Min 3 characters)
            const nameValue = studentNameInput.value.trim();
            const nameError = document.getElementById("nameError");
            if (nameValue.length < 3) {
                nameError.classList.add("active");
                studentNameInput.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                nameError.classList.remove("active");
                studentNameInput.style.borderColor = "var(--border-color)";
            }

            // 2. Phone Number Validation (Exactly 10 numeric digits)
            const phoneValue = studentPhoneInput.value.trim();
            const phoneError = document.getElementById("phoneError");
            const phoneRegex = /^[0-9]{10}$/;
            if (!phoneRegex.test(phoneValue)) {
                phoneError.classList.add("active");
                studentPhoneInput.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                phoneError.classList.remove("active");
                studentPhoneInput.style.borderColor = "var(--border-color)";
            }

            // 3. Email Address Validation (Regex check)
            const emailValue = studentEmailInput.value.trim();
            const emailError = document.getElementById("emailError");
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailValue)) {
                emailError.classList.add("active");
                studentEmailInput.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                emailError.classList.remove("active");
                studentEmailInput.style.borderColor = "var(--border-color)";
            }

            // 4. Class Selector Validation
            const classValue = studentClassSelect.value;
            const classError = document.getElementById("classError");
            if (!classValue) {
                classError.classList.add("active");
                studentClassSelect.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                classError.classList.remove("active");
                studentClassSelect.style.borderColor = "var(--border-color)";
            }

            // 5. Board Selector Validation
            const boardValue = studentBoardSelect.value;
            const boardError = document.getElementById("boardError");
            if (!boardValue) {
                boardError.classList.add("active");
                studentBoardSelect.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                boardError.classList.remove("active");
                studentBoardSelect.style.borderColor = "var(--border-color)";
            }

            // 6. School Name Validation (Min 3 characters)
            const schoolValue = schoolNameInput.value.trim();
            const schoolError = document.getElementById("schoolError");
            if (schoolValue.length < 3) {
                schoolError.classList.add("active");
                schoolNameInput.style.borderColor = "var(--error)";
                isFormValid = false;
            } else {
                schoolError.classList.remove("active");
                schoolNameInput.style.borderColor = "var(--border-color)";
            }

            // ON SUCCESSFUL VALIDATION: Store details temporarily in localStorage and redirect
            if (isFormValid) {
                const studentProfile = {
                    name: nameValue,
                    phone: phoneValue,
                    email: emailValue,
                    studentClass: classValue,
                    board: boardValue,
                    school: schoolValue,
                    registrationDate: new Date().toLocaleDateString()
                };

                localStorage.setItem("eduStudent", JSON.stringify(studentProfile));
                
                // Beautiful visual ripple feedback before redirecting
                const submitBtn = regForm.querySelector("button[type='submit']");
                submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Registering student...';
                submitBtn.style.opacity = "0.8";
                submitBtn.disabled = true;

                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1000);
            }
        });
    }


    // ========================================================================
    // STUDENT DASHBOARD MODULES (dashboard.html)
    // ========================================================================
    const dashboardContainer = document.getElementById("dashboardContentArea");
    if (dashboardContainer) {
        
        // 1. SECURITY LOCK Check if session exists in localStorage
        const storedStudentData = localStorage.getItem("eduStudent");
        if (!storedStudentData) {
            // No student logged in, redirect directly to registration page
            window.location.href = "login.html";
            return;
        }

        const student = JSON.parse(storedStudentData);

        // 2. PARSE STUDENT FIELDS TO VISUAL ELEMENTS
        const userNameFields = document.querySelectorAll(".student-name-field");
        userNameFields.forEach(el => el.textContent = student.name);

        const schoolField = document.getElementById("studentSchoolField");
        if (schoolField) schoolField.textContent = student.school;

        const classTag = document.getElementById("studentClassTag");
        if (classTag) classTag.textContent = `Class ${student.studentClass}`;

        const boardTag = document.getElementById("studentBoardTag");
        if (boardTag) boardTag.textContent = student.board;

        const dateTag = document.getElementById("studentRegDateTag");
        if (dateTag) dateTag.textContent = student.registrationDate;

        // DYNAMIC PROFILE AVATAR INITIALS (Rahul Dev -> RD, Aditya -> A)
        const avatarContainers = document.querySelectorAll(".profile-avatar-initials");
        const getInitials = (fullName) => {
            const parts = fullName.split(" ");
            let initials = parts[0].charAt(0).toUpperCase();
            if (parts.length > 1) {
                initials += parts[parts.length - 1].charAt(0).toUpperCase();
            }
            return initials;
        };
        const initials = getInitials(student.name);
        avatarContainers.forEach(container => container.textContent = initials);

        // LOGOUT LOGIC
        const logoutButtons = document.querySelectorAll(".logout-trigger");
        logoutButtons.forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                if (confirm("Are you sure you want to log out of your student portal?")) {
                    localStorage.removeItem("eduStudent");
                    window.location.href = "index.html";
                }
            });
        });

        // 3. RENDER CUSTOM COURSE CARDS ACCORDING TO SELECTED CLASS
        const courseDisplayGrid = document.getElementById("dynamicCoursesGrid");
        if (courseDisplayGrid) {
            
            // Core curriculum definition for classes 6 to 10
            const classCurriculums = {
                "6": [
                    { name: "Mathematics Core", progress: "35%", lectures: "15/45 lectures", icon: "fa-calculator", color: "bg-purple" },
                    { name: "General Science Foundations", progress: "50%", lectures: "20/40 lectures", icon: "fa-flask", color: "bg-emerald" },
                    { name: "English Grammar Rules", progress: "80%", lectures: "24/30 lectures", icon: "fa-book-open", color: "bg-sky" },
                    { name: "Social Studies Basics", progress: "10%", lectures: "4/40 lectures", icon: "fa-earth-americas", color: "bg-amber" }
                ],
                "7": [
                    { name: "Advanced Mathematics", progress: "40%", lectures: "20/50 lectures", icon: "fa-square-root-alt", color: "bg-purple" },
                    { name: "Physics & Chemistry Core", progress: "30%", lectures: "12/40 lectures", icon: "fa-flask-vial", color: "bg-emerald" },
                    { name: "Biology Foundations", progress: "65%", lectures: "26/40 lectures", icon: "fa-dna", color: "bg-rose" },
                    { name: "English Writing Skills", progress: "90%", lectures: "27/30 lectures", icon: "fa-pen-nib", color: "bg-sky" }
                ],
                "8": [
                    { name: "Algebra & Geometry", progress: "55%", lectures: "28/50 lectures", icon: "fa-compass-drafting", color: "bg-purple" },
                    { name: "High School Physics Prep", progress: "42%", lectures: "17/40 lectures", icon: "fa-atom", color: "bg-emerald" },
                    { name: "Organic Chemistry Intro", progress: "20%", lectures: "8/40 lectures", icon: "fa-circle-nodes", color: "bg-amber" },
                    { name: "World History Core", progress: "70%", lectures: "28/40 lectures", icon: "fa-landmark", color: "bg-rose" }
                ],
                "9": [
                    { name: "Higher Mathematics Pro", progress: "60%", lectures: "36/60 lectures", icon: "fa-divide", color: "bg-purple" },
                    { name: "Board Physics Fundamentals", progress: "45%", lectures: "18/40 lectures", icon: "fa-gauge-high", color: "bg-emerald" },
                    { name: "Board Chemistry Principles", progress: "50%", lectures: "20/40 lectures", icon: "fa-vial", color: "bg-amber" },
                    { name: "Board Biology Systems", progress: "75%", lectures: "30/40 lectures", icon: "fa-microscope", color: "bg-rose" }
                ],
                "10": [
                    { name: "Board Special Mathematics", progress: "85%", lectures: "68/80 lectures", icon: "fa-square-root-alt", color: "bg-purple" },
                    { name: "Board Physics Crash Course", progress: "90%", lectures: "36/40 lectures", icon: "fa-bolt-lightning", color: "bg-emerald" },
                    { name: "Board Organic Chemistry", progress: "78%", lectures: "31/40 lectures", icon: "fa-flask", color: "bg-amber" },
                    { name: "Board Biology Super Series", progress: "95%", lectures: "38/40 lectures", icon: "fa-heart-pulse", color: "bg-rose" }
                ]
            };

            const selectedClassSubjects = classCurriculums[student.studentClass] || classCurriculums["10"];

            // Render subjects dynamically
            courseDisplayGrid.innerHTML = ""; // Clear loader mockup
            selectedClassSubjects.forEach(subject => {
                const cardHTML = `
                    <div class="dash-card">
                        <div class="dash-card-header">
                            <span class="subject-badge">${student.board} Course</span>
                            <i class="fa-solid ${subject.icon}" style="color: var(--primary-color);"></i>
                        </div>
                        <div class="dash-card-body">
                            <h4 class="dash-card-title">${subject.name}</h4>
                            <p class="dash-card-desc">Complete syllabus coaching with mock tests & visual lectures.</p>
                            
                            <!-- Custom Progress ring indicator -->
                            <div style="margin-bottom: 1.25rem;">
                                <div class="flex-center" style="justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 0.35rem;">
                                    <span style="color: var(--text-secondary);">Course Completed</span>
                                    <span style="color: var(--primary-color);">${subject.progress}</span>
                                </div>
                                <div style="height: 6px; background-color: var(--border-color); border-radius: 100px; overflow: hidden;">
                                    <div style="width: ${subject.progress}; height: 100%; background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); border-radius: 100px;"></div>
                                </div>
                            </div>

                            <div class="flex-center" style="justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1.5rem;">
                                <span><i class="fa-regular fa-clock"></i> ${subject.lectures}</span>
                                <span><i class="fa-regular fa-file-pdf"></i> PDF Notes Active</span>
                            </div>
                            
                            <!-- Interactive action to redirect focus -->
                            <button onclick="switchDashboardTab('videosTab')" class="btn btn-secondary btn-sm" style="width: 100%;">
                                <i class="fa-solid fa-circle-play"></i> Watch Lectures
                            </button>
                        </div>
                    </div>
                `;
                courseDisplayGrid.insertAdjacentHTML("beforeend", cardHTML);
            });
        }

        // 4. SIDEBAR NAVIGATION CONTROLS & TAB SWITCHERS
        const menuButtons = document.querySelectorAll(".sidebar-menu .menu-item");
        const tabPanes = document.querySelectorAll(".dash-content .tab-pane");

        // Establish global helper to switch dashboard views
        window.switchDashboardTab = (targetTabId) => {
            // Find target button item mapping the tab
            const targetBtn = document.querySelector(`[data-target-tab="${targetTabId}"]`);
            
            // Deactivate all menu item tabs
            menuButtons.forEach(btn => btn.classList.remove("active"));
            tabPanes.forEach(pane => pane.classList.remove("active"));

            // Activate chosen target tab
            if (targetBtn) {
                targetBtn.classList.add("active");
            }
            const activePane = document.getElementById(targetTabId);
            if (activePane) {
                activePane.classList.add("active");
            }
        };

        menuButtons.forEach(menuItem => {
            menuItem.addEventListener("click", () => {
                const targetTabId = menuItem.getAttribute("data-target-tab");
                if (targetTabId) {
                    window.switchDashboardTab(targetTabId);
                }
            });
        });

        // 5. VIDEO PREVIEW VIDEO PLAYBACK ACTION
        const videoItems = document.querySelectorAll(".tab-pane#videosTab .dash-card");
        const activeVideoPreview = document.getElementById("activeVideoPreviewContainer");
        const activeVideoTitle = document.getElementById("activeVideoTitle");
        
        if (videoItems.length > 0 && activeVideoPreview && activeVideoTitle) {
            videoItems.forEach(item => {
                const playBtn = item.querySelector(".btn-accent") || item.querySelector(".video-preview");
                if (playBtn) {
                    playBtn.addEventListener("click", (e) => {
                        e.preventDefault();
                        const titleText = item.querySelector(".dash-card-title").textContent;
                        
                        // Scroll layout focus smoothly to playback screen
                        activeVideoPreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        
                        // Trigger interactive visual playback simulations
                        activeVideoTitle.textContent = `Now Playing: ${titleText}`;
                        activeVideoPreview.innerHTML = `
                            <div style="background-color: #0f172a; aspect-ratio: 16/9; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; text-align: center; padding: 2rem; position: relative;">
                                <i class="fa-solid fa-spinner fa-spin-pulse" style="font-size: 3.5rem; color: var(--accent-color); margin-bottom: 1.5rem;"></i>
                                <h3 style="color: white; font-size: 1.25rem;">Connecting to Secure Streaming Servers...</h3>
                                <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.5rem;">Decoding Lecture Bitrates for Class ${student.studentClass} | ${student.board} Standard</p>
                                <div style="position: absolute; bottom: 1rem; width: calc(100% - 2rem); height: 4px; background-color: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                                    <div id="simulatedBufferBar" style="width: 0%; height: 100%; background-color: var(--accent-color); transition: width 3.5s ease-in-out;"></div>
                                </div>
                            </div>
                        `;

                        // Simulate streaming buffer buffer animations
                        setTimeout(() => {
                            const bufferBar = document.getElementById("simulatedBufferBar");
                            if (bufferBar) bufferBar.style.width = "100%";
                        }, 50);

                        setTimeout(() => {
                            activeVideoPreview.innerHTML = `
                                <div style="position: relative; width: 100%; aspect-ratio: 16/9; background-color: #000; overflow: hidden; border-radius: var(--radius-md);">
                                    <!-- Interactive mock video stream interface styling -->
                                    <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.8) 100%); z-index: 2; pointer-events: none;"></div>
                                    
                                    <!-- Simulated playback controls overlays -->
                                    <div style="position: absolute; top: 1rem; right: 1rem; z-index: 3; display: flex; gap: 0.75rem;">
                                        <span class="meta-tag tag-board">${student.board}</span>
                                        <span class="meta-tag tag-class" style="background-color: var(--primary-color); color: white;">HD Stream</span>
                                    </div>

                                    <!-- Video streaming core frame mock -->
                                    <div class="flex-center" style="position: absolute; inset: 0; flex-direction: column; color: white;">
                                        <i class="fa-solid fa-circle-play" style="font-size: 4.5rem; color: rgba(255,255,255,0.8); cursor: pointer; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.4)); animation: float 3s ease-in-out infinite;"></i>
                                        <p style="margin-top: 1rem; font-weight: 600; font-size: 1.1rem; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">Simulated Stream Active - Click Play to Toggle Stream</p>
                                        <p style="font-size: 0.8rem; opacity: 0.7; max-width: 400px; text-align: center; margin-top: 0.25rem;">[Demo Video Engine for EduTech Demo Platform Showcase]</p>
                                    </div>
                                    
                                    <!-- Control bar -->
                                    <div style="position: absolute; bottom: 0; left: 0; width: 100%; padding: 1rem; z-index: 3; display: flex; align-items: center; justify-content: space-between; color: white;">
                                        <div style="display: flex; align-items: center; gap: 1rem; font-size: 1rem;">
                                            <i class="fa-solid fa-play" style="cursor: pointer;"></i>
                                            <i class="fa-solid fa-volume-high" style="cursor: pointer;"></i>
                                            <span style="font-size: 0.8rem;">12:45 / 45:00</span>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 1rem; font-size: 1rem;">
                                            <i class="fa-solid fa-gear" style="cursor: pointer;"></i>
                                            <i class="fa-solid fa-expand" style="cursor: pointer;"></i>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }, 2500);
                    });
                }
            });
        }

        // 6. INTERACTIVE DOUBT SUPPORT FORM CONTROL
        const doubtForm = document.getElementById("studentDoubtForm");
        const submittedDoubtsFeed = document.getElementById("submittedDoubtsFeed");
        
        if (doubtForm && submittedDoubtsFeed) {
            doubtForm.addEventListener("submit", (e) => {
                e.preventDefault();
                
                const doubtSubject = document.getElementById("doubtSubject").value;
                const doubtTitle = document.getElementById("doubtTitle").value.trim();
                const doubtDescription = document.getElementById("doubtDescription").value.trim();

                if (!doubtSubject || !doubtTitle || !doubtDescription) {
                    alert("Please fill all the mandatory fields to submit your academic query.");
                    return;
                }

                // Append custom user mock ticket into the DOM
                const submissionId = Math.floor(100000 + Math.random() * 900000);
                const doubtHTML = `
                    <div class="dash-card" style="margin-bottom: 1.5rem; animation: fadeIn 0.4s ease; border-left: 4px solid var(--warning);" id="doubtTicket-${submissionId}">
                        <div class="dash-card-header">
                            <span class="meta-tag tag-class" style="text-transform: uppercase;">${doubtSubject}</span>
                            <span class="meta-tag" style="background-color: rgba(245,158,11,0.08); color: var(--warning); font-weight: 700;">
                                <i class="fa-solid fa-clock-rotate-left"></i> PENDING TICKET #${submissionId}
                            </span>
                        </div>
                        <div class="dash-card-body">
                            <h4 class="dash-card-title">${doubtTitle}</h4>
                            <p class="dash-card-desc" style="white-space: pre-wrap; font-size: 0.9rem; color: var(--text-primary);">${doubtDescription}</p>
                            
                            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 1rem 0;">
                            
                            <div class="flex-center" style="justify-content: space-between; font-size: 0.8rem; color: var(--text-muted);">
                                <span>Asked: Just now</span>
                                <span style="font-weight: 600; color: var(--primary-color);">Estimated response time: Under 15 mins</span>
                            </div>
                        </div>
                    </div>
                `;

                // Add to visual feed
                submittedDoubtsFeed.insertAdjacentHTML("afterbegin", doubtHTML);

                // Clear the form
                doubtForm.reset();

                // Show success visual trigger
                const submitBtn = doubtForm.querySelector("button[type='submit']");
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Doubt Submitted Successfully!';
                submitBtn.style.background = "var(--accent-color)";
                submitBtn.disabled = true;

                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.background = "";
                    submitBtn.disabled = false;
                }, 2000);

                // Simulate high-tech academic answering engine after 10 seconds!
                setTimeout(() => {
                    const pendingTicket = document.getElementById(`doubtTicket-${submissionId}`);
                    if (pendingTicket) {
                        // Change ticket state to ANSWERED
                        const headerArea = pendingTicket.querySelector(".dash-card-header");
                        headerArea.innerHTML = `
                            <span class="meta-tag tag-class" style="text-transform: uppercase;">${doubtSubject}</span>
                            <span class="meta-tag" style="background-color: rgba(16,185,129,0.08); color: var(--accent-color); font-weight: 700;">
                                <i class="fa-solid fa-square-check"></i> EXPERT ANSWERED
                            </span>
                        `;
                        pendingTicket.style.borderLeftColor = "var(--accent-color)";

                        // Insert visual response box inside
                        const bodyArea = pendingTicket.querySelector(".dash-card-body");
                        const answerBox = `
                            <div style="margin-top: 1.25rem; padding: 1.25rem; background-color: rgba(16,185,129,0.04); border: 1.5px dashed rgba(16,185,129,0.2); border-radius: var(--radius-md); position: relative; animation: fadeIn 0.5s ease;">
                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                    <div class="flex-center" style="width: 24px; height: 24px; border-radius: 50%; background-color: var(--accent-color); color: white; font-size: 0.7rem;"><i class="fa-solid fa-user-tie"></i></div>
                                    <span style="font-size: 0.85rem; font-weight: 700; color: var(--accent-color);">Academic Expert Response</span>
                                </div>
                                <p style="font-size: 0.85rem; font-style: italic; color: var(--text-secondary);">
                                    "Great doubt, Rahul! To solve this query, recall that we can express this relation mathematically. Try breaking down the values and matching the base units first. Let me know if this clarifies your concept!"
                                </p>
                            </div>
                        `;
                        bodyArea.insertAdjacentHTML("beforeend", answerBox);
                    }
                }, 10000);
            });
        }

        // 7. HIGHLY INTERACTIVE ACADEMIC PRACTICE QUIZ MODULE
        const startQuizBtn = document.getElementById("startQuizTrigger");
        const quizContainerBox = document.getElementById("activeQuizBox");

        if (startQuizBtn && quizContainerBox) {
            
            // Mock board MCQ datasets tailored to the classes
            const quizQuestionsSet = {
                "6": [
                    { q: "What is the primary source of food for living organisms on Earth?", a: "Sunlight (via Photosynthesis)", b: "Saltwater oceans", c: "Sand dunes", d: "Deep earth magma", ans: "a" },
                    { q: "Which of the following is the smallest prime number?", a: "0", b: "1", c: "2", d: "3", ans: "c" }
                ],
                "7": [
                    { q: "What are the tiny pores present on the surface of leaves called?", a: "Xylem fibers", b: "Stomata", c: "Chloroplast", d: "Guard shell", ans: "b" },
                    { q: "Which chemical indicator turns red/pink in basic solutions?", a: "Phenolphthalein", b: "Turmeric extract", c: "Blue litmus", d: "Hydrochloric acid", ans: "a" }
                ],
                "8": [
                    { q: "What is the pressure exerted by air on the Earth's surface called?", a: "Atmospheric pressure", b: "Gravitational force", c: "Frictional torque", d: "Buoyancy constant", ans: "a" },
                    { q: "Which cell organelle is commonly referred to as the powerhouse of the cell?", a: "Golgi apparatus", b: "Nucleus", c: "Ribosome", d: "Mitochondria", ans: "d" }
                ],
                "9": [
                    { q: "What is the SI unit of acceleration?", a: "m/s", b: "m/s²", c: "kg m/s", d: "Newton meters", ans: "b" },
                    { q: "What is the valency of the element Oxygen?", a: "1", b: "2", c: "3", d: "4", ans: "b" }
                ],
                "10": [
                    { q: "Which plant hormone is primarily responsible for the ripening of fruits?", a: "Auxins", b: "Ethylene", c: "Gibberellins", d: "Cytokinin", ans: "b" },
                    { q: "What type of mirror is commonly used by dentists to view large images of teeth?", a: "Concave mirror", b: "Convex mirror", c: "Plane mirror", d: "Bifocal lens", ans: "a" }
                ]
            };

            const classQuestions = quizQuestionsSet[student.studentClass] || quizQuestionsSet["10"];

            startQuizBtn.addEventListener("click", () => {
                startQuizBtn.style.display = "none";
                
                let quizHTML = `
                    <div style="border-top: 1.5px solid var(--border-color); padding-top: 1.5rem; animation: fadeIn 0.4s ease;">
                        <h4 style="font-size: 1.2rem; margin-bottom: 1rem; color: var(--primary-color);">
                            <i class="fa-solid fa-pen-fancy"></i> Mock Quiz: ${student.board} Class ${student.studentClass} Series
                        </h4>
                `;

                classQuestions.forEach((item, index) => {
                    quizHTML += `
                        <div style="margin-bottom: 1.5rem; background-color: var(--bg-base); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            <p style="font-weight: 600; margin-bottom: 1rem; font-size: 0.95rem;">Q${index + 1}: ${item.q}</p>
                            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                                <label style="display: flex; gap: 0.5rem; align-items: center; font-size: 0.9rem; cursor: pointer;">
                                    <input type="radio" name="question-${index}" value="a" required style="accent-color: var(--primary-color);">
                                    <span>${item.a}</span>
                                </label>
                                <label style="display: flex; gap: 0.5rem; align-items: center; font-size: 0.9rem; cursor: pointer;">
                                    <input type="radio" name="question-${index}" value="b" style="accent-color: var(--primary-color);">
                                    <span>${item.b}</span>
                                </label>
                                <label style="display: flex; gap: 0.5rem; align-items: center; font-size: 0.9rem; cursor: pointer;">
                                    <input type="radio" name="question-${index}" value="c" style="accent-color: var(--primary-color);">
                                    <span>${item.c}</span>
                                </label>
                                <label style="display: flex; gap: 0.5rem; align-items: center; font-size: 0.9rem; cursor: pointer;">
                                    <input type="radio" name="question-${index}" value="d" style="accent-color: var(--primary-color);">
                                    <span>${item.d}</span>
                                </label>
                            </div>
                        </div>
                    `;
                });

                quizHTML += `
                        <button id="submitQuizTrigger" class="btn btn-accent btn-sm" style="width: 100%;">
                            <i class="fa-solid fa-circle-check"></i> Submit Answers &amp; Grade
                        </button>
                    </div>
                `;

                quizContainerBox.innerHTML = quizHTML;

                // Bind quiz score generation routines
                const submitQuizBtn = document.getElementById("submitQuizTrigger");
                submitQuizBtn.addEventListener("click", () => {
                    let score = 0;
                    let unanswered = false;

                    classQuestions.forEach((item, index) => {
                        const selectedOption = document.querySelector(`input[name="question-${index}"]:checked`);
                        if (!selectedOption) {
                            unanswered = true;
                        } else if (selectedOption.value === item.ans) {
                            score++;
                        }
                    });

                    if (unanswered) {
                        alert("Please answer all multiple-choice questions before generating your grades.");
                        return;
                    }

                    // Render gorgeous quiz results card overlay
                    quizContainerBox.innerHTML = `
                        <div style="background: linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(6,182,212,0.08) 100%); border: 2px dashed var(--accent-color); border-radius: var(--radius-lg); padding: 2.5rem; text-align: center; animation: fadeIn 0.5s ease;">
                            <i class="fa-solid fa-trophy" style="font-size: 4rem; color: #fbbf24; margin-bottom: 1.5rem; animation: float 3s ease-in-out infinite;"></i>
                            <h3 style="font-size: 1.5rem; color: var(--accent-dark); margin-bottom: 0.5rem;">Congratulations, ${student.name}!</h3>
                            <p style="font-size: 1rem; color: var(--text-secondary); margin-bottom: 1.5rem;">You scored: <strong style="color: var(--accent-color); font-size: 1.5rem;">${score} / ${classQuestions.length}</strong> marks</p>
                            
                            <div style="max-width: 300px; margin: 0 auto 1.5rem auto; font-size: 0.85rem; color: var(--text-muted);">
                                ${score === classQuestions.length ? "Incredible score! Absolute mastery of class topics." : "Good attempt! Keep reviewing study papers to secure 100% accuracy."}
                            </div>
                            
                            <button onclick="location.reload()" class="btn btn-secondary btn-sm">
                                <i class="fa-solid fa-rotate-left"></i> Retake Practice Quiz
                            </button>
                        </div>
                    `;
                });
            });
        }
    }
});
