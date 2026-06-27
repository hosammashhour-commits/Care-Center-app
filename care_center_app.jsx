import { useState } from "react";

const EMPLOYEES = [
  { id: 1, name: "عبد المجيد" },
  { id: 2, name: "هاشم" },
  { id: 3, name: "سماح" },
  { id: 4, name: "حسام" },
  { id: 5, name: "عمر" },
  { id: 6, name: "محمود" },
  { id: 7, name: "محمد" },
];

const SHIFTS = [
  { id: "morning", label: "صباحي", time: "07:00-15:00", color: "#F0A500" },
  { id: "evening", label: "مسائي", time: "15:00-23:00", color: "#28A745" },
  { id: "night", label: "ليلي", time: "23:00-07:00", color: "#1565C0" },
  { id: "off", label: "إجازة", time: "", color: "#90A4AE" },
];

const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const COMPLIANCE_TASKS = [
  { id: "keys", label: "تسجيل المفاتيح على الدفتر", icon: "🔑" },
  { id: "tickets", label: "الالتزام بنظام التذاكر", icon: "🎫" },
  { id: "calls", label: "الالتزام بالرد على المكالمات", icon: "📞" },
  { id: "trust", label: "الالتزام بالأمانات", icon: "🤝" },
  { id: "clean", label: "الالتزام بنظافة وترتيب المكان", icon: "🧹" },
];

const TIME_ACTIONS = [
  { id: "arrival", label: "وقت الحضور", icon: "🟢", color: "#28A745" },
  { id: "departure", label: "وقت الذهاب", icon: "🔴", color: "#DC3545" },
  { id: "break_out", label: "الخروج للاستراحة", icon: "🟡", color: "#F0A500" },
  { id: "break_in", label: "العودة من الاستراحة", icon: "🔵", color: "#2E6DA4" },
];

const today = new Date();
const todayName = DAYS[today.getDay()];

function getNow() {
  return new Date().toLocaleTimeString("ar-JO", { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [activeTab, setActiveTab] = useState("schedule");
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [compliance, setCompliance] = useState({});
  const [timeLogs, setTimeLogs] = useState({});
  // schedule: { empId: { dayIndex: shiftId } }
  const [schedule, setSchedule] = useState({});
  const [editingCell, setEditingCell] = useState(null); // { empId, dayIndex }
  const [notes, setNotes] = useState("");
  const [savedNotes, setSavedNotes] = useState([]);

  const setShift = (empId, dayIndex, shiftId) => {
    setSchedule(prev => ({
      ...prev,
      [empId]: { ...(prev[empId] || {}), [dayIndex]: shiftId }
    }));
    setEditingCell(null);
  };

  const getShift = (empId, dayIndex) => {
    const shiftId = schedule[empId]?.[dayIndex];
    return SHIFTS.find(s => s.id === shiftId) || null;
  };

  const getTodayShift = (empId) => getShift(empId, today.getDay());

  const toggleCompliance = (empId, taskId) => {
    setCompliance(prev => ({
      ...prev,
      [empId]: { ...(prev[empId] || {}), [taskId]: !(prev[empId]?.[taskId]) }
    }));
  };

  const logTime = (empId, actionId) => {
    setTimeLogs(prev => ({
      ...prev,
      [empId]: { ...(prev[empId] || {}), [actionId]: getNow() }
    }));
  };

  const saveNote = () => {
    if (!notes.trim()) return;
    setSavedNotes([{ id: Date.now(), text: notes, time: getNow() }, ...savedNotes]);
    setNotes("");
  };

  const doneCompliance = EMPLOYEES.reduce((acc, emp) =>
    acc + COMPLIANCE_TASKS.filter(t => compliance[emp.id]?.[t.id]).length, 0);
  const totalCompliance = EMPLOYEES.length * COMPLIANCE_TASKS.length;
  const arrivedCount = EMPLOYEES.filter(e => timeLogs[e.id]?.arrival).length;

  return (
    <div style={{ fontFamily: "'Segoe UI', Tahoma, sans-serif", direction: "rtl", background: "#F0F4FA", minHeight: "100vh", maxWidth: 430, margin: "0 auto", paddingBottom: 80 }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1A3A5C, #2E6DA4)", color: "#fff", padding: "18px 16px 14px", borderRadius: "0 0 24px 24px", boxShadow: "0 4px 16px rgba(0,0,0,0.18)" }}>
        <div style={{ fontSize: 11, opacity: 0.75 }}>مركز الرعاية والسيطرة — المستشفى السعودي</div>
        <div style={{ fontSize: 19, fontWeight: 700, marginTop: 2 }}>لوحة المدير 👨‍💼</div>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{todayName} • {today.toLocaleDateString("ar-JO")}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 0", flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{doneCompliance}/{totalCompliance}</div>
            <div style={{ fontSize: 10, opacity: 0.85 }}>الالتزامات</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 0", flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{arrivedCount}/{EMPLOYEES.length}</div>
            <div style={{ fontSize: 10, opacity: 0.85 }}>حضروا</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 0", flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{EMPLOYEES.length}</div>
            <div style={{ fontSize: 10, opacity: 0.85 }}>الموظفون</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "14px 12px" }}>

        {/* ===== SCHEDULE TAB ===== */}
        {activeTab === "schedule" && (
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 4 }}>📅 جدول الدوام الأسبوعي</div>
            <div style={{ fontSize: 12, color: "#78909C", marginBottom: 12 }}>اضغط على أي خلية لتحديد الشفتة</div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {SHIFTS.map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 4, background: "#fff", borderRadius: 20, padding: "4px 10px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color }} />
                  <span style={{ fontSize: 11, color: "#546E7A", fontWeight: 600 }}>{s.label}</span>
                </div>
              ))}
            </div>

            {/* Table */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 8px rgba(0,0,0,0.07)", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "#1A3A5C", color: "#fff" }}>
                    <th style={{ padding: "10px 8px", textAlign: "right", fontWeight: 700, fontSize: 12, minWidth: 70 }}>الموظف</th>
                    {DAYS.map((day, i) => (
                      <th key={i} style={{ padding: "10px 4px", textAlign: "center", fontWeight: 600, fontSize: 11, minWidth: 44, background: i === today.getDay() ? "#2E6DA4" : "transparent" }}>
                        {day.slice(0, 3)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {EMPLOYEES.map((emp, ei) => (
                    <tr key={emp.id} style={{ borderBottom: "1px solid #F0F4FA", background: ei % 2 === 0 ? "#fff" : "#FAFBFD" }}>
                      <td style={{ padding: "8px 8px", fontWeight: 700, color: "#1A3A5C", fontSize: 12, whiteSpace: "nowrap" }}>{emp.name}</td>
                      {DAYS.map((_, dayIndex) => {
                        const shift = getShift(emp.id, dayIndex);
                        const isEditing = editingCell?.empId === emp.id && editingCell?.dayIndex === dayIndex;
                        const isToday = dayIndex === today.getDay();
                        return (
                          <td key={dayIndex} style={{ padding: "4px", textAlign: "center", position: "relative", background: isToday ? "#EEF4FF" : "transparent" }}>
                            <div
                              onClick={() => setEditingCell(isEditing ? null : { empId: emp.id, dayIndex })}
                              style={{ width: 38, height: 38, margin: "0 auto", borderRadius: 8, background: shift ? shift.color + "22" : "#F5F7FA", border: `2px solid ${shift ? shift.color : "#E0E7EF"}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.15s" }}>
                              {shift
                                ? <span style={{ fontSize: 9, fontWeight: 700, color: shift.color }}>{shift.label}</span>
                                : <span style={{ fontSize: 16, color: "#CFD8DC" }}>+</span>}
                            </div>

                            {/* Dropdown */}
                            {isEditing && (
                              <div style={{ position: "absolute", top: 44, right: 0, zIndex: 100, background: "#fff", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.15)", overflow: "hidden", minWidth: 110 }}>
                                {SHIFTS.map(s => (
                                  <div key={s.id}
                                    onClick={() => setShift(emp.id, dayIndex, s.id)}
                                    style={{ padding: "10px 12px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", borderBottom: "1px solid #F5F5F5", fontSize: 13 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                                    <div>
                                      <div style={{ fontWeight: 700, color: "#1A3A5C" }}>{s.label}</div>
                                      {s.time && <div style={{ fontSize: 10, color: "#78909C" }}>{s.time}</div>}
                                    </div>
                                  </div>
                                ))}
                                <div onClick={() => { setShift(emp.id, dayIndex, null); setEditingCell(null); }}
                                  style={{ padding: "10px 12px", color: "#EF5350", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
                                  ✕ مسح
                                </div>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== COMPLIANCE TAB ===== */}
        {activeTab === "compliance" && (
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 12 }}>✅ متابعة الالتزامات</div>
            {EMPLOYEES.map(emp => {
              const shift = getTodayShift(emp.id);
              const doneCount = COMPLIANCE_TASKS.filter(t => compliance[emp.id]?.[t.id]).length;
              const allDone = doneCount === COMPLIANCE_TASKS.length;
              return (
                <div key={emp.id} style={{ background: "#fff", borderRadius: 14, marginBottom: 10, overflow: "hidden", boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                  <div onClick={() => setSelectedEmp(selectedEmp === emp.id ? null : emp.id)}
                    style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", borderRight: `4px solid ${allDone ? "#28A745" : "#D0D8E8"}` }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#1A3A5C", fontSize: 15 }}>{emp.name}</div>
                      {shift
                        ? <div style={{ fontSize: 11, marginTop: 2 }}><span style={{ background: shift.color + "22", color: shift.color, padding: "1px 8px", borderRadius: 10, fontWeight: 600 }}>{shift.label} • {shift.time}</span></div>
                        : <div style={{ fontSize: 11, color: "#90A4AE" }}>لم يُحدد دوام اليوم</div>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ background: allDone ? "#D4EDDA" : "#F5F5F5", color: allDone ? "#155724" : "#546E7A", fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
                        {doneCount}/{COMPLIANCE_TASKS.length}
                      </span>
                      <span style={{ color: "#90A4AE" }}>{selectedEmp === emp.id ? "▲" : "▼"}</span>
                    </div>
                  </div>
                  {selectedEmp === emp.id && (
                    <div style={{ padding: "8px 14px 12px", borderTop: "1px solid #F0F4FA" }}>
                      {COMPLIANCE_TASKS.map(task => {
                        const done = compliance[emp.id]?.[task.id];
                        return (
                          <div key={task.id} onClick={() => toggleCompliance(emp.id, task.id)}
                            style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #F5F7FA", cursor: "pointer" }}>
                            <div style={{ width: 26, height: 26, borderRadius: "50%", border: `2px solid ${done ? "#28A745" : "#CFD8DC"}`, background: done ? "#28A745" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 13, color: "#fff" }}>
                              {done ? "✓" : ""}
                            </div>
                            <span style={{ fontSize: 14 }}>{task.icon}</span>
                            <span style={{ fontSize: 13, color: done ? "#28A745" : "#37474F", textDecoration: done ? "line-through" : "none", flex: 1 }}>{task.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ===== TIME TAB ===== */}
        {activeTab === "time" && (
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 4 }}>⏱️ تسجيل الأوقات</div>
            <div style={{ fontSize: 12, color: "#78909C", marginBottom: 14 }}>الموظف يضغط لتسجيل وقت الحضور والاستراحة</div>
            {EMPLOYEES.map(emp => {
              const logs = timeLogs[emp.id] || {};
              const shift = getTodayShift(emp.id);
              return (
                <div key={emp.id} style={{ background: "#fff", borderRadius: 14, marginBottom: 10, overflow: "hidden", boxShadow: "0 1px 8px rgba(0,0,0,0.07)" }}>
                  <div onClick={() => setSelectedEmp(selectedEmp === emp.id ? null : emp.id)}
                    style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", borderRight: `4px solid ${logs.arrival ? "#28A745" : "#D0D8E8"}` }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#1A3A5C", fontSize: 15 }}>{emp.name}</div>
                      {shift
                        ? <div style={{ fontSize: 11, marginTop: 2 }}><span style={{ background: shift.color + "22", color: shift.color, padding: "1px 8px", borderRadius: 10, fontWeight: 600 }}>{shift.label}</span></div>
                        : <div style={{ fontSize: 11, color: "#90A4AE" }}>لم يُحدد دوام اليوم</div>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {logs.arrival && <span style={{ background: "#D4EDDA", color: "#155724", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20 }}>{logs.arrival}</span>}
                      <span style={{ color: "#90A4AE" }}>{selectedEmp === emp.id ? "▲" : "▼"}</span>
                    </div>
                  </div>
                  {selectedEmp === emp.id && (
                    <div style={{ padding: "10px 14px 14px", borderTop: "1px solid #F0F4FA" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        {TIME_ACTIONS.map(action => {
                          const logged = logs[action.id];
                          return (
                            <button key={action.id} onClick={() => logTime(emp.id, action.id)}
                              style={{ padding: "10px 8px", borderRadius: 10, border: `2px solid ${logged ? action.color : "#E0E7EF"}`, background: logged ? action.color + "15" : "#FAFAFA", cursor: "pointer", textAlign: "center" }}>
                              <div style={{ fontSize: 18 }}>{action.icon}</div>
                              <div style={{ fontSize: 11, fontWeight: 700, color: logged ? action.color : "#546E7A", marginTop: 4 }}>{action.label}</div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: logged ? action.color : "#B0BEC5", marginTop: 2 }}>{logged || "اضغط للتسجيل"}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ===== NOTES TAB ===== */}
        {activeTab === "notes" && (
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 12 }}>📝 ملاحظات الشفتة</div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="اكتب ملاحظة أو تقرير للشفتة القادمة..." rows={4}
              style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1.5px solid #D0D8E8", fontSize: 14, direction: "rtl", resize: "none", outline: "none", boxSizing: "border-box", fontFamily: "inherit", background: "#fff" }} />
            <button onClick={saveNote}
              style={{ width: "100%", background: "#1A3A5C", color: "#fff", border: "none", borderRadius: 12, padding: "12px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8 }}>
              💾 حفظ الملاحظة
            </button>
            {savedNotes.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#546E7A", marginBottom: 10 }}>الملاحظات المحفوظة</div>
                {savedNotes.map(note => (
                  <div key={note.id} style={{ background: "#fff", borderRadius: 12, padding: "12px 14px", marginBottom: 8, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderRight: "4px solid #2E6DA4" }}>
                    <div style={{ fontSize: 13, color: "#1A3A5C", lineHeight: 1.7 }}>{note.text}</div>
                    <div style={{ fontSize: 11, color: "#90A4AE", marginTop: 6 }}>🕐 {note.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, right: 0, left: 0, maxWidth: 430, margin: "0 auto", background: "#fff", borderTop: "1px solid #E0E7EF", display: "flex", boxShadow: "0 -2px 12px rgba(0,0,0,0.08)" }}>
        {[
          { id: "schedule", icon: "📅", label: "الجدول" },
          { id: "compliance", icon: "✅", label: "الالتزامات" },
          { id: "time", icon: "⏱️", label: "الأوقات" },
          { id: "notes", icon: "📝", label: "ملاحظات" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{ flex: 1, padding: "10px 0", background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: activeTab === tab.id ? "#1A3A5C" : "#90A4AE" }}>{tab.label}</span>
            {activeTab === tab.id && <div style={{ width: 20, height: 3, background: "#2E6DA4", borderRadius: 2 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
