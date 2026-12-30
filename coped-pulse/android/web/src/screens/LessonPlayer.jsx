import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  BookOpen,
  BookOpenText,
  Camera,
  ChatsCircle,
  CaretDown,
  Check,
  CheckCircle,
  DownloadSimple,
  FileText,
  GraduationCap,
  Info,
  Lock,
  Play,
  Question,
  SealCheck,
  Sparkle,
  TerminalWindow,
  WarningCircle,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet';
import { KidsLessonCards } from '../components/KidsLessonCards';
import { SwipeCard } from '../components/SwipeCard';
import { MarkdownContent } from '../components/MarkdownContent';
import { splitLessonCards } from '../data/lessonCards';
import { SchoolActivity } from '../components/SchoolActivity';
import { CapmLab } from '../components/labs/CapmLabs';
import { SpotlightTutorial } from '../components/SpotlightTutorial';
import { VideoLectureCard } from '../components/VideoLectureCard';
import { useI18n } from '../i18n/I18nContext';
import { CourseQnaPanel } from '../components/CourseQnaPanel';
import { CourseForumsPanel } from '../components/CourseForumsPanel';
import { DEMO_MODE } from '../data/demoAccounts';
import { SCHOOL_ACTIVITIES } from '../data/schoolActivities';
import { localizeKssr } from '../data/kssrEnglish';
import { getDiscussionForums, useForumVersion } from '../data/forumStore';
import { AssignmentCard } from '../components/AssignmentCard';
import { getAssignmentsForCourse, getRequiredAssignmentStatus, getSubmission, useAssignmentVersion } from '../data/assignmentStore';
import { SegmentedTabs } from './instructor/instructorUi';
import { Confetti } from '../components/Confetti';
import {
  passMarkFor,
  MIN_SCORED_QUESTIONS,
  canOpenModule,
  isComingSoon,
  isModCeria,
  trialModuleCount,
  getCourseLevel,
  getLabForModule,
  getStagesForCourse,
  computeModuleProgressPct,
} from '../config/learningConfig';
import {
  getCourseJourney,
  saveModuleScore,
  saveQuizDraft,
  useJourneyVersion,
} from '../data/journeyStore';
import {
  isSchoolFunCourse,
  KidsDialogueStage,
  KidsMiniBuddy,
  KidsQuizHelperBar,
} from '../components/KidsMascotBanner';
import { extractYouTubeVideoId } from '../utils/youtube';
import { pushBackHandler } from '../utils/backStack';
import { CheckoutScreen } from '../components/CheckoutScreen';

const NOTES_STORAGE_PREFIX = 'coped_pulse_notes_v3_';
const BIT_VALUES = [16, 8, 4, 2, 1];
const BIT_POWERS = ['2⁴', '2³', '2²', '2¹', '2⁰'];

function buildParabolaPath(a, c) {
  const pts = [];
  for (let x = -4; x <= 4; x += 0.25) {
    const y = a * x * x + c;
    const svgX = 140 + x * 28;
    const svgY = 100 - y * 14;
    if (svgY >= -20 && svgY <= 220) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${svgX.toFixed(1)} ${svgY.toFixed(1)}`);
    }
  }
  return pts.join(' ');
}

export function LessonPlayer({
  course,
  node,
  initialStage,
  initialSection = 'lesson',
  completedNodeIds = [],
  isAuthenticated = false,
  isEnrolled = true,
  hasFullAccess = isEnrolled,
  hasPaid = false,
  ftueActive,
  onFtueNext,
  onFtueSkip,
  onReplayTutorial,
  onStageChange,
  onEnrollFromTopic,
  onOpenCourseIntro,
  onClose,
  onCompleteNode,
  onOpenProfileCerts,
  user = null,
}) {
  const { t, lang } = useI18n();
  const [downloadStatus, setDownloadStatus] = useState('');
  const modules = course?.syllabusModules || [];

  const initialModuleIndex = useMemo(() => {
    if (!modules.length) return 0;
    if (typeof node?.moduleIndex === 'number' && modules[node.moduleIndex]) {
      return node.moduleIndex;
    }
    const found = modules.findIndex((m) => m.id === node?.id);
    return found >= 0 ? found : 0;
  }, [modules, node?.id, node?.moduleIndex]);

  const [moduleIndex, setModuleIndex] = useState(initialModuleIndex);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [stage, setStage] = useState(initialStage ?? node?.stage ?? 0);
  const [moduleDrawerOpen, setModuleDrawerOpen] = useState(false);
  const [discussionOpen, setDiscussionOpen] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showCommercialConfirm, setShowCommercialConfirm] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const activeModule = modules[moduleIndex] || modules[0] || null;
  const moduleLessons = activeModule?.lessons || [];
  const takeawayItems = activeModule?.takeaways || [];
  const activeSubLesson = moduleLessons[lessonIndex] || moduleLessons[0] || null;
  useForumVersion();
  const moduleForums = course && activeModule ? getDiscussionForums(course.id, { moduleId: activeModule.id }) : [];
  useAssignmentVersion();
  const moduleAssignments = course && activeModule ? getAssignmentsForCourse(course.id, { moduleId: activeModule.id }) : [];
  const pendingTaskCount = moduleAssignments.filter((a) => !getSubmission(a.id, user?.email || '')).length;
  const requiredStatus = course && isEnrolled ? getRequiredAssignmentStatus(course, user?.email) : { pending: 0 };

  // Real chapter completion tracking (certificate unlocks ONLY when all chapters are done)
  const completedSet = useMemo(() => new Set(completedNodeIds), [completedNodeIds]);
  const totalChapters = Math.max(1, modules.length);
  const completedCount = useMemo(
    () => modules.filter((m) => completedSet.has(m.id)).length,
    [modules, completedSet]
  );
  const remainingCount = Math.max(0, totalChapters - completedCount);
  const willCompleteCourse = useMemo(
    () =>
      Boolean(
        isEnrolled &&
          activeModule &&
          modules.length > 0 &&
          modules.every((m) => m.id === activeModule.id || completedSet.has(m.id))
      ),
    [isEnrolled, activeModule, modules, completedSet]
  );
  const remainingAfterCurrent = useMemo(() => {
    if (!activeModule) return remainingCount;
    const afterSet = new Set(completedSet);
    afterSet.add(activeModule.id);
    return Math.max(0, modules.filter((m) => !afterSet.has(m.id)).length);
  }, [activeModule, completedSet, modules, remainingCount]);
  const nextIncompleteIndex = useMemo(() => {
    if (!modules.length) return -1;
    const isDoneOrCurrent = (idx) => {
      const m = modules[idx];
      return !m || m.id === activeModule?.id || completedSet.has(m.id);
    };
    const left = [];
    for (let i = 1; i < modules.length; i++) {
      const idx = (moduleIndex + i) % modules.length;
      if (!isDoneOrCurrent(idx)) left.push(idx);
    }
    // Chapters the learner can open come first.
    return left.find((idx) => canOpenModule(course, idx, hasFullAccess)) ?? left[0] ?? -1;
  }, [course, modules, moduleIndex, activeModule?.id, completedSet, hasFullAccess]);
  const comingSoon = isComingSoon(course?.id);
  const isLocked = !canOpenModule(course, moduleIndex, hasFullAccess);

  // Build real quiz set: on final module when all prior modules are done, run 5+ question Final Assessment if available;
  // otherwise run the active module's quizzes.
  const hasScoredFinalAssessment = (course?.finalAssessments || []).length >= MIN_SCORED_QUESTIONS;
  const activeQuizzes = useMemo(() => {
    const finalQs = course?.finalAssessments || [];
    const modQs = activeModule?.quizzes || [];
    if (willCompleteCourse && finalQs.length >= MIN_SCORED_QUESTIONS) {
      return finalQs;
    }
    if (modQs.length > 0) return modQs;
    if (finalQs.length > 0) return finalQs;
    return modules.flatMap((m) => m.quizzes || []).slice(0, 5);
  }, [activeModule, course?.finalAssessments, modules, willCompleteCourse]);

  const isUsingFinalAssessments =
    (willCompleteCourse && hasScoredFinalAssessment) ||
    ((activeModule?.quizzes || []).length === 0 && (course?.finalAssessments || []).length > 0);
  // Lock Final Assessment until all prior modules are completed so Chapter 1 cannot trigger it
  const finalAssessmentLocked =
    isUsingFinalAssessments && remainingCount > 0 && !willCompleteCourse;

  // Personal notes persisted per course & module
  const noteStorageKey = `${NOTES_STORAGE_PREFIX}${course?.id}_${activeModule?.id || 'm0'}`;
  const [personalNote, setPersonalNote] = useState('');
  const [noteSavedBadge, setNoteSavedBadge] = useState(false);

  // Interactive Lab states
  const [pyLimit, setPyLimit] = useState(4);
  const [pyStep, setPyStep] = useState(1);
  const [pyHasRun, setPyHasRun] = useState(false);
  const [balance, setBalance] = useState({ a: 2, b: 5, r: 13, tilt: 0 });
  const [quad, setQuad] = useState({ a: 1, c: 0 });
  const [bits, setBits] = useState([0, 0, 0, 0, 0]);
  const [solvedActivityModuleId, setSolvedActivityModuleId] = useState(null);
  const [bizPrice, setBizPrice] = useState(20);
  const [bizUnits, setBizUnits] = useState(20);

  // Paper-Scan & Quiz states (persisted per module via journeyStore for exact mid-quiz resume)
  const journeyVersion = useJourneyVersion();
  const ownerEmail = isAuthenticated ? user?.email || null : null;
  const courseLevel = getCourseLevel(course);
  const isKidsOnly = courseLevel === 'kids';
  const isSchool = courseLevel === 'kids' || courseLevel === 'teen';
  const stageTabs = useMemo(() => getStagesForCourse(course, lang, activeModule), [course, lang, activeModule]);
  const validStageKeys = useMemo(() => stageTabs.map((st) => st.key), [stageTabs]);

  const [worksheetMode, setWorksheetMode] = useState('idle');
  const [uploadedName, setUploadedName] = useState('');
  const [queueIds, setQueueIds] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answersByQId, setAnswersByQId] = useState({});
  const [eliminatedByQId, setEliminatedByQId] = useState({});
  const [hintRevealedByQId, setHintRevealedByQId] = useState({});
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [usedRemoveWrong, setUsedRemoveWrong] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  // 'lesson' | 'tasks' | 'qna' (tasks/qna hidden for kids)
  const [section, setSection] = useState(
    isKidsOnly ? 'lesson' : initialSection || 'lesson'
  );

  const fileInputRef = useRef(null);
  const bodyRef = useRef(null);
  const activeLessonPillRef = useRef(null);
  const draftHydratedModRef = useRef(null);

  useEffect(() => {
    setModuleIndex(initialModuleIndex);
    setLessonIndex(0);
    setCardIndex(0);
    const rawStage = initialStage ?? node?.stage ?? 0;
    // Stages depend on the module, so check the module being opened. Depending on the current module's
    // stages here would send the learner back whenever they move to a module with other stages.
    const openedKeys = getStagesForCourse(course, 'en', modules[initialModuleIndex]).map((st) => st.key);
    setStage(openedKeys.includes(rawStage) ? rawStage : openedKeys[0]);
    setSection(isKidsOnly ? 'lesson' : initialSection || 'lesson');
    setShowTranscript(false);
    setShowCommercialConfirm(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id, initialModuleIndex, initialStage, node?.stage, initialSection, isKidsOnly]);

  // Persist mid-quiz draft on every change so Android Back & app close never lose answers.
  // Stays above the effect that loads the draft: when the module changes, this one still holds the previous module's
  // answers and must not save them under the new module.
  useEffect(() => {
    const modId = activeModule?.id;
    if (!modId || draftHydratedModRef.current !== modId) return;
    const hasActivity =
      quizIndex > 0 ||
      Object.keys(answersByQId).length > 0 ||
      Object.keys(eliminatedByQId).length > 0 ||
      Object.keys(hintRevealedByQId).length > 0 ||
      attemptNumber > 1 ||
      quizSubmitted;
    if (!hasActivity) return;
    saveQuizDraft(ownerEmail, course?.id, modId, {
      queueIds,
      quizIndex,
      answersByQId,
      eliminatedByQId,
      hintRevealedByQId,
      attemptNumber,
      usedRemoveWrong,
      quizSubmitted,
    });
  }, [
    ownerEmail,
    course?.id,
    activeModule?.id,
    queueIds,
    quizIndex,
    answersByQId,
    eliminatedByQId,
    hintRevealedByQId,
    attemptNumber,
    usedRemoveWrong,
    quizSubmitted,
  ]);

  // Hydrate personal note + saved mid-quiz draft whenever active module changes
  useEffect(() => {
    setLessonIndex(0);
    setCardIndex(0);
    setShowTranscript(false);
    setNoteSavedBadge(false);
    try {
      setPersonalNote(localStorage.getItem(noteStorageKey) || '');
    } catch {
      setPersonalNote('');
    }
    const modId = activeModule?.id;
    const saved = modId
      ? getCourseJourney(ownerEmail, course?.id)?.quizDraftByModule?.[modId]
      : null;
    if (saved) {
      setQueueIds(Array.isArray(saved.queueIds) && saved.queueIds.length > 0 ? saved.queueIds : null);
      setQuizIndex(typeof saved.quizIndex === 'number' ? saved.quizIndex : 0);
      setAnswersByQId(saved.answersByQId || {});
      setEliminatedByQId(saved.eliminatedByQId || {});
      setHintRevealedByQId(saved.hintRevealedByQId || {});
      setAttemptNumber(typeof saved.attemptNumber === 'number' ? saved.attemptNumber : 1);
      setUsedRemoveWrong(Boolean(saved.usedRemoveWrong));
      setQuizSubmitted(Boolean(saved.quizSubmitted));
    } else {
      setQueueIds(null);
      setQuizIndex(0);
      setAnswersByQId({});
      setEliminatedByQId({});
      setHintRevealedByQId({});
      setAttemptNumber(1);
      setUsedRemoveWrong(false);
      setQuizSubmitted(false);
    }
    draftHydratedModRef.current = modId || null;
  }, [noteStorageKey, activeModule?.id, course?.id, ownerEmail]);

  const handleNoteChange = (val) => {
    setPersonalNote(val);
    setNoteSavedBadge(true);
    try {
      localStorage.setItem(noteStorageKey, val);
    } catch {
      // ignore
    }
  };

  const isCommercial = !hasPaid && course.billingType !== 'free' && Number(course.price || 0) > 0;

  const updateStage = (nextStage, overrideMod = null, markCompletedStage = null) => {
    const safeStage = validStageKeys.includes(nextStage) ? nextStage : validStageKeys[0];
    setStage(safeStage);
    onStageChange?.(safeStage, overrideMod, markCompletedStage);
  };

  const currentStagePos = Math.max(0, validStageKeys.indexOf(stage));
  const prevStageKey = currentStagePos > 0 ? validStageKeys[currentStagePos - 1] : null;
  const nextStageKey =
    currentStagePos < validStageKeys.length - 1 ? validStageKeys[currentStagePos + 1] : null;

  // The Concept stage walks through every lesson before it offers the next stage.
  const hasNextLesson = stage === 0 && lessonIndex < moduleLessons.length - 1;
  const hasPreviousLesson = stage === 0 && lessonIndex > 0;
  // Tahun 1-3 lessons are read one card at a time; Next and Back walk the cards before the lessons.
  const cardsOf = (lesson) => splitLessonCards(lesson?.content || activeModule?.desc || course?.shortDesc);
  const kidsCards = isKidsOnly && stage === 0 ? cardsOf(activeSubLesson) : [];
  const shownCard = Math.min(cardIndex, Math.max(kidsCards.length - 1, 0));
  const hasNextCard = shownCard < kidsCards.length - 1;
  const hasPreviousCard = kidsCards.length > 0 && shownCard > 0;
  const openLesson = (idx, card = 0) => {
    setLessonIndex(idx);
    setCardIndex(card);
    setShowTranscript(false);
  };
  const goBack = () => {
    if (hasPreviousCard) setCardIndex(shownCard - 1);
    else if (hasPreviousLesson) openLesson(lessonIndex - 1, isKidsOnly ? cardsOf(moduleLessons[lessonIndex - 1]).length - 1 : 0);
    else updateStage(prevStageKey);
  };

  // A new lesson, stage or quiz result starts at the top.
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
    activeLessonPillRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
    // On a small phone the newest step and the Listen button can be behind the footer.
    bodyRef.current?.querySelector('[data-card-kind="example"]')?.scrollIntoView({ block: 'end' });
  }, [activeModule?.id, lessonIndex, cardIndex, stage, section, quizSubmitted]);

  // Android back steps to the previous lesson or stage; on the first stage it falls through so App closes the lesson.
  // Mid-quiz draft is already persisted in journeyStore so Back never loses quiz answers.
  const stageBackRef = useRef(() => false);
  stageBackRef.current = () => {
    if (isLocked) return false;
    if (section !== 'lesson') {
      setSection('lesson');
      return true;
    }
    if (prevStageKey === null && !hasPreviousLesson && !hasPreviousCard) return false;
    goBack();
    return true;
  };
  useEffect(() => pushBackHandler(() => stageBackRef.current()), []);
  useEffect(
    () => (isCheckoutOpen ? pushBackHandler(() => setIsCheckoutOpen(false)) : undefined),
    [isCheckoutOpen]
  );

  const selectChapter = (idx) => {
    const targetMod = modules[idx];
    if (!targetMod) return;
    setModuleIndex(idx);
    updateStage(0, targetMod);
  };

  const handleEnrollClick = () => {
    if (comingSoon) return;
    if (isAuthenticated && isCommercial) {
      setShowCommercialConfirm(true);
      return;
    }
    onEnrollFromTopic?.(course, activeModule || node, stage);
  };

  /** Save the finished chapter, then open the next one. Past the trial, that one explains how to enrol. */
  const finishChapter = () => {
    // Without enrolment the last missing chapter is not saved, because it would earn the certificate.
    if (activeModule?.id && (isEnrolled || remainingAfterCurrent > 0)) {
      saveQuizDraft(ownerEmail, course.id, activeModule.id, null);
      onCompleteNode(course.id, activeModule.id);
    }
    if (nextIncompleteIndex >= 0) {
      selectChapter(nextIncompleteIndex);
    } else if (isEnrolled || comingSoon) {
      onClose();
    } else {
      handleEnrollClick();
    }
  };

  // Interactive Lab computations
  const schoolActivities = useMemo(() => localizeKssr(SCHOOL_ACTIVITIES[activeModule?.id], isKidsOnly ? lang : 'ms'), [activeModule?.id, isKidsOnly, lang]);
  const labKind = getLabForModule(course, activeModule);

  const pyTerms = useMemo(() => {
    const items = [];
    for (let i = 1; i <= pyLimit; i++) items.push(i * pyStep);
    return items;
  }, [pyLimit, pyStep]);
  const pyTotal = pyTerms.reduce((acc, v) => acc + v, 0);
  const isPythonSolved = pyHasRun && pyTotal === 30;

  const isBalanceSolved = balance.a === 1 && balance.b === 0 && balance.r === 4;
  const isQuadSolved = quad.a === -1 && quad.c === 4;

  const bitsTarget = 13;
  const bitsDecimal = bits.reduce((sum, bit, i) => sum + (bit ? BIT_VALUES[i] : 0), 0);
  const bitsString = bits.join('');
  const isBitsSolved = bitsDecimal === bitsTarget;

  const bizFixedCost = 400;
  const bizUnitCost = 10;
  const bizMargin = bizPrice - bizUnitCost;
  const bizProfit = bizMargin * bizUnits - bizFixedCost;
  const isDataSolved = bizProfit >= 200;

  const handleBalanceOp = (op) => {
    setBalance((prev) => {
      if (op === 'sub5' && prev.b === 5) return { a: prev.a, b: 0, r: prev.r - 5, tilt: 0 };
      if (op === 'div2' && prev.b === 0 && prev.a === 2) return { a: 1, b: 0, r: prev.r / 2, tilt: 0 };
      if (op === 'div2' && prev.b !== 0) return { ...prev, tilt: -5 };
      return { ...prev, tilt: 5 };
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedName(file.name);
    setWorksheetMode('uploaded');
  };

  // Multi-question Quiz computations (Group 3 rules)
  const visibleQuizzes = useMemo(() => {
    if (!Array.isArray(queueIds) || queueIds.length === 0) return activeQuizzes;
    const set = new Set(queueIds);
    const filtered = activeQuizzes.filter((q) => set.has(q.id));
    return filtered.length > 0 ? filtered : activeQuizzes;
  }, [activeQuizzes, queueIds]);

  const safeQuizIndex = Math.min(quizIndex, Math.max(0, visibleQuizzes.length - 1));
  const currentQuiz = visibleQuizzes[safeQuizIndex] || null;
  const selectedKeyForCurrent = currentQuiz ? answersByQId[currentQuiz.id] : null;
  const eliminatedKeyForCurrent = currentQuiz ? eliminatedByQId[currentQuiz.id] : null;
  const hintRevealedForCurrent = currentQuiz ? Boolean(hintRevealedByQId[currentQuiz.id]) : false;

  const isScoredQuiz = activeQuizzes.length >= MIN_SCORED_QUESTIONS;
  const isLatihan = activeQuizzes.length > 0 && !isScoredQuiz;
  const isProfessionalFinal = courseLevel === 'professional' && isUsingFinalAssessments;

  const correctCount = activeQuizzes.filter((q) => answersByQId[q.id] === q.correctKey).length;
  const scorePct =
    activeQuizzes.length > 0 ? Math.round((correctCount / activeQuizzes.length) * 100) : 0;
  const allVisibleAnswered =
    visibleQuizzes.length > 0 && visibleQuizzes.every((q) => Boolean(answersByQId[q.id]));
  const passMark = passMarkFor(course);
  const isQuizPassed = isLatihan ? true : scorePct >= passMark;
  const earnedExtraStar =
    isScoredQuiz && scorePct === 100 && attemptNumber === 1 && !usedRemoveWrong;

  /** Opens the next wrong question after the current one, starting again from the first. */
  const reviewNextWrong = () => {
    const wrong = visibleQuizzes.flatMap((q, idx) => (answersByQId[q.id] === q.correctKey ? [] : [idx]));
    setQuizIndex(wrong.find((idx) => idx > safeQuizIndex) ?? wrong[0]);
  };

  const handleSelectOption = (qId, optKey) => {
    if (eliminatedByQId[qId] === optKey) return;
    setAnswersByQId((prev) => ({ ...prev, [qId]: optKey }));
  };

  const handleRevealConceptHint = () => {
    if (!currentQuiz || quizSubmitted || !currentQuiz.conceptHint) return;
    setHintRevealedByQId((prev) => ({ ...prev, [currentQuiz.id]: true }));
  };

  const handleRequestRemoveWrong = () => {
    if (isProfessionalFinal || !currentQuiz || quizSubmitted || eliminatedByQId[currentQuiz.id]) return;
    const wrongOptions = (currentQuiz.options || []).filter(
      (opt) => opt.key !== currentQuiz.correctKey
    );
    if (wrongOptions.length === 0) return;
    const preferred =
      wrongOptions.find((opt) => opt.key !== selectedKeyForCurrent) || wrongOptions[0];
    setEliminatedByQId((prev) => ({ ...prev, [currentQuiz.id]: preferred.key }));
    setUsedRemoveWrong(true);
    if (selectedKeyForCurrent === preferred.key) {
      setAnswersByQId((prev) => {
        const next = { ...prev };
        delete next[currentQuiz.id];
        return next;
      });
    }
  };

  const handlePrimaryAction = () => {
    if (hasNextCard) {
      setCardIndex(shownCard + 1);
      return;
    }
    if (hasNextLesson) {
      openLesson(lessonIndex + 1);
      return;
    }
    if (nextStageKey !== null) {
      updateStage(nextStageKey, null, stage);
      return;
    }

    // Stage 3: Quiz navigation & completion
    if (finalAssessmentLocked || activeQuizzes.length === 0) {
      if (activeModule?.id) {
        saveModuleScore(ownerEmail, course.id, activeModule.id, {
          status: 'completed',
          isPractice: false,
          hasQuiz: false,
          finalAssessmentPassed: false,
        });
      }
      finishChapter();
      return;
    }

    if (!quizSubmitted) {
      if (safeQuizIndex < visibleQuizzes.length - 1) {
        setQuizIndex(safeQuizIndex + 1);
        return;
      }
      setQuizSubmitted(true);
      if (activeModule?.id) {
        saveModuleScore(ownerEmail, course.id, activeModule.id, {
          status: isLatihan ? 'completed' : isQuizPassed ? 'passed' : 'failed',
          isPractice: isLatihan,
          hasQuiz: true,
          scorePct: isScoredQuiz ? scorePct : null,
          passed: isScoredQuiz ? isQuizPassed : false,
          finalAssessmentPassed: Boolean(isUsingFinalAssessments && isScoredQuiz && isQuizPassed),
          completed: isLatihan ? true : isQuizPassed,
          extraStar: earnedExtraStar,
          attemptNumber,
        });
      }
      return;
    }

    if (isQuizPassed) {
      finishChapter();
    } else {
      // Retry: School returns ONLY wrong questions; Professional resets to a full new attempt
      if (isSchool) {
        const wrongIds = activeQuizzes
          .filter((q) => answersByQId[q.id] !== q.correctKey)
          .map((q) => q.id);
        const keptAnswers = {};
        activeQuizzes.forEach((q) => {
          if (answersByQId[q.id] === q.correctKey) {
            keptAnswers[q.id] = answersByQId[q.id];
          }
        });
        setQueueIds(wrongIds.length > 0 ? wrongIds : null);
        setAnswersByQId(keptAnswers);
      } else {
        setQueueIds(null);
        setAnswersByQId({});
      }
      setEliminatedByQId({});
      setHintRevealedByQId({});
      setAttemptNumber((n) => n + 1);
      setQuizIndex(0);
      setQuizSubmitted(false);
    }
  };

  const completedStagesForMod = useMemo(() => {
    const j = getCourseJourney(ownerEmail, course?.id);
    return j?.completedStagesByModule?.[activeModule?.id] || [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerEmail, course?.id, activeModule?.id, journeyVersion, stage]);

  const isChapterCompleted =
    Boolean(activeModule?.id && completedSet.has(activeModule.id)) ||
    (stage === 3 && quizSubmitted && isQuizPassed);

  const progressPct = computeModuleProgressPct({
    completedStageKeys: completedStagesForMod,
    validStageKeys,
    modulePassed: isChapterCompleted,
  });

  const isCurrentLabSolved =
    (labKind === 'school' && solvedActivityModuleId === activeModule.id) ||
    (labKind === 'python' && isPythonSolved) ||
    (labKind === 'balance' && isBalanceSolved) ||
    (labKind === 'quadratic' && isQuadSolved) ||
    (labKind === 'bits' && isBitsSolved) ||
    (labKind === 'data' && isDataSolved);

  const kidsMascotMood =
    stage === 3
      ? quizSubmitted
        ? isQuizPassed
          ? 'correct'
          : 'retry'
        : 'quiz'
      : stage === 1 && isCurrentLabSolved
      ? 'labSolved'
      : 'lesson';

  const mustEnrollNext =
    !comingSoon &&
    (nextIncompleteIndex >= 0 ? !canOpenModule(course, nextIncompleteIndex, hasFullAccess) : !isEnrolled);
  const nextStageObj = stageTabs.find((st) => st.key === nextStageKey);
  const primaryCtaLabel =
    hasNextCard
      ? t('kidsCard.more')
      : hasNextLesson
      ? t('lesson.nextLesson')
      : nextStageObj
      ? `${lang === 'ms' ? 'Ke' : 'Go to'} ${nextStageObj.label}`
      : finalAssessmentLocked || activeQuizzes.length === 0
      ? mustEnrollNext
        ? t('trial.enrollToContinue')
        : nextIncompleteIndex >= 0
        ? lang === 'ms'
          ? 'Modul Seterusnya'
          : 'Next Module'
        : lang === 'ms'
        ? 'Selesaikan Modul'
        : 'Complete Module'
      : !quizSubmitted
      ? safeQuizIndex < visibleQuizzes.length - 1
        ? t('lesson.quizNextQuestion')
        : t('lesson.checkAnswer')
      : isQuizPassed
      ? mustEnrollNext
        ? t('trial.enrollToContinue')
        : willCompleteCourse
        ? t('lesson.finishCourseGetCert')
        : nextIncompleteIndex >= 0
        ? lang === 'ms'
          ? 'Modul Seterusnya'
          : 'Next Module'
        : lang === 'ms'
        ? 'Selesai'
        : 'Complete'
      : lang === 'ms'
      ? 'Cuba Semula'
      : 'Retry Quiz';

  // Resolve primary video URL for the active sub-lesson (or module)
  const subLessonVideoUrl =
    activeSubLesson && extractYouTubeVideoId(activeSubLesson.contentUrl)
      ? activeSubLesson.contentUrl
      : activeSubLesson?.contentType === 'video'
      ? activeSubLesson.contentUrl
      : '';
  const activeTranscript = activeSubLesson?.transcript || activeModule?.transcript || '';

  const handleDownloadStudyGuide = () => {
    const safeSlug = String(activeModule?.title || course?.title || 'study-guide')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const fileName = `CoPED-PULSE-${course?.courseCode || 'Module'}-${safeSlug || 'notes'}.html`;
    const esc = (v) =>
      String(v || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const sections = (moduleLessons.length > 0
      ? moduleLessons
      : [{ title: activeModule?.title || course?.title, content: activeModule?.desc || course?.shortDesc || '' }]
    )
      .map(
        (item, idx) =>
          `<section class="block"><h2>${idx + 1}. ${esc(item.title)}</h2><pre class="body">${esc(item.content || activeModule?.desc || '')}</pre></section>`
      )
      .join('');
    const transcriptHtml = activeTranscript
      ? `<section class="block"><h2>Lecture Transcript</h2><pre class="body">${esc(activeTranscript)}</pre></section>`
      : '';
    const savedNotes = (() => {
      try {
        return localStorage.getItem(`${NOTES_STORAGE_PREFIX}${course.id}_${activeModule?.id || 'main'}`) || '';
      } catch {
        return '';
      }
    })();
    const personalNotesHtml = savedNotes.trim()
      ? `<section class="block notes"><h2>Personal Study Notes</h2><pre class="body">${esc(savedNotes)}</pre></section>`
      : '';
    const html = `<!doctype html><html lang="${lang === 'ms' ? 'ms' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(activeModule?.title || course?.title)} — CoPED PULSE</title><style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px;line-height:1.6}.sheet{max-width:780px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-top:5px solid #003087;border-radius:10px;padding:28px}.eyebrow{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8a6914;margin:0 0 6px}h1{font-size:22px;margin:0 0 6px;color:#003087}.meta{font-size:13px;color:#475569;margin:0 0 20px;padding-bottom:14px;border-bottom:1px solid #e2e8f0}.block{margin-bottom:20px}h2{font-size:16px;color:#0f172a;margin:0 0 8px}.body{white-space:pre-wrap;font-family:inherit;font-size:14px;color:#334155;margin:0}.notes{background:#fef9e7;border:1px solid #e5c86a;border-radius:8px;padding:14px}footer{margin-top:24px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b}</style></head><body><div class="sheet"><p class="eyebrow">Universiti Utara Malaysia · CoPED PULSE</p><h1>${esc(activeModule?.title || course?.title)}</h1><p class="meta">${esc(course?.title)} · ${esc(course?.courseCode || '')} · ${esc(course?.instructor || '')}</p>${sections}${transcriptHtml}${personalNotesHtml}<footer>Offline Study Guide generated by CoPED PULSE · ${new Date().toISOString().slice(0, 10)}</footer></div></body></html>`;

    let saved = false;
    try {
      if (window.CopedNative && typeof window.CopedNative.saveStudyGuideFile === 'function') {
        saved = Boolean(window.CopedNative.saveStudyGuideFile(html, fileName, 'text/html'));
      }
    } catch {
      saved = false;
    }

    if (!saved) {
      try {
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        saved = true;
      } catch {
        saved = false;
      }
    }

    setDownloadStatus(
      saved
        ? lang === 'ms'
          ? 'Panduan belajar disimpan ke Downloads/CoPED-PULSE'
          : 'Study guide saved to Downloads/CoPED-PULSE'
        : lang === 'ms'
        ? 'Tidak dapat memuat turun fail'
        : 'Unable to save study guide'
    );
    setTimeout(() => setDownloadStatus(''), 3200);
  };

  /** Leaving the first card, the lesson or the stage unmounts the player, which stops the video. */
  const videoCard = subLessonVideoUrl && shownCard === 0 && (
    <VideoLectureCard
      key={`${activeModule?.id}-${activeSubLesson?.id}`}
      url={subLessonVideoUrl}
      title={activeSubLesson?.title || activeModule?.title}
      duration={activeSubLesson?.duration}
      onNext={handlePrimaryAction}
    />
  );

  /** Textbook note or outside link of the lesson. */
  const referenceCards = (
    <>
      {/* KPM Textbook Summary Card (No 702MB PDF bloat) */}
      {activeSubLesson?.contentType === 'textbook_summary' && (
        <div className="rounded-2xl bg-[var(--success-tint)] border border-[var(--success-border)] p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <BookOpen size={19} weight="duotone" className="text-[var(--success)] shrink-0" aria-hidden="true" />
            <span className="font-display text-[13px] font-bold text-[var(--success-text)]">
              {t('lesson.textbookSummary')}
            </span>
          </div>
          <p className="text-[12.5px] text-[var(--success-text)]/90 leading-relaxed">
            {t('lesson.textbookOfflineNote')}
          </p>
        </div>
      )}

      {/* External Reference Link Card (e.g. IMO, CISA, PMI, MQA) */}
      {activeSubLesson?.contentType === 'link' && activeSubLesson?.contentUrl && !subLessonVideoUrl && (
        <a
          href={activeSubLesson.contentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-display font-semibold text-[var(--accent-text)] uppercase">
              {t('lesson.openResource')}
            </p>
            <p className="font-display text-[14px] font-semibold text-[var(--text-primary)] truncate mt-0.5">
              {activeSubLesson.title}
            </p>
          </div>
          <ArrowSquareOut size={18} weight="bold" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
        </a>
      )}
    </>
  );

  /** Transcript and handout: part of the lesson page, or the parents' section for Tahun 1-3. */
  const lessonExtras = (
    <>
      {/* Expandable Lecture Transcript */}
      {activeTranscript && (
        <div className="pt-2 border-t border-[var(--border-hairline)]/70">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="w-full py-2 flex items-center justify-between text-[13px] font-display font-semibold text-[var(--accent-text)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileText size={16} weight="duotone" aria-hidden="true" />
              <span>{showTranscript ? t('lesson.transcriptHide') : t('lesson.transcriptShow')}</span>
            </span>
            <CaretDown
              size={16}
              weight="bold"
              className={`transition-transform ${showTranscript ? 'rotate-180' : ''}`}
            />
          </button>
          {showTranscript && (
            <div className="mt-2 rounded-xl bg-[var(--bg-subtle)] p-3.5">
              <MarkdownContent text={activeTranscript} />
            </div>
          )}
        </div>
      )}
      {/* Downloadable Offline Study Guide */}
      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12.5px] font-semibold text-[var(--text-primary)]">
              {lang === 'ms' ? 'Bahan Bacaan Luar Talian' : 'Offline Chapter Handout'}
            </p>
            <p className="text-[11.5px] text-[var(--text-muted)] truncate">
              {lang === 'ms'
                ? 'Simpan nota bab & transkrip ke peranti anda'
                : 'Save module notes & transcript to your device'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadStudyGuide}
            className="pressable shrink-0 h-9 px-3.5 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-text)] text-[12px] font-semibold inline-flex items-center gap-1.5"
          >
            <DownloadSimple size={15} weight="bold" aria-hidden="true" />
            <span>{lang === 'ms' ? 'Muat Turun' : 'Download'}</span>
          </button>
        </div>
        {downloadStatus && (
          <p className="text-[11.5px] font-medium text-[var(--success-text)]">
            {downloadStatus}
          </p>
        )}
      </div>
    </>
  );

  const isKidsCourse = isSchoolFunCourse(course);
  const modCeria = isModCeria(course);
  // Pulse & Owie only talk about maths, so they stay out of other courses.
  const mascot = modCeria && isKidsCourse;
  const view = isLocked ? 'locked' : section;

  return (
    <div
      className={`fixed inset-0 z-40 max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden ${
        modCeria ? 'mod-ceria' : ''
      }`}
    >
      {/* Contextual Top Bar */}
      <header
        className="sticky top-0 z-30 bar-translucent shrink-0"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-16 px-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.back')}
            className="pressable w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
          >
            <ArrowLeft size={19} weight="bold" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setModuleDrawerOpen(true)}
            className="flex flex-col items-center min-w-0 flex-1 text-center px-1"
          >
            <span className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] truncate max-w-full inline-flex items-center gap-1">
              <span className="truncate">{activeModule?.title || course.title}</span>
              {modules.length > 1 && <CaretDown size={13} weight="bold" className="shrink-0 text-[var(--accent-text)]" />}
            </span>
            <span className="text-[11px] text-[var(--text-secondary)] truncate">
              {t('lesson.moduleSelect', { num: moduleIndex + 1, total: Math.max(1, modules.length) })} ·{' '}
              {t('lesson.stageCounter', { current: currentStagePos + 1, total: stageTabs.length })}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplayTutorial}
            aria-label={t('lesson.guideAria')}
            className="pressable w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--accent-text)] shrink-0"
          >
            <Question size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Stage Progress Track — turns green ONLY when chapter/quiz is passed */}
        <div className="w-full h-1 overflow-hidden bg-[var(--bg-container)]" data-testid="lesson-progress-track">
          <div
            data-testid="lesson-progress-bar"
            data-completed={isChapterCompleted ? 'true' : 'false'}
            className={`w-full h-full transition-transform duration-300 motion-reduce:transition-none ${
              isChapterCompleted ? 'bg-[var(--success)]' : 'bg-[var(--accent-primary)]'
            }`}
            style={{ transform: `translateX(${progressPct - 100}%)` }}
          />
        </div>
      </header>

      {/* Main Scrollable Lesson Body */}
      <div
        ref={bodyRef}
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 flex flex-col gap-4"
        style={{ paddingBottom: 'calc(6.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {isLocked && (
          <section
            data-testid="chapter-locked"
            className="order-last bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3"
          >
            <span className="w-11 h-11 rounded-2xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center">
              <Lock size={22} weight="duotone" aria-hidden="true" />
            </span>
            <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
              {t(comingSoon ? 'trial.soonTitle' : 'trial.lockedTitle')}
            </h3>
            <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
              {trialModuleCount(course) > 0
                ? t('trial.lockedBody', { count: trialModuleCount(course), total: modules.length })
                : comingSoon && t('detail.comingSoonNote')}
              {!comingSoon &&
                ` ${t(hasPaid ? 'trial.rejoin' : isCommercial ? 'trial.enrollPaid' : 'trial.enrollFree', { price: course.price, total: modules.length })}`}
            </p>
            {!comingSoon && trialModuleCount(course) > 0 && <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">{t('trial.kept')}</p>}
          </section>
        )}

        {!isEnrolled && !isLocked && (
          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-3.5 py-2 flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-display font-semibold text-[var(--accent-text)] truncate">
              {hasFullAccess
                ? t('lesson.previewBanner')
                : t('trial.banner', { num: moduleIndex + 1, count: trialModuleCount(course) })}
            </span>
            {onOpenCourseIntro && (
              <button
                type="button"
                onClick={() => onOpenCourseIntro(course.id)}
                className="text-[11.5px] font-display font-bold text-[var(--accent-primary)] underline shrink-0"
              >
                {t('myCourses.courseInfo')}
              </button>
            )}
          </div>
        )}

        {/* Compact Chapter Completion Indicator (hidden in School Mode — Module picker is already in top bar) */}
        {!isKidsCourse && (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setModuleDrawerOpen(true)}
            className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--accent-text)] text-[12px] font-display font-semibold transition-colors shrink-0"
          >
            {completedCount > 0 && (
              <CheckCircle
                size={16}
                weight="fill"
                className="text-[var(--success)] shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="tabular-nums">
              {t('lesson.chaptersProgressPill', {
                done: completedCount,
                total: totalChapters,
              })}
            </span>
            <CaretDown
              size={14}
              weight="bold"
              className="text-[var(--text-secondary)] shrink-0"
              aria-hidden="true"
            />
          </button>

          {!comingSoon && (
          <button
            type="button"
            disabled={!(isEnrolled && remainingCount === 0 && requiredStatus.pending > 0)}
            onClick={() => setSection('tasks')}
            className="text-[11px] font-medium text-[var(--text-secondary)] inline-flex items-center gap-1 min-w-0 disabled:cursor-default enabled:underline enabled:decoration-dotted"
          >
            <SealCheck
              size={15}
              weight={remainingCount === 0 ? 'fill' : 'duotone'}
              className={
                remainingCount === 0
                  ? 'text-[var(--success)] shrink-0'
                  : 'text-[var(--accent-text)] shrink-0'
              }
              aria-hidden="true"
            />
            <span className="truncate">
              {remainingCount === 0 && requiredStatus.pending > 0
                ? t('assign.pendingForCert', { count: requiredStatus.pending })
                : remainingCount === 0
                ? t('lesson.certUnlockedShort')
                : t('lesson.chaptersLeftForCert', { count: remainingCount })}
            </span>
          </button>
          )}
        </div>
        )}

        {/* Lesson | Tasks | Q&A (enrolled learners only; HIDDEN for Tahun 1-3 kids) */}
        {isAuthenticated && isEnrolled && !isKidsOnly && (
          <SegmentedTabs
            ariaLabel={t('lesson.sectionsAria')}
            value={section}
            onChange={setSection}
            items={[
              { id: 'lesson', label: t('lesson.sectionLesson') },
              {
                id: 'tasks',
                label: (
                  <span className="inline-flex items-center justify-center gap-1.5">
                    {t('lesson.sectionTasks')}
                    {pendingTaskCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-primary)] text-white text-[10.5px] font-bold leading-[18px] tabular-nums">
                        {pendingTaskCount}
                      </span>
                    )}
                  </span>
                ),
              },
              { id: 'qna', label: t('lesson.sectionQna') },
            ]}
          />
        )}

        {/* Stage Tab Switcher: 3 tabs for Kids, 4 tabs for Pro/Teen */}
        {view === 'lesson' && (
        <nav
          aria-label="Lesson stages"
          data-testid="lesson-stage-tabs"
          className={`grid gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl ${
            stageTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
          }`}
        >
          {stageTabs.map((tab) => {
            const active = stage === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-selected={active}
                onClick={() => updateStage(tab.key)}
                className={`py-2 rounded-lg text-[12.5px] leading-tight font-display text-center text-balance transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                    : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
        )}

        {/* STAGE 0: CONCEPT (REAL WEB LESSONS, VIDEO, ARTICLES, TRANSCRIPTS) */}
        {view === 'lesson' && stage === 0 && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {mascot && (!isKidsOnly || (lessonIndex === 0 && shownCard === 0)) && (
              <KidsDialogueStage course={course} module={activeModule} lang={lang} />
            )}
            {/* Sub-lesson switcher if module has multiple lessons */}
            {moduleLessons.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
                {moduleLessons.map((les, idx) => {
                  const active = idx === lessonIndex;
                  return (
                    <button
                      key={les.id}
                      type="button"
                      ref={active ? activeLessonPillRef : null}
                      onClick={() => openLesson(idx)}
                      className={`pressable shrink-0 max-w-[230px] px-3.5 h-9 rounded-full font-display text-[12px] font-semibold truncate border ${
                        active
                          ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                      }`}
                    >
                      {les.contentType === 'page' && (
                        <BookOpenText size={13} weight="bold" className="inline -mt-0.5 mr-1" aria-label={t('page.badge')} />
                      )}
                      {idx + 1}. {les.title}
                    </button>
                  );
                })}
              </div>
            )}

            {isKidsOnly && referenceCards}

            {/* Main Lesson Article & Module Overview Card */}
            {isKidsOnly ? (
            <>
            <KidsLessonCards
              lesson={activeSubLesson}
              title={activeSubLesson?.title || activeModule?.title}
              cards={kidsCards}
              index={shownCard}
              position={lessonIndex * 100 + shownCard}
              fill={!videoCard}
              // Sliding stays inside the lessons; going on to the next stage takes a tap.
              onNext={hasNextCard || hasNextLesson ? handlePrimaryAction : null}
              onBack={hasPreviousCard || hasPreviousLesson ? goBack : null}
            >
              {lessonExtras}
            </KidsLessonCards>
            {/* Under the card, so a small phone shows the first rule without scrolling. */}
            {videoCard}
            </>
            ) : (
            <SwipeCard
              key={activeModule?.id}
              cardKey={activeSubLesson?.id}
              position={lessonIndex}
              onNext={hasNextLesson ? handlePrimaryAction : null}
              onBack={hasPreviousLesson ? goBack : null}
              announce={activeSubLesson?.title}
            >
            <div className="flex flex-col gap-4">
            {videoCard}
            {referenceCards}
            <article data-testid="lesson-article" className="bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3">
              <div className="space-y-1">
                <p className="text-[11.5px] font-display font-semibold text-[var(--accent-text)]">
                  {course.title}
                </p>
                <h2 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)]">
                  {activeSubLesson?.title || activeModule?.title}
                </h2>
              </div>

              {activeSubLesson?.content ? (
                <MarkdownContent text={activeSubLesson.content} />
              ) : (
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {activeModule?.desc || course.shortDesc}
                </p>
              )}

              {activeModule?.desc && activeSubLesson?.content && !activeSubLesson.content.includes(activeModule.desc.slice(0, 30)) && (
                <div className="pt-2 border-t border-[var(--border-hairline)]/70">
                  <p className="text-[12.5px] text-[var(--text-muted)] leading-relaxed">
                    {activeModule.desc}
                  </p>
                </div>
              )}

              {lessonExtras}
            </article>
            </div>
            </SwipeCard>
            )}
          </section>
        )}

        {/* STAGE 1: INTERACTIVE LAB */}
        {view === 'lesson' && stage === 1 && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {!isKidsOnly && labKind !== 'capm' && <div className="bg-[var(--bg-subtle)] rounded-2xl p-4 flex items-start gap-3">
              <TerminalWindow size={20} weight="duotone" className="text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-[13.5px] font-bold text-[var(--text-primary)]">
                  {t('lesson.labTitle')}
                </p>
                <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed mt-0.5">
                  {activeModule?.desc || course.shortDesc}
                </p>
              </div>
            </div>}

            {labKind === 'school' && (
              <SchoolActivity
                key={`${activeModule.id}-${lang}`}
                problems={schoolActivities}
                kids={isKidsOnly}
                modCeria={modCeria}
                onSolved={() => setSolvedActivityModuleId(activeModule.id)}
              />
            )}

            {labKind === 'capm' && <CapmLab key={`${ownerEmail}-${activeModule.id}`} moduleId={activeModule.id} email={ownerEmail} />}

            {/* LAB A: PYTHON / AI BATCH RUNNER */}
            {labKind === 'python' && (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                    {t('lab.python')}
                  </h2>
                  <span className="font-mono text-[11px] text-[var(--accent-text)] bg-[var(--bg-subtle)] px-2.5 py-1 rounded-full">
                    main.py · {t('lesson.targetOutput')}
                  </span>
                </div>

                <pre className="w-full rounded-xl bg-[var(--inverse-surface)] text-white font-mono text-[12.5px] leading-relaxed p-3.5 overflow-x-auto">
{`limit = ${pyLimit}
step = ${pyStep}
total = 0

for n in range(1, limit + 1):
    total += n * step

print("Total =", total)`}
                </pre>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[var(--text-secondary)]">limit</span>
                      <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums">{pyLimit}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => { setPyLimit((v) => Math.max(1, v - 1)); setPyHasRun(false); }} className="flex-1 h-9 rounded-lg bg-[var(--bg-surface)] font-bold text-base text-[var(--text-primary)]">-</button>
                      <button type="button" onClick={() => { setPyLimit((v) => Math.min(8, v + 1)); setPyHasRun(false); }} className="flex-1 h-9 rounded-lg bg-[var(--bg-surface)] font-bold text-base text-[var(--text-primary)]">+</button>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[var(--text-secondary)]">step</span>
                      <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums">{pyStep}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => { setPyStep((v) => Math.max(1, v - 1)); setPyHasRun(false); }} className="flex-1 h-9 rounded-lg bg-[var(--bg-surface)] font-bold text-base text-[var(--text-primary)]">-</button>
                      <button type="button" onClick={() => { setPyStep((v) => Math.min(5, v + 1)); setPyHasRun(false); }} className="flex-1 h-9 rounded-lg bg-[var(--bg-surface)] font-bold text-base text-[var(--text-primary)]">+</button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPyHasRun(true)}
                  className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-2"
                >
                  <Play size={16} weight="fill" aria-hidden="true" />
                  <span>{t('lesson.runCode')}</span>
                </button>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {t('lesson.consoleOutput')}
                  </span>
                  <div
                    className={`rounded-xl p-3 font-mono text-[12px] leading-relaxed ${
                      isPythonSolved
                        ? 'bg-[var(--success-tint)] text-[var(--success-text)] border border-[var(--success-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {pyHasRun ? (
                      <>
                        <p className="opacity-75">Trace: {pyTerms.join(' + ')}</p>
                        <p className="font-bold">Total = {pyTotal}</p>
                        {isPythonSolved && <p className="font-sans font-semibold pt-1">{t('lesson.pythonSolved')}</p>}
                      </>
                    ) : (
                      <p className="opacity-70">{'>'} main.py ready...</p>
                    )}
                  </div>
                </div>
              </article>
            )}

            {/* LAB B: 2D LINEAR BALANCE SCALE (KSSM T1 / KSSR) */}
            {labKind === 'balance' && (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
                <div className="text-center">
                  <span className="inline-block px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] font-mono text-lg font-bold text-[var(--accent-text)] tabular-nums">
                    {balance.a === 1 ? 'x' : `${balance.a}x`}
                    {balance.b > 0 ? ` + ${balance.b}` : ''} = {balance.r}
                  </span>
                </div>

                <div className="py-4 px-2 flex flex-col items-center">
                  <div className="w-full max-w-[290px] transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `rotate(${balance.tilt}deg)` }}>
                    <div className="grid grid-cols-2 gap-4 items-end px-2 pb-1">
                      <div className="min-h-[56px] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2 flex flex-wrap items-center justify-center gap-1.5">
                        {Array.from({ length: balance.a }).map((_, idx) => (
                          <span key={`x-${idx}`} className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] text-white font-mono text-xs font-bold flex items-center justify-center">x</span>
                        ))}
                        {balance.b > 0 && (
                          <span className="px-2.5 h-8 rounded-lg bg-[var(--warm-tint)] border border-[var(--warm-border)] text-[var(--warm-text)] font-mono text-xs font-bold flex items-center justify-center">+{balance.b}</span>
                        )}
                      </div>
                      <div className="min-h-[56px] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2 flex items-center justify-center">
                        <span className="px-3.5 h-9 rounded-lg bg-[var(--success-tint)] border border-[var(--success-border)] text-[var(--success-text)] font-mono text-sm font-bold flex items-center justify-center tabular-nums">{balance.r}</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--accent-primary)]" />
                  </div>
                  <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[16px] border-b-[var(--border-strong)] mt-0.5" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => handleBalanceOp('sub5')} disabled={balance.b === 0} className="pressable min-h-[44px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-primary)] disabled:opacity-40">{t('lesson.balanceSub5')}</button>
                  <button type="button" onClick={() => handleBalanceOp('div2')} disabled={balance.a === 1} className="pressable min-h-[44px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-primary)] disabled:opacity-40">{t('lesson.balanceDiv2')}</button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  {isBalanceSolved ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--success-text)]">
                      <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                      {t('lesson.balanceSolved')}
                    </span>
                  ) : (
                    <span className="text-[var(--text-secondary)]">
                      {balance.tilt !== 0 ? t('lesson.balanceTipTilt') : t('lesson.balanceTipDefault')}
                    </span>
                  )}
                  <button type="button" onClick={() => setBalance({ a: 2, b: 5, r: 13, tilt: 0 })} className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)]">
                    <ArrowCounterClockwise size={14} />
                    {t('common.reset')}
                  </button>
                </div>
              </article>
            )}

            {/* LAB C: QUADRATIC PARABOLA GRAPH (KSSM T4 / ADD MATH) */}
            {labKind === 'quadratic' && (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[var(--accent-text)] bg-[var(--bg-subtle)] px-3 py-1 rounded-lg tabular-nums">
                    f(x) = {quad.a === 1 ? '' : quad.a === -1 ? '-' : quad.a}x²
                    {quad.c >= 0 ? ` + ${quad.c}` : ` - ${Math.abs(quad.c)}`}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {quad.a > 0 ? t('lesson.quadMin') : quad.a < 0 ? t('lesson.quadMax') : t('lesson.quadFlat')}
                  </span>
                </div>

                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2">
                  <svg viewBox="0 0 280 200" className="w-full h-44" role="img" aria-label="Parabola graph">
                    <line x1="0" y1="100" x2="280" y2="100" stroke="#94a3b8" strokeWidth="1.2" />
                    <line x1="140" y1="0" x2="140" y2="200" stroke="#94a3b8" strokeWidth="1.2" />
                    <path d={buildParabolaPath(quad.a, quad.c)} fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="140" cy={Math.max(12, Math.min(188, 100 - quad.c * 14))} r="5.5" fill="#006948" />
                  </svg>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>{t('lesson.quadCurvature')}</span>
                      <span className="font-mono text-[var(--accent-text)]">{quad.a}</span>
                    </div>
                    <input type="range" min="-2" max="2" step="0.5" value={quad.a} onChange={(e) => setQuad((q) => ({ ...q, a: Number(e.target.value) }))} className="w-full accent-[#1d4ed8]" />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>{t('lesson.quadIntercept')}</span>
                      <span className="font-mono text-[var(--success)]">{quad.c}</span>
                    </div>
                    <input type="range" min="-4" max="5" step="1" value={quad.c} onChange={(e) => setQuad((q) => ({ ...q, c: Number(e.target.value) }))} className="w-full accent-[#006948]" />
                  </label>
                </div>

                {isQuadSolved && (
                  <p className="text-xs font-semibold text-[var(--success-text)] flex items-center gap-1.5">
                    <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                    {t('lesson.quadSolved')}
                  </p>
                )}
              </article>
            )}

            {/* LAB D: KSSM NUMBER BASE BIT SWITCHER (Tingkatan 4 Bab 2 Asas Nombor) */}
            {labKind === 'bits' && (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                    {t('lesson.bitsTitle')}
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    {t('lesson.bitsPrompt', { target: bitsTarget })}
                  </p>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {BIT_VALUES.map((val, idx) => {
                    const on = Boolean(bits[idx]);
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setBits((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)))
                        }
                        className={`pressable rounded-xl p-2.5 flex flex-col items-center gap-1 border ${
                          on
                            ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80">{BIT_POWERS[idx]}</span>
                        <span className="font-mono text-lg font-bold">{on ? '1' : '0'}</span>
                        <span className="font-mono text-[10px] opacity-85">{val}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[var(--bg-subtle)] p-3 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[var(--text-secondary)]">{t('lesson.bitsCurrent')}:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {bitsString}₂ = {bitsDecimal}₁₀
                  </span>
                </div>

                {isBitsSolved && (
                  <p className="text-xs font-semibold text-[var(--success-text)] flex items-center gap-1.5">
                    <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                    {t('lesson.bitsSolved', { target: bitsTarget, binary: bitsString })}
                  </p>
                )}
              </article>
            )}

            {/* LAB E: DATA & BUSINESS SIMULATOR */}
            {labKind === 'data' && (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
                <div className="grid grid-cols-2 gap-2.5 tabular-nums">
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-secondary)]">{t('lesson.dataMargin')}</p>
                    <p className="font-mono text-base font-bold text-[var(--text-primary)]">RM {bizMargin}</p>
                  </div>
                  <div className={`rounded-xl p-3 ${isDataSolved ? 'bg-[var(--success-tint)] border border-[var(--success-border)]' : 'bg-[var(--bg-subtle)]'}`}>
                    <p className="text-[11px] text-[var(--text-secondary)]">{t('lesson.dataProfit')}</p>
                    <p className={`font-mono text-base font-bold ${bizProfit >= 200 ? 'text-[var(--success-text)]' : bizProfit < 0 ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'}`}>
                      RM {bizProfit}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>{t('lesson.dataPrice')}</span>
                      <span className="font-mono text-[var(--accent-text)]">RM {bizPrice}</span>
                    </div>
                    <input type="range" min="12" max="35" step="1" value={bizPrice} onChange={(e) => setBizPrice(Number(e.target.value))} className="w-full accent-[#1d4ed8]" />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>{t('lesson.dataUnits')}</span>
                      <span className="font-mono text-[var(--accent-text)]">{t('lesson.dataUnitsVal', { count: bizUnits })}</span>
                    </div>
                    <input type="range" min="10" max="60" step="5" value={bizUnits} onChange={(e) => setBizUnits(Number(e.target.value))} className="w-full accent-[#1d4ed8]" />
                  </label>
                </div>

                {isDataSolved && (
                  <p className="text-xs font-semibold text-[var(--success-text)] flex items-center gap-1.5">
                    <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                    {t('lesson.dataSolved', { profit: bizProfit })}
                  </p>
                )}
              </article>
            )}
          </section>
        )}

        {/* STAGE 2: NOTES & PAPER-SCAN (HIDDEN for Tahun 1-3 kids) */}
        {view === 'lesson' && stage === 2 && !isKidsOnly && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {takeawayItems.length > 0 && (
            <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3">
              <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('lesson.keyTakeaways')}
              </h2>

              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {activeModule?.desc || course.shortDesc}
              </p>

                <ul className="flex flex-col gap-2">
                  {takeawayItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[13px] text-[var(--text-primary)]">
                      <CheckCircle size={17} weight="fill" className="text-[var(--success)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
            </article>
            )}

            {/* Personal Notes & Paper-Scan Card */}
            <article className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                  {t('lesson.notesPaperScan')}
                </h2>
                {noteSavedBadge && (
                  <span className="text-[11px] font-semibold text-[var(--success-text)]">
                    {t('lesson.notesSaved')}
                  </span>
                )}
              </div>

              <textarea
                rows={4}
                value={personalNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder={t('lesson.notesPlaceholder')}
                className="w-full rounded-xl bg-[var(--bg-subtle)]/80 p-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
              />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--accent-text)] font-display text-[13px] font-semibold flex items-center justify-center gap-2"
              >
                <Camera size={18} weight="bold" aria-hidden="true" />
                <span>{t('lesson.scanPaper')}</span>
              </button>

              {worksheetMode === 'uploaded' && (
                <div className="rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3 text-xs text-[var(--warm-text)] space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Info size={15} weight="fill" aria-hidden="true" />
                    {t('lesson.attachedFile', { name: uploadedName })}
                  </p>
                  <p>{t('lesson.offlineScanNote')}</p>
                </div>
              )}
            </article>
          </section>
        )}

        {/* TASKS: assignments + topic discussion for this chapter */}
        {section === 'tasks' && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {/* Assignments attached to this module, enrolled learners only */}
            {moduleAssignments.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} user={user} />
            ))}

            {/* Topic discussion forum(s) attached to this module, enrolled learners only */}
            {moduleForums.length > 0 && (
              <button
                type="button"
                data-action="open-topic-discussion"
                onClick={() => setDiscussionOpen(true)}
                className="pressable w-full text-left rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <ChatsCircle size={20} weight="duotone" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-display font-semibold text-[var(--accent-text)] uppercase">
                      {t('forum.topicDiscussion')}
                    </p>
                    <p className="font-display text-[14px] font-semibold text-[var(--text-primary)] truncate mt-0.5">
                      {moduleForums.length === 1 ? moduleForums[0].title : t('forum.forumsCount', { count: moduleForums.length })}
                    </p>
                  </div>
                </div>
                <ArrowRight size={18} weight="bold" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              </button>
            )}

            {moduleAssignments.length === 0 && moduleForums.length === 0 && (
              <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
                <ChatsCircle size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
                <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">{t('lesson.noTasks')}</p>
              </div>
            )}
          </section>
        )}

        {/* Q&A with the instructor */}
        {section === 'qna' && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {/* Course Q&A, shared with the instructor */}
            <article
              data-testid="lesson-qna"
              className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3"
            >
              <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('qna.lessonTitle')}
              </h2>
              <CourseQnaPanel course={course} user={user} isAuthenticated={isAuthenticated} compact />
            </article>
          </section>
        )}

        {/* STAGE 3: REAL MULTI-QUESTION QUIZ FROM WEB DATABASE */}
        {view === 'lesson' && stage === 3 && (
          <section className="flex flex-col gap-4 animate-card-rise">
            {finalAssessmentLocked ? (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] text-[11px] font-display font-semibold">
                    {t('lesson.finalAssessment')}
                  </span>
                  <span className="text-[12px] font-display font-medium text-[var(--text-secondary)] tabular-nums">
                    {t('lesson.chaptersProgressPill', {
                      done: completedCount,
                      total: totalChapters,
                    })}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                    <SealCheck size={24} weight="duotone" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-[15.5px] font-bold text-[var(--text-primary)]">
                      {t('lesson.finalLockedTitle')}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {remainingAfterCurrent === 1
                        ? t('lesson.finalLockedBodySingle')
                        : t('lesson.finalLockedBody', {
                            count: remainingAfterCurrent,
                            total: totalChapters,
                          })}
                    </p>
                  </div>
                </div>
              </article>
            ) : currentQuiz ? (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-testid="quiz-mode-badge"
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-display font-semibold ${
                      isLatihan
                        ? 'bg-[var(--warm-tint)] text-[var(--warm-text)] border border-[var(--warm-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--accent-text)]'
                    }`}
                  >
                    {isLatihan
                      ? lang === 'ms'
                        ? 'Latihan'
                        : 'Practice'
                      : isUsingFinalAssessments
                      ? t('lesson.finalAssessment')
                      : t('lesson.moduleQuiz')}
                  </span>
                  <span
                    data-testid="quiz-counter"
                    className="text-[12px] font-display font-medium text-[var(--text-secondary)] tabular-nums"
                  >
                    {t('lesson.quizCounter', {
                      current: safeQuizIndex + 1,
                      total: visibleQuizzes.length,
                    })}
                  </span>
                </div>

                {/* Result Summary Card after submit (Group 3 & Step 7 rules) */}
                {quizSubmitted && (
                  <div
                    role="status"
                    data-testid="quiz-result-card"
                    data-quiz-mode={isLatihan ? 'latihan' : 'scored'}
                    data-quiz-passed={isQuizPassed ? 'true' : 'false'}
                    data-extra-star={earnedExtraStar ? 'true' : 'false'}
                    className={`rounded-2xl p-4 flex flex-col gap-2 border ${
                      isQuizPassed
                        ? 'bg-[var(--success-tint)] border-[var(--success-border)] text-[var(--success-text)]'
                        : 'bg-[var(--warm-tint)] border-[var(--warm-border)] text-[var(--warm-text)]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {isQuizPassed ? (
                        <SealCheck size={20} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <WarningCircle size={20} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div className="space-y-1 text-[13px] flex-1">
                        {isLatihan ? (
                          <>
                            <p className="font-display font-bold">
                              {lang === 'ms' ? 'Latihan Selesai' : 'Practice Completed'}
                            </p>
                            <p className="leading-relaxed opacity-90">
                              {lang === 'ms'
                                ? 'Latihan ringkas (< 5 soalan) selesai tanpa markah atau lencana lulus.'
                                : 'Short practice (< 5 questions) completed without score, star, or pass badge.'}
                            </p>
                          </>
                        ) : isQuizPassed ? (
                          <>
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <p className="font-display font-bold">
                                {lang === 'ms'
                                  ? `Lulus · Skor ${scorePct}%`
                                  : `Passed · Score ${scorePct}%`}
                              </p>
                              {earnedExtraStar && (
                                <span
                                  data-testid="quiz-extra-star-badge"
                                  className="px-2 py-0.5 rounded-full bg-[#FEF08A] text-[#854D0E] text-[11px] font-display font-bold"
                                >
                                  ⭐ {lang === 'ms' ? 'Bintang Tambahan' : 'Extra Star'}
                                </span>
                              )}
                            </div>
                            <p className="leading-relaxed opacity-90">
                              {lang === 'ms'
                                ? `${correctCount}/${activeQuizzes.length} jawapan betul (markah lulus ${passMark}%).`
                                : `${correctCount}/${activeQuizzes.length} correct (pass mark ${passMark}%).`}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="font-display font-bold">
                              {lang === 'ms'
                                ? `Skor ${scorePct}% · Belum Lulus (Perlu ${passMark}%)`
                                : `Score ${scorePct}% · Not Passed Yet (Need ${passMark}%)`}
                            </p>
                            <p className="leading-relaxed opacity-90">
                              {isSchool
                                ? lang === 'ms'
                                  ? 'Cuba semula tanpa had — hanya soalan yang salah akan kembali.'
                                  : 'Unlimited retries — only the missed questions will return.'
                                : lang === 'ms'
                                ? 'Cuba semula tanpa had sebagai percubaan baharu.'
                                : 'Unlimited retries as a fresh full attempt.'}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    {!isQuizPassed && (
                      <button
                        type="button"
                        data-action="review-wrong"
                        onClick={reviewNextWrong}
                        className="pressable min-h-[44px] rounded-xl bg-[var(--bg-surface)] border border-[var(--warm-border)] font-display text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        {t('lesson.reviewWrong')}
                      </button>
                    )}
                  </div>
                )}

                {DEMO_MODE && !quizSubmitted && (
                  <button
                    type="button"
                    data-action="demo-fill-quiz"
                    onClick={() => {
                      setAnswersByQId((prev) => ({ ...prev, ...Object.fromEntries(visibleQuizzes.map((q) => [q.id, q.correctKey])) }));
                      setQuizIndex(visibleQuizzes.length - 1);
                    }}
                    className="pressable min-h-[44px] px-4 rounded-xl border border-dashed border-[var(--warm-border)] bg-[var(--warm-tint)] text-[var(--warm-text)] font-display text-[13px] font-semibold"
                  >
                    {lang === 'ms' ? 'Ujian: isi jawapan betul' : 'Test: fill in right answers'}
                  </button>
                )}

                {/* Question Dots Switcher */}
                {visibleQuizzes.length > 1 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {visibleQuizzes.map((q, idx) => {
                      const answered = Boolean(answersByQId[q.id]);
                      const isCurrent = idx === safeQuizIndex;
                      const isRight = quizSubmitted && answersByQId[q.id] === q.correctKey;
                      const isWrong = quizSubmitted && answersByQId[q.id] !== q.correctKey;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          data-testid={`quiz-dot-${idx}`}
                          onClick={() => setQuizIndex(idx)}
                          className={`w-8 h-8 rounded-lg font-display text-[11.5px] font-bold transition-colors ${
                            isRight
                              ? 'bg-[var(--success)] text-white'
                              : isWrong
                              ? 'bg-[var(--danger)] text-white'
                              : isCurrent
                              ? 'bg-[var(--accent-primary)] text-white'
                              : answered
                              ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}

                <p
                  data-testid="quiz-question-text"
                  className="text-[15px] leading-relaxed font-medium text-[var(--text-primary)]"
                >
                  {currentQuiz.question}
                </p>

                <div className="flex flex-col gap-2.5">
                  {currentQuiz.options.map((opt) => {
                    const selected = selectedKeyForCurrent === opt.key;
                    const isEliminated = !quizSubmitted && eliminatedKeyForCurrent === opt.key;
                    const isCorrectOpt = opt.key === currentQuiz.correctKey;
                    const showCorrectHighlight = quizSubmitted && isCorrectOpt;
                    const showWrongHighlight = quizSubmitted && selected && !isCorrectOpt;

                    return (
                      <div key={opt.key} className="flex flex-col gap-1">
                        <button
                          type="button"
                          disabled={quizSubmitted || isEliminated}
                          data-eliminated={isEliminated ? 'true' : 'false'}
                          data-option-key={opt.key}
                          onClick={() => handleSelectOption(currentQuiz.id, opt.key)}
                          className={`pressable w-full min-h-[48px] p-3.5 rounded-xl flex items-center justify-between gap-2 text-left text-[13.5px] font-display ${
                            showCorrectHighlight
                              ? 'bg-[var(--success-tint)] ring-2 ring-[var(--success)] font-semibold text-[var(--text-primary)]'
                              : showWrongHighlight
                              ? 'bg-[var(--danger-tint)] ring-2 ring-[var(--danger)] font-semibold text-[var(--text-primary)]'
                              : isEliminated
                              ? 'bg-[var(--bg-subtle)]/40 text-[var(--text-muted)] line-through opacity-50 cursor-not-allowed'
                              : selected
                              ? 'bg-[var(--accent-tint)] ring-2 ring-[var(--accent-primary)] font-semibold text-[var(--text-primary)]'
                              : 'bg-[var(--bg-subtle)]/80 hover:bg-[var(--bg-container)] font-medium text-[var(--text-primary)]'
                          }`}
                        >
                          <span>
                            {opt.key.toUpperCase()}. {opt.text}
                          </span>
                          {isEliminated && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[10.5px] font-semibold text-[var(--accent-text)] no-underline shrink-0">
                              {lang === 'ms' ? 'Dibuang' : 'Removed'}
                            </span>
                          )}
                          {showCorrectHighlight && (
                            <CheckCircle size={20} weight="fill" className="text-[var(--success)] shrink-0" />
                          )}
                        </button>
                        {quizSubmitted && opt.explanation && (
                          <p
                            data-testid={`quiz-explanation-${opt.key}`}
                            className="px-3 text-[12px] leading-snug text-[var(--text-secondary)]"
                          >
                            {opt.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline Non-Overlapping Pulse & Owie Quiz Helper (School Mode) */}
                {isKidsCourse && (
                  <KidsQuizHelperBar
                    mood={kidsMascotMood}
                    mascot={mascot}
                    lang={lang}
                    conceptHint={currentQuiz.conceptHint || ''}
                    hintRevealed={hintRevealedForCurrent}
                    onRevealConceptHint={handleRevealConceptHint}
                    canRemoveWrong={
                      !isProfessionalFinal &&
                      !finalAssessmentLocked &&
                      Boolean(currentQuiz) &&
                      !quizSubmitted &&
                      (currentQuiz?.options?.length || 0) > 2
                    }
                    removeWrongUsed={Boolean(eliminatedKeyForCurrent)}
                    onRequestRemoveWrong={handleRequestRemoveWrong}
                    isLatihan={isLatihan}
                    extraStar={earnedExtraStar}
                  />
                )}

                {/* Professional Concept Hint (ONLY shown if question.conceptHint is authored; NO answer removal!) */}
                {!isKidsCourse && Boolean(currentQuiz.conceptHint) && !quizSubmitted && (
                  hintRevealedForCurrent ? (
                    <div
                      data-testid="pro-concept-hint-box"
                      className="rounded-xl bg-[var(--accent-tint)] px-3.5 py-2.5 text-[12.5px] text-[var(--accent-text)]"
                    >
                      {currentQuiz.conceptHint}
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid="quiz-concept-hint-btn"
                      onClick={handleRevealConceptHint}
                      className="pressable self-start h-10 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] font-display text-[12.5px] font-semibold"
                    >
                      {lang === 'ms' ? 'Petunjuk Konsep' : 'Concept Hint'}
                    </button>
                  )
                )}

                {quizSubmitted && isQuizPassed && isEnrolled && (
                  willCompleteCourse || remainingCount === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeModule?.id) {
                          saveQuizDraft(ownerEmail, course.id, activeModule.id, null);
                          onCompleteNode(course.id, activeModule.id);
                        }
                        onClose();
                        if (!willCompleteCourse) onOpenProfileCerts();
                      }}
                      className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] font-display text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkle size={16} weight="fill" aria-hidden="true" />
                      <span>{t('lesson.viewCert')}</span>
                    </button>
                  ) : (
                    <div className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                      <SealCheck
                        size={16}
                        weight="duotone"
                        className="text-[var(--accent-text)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {remainingAfterCurrent === 1
                          ? t('lesson.chapterCertProgressSingle')
                          : t('lesson.chapterCertProgressBanner', {
                              count: remainingAfterCurrent,
                            })}
                      </span>
                    </div>
                  )
                )}
              </article>
            ) : (
              <article className="bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-4">
                <span className="self-start px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] text-[11px] font-display font-semibold">
                  {t('lesson.moduleQuiz')}
                </span>
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-[var(--success-tint)] text-[var(--success)] flex items-center justify-center shrink-0">
                    <CheckCircle size={24} weight="duotone" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-[15.5px] font-bold text-[var(--text-primary)]">
                      {t('lesson.noQuizTitle')}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{t('lesson.noQuizBody')}</p>
                  </div>
                </div>
                <ul className="rounded-xl bg-[var(--bg-subtle)] p-3 flex flex-col gap-2">
                  {stageTabs.filter((tab) => tab.id !== 'quiz').map((tab) => (
                    <li key={tab.id} className="flex items-center justify-between text-[12.5px]">
                      <span className="font-display font-medium text-[var(--text-primary)]">{tab.label}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--success-text)]">
                        <CheckCircle size={14} weight="fill" className="text-[var(--success)]" aria-hidden="true" />
                        {t('common.done')}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            )}
          </section>
        )}
      </div>

      {/* Sticky Bottom Navigation */}
      <footer
        className="fixed bottom-0 inset-x-0 z-40 max-w-[430px] mx-auto footer-translucent px-4 pt-3 border-t border-[var(--border-hairline)]/60"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
      >
        {isLocked ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setModuleDrawerOpen(true)}
              className={`pressable h-11 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium ${comingSoon ? 'flex-1' : ''}`}
            >
              {t('trial.allChapters')}
            </button>
            {!comingSoon && (
              <button
                type="button"
                data-testid="locked-enroll"
                onClick={handleEnrollClick}
                className="pressable flex-1 h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold"
              >
                {t('detail.enrollCta')}
              </button>
            )}
          </div>
        ) : section !== 'lesson' ? (
          <button
            type="button"
            onClick={() => setSection('lesson')}
            className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold"
          >
            {t('lesson.backToLesson')}
          </button>
        ) : (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={prevStageKey === null && !hasPreviousLesson && !hasPreviousCard}
            onClick={goBack}
            className="pressable h-11 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium disabled:opacity-40"
          >
            {t('lesson.prevStage')}
          </button>

          <button
            type="button"
            data-testid="lesson-primary-cta"
            disabled={
              stage === 3 &&
              !finalAssessmentLocked &&
              visibleQuizzes.length > 0 &&
              !quizSubmitted &&
              safeQuizIndex === visibleQuizzes.length - 1 &&
              !allVisibleAnswered
            }
            onClick={handlePrimaryAction}
            className={`pressable flex-1 h-11 rounded-xl text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-45 ${
              stage === 3 && quizSubmitted && isQuizPassed
                ? 'bg-[var(--success)] hover:bg-[var(--success-dark)]'
                : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            {stage === 3 && quizSubmitted && isQuizPassed && (
              <Check size={17} weight="bold" aria-hidden="true" />
            )}
            <span>{primaryCtaLabel}</span>
            {!(stage === 3 && quizSubmitted && isQuizPassed) && (
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>
        )}
      </footer>

      {/* Topic discussion forums for the active module */}
      <BottomSheet open={discussionOpen} onClose={() => setDiscussionOpen(false)} title={t('forum.topicDiscussion')}>
        <div className="max-h-[70dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 pb-2">
          <CourseForumsPanel
            course={course}
            viewer={{ name: user?.name || 'CoPED learner', email: user?.email || '', role: 'learner' }}
            moduleId={activeModule?.id}
            initialForumId={moduleForums.length === 1 ? moduleForums[0].id : null}
            onExit={() => setDiscussionOpen(false)}
          />
        </div>
      </BottomSheet>

      {/* Chapter List Drawer with Completion Checkmarks */}
      <BottomSheet
        open={moduleDrawerOpen}
        onClose={() => setModuleDrawerOpen(false)}
        title={t('lesson.chapterListTitle', {
          done: completedCount,
          total: totalChapters,
        })}
      >
        <div className="space-y-3 pb-2">
          <div className="max-h-[50dvh] overflow-y-auto scroll-contain space-y-2 -mx-1 px-1 py-1">
            {modules.map((mod, idx) => {
              const active = idx === moduleIndex;
              const isDone = completedSet.has(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    selectChapter(idx);
                    setModuleDrawerOpen(false);
                  }}
                  className={`pressable w-full p-3 rounded-xl flex items-center gap-3 text-left ${
                    active
                      ? 'bg-[var(--accent-tint)] ring-2 ring-[var(--accent-primary)]'
                      : isDone
                      ? 'bg-[var(--success-tint)]/70 border border-[var(--success-border)]/70'
                      : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)]'
                  }`}
                >
                  {isDone ? (
                    <span className="w-7 h-7 rounded-lg bg-[var(--success)] text-white flex items-center justify-center shrink-0">
                      <CheckCircle size={17} weight="fill" aria-hidden="true" />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-lg font-display text-xs font-bold flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-surface)] text-[var(--accent-text)]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] truncate">
                      {mod.title}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-secondary)]">
                      {t('common.lessons', {
                        count: mod.lessonsCount || mod.lessons?.length || 1,
                      })}{' '}
                      · {mod.duration}
                    </p>
                  </div>

                  {isDone ? (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[10.5px] font-display font-semibold shrink-0">
                      {t('lesson.chapterStatusDone')}
                    </span>
                  ) : active ? (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--accent-text)] text-[10.5px] font-display font-semibold shrink-0">
                      {t('lesson.chapterStatusCurrent')}
                    </span>
                  ) : !canOpenModule(course, idx, hasFullAccess) ? (
                    <Lock size={16} weight="fill" className="text-[var(--text-muted)] shrink-0" aria-label={t('trial.locked')} />
                  ) : null}
                </button>
              );
            })}
          </div>

          {!comingSoon && (
          <div
            className={`rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-[12px] border ${
              remainingCount === 0
                ? 'bg-[var(--success-tint)] border-[var(--success-border)] text-[var(--success-text)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            <SealCheck
              size={17}
              weight={remainingCount === 0 ? 'fill' : 'duotone'}
              className={
                remainingCount === 0
                  ? 'text-[var(--success)] shrink-0'
                  : 'text-[var(--accent-text)] shrink-0'
              }
              aria-hidden="true"
            />
            <span>
              {remainingCount === 0
                ? t('lesson.chapterCertUnlockedBanner')
                : remainingCount === 1
                ? t('lesson.chapterCertProgressSingle')
                : t('lesson.chapterCertProgressBanner', {
                    count: remainingCount,
                  })}
            </span>
          </div>
          )}
        </div>
      </BottomSheet>

      {/* Paid Course Enroll Confirmation from Preview */}
      <BottomSheet
        open={showCommercialConfirm}
        onClose={() => setShowCommercialConfirm(false)}
        title={t('enroll.confirmTitle')}
      >
          <div className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {course.title} · RM {course.price}
            </p>
            <p
              data-testid="enroll-demo-label"
              className="text-center text-[12px] font-display font-semibold text-[var(--warm-text)]"
            >
              {t('checkout.demoNotice')}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setShowCommercialConfirm(false)} className="h-11 rounded-xl bg-[var(--bg-subtle)] font-display text-sm font-semibold text-[var(--text-primary)]">
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCommercialConfirm(false);
                  setIsCheckoutOpen(true);
                }}
                className="h-11 rounded-xl bg-[var(--accent-primary)] font-display text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5"
              >
                <GraduationCap size={16} weight="bold" aria-hidden="true" />
                <span>RM {course.price}</span>
              </button>
            </div>
          </div>
      </BottomSheet>

      {isCheckoutOpen && (
        <CheckoutScreen
          course={course}
          onClose={() => setIsCheckoutOpen(false)}
          onConfirmPayment={(paymentInfo) => {
            setIsCheckoutOpen(false);
            onEnrollFromTopic?.(course, activeModule || node, stage, paymentInfo);
          }}
        />
      )}

      {/* Compact Animated Pulse & Owie Buddy on Lab & Notes in School Mode */}
      {mascot && view === 'lesson' && ((stage === 1 && !isKidsOnly) || stage === 2) && (
        <KidsMiniBuddy course={course} mood={kidsMascotMood} lang={lang} />
      )}

      {modCeria && stage === 3 && quizSubmitted && isQuizPassed && (isScoredQuiz || scorePct === 100) && <Confetti />}

      <SpotlightTutorial active={ftueActive && !isLocked} kids={isKidsOnly} onNext={onFtueNext} onSkip={onFtueSkip} />
    </div>
  );
}
