// db.js - Mock Database Service using localStorage

// Default Mock Notes
const DEFAULT_NOTES = [
  {
    id: "note-1",
    title: "Mitosis and Cell Division",
    type: "TXT",
    status: "Ready",
    content: "Mitosis is a process of cell duplication, or reproduction, during which one cell gives rise to two genetically identical daughter cells. The phases of mitosis are Prophase, Metaphase, Anaphase, and Telophase. Cytokinesis is the division of the cytoplasm.",
    dateAdded: "2026-06-10"
  },
  {
    id: "note-2",
    title: "Introduction to Quantum Physics",
    type: "PDF",
    status: "Ready",
    content: "Quantum mechanics is a fundamental theory in physics that provides a description of the physical properties of nature at the scale of atoms and subatomic particles. Key concepts include wave-particle duality, quantization of energy, and the uncertainty principle.",
    dateAdded: "2026-06-11"
  },
  {
    id: "note-3",
    title: "Organic Chemistry Nomenclature",
    type: "PDF",
    status: "Ready",
    content: "IUPAC nomenclature of organic chemistry is a method of naming organic chemical compounds as recommended by the IUPAC. Alkanes are single bonded carbons, Alkenes contain double bonds, and Alkynes contain triple bonds.",
    dateAdded: "2026-06-12"
  }
];

// Default Quiz History
const DEFAULT_QUIZ_HISTORY = [
  {
    id: "quiz-h1",
    noteId: "note-1",
    title: "Mitosis and Cell Division Quiz",
    difficulty: "Hard",
    adaptive: true,
    questionsCount: 20,
    score: 17,
    accuracy: 85,
    dateCreated: "2026-06-08",
    completed: true
  },
  {
    id: "quiz-h2",
    noteId: "note-2",
    title: "Introduction to Quantum Physics Quiz",
    difficulty: "Medium",
    adaptive: false,
    questionsCount: 10,
    score: 8,
    accuracy: 80,
    dateCreated: "2026-06-11",
    completed: true
  },
  {
    id: "quiz-h3",
    noteId: "note-3",
    title: "Organic Chemistry Nomenclature Quiz",
    difficulty: "Easy",
    adaptive: false,
    questionsCount: 10,
    score: 9,
    accuracy: 90,
    dateCreated: "2026-06-12",
    completed: true
  }
];

// Initialize localStorage if empty
function initializeDB() {
  if (!localStorage.getItem("adaptiquiz_notes")) {
    localStorage.setItem("adaptiquiz_notes", JSON.stringify(DEFAULT_NOTES));
  }
  if (!localStorage.getItem("adaptiquiz_history")) {
    localStorage.setItem("adaptiquiz_history", JSON.stringify(DEFAULT_QUIZ_HISTORY));
  }
  // Store default streak and revisions
  if (!localStorage.getItem("adaptiquiz_streak")) {
    localStorage.setItem("adaptiquiz_streak", "5 Days");
  }
  if (!localStorage.getItem("adaptiquiz_revisions")) {
    localStorage.setItem("adaptiquiz_revisions", "3");
  }
}

initializeDB();

// Database Operations
export const DB = {
  // Notes CRUD
  getNotes() {
    return JSON.parse(localStorage.getItem("adaptiquiz_notes")) || [];
  },

  getNote(id) {
    const notes = this.getNotes();
    return notes.find(n => n.id === id);
  },

  saveNotes(notes) {
    localStorage.setItem("adaptiquiz_notes", JSON.stringify(notes));
  },

  addNote(title, type, content, status = "Ready") {
    const notes = this.getNotes();
    const newNote = {
      id: "note-" + Date.now(),
      title,
      type: type.toUpperCase(),
      status,
      content,
      dateAdded: new Date().toISOString().split('T')[0]
    };
    notes.push(newNote);
    this.saveNotes(notes);
    return newNote;
  },

  updateNoteStatus(id, status) {
    const notes = this.getNotes();
    const idx = notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      notes[idx].status = status;
      this.saveNotes(notes);
    }
  },

  deleteNote(id) {
    const notes = this.getNotes();
    const filtered = notes.filter(n => n.id !== id);
    this.saveNotes(filtered);
    return true;
  },

  // Quiz History CRUD
  getHistory() {
    return JSON.parse(localStorage.getItem("adaptiquiz_history")) || [];
  },

  saveHistory(history) {
    localStorage.setItem("adaptiquiz_history", JSON.stringify(history));
  },

  addHistory(quizResult) {
    const history = this.getHistory();
    const result = {
      id: "quiz-h-" + Date.now(),
      ...quizResult,
      dateCreated: new Date().toISOString().split('T')[0],
      completed: true
    };
    history.push(result);
    this.saveHistory(history);
    return result;
  },

  clearHistory() {
    localStorage.setItem("adaptiquiz_history", JSON.stringify([]));
  },

  // Dashboard Stats Calculations
  getStats() {
    const history = this.getHistory();
    const totalQuizzes = history.length;
    
    // Average accuracy
    let avgAccuracy = 0;
    if (totalQuizzes > 0) {
      const sum = history.reduce((acc, q) => acc + (q.accuracy || 0), 0);
      avgAccuracy = Math.round(sum / totalQuizzes);
    } else {
      avgAccuracy = 0;
    }

    const streak = localStorage.getItem("adaptiquiz_streak") || "0 Days";
    const revisions = localStorage.getItem("adaptiquiz_revisions") || "0";

    return {
      totalQuizzes,
      avgAccuracy,
      streak,
      revisions
    };
  },

  getAccuracyTrend() {
    // Generate an accuracy trend for the last 7 quizzes or mock weekly points
    const history = this.getHistory();
    
    // Default trend matching screenshot if we have only default history
    if (history.length === 3 && history[0].id === "quiz-h1") {
      return {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        data: [70, 72, 78, 77, 81, 80, 84] // Matches the graph visual in screenshot
      };
    }

    // Otherwise calculate dynamically from the last 7 history items, sorting chronologically
    const sorted = [...history].sort((a,b) => new Date(a.dateCreated) - new Date(b.dateCreated));
    const recent = sorted.slice(-7);
    
    const labels = recent.map((item, idx) => {
      // Return day of the week or short title
      const date = new Date(item.dateCreated);
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return days[date.getDay()] + ` (${idx + 1})`;
    });

    const data = recent.map(item => item.accuracy);

    // Pad arrays if less than 5 items for a nice look
    while (labels.length < 5) {
      labels.unshift('Prev');
      data.unshift(70 + Math.floor(Math.random() * 10)); // Seed starting points
    }

    return { labels, data };
  },

  getTopicMastery() {
    // Radar Chart mastery scores: Biology, Physics, Chemistry, Math, History
    // Calculate based on history subject titles or default standard values matching the screenshot.
    const history = this.getHistory();
    
    let biology = 50;
    let physics = 45;
    let chemistry = 40;
    let math = 35;
    let historySubject = 30;

    // Dynamically tweak based on quiz performance
    history.forEach(q => {
      const title = q.title.toLowerCase();
      const scoreWeight = q.accuracy; // 0-100
      
      if (title.includes('mitosis') || title.includes('cell') || title.includes('biology')) {
        biology = Math.min(100, Math.max(biology, scoreWeight));
      } else if (title.includes('physics') || title.includes('quantum')) {
        physics = Math.min(100, Math.max(physics, scoreWeight));
      } else if (title.includes('chemistry') || title.includes('nomenclature')) {
        chemistry = Math.min(100, Math.max(chemistry, scoreWeight));
      } else if (title.includes('math')) {
        math = Math.min(100, Math.max(math, scoreWeight));
      } else if (title.includes('history')) {
        historySubject = Math.min(100, Math.max(historySubject, scoreWeight));
      }
    });

    return {
      labels: ['Biology', 'Physics', 'Chemistry', 'Math', 'History'],
      data: [biology, physics, chemistry, math, historySubject]
    };
  },

  // Mock Quiz Question Generator based on note context
  generateQuizQuestions(noteId, difficulty, count) {
    const note = this.getNote(noteId);
    const noteTitle = note ? note.title : "General Knowledge";
    
    // Pre-crafted question pools for default notes to make them high quality, otherwise generic smart questions
    if (noteId === "note-1" || noteTitle.toLowerCase().includes("mitosis")) {
      return this._generateBiologyQuestions(difficulty, count);
    } else if (noteId === "note-2" || noteTitle.toLowerCase().includes("quantum")) {
      return this._generatePhysicsQuestions(difficulty, count);
    } else if (noteId === "note-3" || noteTitle.toLowerCase().includes("chemistry")) {
      return this._generateChemistryQuestions(difficulty, count);
    } else {
      return this._generateGenericQuestions(noteTitle, difficulty, count);
    }
  },

  _generateBiologyQuestions(difficulty, count) {
    const pool = [
      {
        question: "Which of the following is the correct order of the phases of mitosis?",
        options: [
          "Prophase, Metaphase, Anaphase, Telophase",
          "Metaphase, Prophase, Telophase, Anaphase",
          "Anaphase, Prophase, Metaphase, Telophase",
          "Prophase, Anaphase, Metaphase, Telophase"
        ],
        answer: 0,
        explanation: "Mitosis progresses through four sequential stages: Prophase, Metaphase, Anaphase, and Telophase (PMAT).",
        difficulty: "Easy"
      },
      {
        question: "What major event occurs during Anaphase?",
        options: [
          "Chromosomes align at the equator of the cell",
          "The nuclear envelope reforms",
          "Sister chromatids separate and move to opposite poles",
          "Chromatin condenses into visible chromosomes"
        ],
        answer: 2,
        explanation: "During anaphase, the sister chromatids are pulled apart by spindle fibers and move toward opposite ends of the cell.",
        difficulty: "Medium"
      },
      {
        question: "What is cytokinesis?",
        options: [
          "The replication of DNA",
          "The division of the cell cytoplasm",
          "The separation of sister chromatids",
          "The alignment of chromosomes at the center"
        ],
        answer: 1,
        explanation: "Cytokinesis is the physical division of the cytoplasm and organelles into two distinct daughter cells, following nuclear division.",
        difficulty: "Easy"
      },
      {
        question: "During which phase of mitosis does the nuclear membrane dissolve and spindle fibers start forming?",
        options: [
          "Telophase",
          "Metaphase",
          "Anaphase",
          "Prophase"
        ],
        answer: 3,
        explanation: "In prophase, the chromatin condenses, the nucleolus disappears, spindle fibers start forming, and the nuclear envelope disintegrates.",
        difficulty: "Easy"
      },
      {
        question: "Which cellular structures anchor the spindle fibers during nuclear division?",
        options: [
          "Centrosomes/Centrioles",
          "Lysosomes",
          "Ribosomes",
          "Mitochondria"
        ],
        answer: 0,
        explanation: "Centrosomes contain centrioles in animal cells and serve as the main microtubule-organizing centers that guide chromosome movement.",
        difficulty: "Medium"
      },
      {
        question: "A cell contains 46 chromosomes. After completing mitosis, how many chromosomes will each daughter cell contain?",
        options: [
          "23 chromosomes",
          "46 chromosomes",
          "92 chromosomes",
          "Variable depending on cytokinesis"
        ],
        answer: 1,
        explanation: "Mitosis is equational division. The two daughter cells are genetically identical to the parent cell and contain the exact same number of chromosomes (46).",
        difficulty: "Medium"
      },
      {
        question: "What is the mitotic spindle primarily composed of?",
        options: [
          "Microfilaments",
          "Microtubules",
          "Intermediate filaments",
          "Collagen fibers"
        ],
        answer: 1,
        explanation: "The spindle fibers are made of microtubules, which are tubulin protein polymers responsible for moving chromosomes.",
        difficulty: "Hard"
      },
      {
        question: "Which checkpoint regulates entry of the cell from Metaphase into Anaphase?",
        options: [
          "G1 Checkpoint",
          "G2 Checkpoint",
          "Spindle Assembly Checkpoint (SAC)",
          "S-phase restriction point"
        ],
        answer: 2,
        explanation: "The Spindle Assembly Checkpoint (also called the M checkpoint) ensures all sister chromatids are correctly attached to spindle microtubules before anaphase begins.",
        difficulty: "Hard"
      },
      {
        question: "Colchicine is a drug that prevents microtubule polymerization. What stage of mitosis will be directly blocked by this drug?",
        options: [
          "Prophase condensation",
          "Spindle fibers alignment at Metaphase",
          "Telophase nuclear membrane formation",
          "Cytokinesis cleavage furrow contraction"
        ],
        answer: 1,
        explanation: "Because colchicine disrupts microtubule formation, it prevents spindle apparatus configuration and arrests cells at metaphase.",
        difficulty: "Hard"
      },
      {
        question: "In plant cells, cytokinesis occurs differently than in animal cells due to the presence of a cell wall. How does it divide?",
        options: [
          "Contractile ring pinch",
          "Formation of a cell plate from Golgi vesicles",
          "Binary fission splitting",
          "Budding off the cell membrane"
        ],
        answer: 1,
        explanation: "Instead of pinching in, plant cells synthesize a cell plate in the middle of the cell, which expands outward to form the new cell wall.",
        difficulty: "Medium"
      }
    ];
    return this._filterAndPadPool(pool, difficulty, count);
  },

  _generatePhysicsQuestions(difficulty, count) {
    const pool = [
      {
        question: "Who is considered the father of the quantum theory due to his work on blackbody radiation?",
        options: [
          "Albert Einstein",
          "Max Planck",
          "Werner Heisenberg",
          "Niels Bohr"
        ],
        answer: 1,
        explanation: "Max Planck introduced the concept of energy quanta in 1900 to explain blackbody radiation, defining Planck's constant (h).",
        difficulty: "Easy"
      },
      {
        question: "What does wave-particle duality assert?",
        options: [
          "Light is only a wave and matter is only a particle",
          "All matter and light exhibit both wave-like and particle-like properties",
          "Waves and particles cancel each other out in vacuum",
          "Particles can only be seen under waves of light"
        ],
        answer: 1,
        explanation: "Wave-particle duality is the quantum concept that every particle or quantum entity may be described as either a particle or a wave.",
        difficulty: "Easy"
      },
      {
        question: "Heisenberg's Uncertainty Principle states that it is impossible to simultaneously measure which two properties of a particle with absolute precision?",
        options: [
          "Mass and Velocity",
          "Position and Momentum",
          "Charge and Spin",
          "Energy and Temperature"
        ],
        answer: 1,
        explanation: "The uncertainty principle asserts a fundamental limit to the precision with which certain pairs of physical properties, such as position (x) and momentum (p), can be known.",
        difficulty: "Medium"
      },
      {
        question: "What phenomenon refers to particles remaining instantly correlated regardless of the distance separating them?",
        options: [
          "Quantum Superposition",
          "Quantum Entanglement",
          "Quantum Tunneling",
          "Photoelectric Effect"
        ],
        answer: 1,
        explanation: "Quantum entanglement is a physical phenomenon that occurs when a pair or group of particles are generated or interact such that the quantum state of each particle cannot be described independently of the state of the others, even when separated by large distances.",
        difficulty: "Medium"
      },
      {
        question: "For what discovery did Albert Einstein win the 1921 Nobel Prize in Physics?",
        options: [
          "Theory of General Relativity",
          "Theory of Special Relativity",
          "Explanation of the Photoelectric Effect",
          "Discovery of Brownian Motion"
        ],
        answer: 2,
        explanation: "Einstein was awarded the Nobel Prize for his services to Theoretical Physics, and especially for his discovery of the law of the photoelectric effect, showing light acts as packets of energy (photons).",
        difficulty: "Easy"
      },
      {
        question: "What is the physical interpretation of the square of the absolute value of Schrödinger's wave function, |Ψ|²?",
        options: [
          "The energy density of the particle",
          "The exact velocity of the particle",
          "The probability density of finding the particle at a given point",
          "The electrical charge distribution"
        ],
        answer: 2,
        explanation: "According to Born's rule, |Ψ(x,t)|² represents the probability density of locating the particle at position x at time t.",
        difficulty: "Hard"
      },
      {
        question: "What quantum mechanical behavior allows a particle to pass through a potential barrier that it classically does not have enough energy to surmount?",
        options: [
          "Quantum Superposition",
          "Quantum Teleportation",
          "Quantum Tunneling",
          "Diffraction"
        ],
        answer: 2,
        explanation: "Quantum tunneling is a quantum mechanical phenomenon where a wave function can propagate through a potential energy barrier.",
        difficulty: "Medium"
      },
      {
        question: "In quantum computing, what is the basic unit of information that can represent 0, 1, or both simultaneously?",
        options: [
          "Bit",
          "Qubit",
          "Qutrit",
          "Logic Gate"
        ],
        answer: 1,
        explanation: "A qubit (quantum bit) is the basic unit of quantum information, exploiting superposition to represent 0 and 1 at the same time.",
        difficulty: "Medium"
      },
      {
        question: "Which interpretation of quantum mechanics suggests that all possible alternative histories and futures are real, each representing an actual universe?",
        options: [
          "Copenhagen Interpretation",
          "Many-Worlds Interpretation",
          "De Broglie–Bohm pilot wave theory",
          "Quantum Bayesianism"
        ],
        answer: 1,
        explanation: "The many-worlds interpretation (MWI) implies that all possible outcomes of quantum measurements are physically realized in different branch worlds.",
        difficulty: "Hard"
      },
      {
        question: "The ultraviolet catastrophe refers to the failure of classical physics to predict which of the following?",
        options: [
          "The wave speed of ultraviolet rays in air",
          "The emission intensity of blackbody radiation at high frequencies",
          "The threshold voltage of photocells",
          "The spin states of electrons in transition metals"
        ],
        answer: 1,
        explanation: "Classical Rayleigh-Jeans law predicted blackbodies would emit infinite power at shorter wavelengths (ultraviolet range), which contradicted observation and was resolved by Planck's quantum theory.",
        difficulty: "Hard"
      }
    ];
    return this._filterAndPadPool(pool, difficulty, count);
  },

  _generateChemistryQuestions(difficulty, count) {
    const pool = [
      {
        question: "What is the general molecular formula for alkanes?",
        options: [
          "CnH2n",
          "CnH2n-2",
          "CnH2n+2",
          "CnHn"
        ],
        answer: 2,
        explanation: "Alkanes are saturated hydrocarbons containing only single bonds, following the general formula CnH(2n+2).",
        difficulty: "Easy"
      },
      {
        question: "Which suffix is used to denote an organic compound containing a carbon-carbon double bond?",
        options: [
          "-ane",
          "-ene",
          "-yne",
          "-ol"
        ],
        answer: 1,
        explanation: "Hydrocarbons containing one or more double bonds are alkenes and are named with the suffix '-ene'.",
        difficulty: "Easy"
      },
      {
        question: "What is the IUPAC name for a straight-chain alkane with four carbon atoms?",
        options: [
          "Methane",
          "Ethane",
          "Propane",
          "Butane"
        ],
        answer: 3,
        explanation: "The prefixes for 1, 2, 3, and 4 carbons are meth-, eth-, prop-, and but- respectively. Hence, four carbons make butane.",
        difficulty: "Easy"
      },
      {
        question: "What functional group is designated by the suffix '-al' in IUPAC naming?",
        options: [
          "Ketone",
          "Alcohol",
          "Carboxylic Acid",
          "Aldehyde"
        ],
        answer: 3,
        explanation: "Aldehydes contain a terminal carbonyl group (C=O) and have the IUPAC suffix '-al'. Ketones use '-one' and alcohols use '-ol'.",
        difficulty: "Medium"
      },
      {
        question: "What is the IUPAC name of the compound CH3-CH2-OH?",
        options: [
          "Methanol",
          "Ethanol",
          "Propanol",
          "Ethyl ether"
        ],
        answer: 1,
        explanation: "The compound has a two-carbon chain (eth-) and an alcohol functional group (-ol), naming it ethanol.",
        difficulty: "Easy"
      },
      {
        question: "Which of the following compounds is a secondary alcohol?",
        options: [
          "Propan-1-ol",
          "Propan-2-ol",
          "2-Methylpropan-2-ol",
          "Ethanol"
        ],
        answer: 1,
        explanation: "In propan-2-ol, the carbon carrying the -OH group is bonded to two other carbon atoms, making it a secondary (2°) alcohol.",
        difficulty: "Medium"
      },
      {
        question: "What is the correct IUPAC name for CH3-C≡C-CH3?",
        options: [
          "But-1-yne",
          "But-2-yne",
          "Propyne",
          "But-2-ene"
        ],
        answer: 1,
        explanation: "The compound is a four-carbon alkyne (triple bond) starting at the 2nd carbon: But-2-yne.",
        difficulty: "Medium"
      },
      {
        question: "According to IUPAC rules, how is priority determined for numbering the main carbon chain?",
        options: [
          "Alphabetical order of substituents always wins",
          "Principal functional groups get the lowest possible number",
          "Double bonds always have lower priority than alkyl groups",
          "Halogens must always be assigned number 1"
        ],
        answer: 1,
        explanation: "The principal functional group determines the suffix and is given the lowest possible locant (number) on the carbon chain.",
        difficulty: "Hard"
      },
      {
        question: "What is the systematic IUPAC name for the ester formed by reacting ethanol and propanoic acid?",
        options: [
          "Ethyl propanoate",
          "Propyl ethanoate",
          "Ethyl propyl ether",
          "Ethoxypropane"
        ],
        answer: 0,
        explanation: "Esters are named as 'alkyl alkanoate' where the alkyl part comes from the alcohol (ethyl from ethanol) and the alkanoate comes from the acid (propanoate from propanoic acid).",
        difficulty: "Hard"
      },
      {
        question: "What is the IUPAC name for benzene with a methyl substituent?",
        options: [
          "Toluene / Methylbenzene",
          "Aniline",
          "Phenol",
          "Benzaldehyde"
        ],
        answer: 0,
        explanation: "Methylbenzene is commonly named toluene under IUPAC accepted nomenclature.",
        difficulty: "Medium"
      }
    ];
    return this._filterAndPadPool(pool, difficulty, count);
  },

  _generateGenericQuestions(noteTitle, difficulty, count) {
    const pool = [];
    const topics = [
      { q: `What is the primary core subject discussed in the study material: "${noteTitle}"?`, o: ["Fundamental theoretical principles", "Applications and case studies", "Historical developments", "Experimental and mathematical proof"], a: 0, e: "The material focuses primarily on outlining the core theoretical principles." },
      { q: `Under what conditions does the core thesis of "${noteTitle}" fail or encounter boundaries?`, o: ["Under external environment extremes", "Only in microscopic mathematical equations", "It remains universally applicable under all contexts", "When observed under standard conditions"], a: 0, e: "Most models discussed have boundaries when subject to extreme stress or external anomalies." },
      { q: `What is the relationship between the main variables in "${noteTitle}"?`, o: ["They are directly proportional", "They are inversely proportional", "They are independent and unrelated", "They follow a non-linear correlation"], a: 3, e: "The variables display a complex non-linear correlation as stated in the material." },
      { q: `Which of the following describes the methodology applied in studying "${noteTitle}"?`, o: ["Empirical research and data collection", "Abstract philosophical deduction", "Simulation model analysis", "A combination of theoretical models and observational validation"], a: 3, e: "Modern approaches combine qualitative theory with practical observational verification." },
      { q: `Who is the primary audience that benefits from the study of "${noteTitle}"?`, o: ["Beginner students and general public", "Advanced academic researchers and specialists", "Corporate policymakers and management", "Engineering application designers"], a: 1, e: "The study contains high-level concepts tailored for academic researchers and specialists in the domain." }
    ];

    // Build a pool dynamically
    for (let i = 0; i < 10; i++) {
      const template = topics[i % topics.length];
      pool.push({
        question: template.q,
        options: template.o,
        answer: template.a,
        explanation: template.e,
        difficulty: i < 3 ? "Easy" : (i < 7 ? "Medium" : "Hard")
      });
    }

    return this._filterAndPadPool(pool, difficulty, count);
  },

  _filterAndPadPool(pool, difficulty, count) {
    // Filter questions based on difficulty (try to include a mix, or prioritize targeted difficulty)
    let selected = pool.filter(q => q.difficulty === difficulty);
    
    // If we don't have enough matching difficulty, backfill from other difficulties
    if (selected.length < count) {
      const rest = pool.filter(q => q.difficulty !== difficulty);
      selected = [...selected, ...rest];
    }
    
    // Shuffle slightly
    selected.sort(() => 0.5 - Math.random());
    
    // Limit to requested count
    selected = selected.slice(0, count);

    // If still less than count, duplicate with modified headers to ensure length
    while (selected.length < count) {
      const clone = { ...pool[Math.floor(Math.random() * pool.length)] };
      clone.question = `[Bonus] ${clone.question}`;
      selected.push(clone);
    }
    
    return selected;
  }
};
