export const workouts = {
  A: {
    label: "Core Recovery",
    tagline: "Reconnect. Breathe. Rebuild.",
    color: "#7C9E8F",
    lightBg: "#EDF4F1",
    accent: "#4A7A6A",
    safetyNote:
      "If you feel pressure, pain, or leaking during any exercise — stop and rest. These are signals worth listening to. A pelvic floor PT check at 6 months postpartum is always worthwhile.",
    exercises: [
      {
        name: "Diaphragmatic Breathing",
        duration: 2, sets: null, reps: "10 slow breaths", phase: "Activate",
        cue: "Inhale through nose — belly rises, ribs expand. Exhale fully, feel the gentle engagement of your deep core. This is the foundation of everything.",
        youtube: "diaphragmatic breathing postpartum pelvic floor",
      },
      {
        name: "Pelvic Floor Contract & Release",
        duration: 2, sets: null, reps: "10 reps", phase: "Activate",
        cue: "Lying on back, knees bent. Inhale to prepare. On the exhale, gently lift the pelvic floor (like stopping the flow of urine) for 5 seconds. Full release on the inhale. Never bear down.",
        youtube: "pelvic floor exercises postpartum beginners",
      },
      {
        name: "Dead Bug (Modified)",
        duration: 3, sets: "3", reps: "5 per side", phase: "Build",
        cue: "On back, knees bent 90°, arms toward ceiling. Exhale and gently brace. Slowly lower ONE heel to hover above the floor, inhale back up. Keep your lower back pressed into the mat the whole time.",
        youtube: "modified dead bug postpartum diastasis safe",
      },
      {
        name: "Bird Dog",
        duration: 3, sets: "3", reps: "5 per side", phase: "Build",
        cue: "On hands and knees, wrists under shoulders. Exhale and brace, then slowly extend opposite arm and leg until parallel to the floor. Hold 3 seconds. Return with control.",
        youtube: "bird dog exercise postpartum core",
      },
      {
        name: "Glute Bridge (Core Focus)",
        duration: 3, sets: "3", reps: "10 reps", phase: "Build",
        cue: "On back, feet flat, hip-width apart. Exhale and lift your hips until your body forms a straight line. Squeeze glutes at the top — focus on the exhale + pelvic floor lift. Hold 2 seconds. Lower slowly.",
        youtube: "glute bridge postpartum pelvic floor safe",
      },
      {
        name: "Side-Lying Clamshells",
        duration: 3, sets: "2", reps: "12 per side", phase: "Build",
        cue: "On your side, hips stacked, knees bent at 45°. Keep feet together and rotate your top knee open. Don't let your hips rock back. Wakes up the hip stabilizers that support your core.",
        youtube: "clamshell exercise postpartum hip",
      },
      {
        name: "Gentle Cat-Cow",
        duration: 2, sets: null, reps: "10 slow cycles", phase: "Restore",
        cue: "On hands and knees. Inhale: belly drops, lift tailbone and gaze (cow). Exhale: round spine, tuck tailbone, drop head (cat). Move slowly with your breath.",
        youtube: "cat cow postpartum gentle spine",
      },
      {
        name: "Constructive Rest",
        duration: 2, sets: null, reps: "Hold", phase: "Restore",
        cue: "On your back, knees bent and falling together. Hands on your belly. Breathe and feel the muscles you just worked release. Notice — don't force anything.",
        youtube: "constructive rest postpartum relaxation",
      },
    ],
  },
  B: {
    label: "Glute Focus",
    tagline: "Power from the ground up.",
    color: "#8A7BA8",
    lightBg: "#F2EFF8",
    accent: "#5E4D80",
    safetyNote:
      "Go slower than you think you need to. The goal right now is establishing the pattern and getting blood flowing — not burning out. Finishing feeling like you could do more is a win.",
    exercises: [
      {
        name: "Hip Circles (Standing)",
        duration: 2, sets: null, reps: "10 each direction", phase: "Activate",
        cue: "Stand with feet hip-width, hands on hips. Draw big slow circles with your hips — like moving through water. Warm up the hip joints before loading anything.",
        youtube: "hip circles warm up postpartum",
      },
      {
        name: "Glute Bridge",
        duration: 3, sets: "3", reps: "12 reps", phase: "Build",
        cue: "On back, feet flat. Drive through heels to lift hips, squeeze hard at the top for 2 seconds. Lower slowly — 3 counts down. The squeeze matters more than the height.",
        youtube: "glute bridge progression postpartum",
      },
      {
        name: "Donkey Kicks",
        duration: 3, sets: "3", reps: "12 per side", phase: "Build",
        cue: "On hands and knees. Keeping the knee bent at 90°, drive your heel straight toward the ceiling. Squeeze the glute hard at the top. Don't arch your lower back.",
        youtube: "donkey kicks glute exercise beginner",
      },
      {
        name: "Fire Hydrants",
        duration: 3, sets: "3", reps: "12 per side", phase: "Build",
        cue: "On hands and knees. Lift your knee out to the side, keeping the 90° bend, until your thigh is parallel to the floor. Slow and controlled — this is hip abduction, not a swing.",
        youtube: "fire hydrants hip abduction glute beginner",
      },
      {
        name: "Bodyweight Squat",
        duration: 3, sets: "3", reps: "10 reps", phase: "Build",
        cue: "Feet shoulder-width, toes slightly out. Hinge at hips first, then bend knees. Lower until thighs are parallel, weight through heels. Drive up through heels, squeeze glutes at top. 3 counts down, pause, stand.",
        youtube: "bodyweight squat form beginner postpartum",
      },
      {
        name: "Reverse Lunge",
        duration: 3, sets: "2", reps: "8 per side", phase: "Build",
        cue: "Stand tall. Step one foot straight back and lower until your back knee hovers just above the floor. Front shin stays vertical. Push through the front heel to return.",
        youtube: "reverse lunge beginner postpartum pelvic floor",
      },
      {
        name: "Standing Hip Hinge",
        duration: 2, sets: "2", reps: "10 reps", phase: "Build",
        cue: "Feet hip-width, soft bend in knees. Push hips straight back like you're tapping a wall behind you. Feel the hamstrings load. Stand back up by squeezing glutes forward.",
        youtube: "hip hinge beginner form deadlift foundation",
      },
      {
        name: "Standing Figure Four Stretch",
        duration: 2, sets: null, reps: "30 sec per side", phase: "Restore",
        cue: "Stand near a wall for balance. Cross one ankle over the opposite knee, flex that foot, and slowly bend the standing leg until you feel the stretch in the outer hip and glute.",
        youtube: "figure four stretch standing glute hip",
      },
    ],
  },
};

export const phaseColors = {
  Activate: { bg: "#FFF8E7", text: "#9A7D2E", dot: "#E8BE4A" },
  Build: { bg: "#EEF3FF", text: "#3A5FA0", dot: "#6B8FD6" },
  Restore: { bg: "#FFF0F0", text: "#9A3A3A", dot: "#E07070" },
};

export const scheduleDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const pattern = ["A", "B", "A", "B", "A", "rest", "rest"];
