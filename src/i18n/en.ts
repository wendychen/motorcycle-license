import type { Messages } from "@/i18n/zh-TW";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const en: Messages = {
  meta: {
    title: "Taiwan Motorcycle License Quiz",
    description:
      "Practice for Taiwan's motorcycle written test with all 808 text questions from the Highway Bureau's official bank (115.1). The full exam has 50 questions, including 15 hazard-perception questions.",
    ogDescription:
      "All 808 official questions for Taiwan's motorcycle written test, with tricky-question drills, a mistakes book and exam-style practice.",
  },
  shell: {
    appName: "Motorcycle License Quiz",
    edition: "Official question bank · 115.1",
    nav: {
      hub: "Study hub",
      scenes: "Scenes",
      traps: "Tricky",
      exam: "Mock exam",
      sheet: "Numbers",
    },
    navMain: "Main",
    navMobile: "Navigation",
    language: "Language",
  },
  arches: {
    arch1: {
      numeral: "1",
      title: "Correct Concepts and Attitudes",
      blurb: "Traffic awareness, riding attitude and the rules",
    },
    arch2: {
      numeral: "2",
      title: "Proactive Yielding Culture",
      blurb: "Yielding at intersections, pedestrian safety and large-vehicle risks",
    },
    arch3: {
      numeral: "3",
      title: "Safe Driving Skills",
      blurb: "Following distance, lights, handling incidents and riding safely",
    },
  },
  topics: {
    cargo: { short: "Carrying loads", full: "Carrying loads" },
    accidents: {
      short: "Accident prevention & response",
      full: "Accident prevention & response",
    },
    prohibited: {
      short: "Prohibited behavior",
      full: "Prohibited behavior (drunk riding, phone use, dangerous riding)",
    },
    inspection: { short: "Vehicle checks", full: "Vehicle checks (equipment, lights)" },
    general: {
      short: "Rail crossings, insurance, eco-riding, weather & ethics",
      full: "Rail crossings, compulsory insurance, eco-riding, bad weather & riding ethics",
    },
    intersections: {
      short: "Intersection safety",
      full: "Intersection safety (signalized, unsignalized, yielding to pedestrians)",
    },
    "large-vehicles": {
      short: "Large vehicles",
      full: "Large vehicles (inner wheel difference, blind spots, not riding alongside)",
    },
    turning: { short: "Turning", full: "Turning (left, right and U-turns)" },
    "on-the-road": {
      short: "While riding",
      full: "While riding (safe following distance, watching the vehicle ahead)",
    },
    lights: {
      short: "Using lights",
      full: "Using lights (headlights, fog lights, turn signals)",
    },
  },
  home: {
    heroAlt:
      "A dark green motorcycle parked at a mountain lookout in Taiwan, with misty hills behind",
    eyebrow: "Motorcycle written test · Official bank 115.1",
    titleLine1: "Twist the throttle with nerve,",
    titleLine2: "pick your answers with care.",
    intro:
      "808 text questions, from tricky ones to exam-style practice, step by step until you're ready. The real test is 50 questions in 30 minutes; 85 passes.",
    ctaTraps: "Start with 15 tricky questions",
    ctaExam: "Mock exam",
    hero: {
      scenesLabel: "Road scenes",
      dragHint: "Drag to look around",
      practiceScene: (n) => `Practise this scene · ${plural(n, "question")}`,
      viewOnMap: "Open the scene map",
      sceneAlt: (name) => `3D road scene: ${name}`,
    },
    stats: {
      seen: "Seen",
      accuracy: "Accuracy",
      attempts: (n) => plural(n, "answer"),
      notStarted: "Not started",
      review: "To review",
      reviewHint: "Last answer wrong",
      best: "Best mock score",
      bestHint: "Text-question exam",
      notPracticed: "No exam yet",
    },
    hardRate: (rate) =>
      `Tricky-question accuracy ${rate}%. Number, "which is incorrect" and sign questions deserve extra time.`,
    archesHeading: "The three parts of the question bank",
    archMeta: (numeral, from, to, share) =>
      `Part ${numeral} · Q${from}–${to} · ${share}% of the exam`,
    draw20: "Draw 20",
    tools: {
      review: "Due for review",
      reviewBody: (n) =>
        n
          ? `${plural(n, "question")} due now. Correct answers come back after 1, 3, 7, 14 and 30 days.`
          : "Nothing due yet. Answered questions are scheduled for review as you go.",
      mistakes: "Mistakes",
      mistakesBody: (n) =>
        n
          ? `${plural(n, "question")} to fix. Answer one correctly once and it leaves the list.`
          : "Questions you get wrong collect here.",
      signs: "Sign & picture questions",
      signsBody: "Questions with the official bank's illustrations. Read the picture and answer.",
      unseen: "Not seen yet",
      unseenBody: "Only questions this device hasn't shown you.",
      sheet: "Numbers to memorize",
      sheetBody:
        "Fines, distances, speeds and time limits, where the options are deliberately close.",
      hazard: "Hazard-perception videos",
      hazardBody:
        "The real test has 15 hazard-perception questions (30%), which aren't in the 808-question PDF. Here are the Highway Bureau's 10 practice videos.",
      bookmarks: "Bookmarks",
      bookmarksBody: "Bookmark questions while answering and review them together later.",
    },
    searchLabel: "Search by question number or keyword",
    searchPlaceholder: "e.g. alcohol, 30 meters, 42",
    noMatch: "No matching questions.",
    footer:
      "Questions and answers come from the Highway Bureau's official motorcycle written-test bank (115.1); English text is the bureau's official English edition. These 808 text questions are part of the full 1,050-question bank; sign questions include the original illustrations. If the law changes, the Ministry of Transportation's announcements take precedence. Your progress is stored only on this device.",
    links: {
      bankPdf: "Official question bank (PDF)",
      rules: "MOTC laws and regulations",
      officialExam: "Official full mock exam (MVDIS)",
    },
    transfer: {
      title: "Back up or move your progress",
      hint: "Save this device's progress as a file, then import it on another device. (Automatic sync after signing in is coming.)",
      export: "Export progress",
      import: "Import progress",
      confirm: (file) => `Replace this device's progress with "${file}"?`,
      replace: "Replace",
      cancel: "Cancel",
      done: "Progress imported.",
      error: (reason) => `Couldn't import: ${reason}`,
    },
    reset: {
      ask: "Clear the practice history on this device?",
      confirm: "Clear",
      cancel: "Cancel",
      button: "Clear practice history",
    },
  },
  hub: {
    title: "Study hub",
  },
  menu: {
    open: "Menu",
    close: "Close menu",
    practice: "Practice",
    reference: "Reference",
    progress: "My progress",
  },
  landing: {
    tagline: "Ride into every question",
    exam: "Mock exam",
    spots: (n) => plural(n, "spot"),
    related: "Related questions",
    relatedTitle: (scene) => `Related questions: ${scene}`,
    practiseSpot: (name, n) => `${name} · practise ${n}`,
    explore: "Explore",
    fitAll: "Fit all",
    collapseList: "Collapse list",
    expandList: "Expand list",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomHint: "Drag to rotate · scroll or pinch to zoom",
    dragPanel: "Drag to move the panel (arrow keys work too; double-click to reset)",
    done: "Done",
  },
  practice: {
    titles: {
      traps: "Tricky questions",
      mistakes: "Mistakes",
      signs: "Sign & picture questions",
      unseen: "Not seen yet",
      bookmarks: "Bookmarks",
      arch: "Practice by part",
      topic: "Practice by topic",
      spot: "Scene practice",
      scene: "Scene practice",
      review: "Due for review",
      random: "Random practice",
      one: "Single question",
    },
    archFallback: "Part",
    topicFallback: "Topic",
    count: (n) => `${plural(n, "question")}, answers shown as you go`,
    loading: "Picking questions…",
    emptyTitle: (title) => `${title}: nothing here yet`,
    empty: {
      review: "Nothing is due for review yet. Answered questions are scheduled as you practise.",
      mistakes:
        "No questions to fix right now. Questions you answer wrong appear here and leave after one correct answer.",
      bookmarks: "Bookmark questions while answering and they'll collect here.",
      unseen:
        "You've seen every question on this device. Drill the tricky ones or try the mock exam.",
      other: "There are no questions in this range.",
    },
    goTraps: "Go to tricky questions",
    back: "Back",
    itemNav: "Previous and next question",
    itemShort: (id) => `Q${id}`,
    prevItem: "Previous",
    nextItem: "Next",
  },
  exam: {
    loading: "Building your exam…",
    intro:
      "The real written test is 50 questions in 30 minutes, 85 to pass, including 15 hazard-perception questions (30%). This mock covers the 35 text questions, drawn in the official category proportions. It has no video questions and isn't an official pass mark.",
    title: "Mock exam",
    subtitle: "35 questions · timed",
    officialLink: "Take the official full mock exam (MVDIS)",
  },
  session: {
    prev: "Previous",
    next: "Next",
    finish: "See results",
    submit: (answered, total) => `Submit · ${answered}/${total} answered`,
    keyboardHint: "Press 1, 2 or 3 to answer; arrow keys to move between questions.",
    timeLeft: (m, s) => `${m} min ${s} s left`,
    questionNav: "Questions",
    navItem: (n, answered, flagged) =>
      `Question ${n}${answered ? ", answered" : ""}${flagged ? ", flagged" : ""}`,
    confirmLabel: "Confirm submission",
    unansweredWarn: (n) => `${plural(n, "question")} unanswered. Blanks count as wrong.`,
    submitAnyway: "Submit anyway",
    keepGoing: "Keep answering",
  },
  question: {
    officialNo: (id) => `Official Q${id}`,
    practised: (seen, right) => `Practised ${plural(seen, "time")} · ${right} correct`,
    flag: "Flag for later",
    bookmark: "Bookmark this question",
    imageAlt: (id) => `Illustration for official question ${id}`,
    figurePrompt: "Answer based on the illustration above.",
    viewPdf: (id) => `View question ${id} in the official PDF`,
    options: "Options",
    correct: "Correct",
    incorrect: "Incorrect",
    memo: "My notes",
    memoHelp: "Saved automatically on this device",
    memoPlaceholder: "Note the key point or what's easy to mix up…",
  },
  plan: {
    title: "Study plan",
    intro:
      "Add your dates, pick a daily pace, and see when you'll get through the bank once, twice and three times.",
    sentence: [
      "Your driving school class runs from ",
      " to ",
      ". Your written exam is on ",
      ", and your skill test is on ",
      ".",
    ],
    dateLabels: {
      classStart: "Class start date",
      classEnd: "Class end date",
      writtenExam: "Written exam date",
      skillExam: "Skill test date",
    },
    countdown: (label, days) =>
      days > 0
        ? `${label} in ${plural(days, "day")}`
        : days === 0
          ? `${label} today`
          : `${label} has passed`,
    written: "Written exam",
    skill: "Skill test",
    writtenShort: "Written",
    skillShort: "Skill",
    paceTitle: "Daily practice",
    pace: (n) => `${n} questions a day`,
    roundsTitle: "Three rounds",
    roundsNote: (bank) => `One round = ${bank} answers (answering a question again counts).`,
    roundLabel: (n) => `Round ${n}`,
    roundDone: "Done",
    finishOn: (date, days) =>
      days === 0 ? `Finishes today (${date})` : `Finishes ${date}, in ${plural(days, "day")}`,
    beforeExam: "Before the written exam",
    afterExam: "After the written exam",
    suggest: (rounds, n) =>
      `To finish ${rounds} rounds the day before your written exam, practise ${n} a day.`,
    suggestTooMany: (n) =>
      `Three rounds before the exam would take ${n} a day, over the limit. Aim for two rounds instead:`,
    use: (n) => `Use ${n} a day`,
    noExam: "Add your written exam date to see a suggested daily pace.",
    chart: {
      title: "Questions answered",
      actual: "Actual",
      planned: "Plan",
      classPeriod: "Class period",
      aria: "Cumulative answers: the solid line is what you've done, the dashed line is the plan at your current pace, and horizontal lines mark the three rounds.",
    },
  },
  admin: {
    title: "Admin",
    intro:
      "When the admin is signed in, practice progress syncs automatically across your devices. Guests don't sign in; their progress stays on their own device.",
    notConfigured:
      "Admin sign-in isn't set up yet. Add ADMIN_PASSWORD and SESSION_SECRET to the Vercel project's environment variables, then redeploy.",
    username: "Username",
    password: "Password",
    signIn: "Sign in",
    signOut: "Sign out",
    signedIn: "Signed in as admin",
    syncing: "Syncing…",
    synced: (time) => (time ? `Synced (${time})` : "Synced"),
    syncError: "Sync failed; it will retry.",
    syncNow: "Sync now",
    noDatabase: "No database connected yet, so progress stays on this device for now.",
    syncExplained:
      "Sign in on any device and progress merges: each question keeps the copy with more practice, and bookmarks, notes, mock exams and daily counts are combined, never overwritten.",
    guestNote:
      "Only the admin signs in. Guests just use the app; their progress stays on their device.",
    comingSoon: "Editing questions, explanations and photos is coming in the next phase.",
    errors: {
      invalid: "Wrong username or password.",
      locked: "Too many attempts. Try again in 15 minutes.",
      unconfigured: "Admin sign-in isn't set up yet.",
      network: "Couldn't connect. Try again later.",
    },
    cloudSynced: "Progress synced",
    cloudSyncing: "Syncing progress",
    cloudError: "Progress sync failed",
  },
  explain: {
    title: "Explanation",
    none: "No explanation yet.",
    edit: "Edit",
    write: "Write one",
    zh: "繁體中文",
    en: "English",
    save: "Save",
    cancel: "Cancel",
    saveError: "Couldn't save. Try again later.",
  },
  ai: {
    title: "Ask AI",
    defaultAsk: "Why is this the right answer, and what's wrong with the others?",
    ask: "Ask",
    asking: "Thinking…",
    insert: "Insert into memo",
    inserted: "Added to memo",
    memoPrefix: "AI: ",
    error: (reason) => `AI couldn't answer: ${reason}`,
    notConfigured: "AI isn't set up (add AI_MODEL and AI_API_KEY or AI_BASE_URL in Vercel).",
  },
  rule: {
    note: "This answer depends on a legal number (a fine, points, a deadline). The exam grades by the official bank's answer; if the law has since changed, the current text applies on the road.",
    link: "Check current law",
  },
  mistakes: {
    title: "Mistakes list",
    intro: (n) =>
      `${plural(n, "question")} whose last answer was wrong, with the correct answer, explanation and your memo, ready to print.`,
    print: "Print / save as PDF",
    practise: "Practise these",
    empty: "No wrong answers right now.",
    hubBody:
      "Every wrong answer with its correct answer, explanation and memo, on one printable page.",
  },
  photos: {
    title: "See it on the road",
    enlarge: "Enlarge photo",
    close: "Close",
    credit: (author, license) => `Photo: ${author} (${license})`,
  },
  result: {
    examEyebrow: "Mock exam result",
    practiceEyebrow: "This round",
    percentSuffix: "% correct",
    outOf: (total) => ` / ${total}`,
    examSummary: (c, t) =>
      `${c} of ${t} correct. This is your text-question score; hazard-perception and scenario questions aren't included.`,
    practiceSummary: (c) =>
      `${plural(c, "correct answer")}. Wrong answers go to Mistakes and leave after one correct answer.`,
    time: (m, s) => `Time: ${m} min ${s} s`,
    retakeExam: "Try another exam",
    againTraps: "Another round of tricky questions",
    reviewMistakes: "Review mistakes only",
    toggleLog: (open, misses) =>
      `${open ? "Hide" : "Show"} answers · ${misses ? `${plural(misses, "question")} to review` : "all correct"}`,
    questionNo: (id) => `Q${id}`,
    right: "Correct",
    wrong: "Wrong",
    hardTag: "Tricky",
    figureReview: "Picture question: answer from the illustration.",
    youPicked: (option) => `You chose: ${option}`,
    blank: "Left blank.",
    correctAnswer: (option) => `Correct answer: ${option}.`,
  },
  scenes: {
    title: "Scene map",
    intro: (n, scenes) =>
      `All ${n} questions grouped by where you'd meet them, across ${scenes} road scenes. Pick a spot to practise every question about it.`,
    practiceScene: (n) => `Practise this scene · ${plural(n, "question")}`,
    practiceSpot: (n) => `Practise ${n}`,
    alsoNote: "Dashed: mainly belongs to another scene, applies here too",
    legendTitle: "Times practised",
    legendWrong: "Last answer wrong",
    chipLabel: (id, seen, right, wrong) =>
      seen
        ? `Q${id} · practised ${plural(seen, "time")} · ${right} correct${wrong ? " · last answer wrong" : ""}`
        : `Q${id} · not practised yet`,
    coverage: (done, total) => `${done} of ${total} practised`,
    coverageAria: (detail) => `Questions by times practised: ${detail}`,
    timesLabel: (label) => `Practised ${label}×`,
    questionLink: (id) => `Question ${id}`,
  },
  sheet: {
    title: "Numbers to memorize",
    intro: (n) =>
      `In these questions the options differ only by a number or time limit. Learn the number in the correct answer, then reread the question. ${plural(n, "question")} in total.`,
    placeholder: "Search alcohol, meters, fine, years",
    searchLabel: "Search number questions",
    archHeading: (numeral, title) => `Part ${numeral} · ${title}`,
    questionNo: (id) => `Q${id}`,
    dontConfuse: (decoys) => `Not ${decoys.join(", ")}`,
    noMatch: "No matching number questions.",
  },
  hazard: {
    title: "Hazard-perception videos",
    intro:
      "The full official bank has 1,050 questions; the published 115.1 PDF contains the 808 text questions and no hazard-perception questions. The real test is 50 questions in 30 minutes, 85 to pass, with 15 hazard-perception questions (30%). These are the Highway Bureau's 10 practice videos, not the full hazard-perception bank. If exam rules or traffic laws change, MOTC announcements take precedence. While watching, look out for anything blocking your view, blind spots and what other road users might do next.",
    video: (n) => `Video ${n}`,
    fallback: "If the video is blank, open the Highway Bureau's original file",
    officialExam: "Take the official full mock exam (MVDIS)",
    rules: "Current MOTC traffic laws",
  },
  error: {
    title: "Something went wrong",
    fallback: "An unexpected error occurred.",
    retry: "Try again",
  },
};

export default en;
