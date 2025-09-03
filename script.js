// Global variables for state management
let registeredUsers = [];
let selectedPrograms = [];
let currentUser = null;

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize application
function initializeApp() {
    // Add password strength checker
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            checkPasswordStrength(this.value);
        });
    }

    // Add registration form submit handler
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistration);
    }

    // Add login form submit handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Page navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(pageId).classList.add('active');
    
    // Add active class to clicked nav link
    event.target.classList.add('active');
    
    // Clear messages when switching pages
    clearMessages();
}

// Program preference toggle (Unique Feature)
function toggleProgram(chip) {
    const program = chip.dataset.program;
    
    if (chip.classList.contains('selected')) {
        // Deselect program
        chip.classList.remove('selected');
        selectedPrograms = selectedPrograms.filter(p => p !== program);
    } else {
        // Check if we can select more programs (max 3)
        if (selectedPrograms.length < 3) {
            chip.classList.add('selected');
            selectedPrograms.push(program);
        } else {
            showMessage('registration-messages', 'Please select a maximum of 3 programs.', 'error');
            return;
        }
    }
    
    // Update hidden input
    const programPreferencesInput = document.getElementById('programPreferences');
    if (programPreferencesInput) {
        programPreferencesInput.value = selectedPrograms.join(',');
    }
}

// Password strength checker
function checkPasswordStrength(password) {
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let feedback = [];
    
    // Check length
    if (password.length >= 8) strength += 25;
    else feedback.push('at least 8 characters');
    
    // Check for lowercase
    if (/[a-z]/.test(password)) strength += 25;
    else feedback.push('lowercase letters');
    
    // Check for uppercase
    if (/[A-Z]/.test(password)) strength += 25;
    else feedback.push('uppercase letters');
    
    // Check for numbers or special characters
    if (/[\d\W]/.test(password)) strength += 25;
    else feedback.push('numbers or special characters');
    
    // Update strength bar
    strengthBar.style.width = strength + '%';
    
    if (strength < 50) {
        strengthBar.className = 'strength-bar strength-weak';
        strengthText.textContent = 'Weak - Add: ' + feedback.join(', ');
        strengthText.style.color = '#e74c3c';
    } else if (strength < 100) {
        strengthBar.className = 'strength-bar strength-medium';
        strengthText.textContent = 'Medium - Add: ' + feedback.join(', ');
        strengthText.style.color = '#f39c12';
    } else {
        strengthBar.className = 'strength-bar strength-strong';
        strengthText.textContent = 'Strong password!';
        strengthText.style.color = '#27ae60';
    }
    
    return strength;
}

// Utility function to show messages
function showMessage(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `<div class="message ${type}">${message}</div>`;
        
        // Clear message after 5 seconds
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }
}

// Clear all messages
function clearMessages() {
    const messageContainers = ['registration-messages', 'login-messages'];
    messageContainers.forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = '';
        }
    });
}

// Registration form validation and submission
function handleRegistration(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = Object.fromEntries(formData.entries());
    
    // Validation
    let errors = [];
    
    // Check required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'dateOfBirth', 'address', 'highSchool', 'graduationYear', 'username', 'password', 'confirmPassword'];
    requiredFields.forEach(field => {
        if (!userData[field] || userData[field].trim() === '') {
            errors.push(`${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required.`);
        }
    });
    
    // Check program preferences
    if (selectedPrograms.length === 0) {
        errors.push('Please select at least one program of interest.');
    }
    
    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (userData.email && !emailRegex.test(userData.email)) {
        errors.push('Please enter a valid email address.');
    }
    
    // Check password strength
    if (userData.password && checkPasswordStrength(userData.password) < 75) {
        errors.push('Password is too weak. Please strengthen your password.');
    }
    
    // Check password confirmation
    if (userData.password !== userData.confirmPassword) {
        errors.push('Passwords do not match.');
    }
    
    // Check username uniqueness
    if (registeredUsers.find(user => user.username === userData.username)) {
        errors.push('Username is already taken. Please choose another one.');
    }
    
    // Check email uniqueness
    if (registeredUsers.find(user => user.email === userData.email)) {
        errors.push('Email is already registered. Please use a different email address.');
    }
    
    // Check age (must be at least 16)
    if (userData.dateOfBirth) {
        const birthDate = new Date(userData.dateOfBirth);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < 16) {
            errors.push('You must be at least 16 years old to register.');
        }
    }
    
    // Show errors or process registration
    if (errors.length > 0) {
        showMessage('registration-messages', errors.join('<br>'), 'error');
        return;
    }
    
    // Add program preferences to user data
    userData.programPreferences = selectedPrograms.join(',');
    userData.registrationDate = new Date().toISOString();
    
    // Remove confirm password from stored data
    delete userData.confirmPassword;
    
    // Store user data
    registeredUsers.push(userData);
    
    // Show success message
    showMessage('registration-messages', 
        `Registration successful! Welcome to Meridian University, ${userData.firstName}! You can now login with your credentials.`, 
        'success'
    );
    
    // Reset form and clear selected programs
    e.target.reset();
    selectedPrograms = [];
    document.querySelectorAll('.program-chip.selected').forEach(chip => {
        chip.classList.remove('selected');
    });
    
    // Reset password strength indicator
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    if (strengthBar) strengthBar.style.width = '0%';
    if (strengthText) strengthText.textContent = 'Password strength will appear here';
    
    console.log('Registered users:', registeredUsers); // For debugging
}

// Login form validation and submission
function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = Object.fromEntries(formData.entries());
    
    // Validation
    let errors = [];
    
    if (!loginData.loginUsername || !loginData.loginPassword) {
        errors.push('Please enter both username and password.');
        showMessage('login-messages', errors.join('<br>'), 'error');
        return;
    }
    
    // Find user
    const user = registeredUsers.find(u => 
        u.username === loginData.loginUsername && 
        u.password === loginData.loginPassword
    );
    
    if (!user) {
        showMessage('login-messages', 'Invalid username or password. Please try again.', 'error');
        return;
    }
    
    // Successful login
    currentUser = user;
    showMessage('login-messages', 
        `Welcome back, ${user.firstName} ${user.lastName}! Login successful.`, 
        'success'
    );
    
    // Clear form
    e.target.reset();
    
    console.log('Current user:', currentUser); // For debugging
    
    // You could redirect to a dashboard or update the UI here
    setTimeout(() => {
        showPage('home');
        // Update navigation to show user is logged in
        updateNavForLoggedInUser();
    }, 2000);
}

// Update navigation for logged in user
function updateNavForLoggedInUser() {
    const nav = document.querySelector('nav ul');
    if (nav && currentUser) {
        // Add logout option
        const existingLogout = nav.querySelector('.logout-link');
        if (!existingLogout) {
            const logoutLi = document.createElement('li');
            logoutLi.innerHTML = `<a href="#" onclick="logout()" class="logout-link">Logout (${currentUser.firstName})</a>`;
            nav.appendChild(logoutLi);
        }
    }
}

// Logout function
function logout() {
    currentUser = null;
    
    // Remove logout link
    const logoutLink = document.querySelector('.logout-link');
    if (logoutLink) {
        logoutLink.parentElement.remove();
    }
    
    // Show logout message
    showMessage('login-messages', 'You have been successfully logged out.', 'success');
    
    // Redirect to login page
    setTimeout(() => {
        showPage('login');
    }, 1500);
}

// Utility function to format field names for error messages
function formatFieldName(fieldName) {
    return fieldName
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .replace(/([a-z])([A-Z])/g, '$1 $2');
}

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone number formatting (optional enhancement)
function formatPhoneNumber(phone) {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    
    return phone;
}

// Add phone formatting on input (optional)
document.addEventListener('DOMContentLoaded', function() {
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            this.value = formatPhoneNumber(this.value);
        });
    }
});

// Form field validation on blur (real-time validation)
document.addEventListener('DOMContentLoaded', function() {
    // Email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !isValidEmail(this.value)) {
                this.style.borderColor = '#e74c3c';
                showMessage('registration-messages', 'Please enter a valid email address.', 'error');
            } else {
                this.style.borderColor = '#27ae60';
            }
        });
    }
    
    // Username availability check
    const usernameInput = document.getElementById('username');
    if (usernameInput) {
        usernameInput.addEventListener('blur', function() {
            if (this.value) {
                const existingUser = registeredUsers.find(user => user.username === this.value);
                if (existingUser) {
                    this.style.borderColor = '#e74c3c';
                    showMessage('registration-messages', 'Username is already taken.', 'error');
                } else if (this.value.length >= 3) {
                    this.style.borderColor = '#27ae60';
                }
            }
        });
    }
    
    // Password confirmation validation
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const passwordInput = document.getElementById('password');
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            if (this.value && passwordInput.value) {
                if (this.value === passwordInput.value) {
                    this.style.borderColor = '#27ae60';
                } else {
                    this.style.borderColor = '#e74c3c';
                }
            }
        });
    }
});