import { useState, useEffect, useRef } from "react";
import { initGoogleAuth, requestToken, getAccessToken, signOut, createCalendarEvent } from "./auth.js";
import { workouts, phaseColors, scheduleDays, pattern } from "./workoutData.js";

function YoutubeLink({ query }) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      style={{
        display: "inline-flex", alignItems: "center", gap: 4,
        color: "#CC0000", fontSize: 11, textDecoration: "none",
        background: "#FFF0F0", padding: "3px 8px", borderRadius: 10,
        border: "1px solid #FFCCCC", marginTop: 8,
        fontFamily: "system-ui, sans-serif",
      }}>
      ▶ Watch on YouTube
    </a>
  );
}

function LogModal({ workout, checkedForDay, onClose, onLog, logging }) {
  const [note, setNote] = useState("");
  const doneExercises = workout.exercises.filter((e) => checkedForDay[e.name]);
  const skipped = workout.exercises.filter((e) => !checkedForDay[e.name]);
  const doneCount = doneExercises.length;
  const total = workout.exercises.length;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      zIndex: 100,
    }}>
      <div style={{
        background: "#fff", borderRadius: "20px 20px 0 0",
        padding: "24px 20px 36px", width: "100%", maxWidth: 480,
        boxShadow: "0 -4px 24px rgba(0,0,0,0.12)",
      }}>
        <div style={{ width: 36, height: 4, background: "#DDD", borderRadius: 2, margin: "0 auto 20px" }} />
        <h2 style={{ margin: "0 0 4px", fontSize: 18, fontFamily: "Georgia, serif", color: "#222" }}>
          Log to Family Calendar
        </h2>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#888" }}>
          This will add your workout to the shared Family calendar.
        </p>
        <div style={{ background: "#F7F5F2", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
          <p style={{ margin: "0 0 4px", fontSize: 12, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em" }}>Completed</p>
          <p style={{ margin: 0, fontSize: 13, color: "#333", lineHeight: 1.5 }}>
            {doneCount}/{total} exercises
            {skipped.length > 0 && (
              <span style={{ color: "#AAA" }}> · Skipped: {skipped.map(e => e.name).join(", ")}</span>
            )}
          </p>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
            How did it feel? (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Dead bug was hard, bridge felt great..."
            style={{
              width: "100%", minHeight: 72, padding: "10px 12px",
              border: "1px solid #DDD", borderRadius: 10,
              fontFamily: "Georgia, serif", fontSize: 13, color: "#333",
              resize: "none", boxSizing: "border-box", outline: "none",
              background: "#FAFAFA",
            }}
          />
        </div>
        <button onClick={() => onLog(note)} disabled={logging} style={{
          width: "100%", padding: "14px 0",
          background: logging ? "#AAA" : workout.color,
          color: "#fff", border: "none", borderRadius: 12,
          fontFamily: "Georgia, serif", fontSize: 15,
          cursor: logging ? "not-allowed" : "pointer",
          marginBottom: 10, transition: "background 0.2s",
        }}>
          {logging ? "Adding to calendar…" : "✓ Log Workout"}
        </button>
        <button onClick={onClose} disabled={logging} style={{
          width: "100%", padding: "12px 0",
          background: "transparent", color: "#AAA",
          border: "none", fontFamily: "Georgia, serif", fontSize: 14, cursor: "pointer",
        }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [activeDay, setActiveDay] = useState("A");
  const [checked, setChecked] = useState({});
  const [expanded, setExpanded] = useState({});
  const [view, setView] = useState("workout");
  const [showLog, setShowLog] = useState(false);
  const [logging, setLogging] = useState(false);
  const [logResult, setLogResult] = useState(null);
  const [isAuthed, setIsAuthed] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const startTimeRef = useRef(new Date());

  const workout = workouts[activeDay];
  const checkedForDay = Object.fromEntries(
    workout.exercises.map(e => [e.name, !!checked[`${activeDay}-${e.name}`]])
  );
  const doneCount = workout.exercises.filter(e => checkedForDay[e.name]).length;
  const total = workout.exercises.length;
  const pct = Math.round((doneCount / total) * 100);

  useEffect(() => {
    initGoogleAuth((token) => {
      setIsAuthed(!!token);
    }).then(() => setAuthReady(true));
  }, []);

  const handleDaySwitch = (day) => {
    setActiveDay(day);
    setExpanded({});
    setLogResult(null);
    startTimeRef.current = new Date();
  };

  const toggleCheck = (name) => {
    setChecked(prev => ({ ...prev, [`${activeDay}-${name}`]: !prev[`${activeDay}-${name}`] }));
  };

  const toggleExpand = (name) => {
    setExpanded(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleLog = async (note) => {
    setLogging(true);
    const endTime = new Date();
    const skipped = workout.exercises.filter(e => !checkedForDay[e.name]);
    const description = [
      `${doneCount}/${total} exercises completed`,
      skipped.length > 0 ? `Skipped: ${skipped.map(e => e.name).join(", ")}` : null,
      note ? `Notes: ${note}` : null,
    ].filter(Boolean).join("\n");

    try {
      await createCalendarEvent({
        title: `💪 Day ${activeDay}: ${workout.label}`,
        description,
        startTime: startTimeRef.current,
        endTime,
      });
      setLogResult({ success: true, message: `Logged to Family Calendar! ${doneCount}/${total} exercises on ${endTime.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}.` });
    } catch (err) {
      setLogResult({ success: false, message: `Couldn't log: ${err.message}. Try reconnecting Google Calendar.` });
    }
    setLogging(false);
    setShowLog(false);
  };

  return (
    <div style={{ fontFamily: "'Georgia', serif", minHeight: "100vh", background: "#F7F5F2" }}>
      {/* Header */}
      <div style={{ background: workout.color, padding: "28px 20px 20px", transition: "background 0.4s ease" }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", margin: "0 0 4px" }}>
                Sharon's Workout
              </p>
              <h1 style={{ color: "#fff", fontSize: 26, fontWeight: "normal", margin: "0 0 4px" }}>
                Day {activeDay}: {workout.label}
              </h1>
              <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontStyle: "italic", margin: "0 0 16px" }}>
                {workout.tagline}
              </p>
            </div>
            {/* Auth button */}
            {authReady && (
              <button
                onClick={() => isAuthed ? (signOut(), setIsAuthed(false)) : requestToken()}
                style={{
                  background: isAuthed ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.9)",
                  color: isAuthed ? "#fff" : workout.color,
                  border: "none", borderRadius: 20, padding: "6px 12px",
                  fontSize: 11, fontFamily: "Georgia, serif",
                  cursor: "pointer", flexShrink: 0, marginTop: 4,
                  letterSpacing: "0.04em",
                }}
              >
                {isAuthed ? "✓ Calendar linked" : "Link Calendar"}
              </button>
            )}
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
            {["A", "B"].map((day) => (
              <button key={day} onClick={() => handleDaySwitch(day)} style={{
                padding: "8px 16px", borderRadius: 24,
                border: "2px solid rgba(255,255,255,0.6)",
                background: activeDay === day ? "#fff" : "transparent",
                color: activeDay === day ? workout.color : "#fff",
                fontFamily: "Georgia, serif", fontSize: 12,
                fontWeight: activeDay === day ? "bold" : "normal",
                cursor: "pointer", transition: "all 0.2s",
              }}>
                Day {day} — {workouts[day].label}
              </button>
            ))}
          </div>

          {doneCount > 0 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 11 }}>Progress</span>
                <span style={{ color: "#fff", fontSize: 11, fontWeight: "bold" }}>{doneCount}/{total}</span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.3)", borderRadius: 2 }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "#fff", borderRadius: 2, transition: "width 0.3s ease" }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E8E4DF" }}>
        <div style={{ maxWidth: 480, margin: "0 auto", display: "flex" }}>
          {["workout", "schedule"].map((tab) => (
            <button key={tab} onClick={() => setView(tab)} style={{
              flex: 1, padding: "12px 0", border: "none",
              borderBottom: view === tab ? `2px solid ${workout.color}` : "2px solid transparent",
              background: "transparent",
              color: view === tab ? workout.accent : "#999",
              fontFamily: "Georgia, serif", fontSize: 13, cursor: "pointer",
              textTransform: "capitalize", letterSpacing: "0.04em",
            }}>
              {tab === "workout" ? "Today's Workout" : "4-Week Plan"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "16px 16px 40px" }}>
        {view === "workout" && (
          <>
            {/* Calendar not linked nudge */}
            {!isAuthed && authReady && (
              <div style={{
                background: "#FFFBF0", border: "1px solid #EDD9C0",
                borderRadius: 12, padding: "12px 16px", marginBottom: 14,
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ fontSize: 18 }}>📅</span>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 13, color: "#9A6A30", fontWeight: "bold" }}>Link your calendar to log workouts</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#B8863A" }}>Tap "Link Calendar" above to connect Google Calendar.</p>
                </div>
              </div>
            )}

            {/* Log result banner */}
            {logResult && (
              <div style={{
                background: logResult.success ? "#EDF4F1" : "#FFF0F0",
                border: `1px solid ${logResult.success ? "#7C9E8F" : "#E07070"}`,
                borderRadius: 12, padding: "12px 16px", marginBottom: 14,
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ fontSize: 18 }}>{logResult.success ? "✓" : "⚠"}</span>
                <p style={{ margin: 0, fontSize: 13, color: logResult.success ? "#4A7A6A" : "#9A3A3A", lineHeight: 1.4 }}>
                  {logResult.message}
                </p>
              </div>
            )}

            {/* Completion + log button */}
            {doneCount === total && !logResult?.success && (
              <div style={{
                background: workout.lightBg, border: `1px solid ${workout.color}`,
                borderRadius: 12, padding: "14px 16px", marginBottom: 14, textAlign: "center",
              }}>
                <p style={{ color: workout.accent, fontWeight: "bold", margin: "0 0 10px", fontSize: 15 }}>
                  ✓ All exercises done. Well done, Sharon.
                </p>
                {isAuthed ? (
                  <button onClick={() => setShowLog(true)} style={{
                    background: workout.color, color: "#fff", border: "none",
                    borderRadius: 10, padding: "10px 24px",
                    fontFamily: "Georgia, serif", fontSize: 14, cursor: "pointer",
                  }}>
                    Log to Family Calendar →
                  </button>
                ) : (
                  <button onClick={() => requestToken()} style={{
                    background: workout.color, color: "#fff", border: "none",
                    borderRadius: 10, padding: "10px 24px",
                    fontFamily: "Georgia, serif", fontSize: 14, cursor: "pointer",
                  }}>
                    Link Calendar to Log →
                  </button>
                )}
              </div>
            )}

            {/* Partial log nudge */}
            {doneCount > 0 && doneCount < total && isAuthed && (
              <div style={{ textAlign: "right", marginBottom: 10 }}>
                <button onClick={() => setShowLog(true)} style={{
                  background: "transparent", color: workout.accent,
                  border: `1px solid ${workout.color}`, borderRadius: 10,
                  padding: "6px 14px", fontFamily: "Georgia, serif",
                  fontSize: 12, cursor: "pointer",
                }}>
                  Log partial workout
                </button>
              </div>
            )}

            {/* Exercise cards */}
            {workout.exercises.map((ex) => {
              const isDone = checkedForDay[ex.name];
              const isOpen = !!expanded[ex.name];
              const phase = phaseColors[ex.phase];

              return (
                <div key={ex.name} style={{
                  background: isDone ? "#F5F5F3" : "#fff",
                  border: `1px solid ${isDone ? "#DDD" : "#E8E4DF"}`,
                  borderRadius: 12, marginBottom: 10, overflow: "hidden",
                  opacity: isDone ? 0.65 : 1, transition: "opacity 0.2s",
                }}>
                  <div style={{ padding: "14px 16px", cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start" }}
                    onClick={() => toggleExpand(ex.name)}>
                    <div
                      onClick={(e) => { e.stopPropagation(); toggleCheck(ex.name); }}
                      style={{
                        width: 22, height: 22, borderRadius: "50%",
                        border: `2px solid ${isDone ? workout.color : "#CCC"}`,
                        background: isDone ? workout.color : "transparent",
                        flexShrink: 0, marginTop: 2,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", transition: "all 0.15s",
                      }}>
                      {isDone && <span style={{ color: "#fff", fontSize: 12, lineHeight: 1 }}>✓</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: "bold", color: isDone ? "#999" : "#2A2A2A", textDecoration: isDone ? "line-through" : "none" }}>
                          {ex.name}
                        </p>
                        <span style={{ fontSize: 14, color: "#BBB", flexShrink: 0 }}>{isOpen ? "▲" : "▼"}</span>
                      </div>
                      <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
                        <span style={{
                          background: phase.bg, color: phase.text,
                          fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase",
                          padding: "2px 8px", borderRadius: 10,
                        }}>
                          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: phase.dot, marginRight: 4, verticalAlign: "middle" }} />
                          {ex.phase}
                        </span>
                        <span style={{ background: "#F0EDE8", color: "#666", fontSize: 11, padding: "2px 8px", borderRadius: 10 }}>
                          {ex.sets ? `${ex.sets} × ${ex.reps}` : ex.reps}
                        </span>
                        <span style={{ background: "#F0EDE8", color: "#888", fontSize: 11, padding: "2px 8px", borderRadius: 10 }}>
                          ~{ex.duration} min
                        </span>
                      </div>
                    </div>
                  </div>
                  {isOpen && (
                    <div style={{ padding: "0 16px 14px 50px", borderTop: "1px solid #F0ECE8" }}>
                      <p style={{ margin: "12px 0 6px", fontSize: 13.5, lineHeight: 1.65, color: "#555", fontStyle: "italic" }}>
                        {ex.cue}
                      </p>
                      <YoutubeLink query={ex.youtube} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Safety note */}
            <div style={{ marginTop: 20, padding: "14px 16px", background: "#FFF8F0", borderRadius: 12, border: "1px solid #EDD9C0" }}>
              <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: "bold", color: "#9A6A30", textTransform: "uppercase", letterSpacing: "0.08em" }}>A note</p>
              <p style={{ margin: 0, fontSize: 13, color: "#6B4A20", lineHeight: 1.6 }}>{workout.safetyNote}</p>
            </div>
          </>
        )}

        {view === "schedule" && (
          <>
            <p style={{ fontSize: 13, color: "#666", lineHeight: 1.6, margin: "0 0 20px" }}>
              Alternate Day A and Day B with two rest days on the weekend. Each week adds a small progression.
            </p>
            {[1, 2, 3, 4].map((week) => (
              <div key={week} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: workout.color, color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: "bold", flexShrink: 0,
                  }}>{week}</div>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: "bold", color: "#333" }}>Week {week}</p>
                    <p style={{ margin: 0, fontSize: 11, color: "#888" }}>
                      {["Focus: Learn the movements. Slow is fast.",
                        "Focus: Add 1 rep per set if last week felt easy.",
                        "Focus: Do each exercise with more intention.",
                        "Focus: Add a 4th set to your favorite exercise."][week - 1]}
                    </p>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                  {scheduleDays.map((day, i) => {
                    const type = pattern[i];
                    const isRest = type === "rest";
                    const dw = isRest ? null : workouts[type];
                    return (
                      <div key={day} style={{
                        background: isRest ? "#F5F5F2" : dw.lightBg,
                        border: `1px solid ${isRest ? "#E0DDD8" : dw.color + "60"}`,
                        borderRadius: 8, padding: "8px 4px", textAlign: "center",
                      }}>
                        <p style={{ margin: "0 0 4px", fontSize: 9, color: "#AAA", textTransform: "uppercase", letterSpacing: "0.06em" }}>{day}</p>
                        {isRest ? (
                          <p style={{ margin: 0, fontSize: 11, color: "#BBB" }}>Rest</p>
                        ) : (
                          <>
                            <div style={{
                              width: 24, height: 24, borderRadius: "50%",
                              background: dw.color, color: "#fff",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 11, fontWeight: "bold", margin: "0 auto 2px",
                            }}>{type}</div>
                            <p style={{ margin: 0, fontSize: 9, color: dw.accent, lineHeight: 1.2 }}>
                              {type === "A" ? "Core" : "Glutes"}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            <div style={{ marginTop: 8, padding: "14px 16px", background: "#F2F0F8", borderRadius: 12, border: "1px solid #C8C0E0" }}>
              <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: "bold", color: "#5E4D80", textTransform: "uppercase", letterSpacing: "0.08em" }}>After Week 4</p>
              <p style={{ margin: 0, fontSize: 13, color: "#3D3060", lineHeight: 1.6 }}>
                If the bodyweight work feels comfortable and consistent, consider adding a resistance band for glute exercises, or get a pelvic floor PT baseline assessment before increasing intensity.
              </p>
            </div>
          </>
        )}
      </div>

      {showLog && (
        <LogModal
          workout={workout}
          checkedForDay={checkedForDay}
          onClose={() => setShowLog(false)}
          onLog={handleLog}
          logging={logging}
        />
      )}
    </div>
  );
}
