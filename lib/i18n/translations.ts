export type Lang = "en" | "bn"

export const languages: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "bn", label: "BN", name: "বাংলা" },
]

export const defaultLang: Lang = "en"

const en = {
  nav: {
    home: "Home",
    findSpecialists: "Find Specialists",
    clinicsDepartments: "Clinics & Departments",
    howItWorks: "How It Works",
    aiHealthAssistant: "AI Health Assistant",
    login: "Login",
    register: "Register",
    toggleTheme: "Toggle theme",
    toggleMenu: "Toggle menu",
    language: "Language",
  },
  hero: {
    badge: "Your Health, Our Priority",
    title: "Find the Right Specialist,",
    titleHighlight: "Anytime.",
    subtitle:
      "Book verified doctors, explore clinics, and get the care you need — in-person or online.",
    searchPlaceholder: "Search by specialty or city...",
    searchButton: "Search",
  },
  login: {
    title: "Login",
    subtitle: "Access your Healora account",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "Your password",
    submit: "Login",
    loading: "Logging in...",
    or: "or",
    google: "Login with Google",
    noAccount: "Don't have an account?",
    register: "Register",
    fillRequired: "Please enter email and password.",
    passwordInvalid:
      "Password must be at least 6 characters and include at least 1 uppercase and 1 lowercase letter.",
    success: "Login form validated. (Auth backend not connected yet)",
    googleNotConfigured: "Google Login is not configured yet. (Auth backend required)",
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
  register: {
    title: "Create Account",
    subtitle: "Enter your details to join Healora",
    name: "Name",
    namePlaceholder: "Your full name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "At least 6 characters",
    passwordHint: "At least 6 characters, 1 uppercase and 1 lowercase.",
    role: "Select Role",
    rolePatient: "Patient",
    roleDoctor: "Doctor / Operator",
    profileImageUrl: "Profile Image URL",
    profileImagePlaceholder: "https://example.com/photo.jpg",
    submit: "Register",
    loading: "Registering...",
    hasAccount: "Already have an account?",
    login: "Login",
    fillRequired: "Please fill in all fields.",
    passwordInvalid:
      "Password must be at least 6 characters and include at least 1 uppercase and 1 lowercase letter.",
    success: "Registration form validated. (Auth backend not connected yet)",
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
}

const bn: typeof en = {
  nav: {
    home: "হোম",
    findSpecialists: "স্পেশালিস্ট খুঁজুন",
    clinicsDepartments: "ক্লিনিক ও বিভাগ",
    howItWorks: "কিভাবে কাজ করে",
    aiHealthAssistant: "AI হেলথ অ্যাসিস্ট্যান্ট",
    login: "লগইন",
    register: "রেজিস্টার",
    toggleTheme: "থিম পরিবর্তন",
    toggleMenu: "মেনু টগল",
    language: "ভাষা",
  },
  hero: {
    badge: "আপনার স্বাস্থ্য, আমাদের অগ্রাধিকার",
    title: "সঠিক স্পেশালিস্ট খুঁজুন,",
    titleHighlight: "যেকোনো সময়।",
    subtitle:
      "ভেরিফাইড ডাক্তার বুক করুন, ক্লিনিক দেখুন, এবং প্রয়োজনীয় চিকিৎসা নিন — সরাসরি বা অনলাইনে।",
    searchPlaceholder: "স্পেশালিটি বা শহর দিয়ে খুঁজুন...",
    searchButton: "খুঁজুন",
  },
  login: {
    title: "লগইন করুন",
    subtitle: "আপনার Healora অ্যাকাউন্টে প্রবেশ করুন",
    email: "ইমেইল",
    emailPlaceholder: "you@example.com",
    password: "পাসওয়ার্ড",
    passwordPlaceholder: "আপনার পাসওয়ার্ড",
    submit: "লগইন",
    loading: "লগইন হচ্ছে...",
    or: "অথবা",
    google: "Google দিয়ে লগইন করুন",
    noAccount: "অ্যাকাউন্ট নেই?",
    register: "রেজিস্টার",
    fillRequired: "ইমেইল এবং পাসওয়ার্ড দিন।",
    passwordInvalid:
      "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে এবং এতে কমপক্ষে ১টি uppercase ও ১টি lowercase অক্ষর থাকতে হবে।",
    success: "লগইন ফর্ম ভ্যালিড হয়েছে। (Auth backend এখনো সংযুক্ত নয়)",
    googleNotConfigured: "Google Login এখনো কনফিগার করা হয়নি। (Auth backend দরকার)",
    showPassword: "পাসওয়ার্ড দেখান",
    hidePassword: "পাসওয়ার্ড লুকান",
  },
  register: {
    title: "অ্যাকাউন্ট তৈরি করুন",
    subtitle: "Healora-তে যোগ দিতে আপনার তথ্য দিন",
    name: "নাম",
    namePlaceholder: "আপনার পুরো নাম",
    email: "ইমেইল",
    emailPlaceholder: "you@example.com",
    password: "পাসওয়ার্ড",
    passwordPlaceholder: "কমপক্ষে ৬ অক্ষর",
    passwordHint: "কমপক্ষে ৬ অক্ষর, ১টি uppercase ও ১টি lowercase।",
    role: "রোল নির্বাচন করুন",
    rolePatient: "Patient",
    roleDoctor: "Doctor / Operator",
    profileImageUrl: "প্রোফাইল ইমেজ URL",
    profileImagePlaceholder: "https://example.com/photo.jpg",
    submit: "রেজিস্টার",
    loading: "রেজিস্টার হচ্ছে...",
    hasAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    login: "লগইন",
    fillRequired: "সবগুলো ফিল্ড পূরণ করুন।",
    passwordInvalid:
      "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে এবং এতে কমপক্ষে ১টি uppercase ও ১টি lowercase অক্ষর থাকতে হবে।",
    success: "রেজিস্ট্রেশন ফর্ম ভ্যালিড হয়েছে। (Auth backend এখনো সংযুক্ত নয়)",
    showPassword: "পাসওয়ার্ড দেখান",
    hidePassword: "পাসওয়ার্ড লুকান",
  },
}

export const translations: Record<Lang, typeof en> = { en, bn }

export type Translations = typeof en
