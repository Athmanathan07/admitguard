import React, { useState, useEffect } from 'react';
import { Shield, HelpCircle, ArrowRight, Check, X, AlertTriangle, ChevronDown, ChevronUp, ClipboardList, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CourseRules {
  age: { min: number; max: number };
  graduationYear: { min: number; max: number };
  experience: { min: number; max: number | null };
  percentage: { min: number };
  cgpa: { min: number };
  screeningTest: { min: number; max: number };
}

const courseConfig = {
  "IIT Jodhpur MBA Tech": {
    displayName: "IIT Jodhpur MBA Tech",
    age: { min: 19, max: 40 },
    graduationYear: { min: 2010, max: 2025 },
    experience: { min: 0, max: null },
    percentage: { min: 55 },
    cgpa: { min: 5.79 },
    screeningTest: { min: 40, max: 100 },
    allowedQualifications: ["Graduate", "Post Graduate"],
    allowCGPA: true,
    gradYearLabel: "Graduation Year"
  },
  "IIT Roorkee GenAI for Engineers": {
    displayName: "IIT Roorkee GenAI for Engineers",
    age: { min: 17, max: 32 },
    graduationYear: { min: 2020, max: 2025 },
    experience: { min: 0, max: 5 },
    percentage: { min: 70 },
    cgpa: { min: 7.37 },
    screeningTest: { min: 60, max: 100 },
    allowedQualifications: [
      "Senior Secondary", "Graduate", "Post Graduate"
    ],
    allowCGPA: true,
    gradYearLabel: "Graduation Year"
  },
  "IIT Jodhpur PGD in DE": {
    displayName: "IIT Jodhpur PGD in DE",
    age: { min: 24, max: 38 },
    graduationYear: { min: 2010, max: 2022 },
    experience: { min: 3, max: 13 },
    percentage: { min: 70 },
    cgpa: { min: 7.37 },
    screeningTest: { min: 65, max: 100 },
    allowedQualifications: ["Graduate", "Post Graduate"],
    allowCGPA: true,
    gradYearLabel: "Graduation Year"
  }
};

const sheetsConfig = {
  webhookUrl: 'https://script.google.com/macros/s/AKfycbzE7KSid3mkZZsRLWb1OZmU2385Tg0BrJ-jXEnAKUpaC02C1K7Ti4Zxnf-eBWXFnuA5/exec',
  enabled: true
};

interface AuditLogEntry {
  submissionId: string;
  timestamp: string;
  candidateName: string;
  email: string;
  phone: string;
  qualification: string;
  interviewStatus: string;
  aadhaar: string;
  offerLetter: string;
  age: number;
  graduationYear: number;
  yearsOfExperience: number;
  scoreMode: 'percentage' | 'cgpa';
  scoreValue: number;
  screeningScore: number;
  course: string;
  exceptionsUsed: { field: string; rationale: string }[];
  exceptionCount: number;
  flaggedForReview: boolean;
  status: 'submitted' | 'flagged';
}

function getActiveRules(selectedCourse: string | null) {
  if (!selectedCourse || !courseConfig[selectedCourse as keyof typeof courseConfig]) {
    return {
      age:            { min: 18, max: 35, label: "Candidate Age" },
      graduationYear: { min: 2015, max: 2025, label: "Graduation Year" },
      experience:     { min: 0, max: null, label: "Experience" },
      percentage:     { min: 60, label: "Percentage" },
      cgpa:           { min: 6.0, label: "CGPA" },
      screeningTest:  { min: 40, max: 100, label: "Screening Test Score" },
      maxExceptionsBeforeFlag: 2,
      minRationaleLength: 30,
      exceptionKeywords: [
        "approved by", "special case",
        "documentation pending", "waiver granted"
      ]
    };
  }
  const c = courseConfig[selectedCourse as keyof typeof courseConfig];
  return {
    age:            { ...c.age, label: "Candidate Age" },
    graduationYear: { ...c.graduationYear, label: "Graduation Year" },
    experience:     { ...c.experience, label: "Experience" },
    percentage:     { ...c.percentage, label: "Percentage" },
    cgpa:           { ...c.cgpa, label: "CGPA" },
    screeningTest:  { ...c.screeningTest, label: "Screening Test Score" },
    maxExceptionsBeforeFlag: 2,
    minRationaleLength: 30,
    exceptionKeywords: [
      "approved by", "special case",
      "documentation pending", "waiver granted"
    ]
  };
}

async function syncToSheets(entry: AuditLogEntry) {
  if (!sheetsConfig.enabled || !sheetsConfig.webhookUrl) return;
  try {
    await fetch(sheetsConfig.webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    console.log('Synced to Sheets:', entry.submissionId);
  } catch (err) {
    console.warn('Sheets sync failed silently:', err);
  }
}

export default function App() {
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    qualification: '',
    interviewStatus: '',
    aadhaar: '',
    offerIssued: '',
    age: '',
    gradYear: '',
    score: '',
    screeningScore: '',
    yearsOfExperience: '',
  });

  const activeRules = getActiveRules(selectedCourse);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [rationales, setRationales] = useState<Record<string, string>>({});
  const [scoreMode, setScoreMode] = useState<'%' | 'CGPA'>('%');
  const [progress, setProgress] = useState(0);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [toast, setToast] = useState<{ id: string; type: 'success' | 'flagged'; message: string; exiting?: boolean } | null>(null);

  // Load audit logs on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('ag_audit_log');
    if (savedLogs) {
      try {
        setAuditLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("Failed to parse audit logs", e);
      }
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowHelpModal(false);
        setShowDemoMenu(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Validation Rules
  const validateField = (name: string, value: string) => {
    let error = '';
    switch (name) {
      case 'fullName':
        if (value.length < 2 || !/^[a-zA-Z\s]+$/.test(value)) {
          error = "Name must be at least 2 characters with letters only.";
        }
        break;
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const submittedEmails = JSON.parse(localStorage.getItem('ag_submitted_emails') || '[]');
        if (!emailRegex.test(value)) {
          error = "Enter a valid email.";
        } else if (submittedEmails.includes(value)) {
          error = "This candidate was already submitted. Check the audit log.";
        }
        break;
      }
      case 'phone':
        if (!/^[6-9]\d{9}$/.test(value)) {
          error = "Phone must be 10 digits starting with 6–9.";
        }
        break;
      case 'qualification':
        if (value === '') {
          error = "Please select a qualification.";
        }
        break;
      case 'aadhaar':
        if (!/^\d{12}$/.test(value)) {
          error = "Aadhaar must be exactly 12 digits.";
        }
        break;
      case 'gradYear':
        if (value !== '' && value.length !== 4) {
          error = "Graduation Year must be exactly 4 digits.";
        }
        break;
      case 'age':
        if (value !== '') {
          const ageNum = Number(value);
          if (!/^\d+$/.test(value) || ageNum <= 0) {
            error = "Age must be a positive integer.";
          }
        }
        break;
      case 'score':
        if (value !== '') {
          const scoreNum = Number(value);
          if (isNaN(scoreNum)) {
            error = "Enter a valid number.";
          } else if (scoreNum < 0) {
            error = "Score must be a positive value.";
          } else if (scoreMode === '%' && scoreNum > 100) {
            error = "Percentage must be between 0 and 100.";
          } else if (scoreMode === 'CGPA' && scoreNum > 10) {
            error = "CGPA must be between 0 and 10.";
          }
        }
        break;
      case 'screeningScore':
        if (value !== '') {
          const screeningNum = Number(value);
          if (isNaN(screeningNum)) {
            error = "Enter a valid number.";
          } else if (screeningNum < 0) {
            error = "Score must be a positive value.";
          } else if (screeningNum > 100) {
            error = "Screening Test Score cannot exceed 100.";
          }
        }
        break;
      case 'yearsOfExperience':
        if (value !== '') {
          const expNum = Number(value);
          if (!/^\d+$/.test(value)) {
            error = "Experience must be a positive integer.";
          } else if (expNum < 0) {
            error = "Experience cannot be negative.";
          }
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const course = e.target.value;
    setSelectedCourse(course);
    
    // Reset validation state for soft fields
    const softFields = ['age', 'gradYear', 'yearsOfExperience', 'score', 'screeningScore'];
    setErrors(prev => {
      const newErrors = { ...prev };
      softFields.forEach(f => delete newErrors[f]);
      return newErrors;
    });
    setWarnings(prev => {
      const newWarnings = { ...prev };
      softFields.forEach(f => delete newWarnings[f]);
      return newWarnings;
    });
    setOverrides(prev => {
      const newOverrides = { ...prev };
      softFields.forEach(f => delete newOverrides[f]);
      return newOverrides;
    });
    setRationales(prev => {
      const newRationales = { ...prev };
      softFields.forEach(f => delete newRationales[f]);
      return newRationales;
    });

    // Filtering qualification if needed
    if (course && courseConfig[course as keyof typeof courseConfig]) {
      const c = courseConfig[course as keyof typeof courseConfig];
      if (formData.qualification && !c.allowedQualifications.includes(formData.qualification)) {
        setFormData(prev => ({ ...prev, qualification: '' }));
        setErrors(prev => ({ ...prev, qualification: 'Your qualification is not eligible for this course. Please reselect.' }));
      }
    }

    // Trigger re-validation for touched soft fields immediately
    softFields.forEach(field => {
      if (touched[field]) {
        const value = formData[field as keyof typeof formData];
        const error = validateField(field, value);
        // Note: activeRules might not be updated yet due to closure, but getActiveRules(course) is what we need
        const rules = getActiveRules(course);
        const warning = validateSoftRuleWithSpecificRules(field, value, rules, course);
        setErrors(prev => ({ ...prev, [field]: error }));
        setWarnings(prev => ({ ...prev, [field]: warning }));
      }
    });
  };

  const validateSoftRuleWithSpecificRules = (name: string, value: string, rules: CourseRules, courseName: string | null) => {
    let warning = '';
    const numValue = Number(value);
    const course = courseName || 'selected course';
    
    switch (name) {
      case 'age':
        if (value !== '' && (numValue < rules.age.min || numValue > rules.age.max)) {
          warning = `Age ${numValue} is outside the eligible range for ${course} (${rules.age.min}–${rules.age.max} years)`;
        }
        break;
      case 'gradYear':
        if (value !== '' && (numValue < rules.graduationYear.min || numValue > rules.graduationYear.max)) {
          warning = `Graduation year ${numValue} is outside the eligible range for ${course} (${rules.graduationYear.min}–${rules.graduationYear.max})`;
        }
        break;
      case 'yearsOfExperience':
        if (value !== '') {
          if (rules.experience.max !== null) {
            if (numValue < rules.experience.min || numValue > rules.experience.max) {
              warning = `Experience must be between ${rules.experience.min} and ${rules.experience.max} years for ${course}`;
            }
          } else {
            if (numValue < rules.experience.min) {
              warning = `Experience must be 0 or a positive integer for ${course}`;
            }
          }
        }
        break;
      case 'score':
        if (value !== '') {
          if (scoreMode === '%' && numValue < rules.percentage.min) {
            warning = `Minimum ${rules.percentage.min}% required for ${course} (your score: ${numValue}%)`;
          } else if (scoreMode === 'CGPA' && numValue < rules.cgpa.min) {
            warning = `Minimum ${rules.cgpa.min} CGPA required for ${course} (your score: ${numValue})`;
          }
        }
        break;
      case 'screeningScore':
        if (value !== '' && numValue < rules.screeningTest.min) {
          warning = `Minimum ${rules.screeningTest.min}/100 required for ${course} (your score: ${numValue})`;
        }
        break;
      default:
        break;
    }
    return warning;
  };

  const validateSoftRule = (name: string, value: string) => {
    return validateSoftRuleWithSpecificRules(name, value, activeRules, selectedCourse);
  };

  const validateRationale = (text: string) => {
    const hasKeyword = activeRules.exceptionKeywords.some(k => text.toLowerCase().includes(k));
    return text.length >= activeRules.minRationaleLength && hasKeyword;
  };

  const getValidExceptionsCount = () => {
    return Object.keys(overrides).filter(key => {
      const warning = validateSoftRule(key, formData[key as keyof typeof formData]);
      return overrides[key] && warning && validateRationale(rationales[key] || '');
    }).length;
  };

  // Calculate progress based on filled fields
  useEffect(() => {
    const totalFields = Object.keys(formData).length;
    const filledFields = Object.values(formData).filter(val => val !== '').length;
    const percentage = Math.round((filledFields / totalFields) * 100);
    setProgress(percentage);
  }, [formData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name } = e.target;
    let { value } = e.target;
    
    // Numeric only restriction for Phone, Aadhaar, Age, and Grad Year
    if (name === 'phone') {
      value = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'aadhaar') {
      value = value.replace(/\D/g, '').slice(0, 12);
    } else if (name === 'age') {
      value = value.replace(/\D/g, '');
    } else if (name === 'gradYear') {
      value = value.replace(/\D/g, '').slice(0, 4);
    } else if (name === 'yearsOfExperience') {
      value = value.replace(/\D/g, '');
    } else if (name === 'score' || name === 'screeningScore') {
      // Allow only digits and one decimal point
      value = value.replace(/[^0-9.]/g, '');
      const parts = value.split('.');
      if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
      }
    }

    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Interview Status Logic: If status is not 'Cleared', reset offerIssued to 'No'
      if (name === 'interviewStatus' && value !== 'Cleared' && value !== '') {
        newData.offerIssued = 'No';
      }
      
      // Reactive Link: If Offer Letter is set to 'Yes' but Status is not 'Cleared', reset it
      if (name === 'offerIssued' && value === 'Yes' && newData.interviewStatus !== 'Cleared') {
        newData.offerIssued = 'No';
      }

      // Qualification Logic: If 'Senior Secondary' is selected, set yearsOfExperience to '0' and force percentage mode
      if (name === 'qualification' && value === 'Senior Secondary') {
        newData.yearsOfExperience = '0';
        if (scoreMode !== '%') {
          handleScoreModeToggle('%');
        }
      }
      
      return newData;
    });

    // Real-time validation update if already touched
    if (touched[name]) {
      const error = validateField(name, value);
      const warning = validateSoftRule(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
      setWarnings(prev => ({ ...prev, [name]: warning }));
    }

    // Special case: if we updated yearsOfExperience automatically, we should also update its validation state
    if (name === 'qualification' && value === 'Senior Secondary') {
      const expError = validateField('yearsOfExperience', '0');
      const expWarning = validateSoftRule('yearsOfExperience', '0');
      setErrors(prev => ({ ...prev, yearsOfExperience: expError }));
      setWarnings(prev => ({ ...prev, yearsOfExperience: expWarning }));
      setTouched(prev => ({ ...prev, yearsOfExperience: true }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    const warning = validateSoftRule(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
    setWarnings(prev => ({ ...prev, [name]: warning }));
  };

  const isFormValid = () => {
    if (!selectedCourse) return false;
    const requiredFields = ['fullName', 'email', 'phone', 'qualification', 'aadhaar'];
    const softFields = ['age', 'gradYear', 'score', 'screeningScore', 'yearsOfExperience'];
    
    const hasStrictErrors = Object.keys(formData).some(field => validateField(field, formData[field as keyof typeof formData]) !== '');
    const allRequiredFilled = requiredFields.every(field => formData[field as keyof typeof formData] !== '');
    
    const hasUnresolvedSoftRules = softFields.some(field => {
      const warning = validateSoftRule(field, formData[field as keyof typeof formData]);
      const isOverridden = overrides[field] && validateRationale(rationales[field] || '');
      return warning && !isOverridden;
    });

    const isRejected = formData.interviewStatus === 'Rejected';
    return allRequiredFilled && !hasStrictErrors && !hasUnresolvedSoftRules && !isRejected;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) {
      setErrors(prev => ({ ...prev, course: "Please select a course before submitting." }));
      return;
    }
    if (!isFormValid()) return;

    const submissionId = `AG-${Date.now()}`;
    const isFlagged = getValidExceptionsCount() > activeRules.maxExceptionsBeforeFlag;
    
    const exceptionsUsed = Object.keys(overrides)
      .filter(key => overrides[key] && validateSoftRule(key, formData[key as keyof typeof formData]))
      .map(key => ({
        field: key,
        rationale: rationales[key] || ''
      }));

    const newEntry: AuditLogEntry = {
      submissionId,
      timestamp: new Date().toISOString(),
      candidateName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      qualification: formData.qualification,
      interviewStatus: formData.interviewStatus,
      aadhaar: formData.aadhaar,
      offerLetter: formData.offerIssued,
      age: Number(formData.age),
      graduationYear: Number(formData.gradYear),
      yearsOfExperience: Number(formData.yearsOfExperience),
      scoreMode: scoreMode === '%' ? 'percentage' : 'cgpa',
      scoreValue: Number(formData.score),
      screeningScore: Number(formData.screeningScore),
      course: selectedCourse,
      exceptionsUsed,
      exceptionCount: exceptionsUsed.length,
      flaggedForReview: isFlagged,
      status: isFlagged ? 'flagged' : 'submitted'
    };

    // Save to localStorage
    const updatedLogs = [newEntry, ...auditLogs];
    localStorage.setItem('ag_audit_log', JSON.stringify(updatedLogs));
    setAuditLogs(updatedLogs);
    
    // Sync to Sheets
    syncToSheets(newEntry);

    // Update submitted emails for validation
    const submittedEmails = JSON.parse(localStorage.getItem('ag_submitted_emails') || '[]');
    localStorage.setItem('ag_submitted_emails', JSON.stringify([...submittedEmails, formData.email]));

    // Show Toast
    setToast({
      id: submissionId,
      type: isFlagged ? 'flagged' : 'success',
      message: isFlagged ? `⚠ Flagged & Synced — ${submissionId}` : `✓ Submitted & Synced — ${submissionId}`
    });

    // Auto-dismiss toast
    setTimeout(() => {
      setToast(prev => prev ? { ...prev, exiting: true } : null);
      setTimeout(() => setToast(null), 300);
    }, isFlagged ? 5000 : 4000);

    // Reset Form
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      qualification: '',
      interviewStatus: '',
      aadhaar: '',
      offerIssued: '',
      age: '',
      gradYear: '',
      score: '',
      screeningScore: '',
      yearsOfExperience: '',
    });
    setErrors({});
    setWarnings({});
    setTouched({});
    setOverrides({});
    setRationales({});
  };

  const clearLogs = () => {
    localStorage.removeItem('ag_audit_log');
    localStorage.removeItem('ag_submitted_emails');
    setAuditLogs([]);
    setConfirmClear(false);
  };

  const loadDemoScenario = (scenario: 'clean' | 'exception' | 'flagged') => {
    let course = "IIT Jodhpur MBA Tech";
    const baseData = {
      fullName: 'Aditya Kumar',
      email: `aditya.${Date.now()}@example.com`,
      phone: '9876543210',
      qualification: 'Graduate',
      interviewStatus: 'Cleared',
      aadhaar: '123456789012',
      offerIssued: 'Yes',
      age: '28',
      gradYear: '2020',
      score: '72',
      screeningScore: '65',
      yearsOfExperience: '2',
    };

    const finalData = { ...baseData };
    let finalOverrides = {};
    let finalRationales = {};

    if (scenario === 'exception') {
      course = "IIT Roorkee GenAI for Engineers";
      finalData.age = '35'; // Soft rule violation (max 32)
      finalData.score = '75';
      finalData.gradYear = '2022';
      finalOverrides = { age: true };
      finalRationales = { age: "approved by senior operations manager, special case review pending" };
    } else if (scenario === 'flagged') {
      course = "IIT Jodhpur PGD in DE";
      finalData.age = '42'; // Violation 1 (max 38)
      finalData.gradYear = '2008'; // Violation 2 (min 2010)
      finalData.screeningScore = '55'; // Violation 3 (min 65)
      finalOverrides = { age: true, gradYear: true, screeningScore: true };
      finalRationales = { 
        age: "Waiver granted due to exceptional domain expertise and approved by HR.",
        gradYear: "Special case: Candidate was on sabbatical, documentation pending for review.",
        screeningScore: "Approved by technical lead based on strong portfolio performance."
      };
    }

    setSelectedCourse(course);
    setFormData(finalData);
    setOverrides(finalOverrides);
    setRationales(finalRationales);
    setTouched(Object.keys(finalData).reduce((acc, key) => ({ ...acc, [key]: true }), { course: true }));
    setErrors({});
    setWarnings({});
    setShowDemoMenu(false);
    
    // Trigger dynamic side effects (like qualification filtering and mode toggle)
    // We can simulate handleCourseChange effects here
    const rules = getActiveRules(course);
    ['age', 'gradYear', 'yearsOfExperience', 'score', 'screeningScore'].forEach(field => {
      const warning = validateSoftRuleWithSpecificRules(field, finalData[field as keyof typeof finalData], rules, course);
      setWarnings(prev => ({ ...prev, [field]: warning }));
    });
  };

  const handleScoreModeToggle = (mode: '%' | 'CGPA') => {
    if (mode === scoreMode) return;
    setScoreMode(mode);
    setFormData(prev => ({ ...prev, score: '' }));
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.score;
      return newErrors;
    });
    setWarnings(prev => {
      const newWarnings = { ...prev };
      delete newWarnings.score;
      return newWarnings;
    });
    setTouched(prev => {
      const newTouched = { ...prev };
      delete newTouched.score;
      return newTouched;
    });
  };
  const getFieldStatus = (name: string) => {
    if (!touched[name]) return null;
    const error = validateField(name, formData[name as keyof typeof formData]);
    if (error) return 'invalid';
    const warning = validateSoftRule(name, formData[name as keyof typeof formData]);
    if (warning && !overrides[name]) return 'warning';
    return 'valid';
  };

  const renderExceptionOverride = (fieldName: string) => {
    const warning = validateSoftRule(fieldName, formData[fieldName as keyof typeof formData]);
    if (!warning) return null;

    const isOverridden = overrides[fieldName];
    const rationale = rationales[fieldName] || '';
    const isRationaleValid = validateRationale(rationale);

    if (isOverridden && isRationaleValid) {
      return (
        <div className="exception-badge" key={`approved-${fieldName}`}>
          <Check size={14} /> Exception Approved
        </div>
      );
    }

    return (
      <div className="override-container" key={`override-${fieldName}`}>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={!!isOverridden}
            onChange={(e) => setOverrides(prev => ({ ...prev, [fieldName]: e.target.checked }))}
            className="w-4 h-4 accent-amber-500"
          />
          <span className="text-[13px] font-medium text-amber-500 flex items-center gap-1">
            ⚡ Request Exception Override
          </span>
        </label>

        {isOverridden && (
          <div className="mt-3 space-y-2 animate-entrance">
            <textarea 
              placeholder={`Provide authorization rationale (min. ${activeRules.minRationaleLength} characters)...`}
              className="input-field min-h-[80px] text-[13px]"
              value={rationale}
              onChange={(e) => setRationales(prev => ({ ...prev, [fieldName]: e.target.value }))}
            />
            <div className="flex justify-between items-center">
              <span className={`text-[11px] ${rationale.length >= activeRules.minRationaleLength ? 'text-amber-500' : 'text-text-secondary'}`}>
                {rationale.length} / {activeRules.minRationaleLength} minimum
              </span>
              {rationale.length > 0 && !isRationaleValid && (
                <span className="text-[12px] text-error">
                  Rationale must be ≥{activeRules.minRationaleLength} characters and include an approval keyword.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const InfoTooltip = ({ content }: { content: string }) => (
    <div className="group relative inline-block ml-1 align-middle">
      <span className="text-teal-500 cursor-help text-[10px] bg-teal-500/10 border border-teal-500/20 rounded-full w-4 h-4 flex items-center justify-center">ℹ</span>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-[#0B3D3D]/95 border border-teal-500/30 rounded-lg text-white text-[12px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 backdrop-blur-md shadow-xl pointer-events-none">
        Current threshold: {content}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-20">
      {/* Header Bar */}
      <header className="fixed top-0 left-0 w-full h-16 bg-[#0B3D3D]/95 backdrop-blur-xl border-b border-white/10 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Shield className="text-white" size={24} />
          <div className="flex items-baseline gap-2">
            <a href="/" className="text-2xl font-bold tracking-tight">AdmitGuard</a>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              Compliance System
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 relative">
          <div className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all duration-300 ${getValidExceptionsCount() > activeRules.maxExceptionsBeforeFlag ? 'bg-amber-500/20 text-amber-500 pulse-amber' : 'bg-teal-500/20 text-teal-500'}`}>
            Exceptions: {getValidExceptionsCount()}
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="px-4 py-1.5 rounded-full border border-white/20 text-white/50 text-xs font-medium hover:bg-white/5 transition-colors"
            >
              (Demo)
            </button>
            {showDemoMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDemoMenu(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-[#0B3D3D]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-20 overflow-hidden animate-entrance">
                  <div className="p-2 border-b border-white/5 text-[10px] font-bold uppercase tracking-widest text-white/40 px-3 py-2">
                    Load Scenario
                  </div>
                  <button onClick={() => loadDemoScenario('clean')} className="w-full text-left px-4 py-2.5 text-xs text-white hover:bg-white/5 transition-colors flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-success" /> Clean Candidate
                  </button>
                  <button onClick={() => loadDemoScenario('exception')} className="w-full text-left px-4 py-2.5 text-xs text-white hover:bg-white/5 transition-colors flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Exception Candidate
                  </button>
                  <button onClick={() => loadDemoScenario('flagged')} className="w-full text-left px-4 py-2.5 text-xs text-white hover:bg-white/5 transition-colors flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-error" /> Flagged Candidate
                  </button>
                </div>
              </>
            )}
          </div>
          <button 
            onClick={() => setShowHelpModal(true)}
            className="w-8 h-8 rounded-full border border-amber-500/40 flex items-center justify-center text-amber-500 hover:bg-amber-500/10 transition-colors"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </header>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelpModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-[8px]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-[560px] bg-[#0B3D3D]/95 backdrop-blur-[24px] border border-white/12 rounded-[20px] p-8 shadow-2xl z-10 overflow-hidden"
            >
              <button 
                onClick={() => setShowHelpModal(false)}
                className="absolute top-6 right-6 text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-1 font-bold text-sm"
              >
                <X size={18} /> Close
              </button>

              <h2 className="text-[20px] font-bold text-white mb-8 flex items-center gap-2">
                <Shield size={20} className="text-white" /> How AdmitGuard Works
              </h2>

              <div className="space-y-8">
                {/* Section 1: Strict Rules */}
                <section>
                  <h3 className="text-[12px] font-bold uppercase tracking-widest text-error mb-3 flex items-center gap-2">
                    🔒 Strict Rules
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {['Name', 'Email', 'Phone', 'Qualification', 'Aadhaar', 'Interview Status', 'Offer Letter'].map(rule => (
                      <span key={rule} className="px-2.5 py-1 bg-error/10 border border-error/20 rounded-full text-[10px] font-bold text-error uppercase tracking-wider">
                        {rule}
                      </span>
                    ))}
                  </div>
                </section>

                {/* Section 2: Soft Rules */}
                <section>
                  <h3 className="text-[12px] font-bold uppercase tracking-widest text-amber-500 mb-3 flex items-center gap-2">
                    ⚡ Soft Rules {selectedCourse ? `(${selectedCourse})` : ''}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      `Age (${activeRules.age.min}–${activeRules.age.max})`, 
                      `Graduation Year (${activeRules.graduationYear.min}–${activeRules.graduationYear.max})`, 
                      `Score (≥${activeRules.percentage.min}% or ≥${activeRules.cgpa.min} CGPA)`, 
                      `Screening Test (≥${activeRules.screeningTest.min})`
                    ].map(rule => (
                      <span key={rule} className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] font-bold text-amber-500 uppercase tracking-wider">
                        {rule}
                      </span>
                    ))}
                  </div>
                </section>

                {/* Section 3: Exception Process */}
                <section>
                  <h3 className="text-[12px] font-bold uppercase tracking-widest text-text-secondary mb-3">
                    Exception Process
                  </h3>
                  <ol className="space-y-2 text-[13px] text-white/80">
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">1</span>
                      <span>Soft rule fails → amber warning appears</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">2</span>
                      <span>Toggle "Request Exception Override" checkbox</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">3</span>
                      <span>Write rationale with approval keyword (≥30 chars)</span>
                    </li>
                  </ol>
                </section>

                {/* Section 4: Footer Info */}
                <section className="pt-4 border-t border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-[12px] text-text-secondary">
                    <ClipboardList size={14} />
                    <span>Audit Log — All submissions saved in browser localStorage</span>
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Flagged Banner */}
      {getValidExceptionsCount() > activeRules.maxExceptionsBeforeFlag && (
        <div className="fixed top-16 left-0 w-full z-40">
          <div className="banner-flagged">
            <AlertTriangle size={18} />
            <span>{activeRules.maxExceptionsBeforeFlag}+ Exceptions — This submission will be FLAGGED for manager review</span>
          </div>
        </div>
      )}

      {/* Rejected Banner */}
      {formData.interviewStatus === 'Rejected' && (
        <div className={`fixed left-0 w-full z-40 ${getValidExceptionsCount() > 2 ? 'top-[112px]' : 'top-16'}`}>
          <div className="banner-rejected">
            <span>🚫 Submission Blocked — Candidate rejected at interview stage</span>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <main className={`max-w-[860px] mx-auto px-6 transition-all duration-300 ${
        formData.interviewStatus === 'Rejected' && getValidExceptionsCount() > 2 ? 'pt-[200px]' : 
        formData.interviewStatus === 'Rejected' || getValidExceptionsCount() > 2 ? 'pt-[150px]' : 'pt-[100px]'
      }`}>
        {/* Hero Section */}
        <div className="mb-8">
          <h1 className="text-[28px] font-bold mb-1">Candidate Admission Entry</h1>
          <p className="text-[14px] text-text-secondary">
            Complete all fields. Strict rules cannot be overridden.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-end mb-2">
            <span className="text-[12px] text-text-secondary font-medium">
              Form Completion — {progress}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-teal-highlight transition-all duration-400 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="glass-card p-8 animate-entrance">
          <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
            
            {/* SELECT COURSE */}
            <section>
              <div className="section-divider">
                <span className="section-divider-label">SELECT COURSE</span>
                <div className="section-divider-line border-amber-500/30" />
              </div>
              <div className="relative">
                <label className="field-label text-teal-500 uppercase">Course</label>
                <select 
                  className={`input-field ${!selectedCourse && touched.course ? 'invalid' : ''}`}
                  value={selectedCourse || ''}
                  onChange={handleCourseChange}
                  onBlur={() => setTouched(prev => ({ ...prev, course: true }))}
                >
                  <option value="" disabled>Select a Course</option>
                  {Object.keys(courseConfig).map(course => (
                    <option key={course} value={course}>{course}</option>
                  ))}
                </select>
                {touched.course && !selectedCourse && (
                  <div className="error-message visible">
                    <AlertTriangle size={12} /> Please select a course.
                  </div>
                )}
                
                {selectedCourse && courseConfig[selectedCourse as keyof typeof courseConfig] && (
                  <div className="mt-3 p-4 bg-amber-500/[0.08] border border-amber-500/20 rounded-xl animate-entrance">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px]">
                      <div className="flex flex-col">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Age</span>
                        <span className="text-white font-medium">{courseConfig[selectedCourse as keyof typeof courseConfig].age.min}–{courseConfig[selectedCourse as keyof typeof courseConfig].age.max} yrs</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Grad Year</span>
                        <span className="text-white font-medium">{courseConfig[selectedCourse as keyof typeof courseConfig].graduationYear.min}–{courseConfig[selectedCourse as keyof typeof courseConfig].graduationYear.max}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Experience</span>
                        <span className="text-white font-medium">
                          {courseConfig[selectedCourse as keyof typeof courseConfig].experience.min}–{courseConfig[selectedCourse as keyof typeof courseConfig].experience.max || 'Any'} yrs
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Min Score</span>
                        <span className="text-white font-medium">{courseConfig[selectedCourse as keyof typeof courseConfig].percentage.min}%</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Screening</span>
                        <span className="text-white font-medium">{courseConfig[selectedCourse as keyof typeof courseConfig].screeningTest.min}/100</span>
                      </div>
                      <div className="flex flex-col col-span-2 sm:col-span-1">
                        <span className="text-amber-500/60 uppercase font-bold tracking-wider mb-1">Qualifications</span>
                        <span className="text-white font-medium truncate" title={courseConfig[selectedCourse as keyof typeof courseConfig].allowedQualifications.join(', ')}>
                          {courseConfig[selectedCourse as keyof typeof courseConfig].allowedQualifications.join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className={`relative transition-all duration-300 ${!selectedCourse ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
              {!selectedCourse && (
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                  <div className="bg-[#0B3D3D]/80 backdrop-blur-sm border border-white/10 px-6 py-3 rounded-full shadow-2xl animate-pulse">
                    <span className="text-white font-bold text-sm">👆 Select a course above to begin</span>
                  </div>
                </div>
              )}
              
              <div className="space-y-8">
                {/* Personal Information */}
                <section>
                  <div className="section-divider">
                    <span className="section-divider-label">Personal Information</span>
                    <div className="section-divider-line" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="field-label">Full Name</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="fullName"
                          placeholder="e.g. Priya Sharma" 
                          className={`input-field ${getFieldStatus('fullName') === 'invalid' ? 'invalid' : getFieldStatus('fullName') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.fullName}
                        />
                        {getFieldStatus('fullName') && (
                          <div className="status-icon">
                            {getFieldStatus('fullName') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.fullName ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.fullName}
                      </div>
                    </div>
                    <div className="relative">
                      <label className="field-label">Email Address</label>
                      <div className="relative">
                        <input 
                          type="email" 
                          name="email"
                          placeholder="e.g. priya@example.com" 
                          className={`input-field ${getFieldStatus('email') === 'invalid' ? 'invalid' : getFieldStatus('email') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.email}
                        />
                        {getFieldStatus('email') && (
                          <div className="status-icon">
                            {getFieldStatus('email') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.email ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.email}
                      </div>
                    </div>
                    <div className="relative">
                      <label className="field-label">Phone Number</label>
                      <div className="relative">
                        <input 
                          type="tel" 
                          name="phone"
                          placeholder="10-digit mobile number" 
                          className={`input-field ${getFieldStatus('phone') === 'invalid' ? 'invalid' : getFieldStatus('phone') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.phone}
                        />
                        {getFieldStatus('phone') && (
                          <div className="status-icon">
                            {getFieldStatus('phone') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.phone ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.phone}
                      </div>
                    </div>
                    <div className="relative">
                      <label className="field-label">Age <InfoTooltip content={`${activeRules.age.min}–${activeRules.age.max} years`} /></label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="age"
                          placeholder="e.g. 24" 
                          className={`input-field ${getFieldStatus('age') === 'invalid' ? 'invalid' : getFieldStatus('age') === 'warning' ? 'warning' : getFieldStatus('age') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.age}
                        />
                        {getFieldStatus('age') && (
                          <div className="status-icon">
                            {getFieldStatus('age') === 'valid' ? <Check size={16} className="text-success" /> : getFieldStatus('age') === 'warning' ? <AlertTriangle size={16} className="text-amber-500" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.age ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.age}
                      </div>
                      <div className={`warning-message ${warnings.age && !overrides.age ? 'visible' : ''}`}>
                        <span className="flex items-center gap-1">⚡ {warnings.age}</span>
                      </div>
                      {renderExceptionOverride("age")}
                    </div>
                    <div className="sm:col-span-2 relative">
                      <label className="field-label">Aadhaar Number</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="aadhaar"
                          placeholder="12-digit Aadhaar" 
                          className={`input-field ${getFieldStatus('aadhaar') === 'invalid' ? 'invalid' : getFieldStatus('aadhaar') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.aadhaar}
                        />
                        {getFieldStatus('aadhaar') && (
                          <div className="status-icon">
                            {getFieldStatus('aadhaar') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.aadhaar ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.aadhaar}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Academic Profile */}
                <section>
                  <div className="section-divider">
                    <span className="section-divider-label">Academic Profile</span>
                    <div className="section-divider-line" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="field-label">Highest Qualification</label>
                      <div className="relative">
                        <select 
                          name="qualification"
                          className={`input-field ${getFieldStatus('qualification') === 'invalid' ? 'invalid' : getFieldStatus('qualification') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.qualification}
                        >
                          <option value="">Select Qualification</option>
                          {selectedCourse && courseConfig[selectedCourse as keyof typeof courseConfig].allowedQualifications.includes("Senior Secondary") && (
                            <option value="Senior Secondary">Senior Secondary</option>
                          )}
                          <option value="Graduate" disabled={!!(selectedCourse && !courseConfig[selectedCourse as keyof typeof courseConfig].allowedQualifications.includes("Graduate"))}>Graduate</option>
                          <option value="Post Graduate" disabled={!!(selectedCourse && !courseConfig[selectedCourse as keyof typeof courseConfig].allowedQualifications.includes("Post Graduate"))}>Post Graduate</option>
                        </select>
                        {getFieldStatus('qualification') && (
                          <div className="status-icon">
                            {getFieldStatus('qualification') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.qualification ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.qualification}
                      </div>
                    </div>
                    <div className="relative">
                      <label className="field-label">
                        {formData.qualification === 'Senior Secondary' ? 'Year of Passing' : 'Graduation Year'} 
                        <InfoTooltip content={`${activeRules.graduationYear.min}–${activeRules.graduationYear.max}`} />
                      </label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="gradYear"
                          placeholder="e.g. 2021" 
                          className={`input-field ${getFieldStatus('gradYear') === 'invalid' ? 'invalid' : getFieldStatus('gradYear') === 'warning' ? 'warning' : getFieldStatus('gradYear') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.gradYear}
                        />
                        {getFieldStatus('gradYear') && (
                          <div className="status-icon">
                            {getFieldStatus('gradYear') === 'valid' ? <Check size={16} className="text-success" /> : getFieldStatus('gradYear') === 'warning' ? <AlertTriangle size={16} className="text-amber-500" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`warning-message ${warnings.gradYear && !overrides.gradYear ? 'visible' : ''}`}>
                        <span className="flex items-center gap-1">⚡ {warnings.gradYear}</span>
                      </div>
                      {renderExceptionOverride("gradYear")}
                    </div>
                    <div className="relative">
                      <label className="field-label">Years of Experience</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="yearsOfExperience"
                          placeholder="e.g. 5" 
                          readOnly={formData.qualification === 'Senior Secondary'}
                          className={`input-field ${formData.qualification === 'Senior Secondary' ? 'opacity-60 cursor-not-allowed' : ''} ${getFieldStatus('yearsOfExperience') === 'invalid' ? 'invalid' : getFieldStatus('yearsOfExperience') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.yearsOfExperience}
                        />
                        {getFieldStatus('yearsOfExperience') && (
                          <div className="status-icon">
                            {getFieldStatus('yearsOfExperience') === 'valid' ? <Check size={16} className="text-success" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.yearsOfExperience ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.yearsOfExperience}
                      </div>
                      <div className={`warning-message ${warnings.yearsOfExperience && !overrides.yearsOfExperience ? 'visible' : ''}`}>
                        <span className="flex items-center gap-1">⚡ {warnings.yearsOfExperience}</span>
                      </div>
                      {renderExceptionOverride("yearsOfExperience")}
                    </div>
                    <div className="relative">
                      <div className="flex justify-between items-center mb-2">
                        <label className="field-label mb-0">
                          {formData.qualification === 'Senior Secondary' ? 'Percentage' : 'Percentage / CGPA'} 
                          <InfoTooltip content={formData.qualification === 'Senior Secondary' ? `Min ${activeRules.percentage.min}%` : `Min ${activeRules.percentage.min}% or ${activeRules.cgpa.min} CGPA`} />
                        </label>
                        {formData.qualification !== 'Senior Secondary' && (
                          <div className="flex bg-white/5 rounded-full p-0.5 border border-white/10">
                            <button 
                              type="button"
                              onClick={() => handleScoreModeToggle('%')}
                              className={`px-2 py-0.5 text-[10px] font-bold rounded-full transition-all ${scoreMode === '%' ? 'bg-amber-500 text-white' : 'text-white/40'}`}
                            >
                              %
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleScoreModeToggle('CGPA')}
                              className={`px-2 py-0.5 text-[10px] font-bold rounded-full transition-all ${scoreMode === 'CGPA' ? 'bg-amber-500 text-white' : 'text-white/40'}`}
                            >
                              CGPA
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="score"
                          placeholder={scoreMode === '%' ? "e.g. 85" : "e.g. 8.5"} 
                          className={`input-field ${getFieldStatus('score') === 'invalid' ? 'invalid' : getFieldStatus('score') === 'warning' ? 'warning' : getFieldStatus('score') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.score}
                        />
                        {getFieldStatus('score') && (
                          <div className="status-icon">
                            {getFieldStatus('score') === 'valid' ? <Check size={16} className="text-success" /> : getFieldStatus('score') === 'warning' ? <AlertTriangle size={16} className="text-amber-500" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.score ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.score}
                      </div>
                      <div className={`warning-message ${warnings.score && !overrides.score ? 'visible' : ''}`}>
                        <span className="flex items-center gap-1">⚡ {warnings.score}</span>
                      </div>
                      {renderExceptionOverride("score")}
                    </div>
                    <div className="relative">
                      <label className="field-label">Screening Test Score <InfoTooltip content={`Min ${activeRules.screeningTest.min}/${activeRules.screeningTest.max}`} /></label>
                      <div className="relative">
                        <input 
                          type="text" 
                          name="screeningScore"
                          placeholder="Score out of 100" 
                          className={`input-field ${getFieldStatus('screeningScore') === 'invalid' ? 'invalid' : getFieldStatus('screeningScore') === 'warning' ? 'warning' : getFieldStatus('screeningScore') === 'valid' ? 'valid' : ''}`}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          value={formData.screeningScore}
                        />
                        {getFieldStatus('screeningScore') && (
                          <div className="status-icon">
                            {getFieldStatus('screeningScore') === 'valid' ? <Check size={16} className="text-success" /> : getFieldStatus('screeningScore') === 'warning' ? <AlertTriangle size={16} className="text-amber-500" /> : <X size={16} className="text-error" />}
                          </div>
                        )}
                      </div>
                      <div className={`error-message ${errors.screeningScore ? 'visible' : ''}`}>
                        <AlertTriangle size={12} /> {errors.screeningScore}
                      </div>
                      <div className={`warning-message ${warnings.screeningScore && !overrides.screeningScore ? 'visible' : ''}`}>
                        <span className="flex items-center gap-1">⚡ {warnings.screeningScore}</span>
                      </div>
                      {renderExceptionOverride("screeningScore")}
                    </div>
                  </div>
                </section>

                {/* Application Status */}
                <section>
                  <div className="section-divider">
                    <span className="section-divider-label">Application Status</span>
                    <div className="section-divider-line" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="field-label">Interview Status</label>
                      <select 
                        name="interviewStatus"
                        className="input-field" 
                        onChange={handleInputChange}
                        value={formData.interviewStatus}
                      >
                        <option value="">Select Status</option>
                        <option value="Cleared">Cleared</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </div>
                    <div className="relative">
                      <label className="field-label">Offer Letter Issued</label>
                      <select 
                        name="offerIssued"
                        className="input-field" 
                        onChange={handleInputChange}
                        value={formData.offerIssued}
                      >
                        <option value="">Select</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                      {formData.interviewStatus !== 'Cleared' && formData.interviewStatus !== '' && (
                        <div className="text-[10px] text-amber-500 mt-1 flex items-center gap-1">
                          <AlertTriangle size={10} /> Offer letter only available after interview is cleared.
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* Submit Button Area */}
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={!isFormValid()}
                    onClick={handleSubmit}
                  >
                    Submit Candidate <ArrowRight size={18} />
                  </button>
                  {!selectedCourse && (
                    <p className="text-[11px] text-amber-500 flex items-center gap-1 justify-center">
                      <AlertTriangle size={12} /> Please select a course to enable submission
                    </p>
                  )}
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="toast-container">
            <div className={`toast-card ${toast.type} ${toast.exiting ? 'exit' : ''}`}>
              {toast.type === 'success' ? <Check size={20} /> : <AlertTriangle size={20} />}
              <span className="font-bold text-sm">{toast.message}</span>
            </div>
          </div>
        )}

        {/* Audit Log Panel */}
        <div className="mt-6 mb-20">
          <button 
            onClick={() => setShowAuditLog(!showAuditLog)}
            className="w-full glass-card p-4 flex items-center justify-between hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <ClipboardList size={18} className="text-teal-500" />
              <span className="text-teal-500 font-bold text-sm">Audit Log</span>
              <span className="badge-pill badge-teal">{auditLogs.length} Entries</span>
            </div>
            {showAuditLog ? <ChevronUp size={18} className="text-teal-500" /> : <ChevronDown size={18} className="text-teal-500" />}
          </button>

          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showAuditLog ? 'max-h-[2000px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
            <div className="glass-card overflow-hidden">
              {auditLogs.length === 0 ? (
                <div className="p-12 flex flex-col items-center justify-center gap-3">
                  <ClipboardList size={48} className="text-teal-500 opacity-30" />
                  <p className="text-[#A8D5D1] text-[14px]">No submissions yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="audit-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Course</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Exceptions</th>
                        <th>Flagged</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.submissionId} className={log.flaggedForReview ? 'flagged-row' : ''}>
                          <td className="font-mono text-[11px]">{log.submissionId}</td>
                          <td className="text-[10px] uppercase font-bold text-teal-500/70">{log.course || 'N/A'}</td>
                          <td className="font-bold">{log.candidateName}</td>
                          <td className="text-white/60">{log.email}</td>
                          <td>
                            <span className="text-amber-500 font-medium">{log.exceptionCount}</span>
                          </td>
                          <td>
                            {log.flaggedForReview ? (
                              <span className="text-amber-500 font-bold flex items-center gap-1">
                                <AlertTriangle size={12} /> YES
                              </span>
                            ) : (
                              <span className="text-white/30">NO</span>
                            )}
                          </td>
                          <td>
                            {log.status === 'flagged' ? (
                              <div className="badge-pill badge-amber">
                                <div className="pulse-dot" />
                                Flagged
                              </div>
                            ) : (
                              <div className="badge-pill badge-teal">
                                <Check size={10} />
                                Submitted
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-6 border-t border-white/5 flex items-center justify-center gap-3">
                    {!confirmClear ? (
                      <button 
                        onClick={() => setConfirmClear(true)}
                        className="px-4 py-2 border border-error/40 text-error rounded-full text-xs font-bold flex items-center gap-2 hover:bg-error/10 transition-colors"
                      >
                        <Trash2 size={14} />
                        Clear All Logs
                      </button>
                    ) : (
                      <>
                        <span className="text-error text-xs font-bold">Confirm Delete?</span>
                        <button 
                          onClick={clearLogs}
                          className="px-3 py-1 bg-error text-white text-[11px] font-bold rounded-full hover:bg-error/80 transition-colors"
                        >
                          Yes, Delete
                        </button>
                        <button 
                          onClick={() => setConfirmClear(false)}
                          className="px-3 py-1 bg-white/10 text-white text-[11px] font-bold rounded-full hover:bg-white/20 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
