
// =====================================
// CLASSHUB AUTHENTICATION
// =====================================

const classHubClient = window.classhubSupabase;

const form = document.getElementById("auth-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const fullName = document.getElementById("full-name");
const college = document.getElementById("college");
const branch = document.getElementById("branch");
const studyYear = document.getElementById("study-year");

const loginBtn = document.getElementById("login-btn");
const signupBtn = document.getElementById("signup-btn");
const signupDetails = document.getElementById("signup-details");
const message = document.getElementById("auth-message");

let isSignup = false;
let isSubmitting = false;

// =====================================
// DISPLAY MESSAGES
// =====================================

function showMessage(text, type = "info") {
    message.textContent = text;

    message.style.color =
        type === "success" ? "#16803c" :
        type === "error" ? "#dc2626" :
        "#5141ef";
}

// =====================================
// SWITCH LOGIN / SIGNUP
// =====================================

function setMode(signup) {
    isSignup = signup;

    signupDetails.style.display = signup ? "block" : "none";

    // The main submit button
    loginBtn.style.display = "block";
    loginBtn.textContent = signup ? "Create Account →" : "Login →";

    // The mode-switch button
    signupBtn.textContent = signup
        ? "Already have an account? Login"
        : "Create Account";

    showMessage("");

    fullName.required = signup;
    college.required = signup;
    branch.required = signup;
    studyYear.required = signup;
}

// =====================================
// SIGNUP BUTTON
// =====================================
signupBtn.addEventListener("click", function () {
    setMode(!isSignup);
});

// =====================================
// RESTORE REGISTRATION MESSAGE
// =====================================

window.addEventListener("DOMContentLoaded", function () {
    const registered = sessionStorage.getItem("classhub-registered");
    const verifiedEmail = sessionStorage.getItem("classhub-email");

    if (registered === "yes") {
        setMode(false);

        if (verifiedEmail) {
            emailInput.value = verifiedEmail;
        }

        showMessage(
            "Account created! Please verify your email before logging in.",
            "success"
        );

        sessionStorage.removeItem("classhub-registered");
        sessionStorage.removeItem("classhub-email");
    }
});

// =====================================
// FORM SUBMISSION
// =====================================

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (isSubmitting) return;

    if (!supabase) {
        showMessage("Supabase connection not found.", "error");
        return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Please enter your email and password.", "error");
        return;
    }

    if (isSignup) {
        if (
            !fullName.value.trim() ||
            !college.value.trim() ||
            !branch.value.trim() ||
            !studyYear.value
        ) {
            showMessage("Please complete all student details.", "error");
            return;
        }
    }

    isSubmitting = true;
    loginBtn.disabled = true;
    signupBtn.disabled = true;

    try {

        // =================================
        // SIGNUP
        // =================================

        if (isSignup) {

            showMessage("Creating your account...");

           const { data, error } = await classHubClient.auth.signUp({
    email: email,
    password: password,

    options: {
        emailRedirectTo: "http://127.0.0.1:5500/login.html",

        data: {
            full_name: fullName.value.trim(),
            college: college.value.trim(),
            branch: branch.value.trim(),
            study_year: Number(studyYear.value)
        }
    }
});

            if (error) throw error;

            if (!data.user) {
                throw new Error("Account creation could not be confirmed.");
            }

            if (!data.session) {

                sessionStorage.setItem("classhub-registered", "yes");
                sessionStorage.setItem("classhub-email", email);

                showMessage(
                    "Account created! Check your email for the verification link.",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 4000);

            } else {

                showMessage(
                    "Account created successfully! Redirecting...",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 2000);
            }

        }

        // =================================
        // LOGIN
        // =================================

        else {

            showMessage("Logging in...");

            const { data, error } =
                await classHubClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) throw error;

            showMessage("Login successful! Welcome to ClassHub.", "success");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);
        }

    } catch (error) {

        console.error("Authentication error:", error);

        showMessage(error.message || "Something went wrong.", "error");

    } finally {

        isSubmitting = false;
        loginBtn.disabled = false;
        signupBtn.disabled = false;

    }
});

