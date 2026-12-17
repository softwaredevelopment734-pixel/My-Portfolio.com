/* =====================================================
   HASNAIN RAHEEL - PORTFOLIO JAVASCRIPT
   Complete Interactive Script
===================================================== */


/* =====================================================
   1. SELECT HTML ELEMENTS
===================================================== */

const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

const character = document.querySelector(".character");
const characterMessage = document.getElementById("characterMessage");

const skillCards = document.querySelectorAll(".skill-card");

const copyrightYear = document.getElementById("copyrightYear");


/* =====================================================
   2. MOBILE NAVIGATION
===================================================== */

if (menuToggle && navbar) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navbar.classList.toggle("active");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });


    // Close menu after clicking any navigation link

    navbar.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navbar.classList.remove("active");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });


    // Close menu when clicking outside

    document.addEventListener("click", event => {

        const clickedInsideMenu = navbar.contains(event.target);

        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {

            navbar.classList.remove("active");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });


    // Close menu with Escape key

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            navbar.classList.remove("active");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });

}


/* =====================================================
   3. CHARACTER CONFIGURATION
===================================================== */

const skillMessages = {

    "left-top": "I know HTML! 🌐",

    "left-middle": "I use Tailwind CSS! 🎨",

    "left-bottom": "Bootstrap makes design easier! 🅱️",

    "right-top": "CSS makes websites beautiful! ✨",

    "right-middle": "JavaScript adds interactivity! ⚡",

    "right-bottom": "React builds modern interfaces! ⚛️"

};


const defaultMessage = "Select a skill!";


/* =====================================================
   4. CHARACTER ELEMENTS
===================================================== */

let activeSkillCard = null;

let resetTimeout = null;

let animationFrame = null;


const leftArm = character
    ? character.querySelector(".left-arm")
    : null;

const rightArm = character
    ? character.querySelector(".right-arm")
    : null;

const pupils = character
    ? character.querySelectorAll(".pupil")
    : [];


/* =====================================================
   5. RESET CHARACTER
===================================================== */

function resetCharacter() {

    if (!character) return;

    character.classList.remove(
        "point-left",
        "point-right",
        "look-left",
        "look-right"
    );

    character.style.removeProperty("--reach-angle");
    character.style.removeProperty("--reach-stretch");

    if (leftArm) {

        leftArm.style.removeProperty("--reach-angle");
        leftArm.style.removeProperty("--reach-stretch");

    }

    if (rightArm) {

        rightArm.style.removeProperty("--reach-angle");
        rightArm.style.removeProperty("--reach-stretch");

    }

    // Reset eyes

    pupils.forEach(pupil => {

        pupil.style.transform = "translate(0, 0)";

    });

    if (characterMessage) {

        characterMessage.textContent = defaultMessage;

    }

    activeSkillCard = null;

}


/* =====================================================
   6. MOVE CHARACTER EYES
===================================================== */

function moveEyes(direction) {

    let x = 0;
    let y = 0;

    switch (direction) {

        case "left-top":
            x = -4;
            y = -2;
            break;

        case "left-middle":
            x = -5;
            y = 0;
            break;

        case "left-bottom":
            x = -4;
            y = 2;
            break;

        case "right-top":
            x = 4;
            y = -2;
            break;

        case "right-middle":
            x = 5;
            y = 0;
            break;

        case "right-bottom":
            x = 4;
            y = 2;
            break;

    }

    pupils.forEach(pupil => {

        pupil.style.transform =
            `translate(${x}px, ${y}px)`;

    });

}


/* =====================================================
   7. CALCULATE POINTING ARM
===================================================== */

function pointArmAtCard(card, direction) {

    if (!character || !card) return;

    if (!leftArm || !rightArm) return;

    const characterRect = character.getBoundingClientRect();

    const cardRect = card.getBoundingClientRect();

    const characterScaleX =
        characterRect.width / character.offsetWidth;

    const characterScaleY =
        characterRect.height / character.offsetHeight;

    if (!characterScaleX || !characterScaleY) return;


    // Choose which arm should point

    const isLeft = direction.startsWith("left");

    const arm = isLeft ? leftArm : rightArm;


    // Reset both arms before calculating

    character.classList.remove(
        "point-left",
        "point-right"
    );

    leftArm.style.removeProperty("--reach-angle");
    leftArm.style.removeProperty("--reach-stretch");

    rightArm.style.removeProperty("--reach-angle");
    rightArm.style.removeProperty("--reach-stretch");


    // Character shoulder position in its local coordinates

    const shoulderX = isLeft ? 45 : 195;

    const shoulderY = 240;

    const shoulderScreenX =
        characterRect.left + shoulderX * characterScaleX;

    const shoulderScreenY =
        characterRect.top + shoulderY * characterScaleY;


    // Target point near the card's closest edge

    const targetX = isLeft
        ? cardRect.right - Math.min(12, cardRect.width * 0.1)
        : cardRect.left + Math.min(12, cardRect.width * 0.1);

    const targetY = cardRect.top + cardRect.height / 2;


    // Calculate distance and angle

    const dx = targetX - shoulderScreenX;

    const dy = targetY - shoulderScreenY;

    const distance = Math.sqrt(dx * dx + dy * dy);


    // CSS arm normally points downward

    const angle = -Math.atan2(dx, dy) * 180 / Math.PI;


    // Calculate extension relative to current screen scale

    const naturalArmLength = 115 * characterScaleY;

    const stretch = Math.max(
        0.75,
        Math.min(distance / naturalArmLength, 3.5)
    );


    // Apply animation variables

    arm.style.setProperty(
        "--reach-angle",
        `${angle}deg`
    );

    arm.style.setProperty(
        "--reach-stretch",
        stretch
    );


    // Activate correct arm

    character.classList.add(
        isLeft ? "point-left" : "point-right"
    );

}


/* =====================================================
   8. ACTIVATE SKILL
===================================================== */

function activateSkill(card) {

    if (!character || !card) return;

    const direction = card.dataset.direction;

    if (!direction) return;

    // Clear previous reset timer

    if (resetTimeout) {

        clearTimeout(resetTimeout);

        resetTimeout = null;

    }


    // Cancel previous pending animation

    if (animationFrame) {

        cancelAnimationFrame(animationFrame);

    }


    activeSkillCard = card;


    // Character looks towards selected skill

    character.classList.remove(
        "look-left",
        "look-right"
    );

    const isLeft = direction.startsWith("left");

    character.classList.add(
        isLeft ? "look-left" : "look-right"
    );


    // Move eyes

    moveEyes(direction);


    // Update character message

    if (characterMessage) {

        characterMessage.textContent =
            skillMessages[direction] || defaultMessage;

    }


    // Point the correct arm after layout is calculated

    animationFrame = requestAnimationFrame(() => {

        if (activeSkillCard !== card) return;

        pointArmAtCard(card, direction);

        animationFrame = null;

    });

}


/* =====================================================
   9. RESET AFTER LEAVING SKILL
===================================================== */

function scheduleCharacterReset() {

    if (resetTimeout) {

        clearTimeout(resetTimeout);

    }

    resetTimeout = setTimeout(() => {

        resetCharacter();

        resetTimeout = null;

    }, 700);

}


/* =====================================================
   10. SKILL CARD EVENTS
===================================================== */

skillCards.forEach(card => {


    // Desktop hover

    card.addEventListener("mouseenter", () => {

        activateSkill(card);

    });


    card.addEventListener("mouseleave", () => {

        // Only reset if this card is still active

        if (activeSkillCard === card) {

            scheduleCharacterReset();

        }

    });


    // Mobile tap and keyboard

    card.addEventListener("click", () => {

        activateSkill(card);

    });


    card.addEventListener("focus", () => {

        activateSkill(card);

    });


    card.addEventListener("blur", () => {

        if (activeSkillCard === card) {

            scheduleCharacterReset();

        }

    });

});


/* =====================================================
   11. KEEP CHARACTER POSITION CORRECT ON RESIZE
===================================================== */

let resizeTimeout = null;

window.addEventListener("resize", () => {

    if (resizeTimeout) {

        clearTimeout(resizeTimeout);

    }

    resizeTimeout = setTimeout(() => {

        if (activeSkillCard) {

            activateSkill(activeSkillCard);

        }

    }, 150);

});


/* =====================================================
   12. COPYRIGHT YEAR
===================================================== */

if (copyrightYear) {

    copyrightYear.textContent = new Date().getFullYear();

}


/* =====================================================
   13. INITIAL CHARACTER STATE
===================================================== */

resetCharacter();


/* =====================================================
   14. PAGE LOAD
===================================================== */

window.addEventListener("load", () => {

    document.body.classList.add("page-loaded");

});


/* =====================================================
   END OF PORTFOLIO JAVASCRIPT
===================================================== */