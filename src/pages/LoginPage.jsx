"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/PageTransition";
import sbhLogo from "../assets/logo.png";

const LoginPage = () => {
  const navigate = useNavigate();
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [masterData, setMasterData] = useState({
    userCredentials: {},
    userRoles: {},
    userEmails: {},
  });
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [loggedInUsername, setLoggedInUsername] = useState("");

  const isInactiveRole = (role) => {
    if (!role) return false;
    const normalizedRole = String(role).toLowerCase().trim();
    return (
      normalizedRole === "inactive" ||
      normalizedRole === "in active" ||
      normalizedRole === "inactiv" ||
      normalizedRole === "in activ"
    );
  };

  useEffect(() => {
    const fetchMasterData = async () => {
      const SCRIPT_URL =
        "https://script.google.com/macros/s/AKfycbyMGhPOhRcWM_uww3bjRapm-h9kAp335oUwcL4O03bS96uO_JAoTYHnLbSzWvRKQ5AD/exec";

      try {
        setIsDataLoading(true);
        const response = await fetch(`${SCRIPT_URL}?action=fetch&sheet=master`);
        const data = await response.json();

        const userCredentials = {};
        const userRoles = {};
        const userEmails = {};

        if (data.table && data.table.rows) {
          for (let i = 1; i < data.table.rows.length; i++) {
            const row = data.table.rows[i];
            const username = row.c[2]
              ? String(row.c[2].v || "").trim().toLowerCase()
              : "";
            const password = row.c[3] ? String(row.c[3].v || "").trim() : "";
            const role = row.c[4] ? String(row.c[4].v || "").trim() : "user";
            const email = row.c[5] ? String(row.c[5].v || "").trim() : "";

            if (username && password && password.trim() !== "") {
              if (isInactiveRole(role)) continue;
              const normalizedRole = role.toLowerCase();
              userCredentials[username] = password;
              userRoles[username] = normalizedRole;
              userEmails[username] = email;
            }
          }
        }

        setMasterData({ userCredentials, userRoles, userEmails });

        // Auto-login if credentials are stored and session is active
        attemptAutoLogin({ userCredentials, userRoles, userEmails });
      } catch (error) {
        console.error("Error Fetching Master Data:", error);
        try {
          const fallbackResponse = await fetch(SCRIPT_URL, { method: "GET" });
          if (fallbackResponse.ok) {
            showToast("Unable to load user data. Contact admin.", "error");
          }
        } catch (fallbackError) {
          console.error("Fallback failed:", fallbackError);
        }
        showToast(`Network error: ${error.message}`, "error");
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchMasterData();
  }, []);

  // Auto-login function
  const attemptAutoLogin = (masterDataObj) => {
    // Check if there's an active browser session
    const browserSessionActive = sessionStorage.getItem('browserSessionActive');

    if (!browserSessionActive) {
      // First time opening in this tab/window - mark session as active
      sessionStorage.setItem('browserSessionActive', 'true');

      // Check if user has saved credentials from a previous session
      const savedUsername = localStorage.getItem('savedUsername');
      const savedPassword = localStorage.getItem('savedPassword');

      if (savedUsername && savedPassword) {
        // Validate credentials against master data
        const trimmedUsername = savedUsername.trim().toLowerCase();

        if (trimmedUsername in masterDataObj.userCredentials) {
          const correctPassword = masterDataObj.userCredentials[trimmedUsername];

          if (correctPassword === savedPassword) {
            const userRole = masterDataObj.userRoles[trimmedUsername];
            const userEmail = masterDataObj.userEmails[trimmedUsername] || "";

            // Set session storage
            sessionStorage.setItem("username", trimmedUsername);
            sessionStorage.setItem("email", userEmail);
            setLoggedInUsername(trimmedUsername);

            const isAdmin = userRole === "admin";
            sessionStorage.setItem("role", isAdmin ? "admin" : "user");

            if (isAdmin) {
              sessionStorage.setItem("department", "all");
              sessionStorage.setItem("isAdmin", "true");
            } else {
              sessionStorage.setItem("department", trimmedUsername);
              sessionStorage.setItem("isAdmin", "false");
            }

            // Log attendance
            logAttendance(trimmedUsername, userRole);

            // Show success and redirect
            setShowSuccessPopup(true);
            setTimeout(() => {
              navigate("/dashboard/admin");
            }, 2000);
          } else {
            // Password mismatch - clear saved credentials
            localStorage.removeItem('savedUsername');
            localStorage.removeItem('savedPassword');
          }
        } else {
          // Username not found - clear saved credentials
          localStorage.removeItem('savedUsername');
          localStorage.removeItem('savedPassword');
        }
      }
    } else {
      // Tab is already open in this session, check if user is logged in
      const currentUser = sessionStorage.getItem('username');
      if (currentUser) {
        // User is already logged in, redirect to dashboard
        navigate("/dashboard/admin");
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const logAttendance = async (username, role) => {
    const SCRIPT_URL =
      "https://script.google.com/macros/s/AKfycbyMGhPOhRcWM_uww3bjRapm-h9kAp335oUwcL4O03bS96uO_JAoTYHnLbSzWvRKQ5AD/exec";

    try {
      const response = await fetch(`${SCRIPT_URL}?action=fetch&sheet=Attendance%20Login`);
      const data = await response.json();

      let rowIndex = -1;
      if (data.table && data.table.rows) {
        for (let i = 0; i < data.table.rows.length; i++) {
          const row = data.table.rows[i];
          const cellValue = row.c && row.c[1] ? String(row.c[1].v || "").trim().toLowerCase() : "";
          if (cellValue === username.trim().toLowerCase()) {
            rowIndex = i + 2;
            break;
          }
        }
      }

      if (rowIndex === -1) return;

      const now = new Date();
      const formattedTimestamp = `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()} ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;

      const payload = new FormData();
      payload.append("sheetName", "Attendance Login");
      payload.append("action", "update");
      payload.append("rowIndex", rowIndex.toString());
      payload.append("rowData", JSON.stringify(["", "", formattedTimestamp]));

      fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", body: payload }).catch(err => console.error(err));
    } catch (error) {
      console.error("Error logging attendance:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoginLoading(true);

    try {
      const trimmedUsername = formData.username.trim().toLowerCase();
      const trimmedPassword = formData.password.trim();

      if (trimmedUsername in masterData.userCredentials) {
        const correctPassword = masterData.userCredentials[trimmedUsername];
        const userRole = masterData.userRoles[trimmedUsername];
        const userEmail = masterData.userEmails[trimmedUsername] || "";

        if (correctPassword === trimmedPassword) {
          // Save credentials to localStorage for auto-login
          localStorage.setItem('savedUsername', trimmedUsername);
          localStorage.setItem('savedPassword', trimmedPassword);

          sessionStorage.setItem("username", trimmedUsername);
          sessionStorage.setItem("email", userEmail);
          sessionStorage.setItem('browserSessionActive', 'true');
          setLoggedInUsername(trimmedUsername);

          const isAdmin = userRole === "admin";
          sessionStorage.setItem("role", isAdmin ? "admin" : "user");

          if (isAdmin) {
            sessionStorage.setItem("department", "all");
            sessionStorage.setItem("isAdmin", "true");
          } else {
            sessionStorage.setItem("department", trimmedUsername);
            sessionStorage.setItem("isAdmin", "false");
          }

          logAttendance(trimmedUsername, userRole);
          setShowSuccessPopup(true);

          setTimeout(() => {
            navigate("/dashboard/admin");
          }, 2000);

          showToast(`Welcome, ${trimmedUsername}!`, "success");
          return;
        }
      }
      showToast("Invalid credentials", "error");
    } catch (error) {
      showToast(`Login failed: ${error.message}`, "error");
    } finally {
      setIsLoginLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 5000);
  };

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  // Typewriter animation variants
  const sentenceVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        delay: 0.5,
        staggerChildren: 0.05,
      },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  const welcomeText = "Welcome to Passary Refractories";

  return (
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center bg-slate-50 overflow-hidden relative font-sans selection:bg-purple-500/30">
        {/* Advanced Animated Background - Light Theme */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[120px] mix-blend-multiply animate-float opacity-70"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[600px] bg-blue-200/40 rounded-full blur-[120px] mix-blend-multiply animate-float opacity-70" style={{ animationDelay: "3s" }}></div>
          <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-pink-200/40 rounded-full blur-[100px] mix-blend-multiply animate-float opacity-60" style={{ animationDelay: "5s" }}></div>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-[420px] z-10 p-4"
        >
          <div className="relative overflow-hidden rounded-[2rem] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">

            {/* Top Decoration Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>

            <div className="p-8 md:p-10">
              <div className="text-center space-y-6 mb-8">
                <motion.div variants={itemVariants} className="flex justify-center">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500 to-blue-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                    <div className="relative bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                      <img src={sbhLogo} alt="Logo" className="w-16 h-16 object-contain" />
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <motion.h2
                    className="text-2xl font-bold tracking-tight text-slate-900 flex justify-center flex-wrap gap-[1px]"
                    variants={sentenceVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {welcomeText.split("").map((char, index) => (
                      <motion.span key={`${char}-${index}`} variants={letterVariants}>
                        {char === " " ? "\u00A0" : char}
                      </motion.span>
                    ))}
                  </motion.h2>
                  <p className="text-sm text-slate-500">
                    Sign in to access your admin dashboard
                  </p>
                </motion.div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div variants={itemVariants} className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                    Username
                  </label>
                  <input
                    name="username"
                    type="text"
                    placeholder="Enter your username"
                    required
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full rounded-xl border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10 active:scale-[0.99]"
                  />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <input
                      name="password"
                      type={visible ? "text" : "password"}
                      placeholder="Enter your password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full rounded-xl border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10 active:scale-[0.99]"
                    />
                    <button
                      type="button"
                      onClick={() => setVisible(!visible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-purple-600 transition-colors rounded-lg hover:bg-slate-100"
                    >
                      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoginLoading || isDataLoading}
                    className="relative w-full overflow-hidden rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition-all hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-900/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <div className="relative z-10 flex items-center justify-center gap-2">
                      {isLoginLoading || isDataLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : null}
                      <span>
                        {isLoginLoading
                          ? "Signing in..."
                          : isDataLoading
                            ? "Loading System..."
                            : "Sign In"}
                      </span>
                    </div>
                  </button>
                </motion.div>
              </form>

              <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-slate-100 text-center">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span>Secure System Access</span>
                </div>
                <p className="mt-2 text-[10px] text-slate-400 uppercase tracking-widest">
                  Powered by Botivate
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="fixed bottom-6 text-center w-full z-10">
          <p className="text-xs text-slate-500 font-medium">
            © {new Date().getFullYear()} • All Rights Reserved
          </p>
        </div>

        {/* Toast */}
        <AnimatePresence>
          {toast.show && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl border z-50 flex items-center gap-3 ${toast.type === "success"
                ? "bg-white/95 border-emerald-100 text-emerald-800 shadow-emerald-500/10"
                : "bg-white/95 border-red-100 text-red-800 shadow-red-500/10"
                }`}
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${toast.type === "success" ? "bg-emerald-100" : "bg-red-100"}`}>
                {toast.type === "success" ? (
                  <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                ) : (
                  <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                )}
              </div>
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${toast.type === "success" ? "text-emerald-900" : "text-red-900"}`}>
                  {toast.type === "success" ? "Success" : "Error"}
                </span>
                <span className="text-xs font-medium opacity-90">{toast.message}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Modal */}
        <AnimatePresence>
          {showSuccessPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 bg-slate-900/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl text-center border border-white/50 m-4 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-purple-50/50 to-transparent pointer-events-none"></div>

                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
                  className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-900/20 mb-6 relative"
                >
                  <div className="absolute inset-0 rounded-full border border-emerald-100 dark:border-emerald-800 animate-ping opacity-20"></div>
                  <svg className="h-10 w-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>

                <h3 className="text-2xl font-bold text-slate-900 mb-2 relative z-10">
                  Welcome Back!
                </h3>
                <p className="text-slate-500 mb-8 relative z-10">
                  Successfully logged in as <br />
                  <span className="font-bold text-purple-600 text-lg">{loggedInUsername}</span>
                </p>

                <div className="flex justify-center items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400 relative z-10">
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  Redirecting...
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
};

export default LoginPage;
