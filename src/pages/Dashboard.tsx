"use client";

import API from "@/api/api";
import { isAxiosError } from "axios";
import CreateDriveModal from "../components/admin/drives/CreateDriveModal";
import CompleteDriveModal from "@/components/admin/drives/CompleteDriveModal";
import Header from "../components/admin/layout/Header";
import Sidebar from "../components/admin/layout/Sidebar";
import Overview from "../components/admin/overview/Overview";


import Attendance from "@/components/admin/attendance/Attendance";
import Certificates from "@/components/admin/certificates/Certificates";

import DriveDetailsModal from "@/components/admin/drives/DriveDetailModal";
import Drives from "@/components/admin/drives/Drives";

import ComposeMessageModal from "@/components/admin/messages/ComposeMessageModal";
import MessageDetailsModal from "@/components/admin/messages/MessageDetailsModal";
import Messages from "@/components/admin/messages/Messages";

import SettingsSection from "@/components/admin/settings/SettingsSection";

import GlobalThemeStyle from "@/components/admin/theme/GlobalThemeStyle";
import { applyTheme } from "@/components/admin/theme/ThemeUtils";

import AddVolunteerModal from "@/components/admin/volunteers/AddVolunteerModal";
import VolunteerDrawer from "@/components/admin/volunteers/VolunteerDrawer";
import Volunteers from "@/components/admin/volunteers/Volunteers";

import type {
  AccentPalette,
  ApiMessage,
  AttendanceRecord,
  DashboardStats,
  Drive,
  MessageItem,
  SectionId,
  ThemeMode,
  Volunteer,
} from "@/types/admin";

import { AnimatePresence, motion } from "framer-motion";

import {
  Calendar,
  Clock,
  Droplets,
  TrendingUp,
  X,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { ThemeContext } from "../components/admin/contexts/ThemeContext";

interface AdminUser {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
}

interface ApiLeaderboardEntry {
  name: string;
  kg: number;
  drives: number;
}

interface DashboardStatsResponse extends DashboardStats {
  leaderboard?: ApiLeaderboardEntry[];
}

interface ApiVolunteer {
  id: number;
  name: string;
  email: string;
  city?: string | null;
  birthDate?: string | null;
  totalDrives?: number | null;
  status?: string | null;
  createdAt?: string | null;
  role?: string;
}

interface VolunteersResponse {
  users?: ApiVolunteer[];
}

interface DrivesResponse {
  drives?: Drive[];
}

interface AttendanceResponse {
  records?: AttendanceRecord[];
}

interface ApiAttendanceRecord {
  id: number;
  user?: { name?: string | null; email?: string | null } | null;
  drive?: { date?: string | null } | null;
  hours?: number | null;
  createdAt?: string | null;
  status?: AttendanceRecord["status"];
}

interface ApiAttendanceCreateResponse {
  record?: ApiAttendanceRecord;
  id?: number;
  user?: ApiAttendanceRecord["user"];
  drive?: ApiAttendanceRecord["drive"];
  hours?: number | null;
  createdAt?: string | null;
  status?: AttendanceRecord["status"];
}

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
};

const normalizeVolunteerStatus = (status?: string | null): Volunteer["status"] => {
  if (status === "Approved" || status === "Active" || status === "Rejected") {
    return status as Volunteer["status"];
  }
  return "Pending";
};

const calculateAge = (birthDateValue?: string | null): number => {
  if (!birthDateValue) return 0;

  const birthDate = new Date(birthDateValue);
  if (Number.isNaN(birthDate.getTime())) return 0;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  if (
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? age : 0;
};


// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const getStatusClass = (s: string) => {
  switch (s) {
    case "Active":
    case "Approved":
    case "Sent":
      return "bg-green-100 text-green-700";

    case "Pending":
      return "bg-yellow-100 text-yellow-700";

    case "Rejected":
      return "bg-red-100 text-red-700";

    default:
      return "";
  }
};

const getRankColor = (r: number) =>
  r === 1
    ? "text-yellow-400"
    : r === 2
      ? "text-gray-300"
      : r === 3
        ? "text-orange-400"
        : "text-white";

const toDateTimeLocal = (value: string | Date): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-slate-50 animate-pulse">
      {/* Sidebar skeleton */}
      <aside className="hidden xl:flex w-64 flex-col border-r border-slate-200 bg-white p-6">
        <div className="mb-10 h-10 w-36 rounded-lg bg-slate-200" />

        <div className="space-y-5">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-5 w-5 rounded bg-slate-200" />
              <div className="h-4 w-28 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </aside>

      {/* Main content skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 lg:px-10">
          <div className="h-6 w-40 rounded bg-slate-200" />
          <div className="flex items-center gap-4">
            <div className="h-9 w-9 rounded-full bg-slate-200" />
            <div className="h-9 w-9 rounded-full bg-slate-200" />
            <div className="h-9 w-9 rounded-full bg-slate-200" />
          </div>
        </header>

        {/* Dashboard content */}
        <main className="flex-1 space-y-8 overflow-hidden p-6 lg:p-10">
          {/* Welcome banner */}
          <div className="h-40 rounded-2xl bg-slate-200" />

          {/* Metric cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-2xl bg-white p-5 shadow-sm"
              >
                <div className="mb-5 h-4 w-28 rounded bg-slate-200" />
                <div className="h-8 w-20 rounded bg-slate-200" />
              </div>
            ))}
          </div>

          {/* Main dashboard panels */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="h-80 rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-8 h-5 w-40 rounded bg-slate-200" />
              <div className="h-52 rounded-xl bg-slate-100" />
            </div>

            <div className="h-80 rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-8 h-5 w-40 rounded bg-slate-200" />
              <div className="space-y-5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-1/3 rounded bg-slate-200" />
                      <div className="h-3 w-2/3 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom panel */}
          <div className="h-52 rounded-2xl bg-white shadow-sm" />
        </main>
      </div>
    </div>
  );
}

export default function AdvancedDashboard() {
  // ─────────────────────────────────────────────────────────────────────────
  // THEME
  // ─────────────────────────────────────────────────────────────────────────

  const [theme, setThemeState] = useState<ThemeMode>("light");

  const [accent, setAccentState] = useState<AccentPalette>({
    hex: "#10b981",
    name: "Emerald",
    50: "#ecfdf5",
    100: "#d1fae5",
    200: "#a7f3d0",
    400: "#34d399",
    500: "#10b981",
    600: "#059669",
    700: "#047857",
    900: "#064e3b",
    shadow: "rgba(16,185,129,0.25)",
  });

  const setTheme = useCallback(
    (t: ThemeMode) => {
      setThemeState(t);
      applyTheme(t, accent);
    },
    [accent]
  );

  const setAccent = useCallback(
    (a: AccentPalette) => {
      setAccentState(a);
      applyTheme(theme, a);
      toast.success(`Accent changed to ${a.name} 🎨`);
    },
    [theme]
  );

  useEffect(() => {
    applyTheme(theme, accent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const handler = () => {
      applyTheme("system", accent);
    };

    mq.addEventListener("change", handler);

    return () => {
      mq.removeEventListener("change", handler);
    };
  }, [theme, accent]);

  // ─────────────────────────────────────────────────────────────────────────
  // GENERAL STATE
  // ─────────────────────────────────────────────────────────────────────────

  const navigate = useNavigate();

  const [appLoading, setAppLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<SectionId>("overview");

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const isSuperAdmin = adminUser?.role === "SuperAdmin";

  // ─────────────────────────────────────────────────────────────────────────
  // DATA
  // ─────────────────────────────────────────────────────────────────────────

  const [dashboardStats, setDashboardStats] =
    useState<DashboardStats | null>(null);

  const [leaderboard, setLeaderboard] = useState<
    {
      name: string;
      kg: number;
      drives: number;
      rank: number;
    }[]
  >([]);

  const [drives, setDrives] = useState<Drive[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);

  // ─────────────────────────────────────────────────────────────────────────
  // LOADING
  // ─────────────────────────────────────────────────────────────────────────

  const [loadingDrives, setLoadingDrives] = useState(false);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [loadingVolunteers, setLoadingVolunteers] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────
  // MODALS
  // ─────────────────────────────────────────────────────────────────────────

  const [showDriveModal, setShowDriveModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);

  const [selectedDrive, setSelectedDrive] = useState<Drive | null>(null);
  const [editingDriveId, setEditingDriveId] = useState<number | null>(null);
  const [selectedVolunteer, setSelectedVolunteer] =
    useState<Volunteer | null>(null);
  const [selectedMessage, setSelectedMessage] =
    useState<MessageItem | null>(null);

  const [showCompleteDriveModal, setShowCompleteDriveModal] =
    useState(false);

  const [completeDriveId, setCompleteDriveId] =
    useState<number | null>(null);

  const [totalWasteKg, setTotalWasteKg] = useState("");

  // ─────────────────────────────────────────────────────────────────────────
  // FORMS
  // ─────────────────────────────────────────────────────────────────────────

  const [driveForm, setDriveForm] = useState({
    title: "",
    location: "",
    date: "",
    totalHours: "",
    initiative: "",
    description: "",
    driveResourcesUrl: "",
    certificateTemplateId: "",
  });

  const [attendanceForm, setAttendanceForm] = useState({
    name: "",
    email: "",
    drive: "",
    hours: "",
  });

  const [volunteerForm, setVolunteerForm] = useState({
    name: "",
    email: "",
    city: "",
    gender: "" as "" | "Male" | "Female" | "Other",
    password: "",
  });

  const [messageForm, setMessageForm] = useState({
    title: "",
    content: "",
  });

  // ─────────────────────────────────────────────────────────────────────────
  // VOLUNTEER SEARCH / FILTER
  // ─────────────────────────────────────────────────────────────────────────

  const [volunteerSearch, setVolunteerSearch] = useState("");

  const [volunteerFilter, setVolunteerFilter] = useState<
    "All" | "New" | "Pending"
  >("All");

  // ─────────────────────────────────────────────────────────────────────────
  // DATA FETCHERS
  // ─────────────────────────────────────────────────────────────────────────

  const fetchDashboardStats = useCallback(async () => {
    try {
      const res = await API.get<DashboardStatsResponse>("/admin/dashboard-stats");

      setDashboardStats(res.data);

      setLeaderboard(
        (res.data.leaderboard ?? []).map(
          (u, i: number) => ({
            ...u,
            rank: i + 1,
          })
        )
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load dashboard stats"));
    }
  }, []);

  const fetchDrives = useCallback(async () => {
    setLoadingDrives(true);

    try {
      const res = await API.get<Drive[] | DrivesResponse>("/drive/alldrives", {
        params: {
          page: 1,
          limit: 50,
        },
      });

      setDrives(Array.isArray(res.data) ? res.data : res.data.drives ?? []);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load drives"));
    } finally {
      setLoadingDrives(false);
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    setLoadingAttendance(true);

    try {
      const res = await API.get<AttendanceRecord[] | AttendanceResponse>("/attendance/all");

      setAttendance(Array.isArray(res.data) ? res.data : res.data.records ?? []);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load attendance"));
    } finally {
      setLoadingAttendance(false);
    }
  }, []);

  const fetchVolunteers = useCallback(async () => {
    setLoadingVolunteers(true);

    try {
      const res = await API.get<VolunteersResponse | ApiVolunteer[]>("/user/all");

      const data = Array.isArray(res.data) ? res.data : res.data.users ?? [];

      const mapped: Volunteer[] = data.map((v: ApiVolunteer) => ({
        id: v.id,
        name: v.name,
        email: v.email,
        city: v.city ?? "Unknown",

        age: calculateAge(v.birthDate),

        drives: v.totalDrives ?? 0,

        status: normalizeVolunteerStatus(v.status),

        joined: v.createdAt
          ? new Date(v.createdAt).toLocaleDateString(
            "en-IN",
            {
              month: "short",
              year: "numeric",
            }
          )
          : "Unknown",

        isNew: v.createdAt
          ? Date.now() -
          new Date(v.createdAt).getTime() <
          7 * 24 * 60 * 60 * 1000
          : false,
      }));

      setVolunteers(mapped);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load volunteers"));
    } finally {
      setLoadingVolunteers(false);
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setLoadingMessages(true);

    try {
      const res = await API.get<{ messages?: ApiMessage[] } | ApiMessage[]>("/message/all");

      const data = Array.isArray(res.data) ? res.data : res.data.messages ?? [];

      const mapped: MessageItem[] = data.map(
        (msg: ApiMessage) => ({
          id: msg.id,
          title:
            msg.subject ??
            msg.title ??
            "Untitled",
          content: msg.content ?? "",
          date: msg.createdAt
            ? new Date(
              msg.createdAt
            ).toLocaleDateString()
            : new Date().toLocaleDateString(),
          status: "Sent",
          recipients: msg.recipients ?? 0,
        })
      );

      setMessages(mapped);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load messages"));
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // INITIAL LOAD
  // ─────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    let active = true;

    const fetchAdminUser = async () => {
      try {
        const response = await API.get<AdminUser>("/auth/me");

        if (active) {
          setAdminUser(response.data);
        }
      } catch (error) {
        if (active) {
          setAdminUser(null);
        }

        console.error("Failed to fetch admin user:", error);
      }
    };

    const init = async () => {
      try {
        await Promise.all([
          fetchAdminUser(),
          fetchDashboardStats(),
          fetchDrives(),
          fetchAttendance(),
          fetchVolunteers(),
          fetchMessages(),
        ]);
      } finally {
        if (active) {
          setAppLoading(false);
        }
      }
    };

    void init();

    return () => {
      active = false;
    };
  }, [
    fetchDashboardStats,
    fetchDrives,
    fetchAttendance,
    fetchVolunteers,
    fetchMessages,
  ]);

  // ─────────────────────────────────────────────────────────────────────────
  // NAVIGATION
  // ─────────────────────────────────────────────────────────────────────────

  const goTo = (section: SectionId) => {
    setActiveNav(section);
    setIsMobileMenuOpen(false);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // LOGOUT
  // ─────────────────────────────────────────────────────────────────────────

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // METRICS
  // ─────────────────────────────────────────────────────────────────────────

  const METRICS = dashboardStats
    ? [
      {
        id: "m1",
        label: "Drives Conducted",
        value: dashboardStats.totalDrives,
        icon: Calendar,
        trend: "+12%",
        color: "accent-text",
        bgLight: "accent-bg-soft",
      },
      {
        id: "m2",
        label: "Volunteer Hours",
        value: dashboardStats.totalHours,
        icon: Clock,
        trend: "+5.4%",
        color: "text-blue-600",
        bgLight: "bg-blue-50",
      },
      {
        id: "m3",
        label: "Waste Collected (kg)",
        value: dashboardStats.wasteCollected,
        icon: Droplets,
        trend: "+18.2%",
        color: "text-purple-600",
        bgLight: "bg-purple-50",
      },
      {
        id: "m4",
        label: "Active Volunteers",
        value: dashboardStats.totalVolunteers,
        icon: TrendingUp,
        trend: "+8%",
        color: "text-orange-600",
        bgLight: "bg-orange-50",
      },
    ]
    : [];

  const chartData = dashboardStats?.chartData ?? [];

  // ─────────────────────────────────────────────────────────────────────────
  // VOLUNTEER COUNTS
  // ─────────────────────────────────────────────────────────────────────────

  const newVolunteers = volunteers.filter(
    (v) => v.isNew
  ).length;

  const pendingVolunteers = volunteers.filter(
    (v) => v.status === "Pending"
  ).length;

  // ─────────────────────────────────────────────────────────────────────────
  // VOLUNTEER FILTERING
  // ─────────────────────────────────────────────────────────────────────────

  const filteredVolunteers = useMemo(() => {
    let list = volunteers;

    if (volunteerFilter === "New") {
      list = list.filter((v) => v.isNew);
    } else if (volunteerFilter === "Pending") {
      list = list.filter(
        (v) => v.status === "Pending"
      );
    }

    if (volunteerSearch) {
      const search =
        volunteerSearch.toLowerCase();

      list = list.filter(
        (v) =>
          v.name
            .toLowerCase()
            .includes(search) ||
          v.email
            .toLowerCase()
            .includes(search)
      );
    }

    return list;
  }, [
    volunteers,
    volunteerFilter,
    volunteerSearch,
  ]);

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE DRIVE
  // ─────────────────────────────────────────────────────────────────────────

  const handleCreateDrive = async () => {
    if (
      !driveForm.title.trim() ||
      !driveForm.location.trim() ||
      !driveForm.date ||
      !driveForm.totalHours ||
      !driveForm.initiative
    ) {
      toast.error("Fill all required fields");
      return;
    }

    const totalHours = Number(driveForm.totalHours);

    if (!Number.isInteger(totalHours) || totalHours <= 0) {
      toast.error("Enter a valid whole number of hours");
      return;
    }

    const driveDate = new Date(driveForm.date);

    if (Number.isNaN(driveDate.getTime())) {
      toast.error("Enter a valid drive date");
      return;
    }

    const resourcesUrl = driveForm.driveResourcesUrl.trim();
    if (resourcesUrl) {
      try {
        const parsedUrl = new URL(resourcesUrl);
        if (
          parsedUrl.protocol !== "https:" ||
          !["drive.google.com", "docs.google.com"].includes(parsedUrl.hostname)
        ) {
          throw new Error("Invalid Google Drive URL");
        }
      } catch {
        toast.error("Enter a valid Google Drive resources URL");
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        title: driveForm.title.trim(),
        location: driveForm.location.trim(),
        date: driveDate.toISOString(),
        totalHours,
        initiative: driveForm.initiative,
        description: driveForm.description.trim() || undefined,
        driveResourcesUrl: driveForm.driveResourcesUrl.trim() || undefined,
        certificateTemplateId: driveForm.certificateTemplateId
          ? Number(driveForm.certificateTemplateId)
          : undefined,
      };

      if (editingDriveId !== null) {
        await API.patch(`/drive/${editingDriveId}`, payload);
        toast.success("Drive updated successfully");
      } else {
        await API.post("/drive/newdrive", payload);
        toast.success("Drive created 🚀");
      }

      setShowDriveModal(false);
      setEditingDriveId(null);
      setDriveForm({
        title: "",
        location: "",
        date: "",
        totalHours: "",
        initiative: "",
        description: "",
        driveResourcesUrl: "",
        certificateTemplateId: "",
      });

      await Promise.all([fetchDrives(), fetchDashboardStats()]);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, editingDriveId !== null ? "Failed to update drive" : "Failed to create drive"));
    } finally {
      setSubmitting(false);
    }
  };

  // MANUAL ATTENDANCE
  // ─────────────────────────────────────────────────────────────────────────

  const handleMarkAttendance = async () => {
    const name = attendanceForm.name.trim();
    const email = attendanceForm.email.trim();
    const hours = Number(attendanceForm.hours);

    if (!name || !attendanceForm.hours.trim() || !attendanceForm.drive) {
      toast.error("Name, hours and drive are required");
      return;
    }

    if (!Number.isFinite(hours) || hours <= 0) {
      toast.error("Enter a valid positive number of hours");
      return;
    }

    setSubmitting(true);

    try {
      const selectedDrive = drives.find(
        (d) =>
          d.id ===
          Number(attendanceForm.drive)
      );

      if (!selectedDrive?.id) {
        toast.error("Invalid drive selected");
        setSubmitting(false);
        return;
      }

      const res = await API.post<ApiAttendanceCreateResponse>(
        "/user/attendance",
        {
          driveId: selectedDrive.id,
          name,
          email,
          hours,
        }
      );

      const responseData = res.data;
      const raw = responseData?.record ?? responseData;

      if (!raw || typeof raw !== "object" || !raw.id) {
        throw new Error(
          "Attendance API response did not include a valid attendance record ID"
        );
      }

      const safeRecord: AttendanceRecord = {
        id: raw.id,
        user: {
          name:
            raw.user?.name ??
            name,
          email:
            raw.user?.email ??
            email,
        },
        drive: {
          date:
            raw.drive?.date ??
            selectedDrive.date,
        },
        hours: raw.hours ?? hours,
        createdAt:
          raw.createdAt ??
          new Date().toISOString(),
        status:
          raw.status ?? "Pending",
      };

      setAttendance((prev) => [
        safeRecord,
        ...prev,
      ]);

      setAttendanceForm({
        name: "",
        email: "",
        drive: "",
        hours: "",
      });

      setShowAttendanceModal(false);

      toast.success("Attendance marked ✅");

      await fetchDashboardStats();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to mark attendance"));
    } finally {
      setSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // ADD VOLUNTEER
  // ─────────────────────────────────────────────────────────────────────────

  const handleAddVolunteer = async () => {
    const name = volunteerForm.name.trim();
    const email = volunteerForm.email.trim();
    const city = volunteerForm.city.trim();

    if (!name || !email || !city || !volunteerForm.gender) {
      toast.error("Fill all required fields");
      return;
    }

    setSubmitting(true);

    try {
      const res = await API.post(
        "/user/create-volunteer",
        {
          name,
          email,
          city,
          gender: volunteerForm.gender,
          password:
            volunteerForm.password || "Volunteer@123",
        }
      );

      const newVol: Volunteer =
        res.data.user ?? {
          id: Date.now(),
          name,
          email,
          drives: 0,
          status: "Pending",
          city,
          joined: new Date().toLocaleDateString(
            "en-IN",
            {
              month: "short",
              year: "numeric",
            }
          ),
          isNew: true,
        };

      setVolunteers((prev) => [
        ...prev,
        newVol,
      ]);

      setShowVolunteerModal(false);

      setVolunteerForm({
        name: "",
        email: "",
        city: "",
        gender: "",
        password: "",
      });

      toast.success(
        `${newVol.name} added as volunteer 👤`
      );

      await fetchDashboardStats();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to add volunteer"));
    } finally {
      setSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // APPROVE VOLUNTEER
  // ─────────────────────────────────────────────────────────────────────────

  const handleApproveVolunteer = async (
    vol: Volunteer
  ) => {
    try {
      await API.patch(
        `/user/approve/${vol.id}`
      );

      setVolunteers((prev) =>
        prev.map((v) =>
          v.id === vol.id
            ? {
              ...v,
              status:
                "Approved" as const,
            }
            : v
        )
      );

      setSelectedVolunteer(null);

      toast.success(
        `${vol.name} approved ✅`
      );

      await fetchVolunteers();
      await fetchDashboardStats();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to approve volunteer"));
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // REMOVE VOLUNTEER
  // ─────────────────────────────────────────────────────────────────────────

  const handleRemoveVolunteer = async (
    vol: Volunteer
  ) => {
    try {
      await API.delete(
        `/user/${vol.id}`
      );

      setVolunteers((prev) =>
        prev.filter(
          (v) => v.id !== vol.id
        )
      );

      setSelectedVolunteer((current) =>
        current?.id === vol.id
          ? null
          : current
      );

      toast.success(
        `${vol.name} removed successfully`
      );

      await Promise.all([
        fetchVolunteers(),
        fetchDashboardStats(),
      ]);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to remove volunteer"));
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // SEND MESSAGE
  // ─────────────────────────────────────────────────────────────────────────

  const handleSendMessage = async () => {
    if (
      !messageForm.title.trim() ||
      !messageForm.content.trim()
    ) {
      toast.error("Fill all fields");
      return;
    }

    setSubmitting(true);

    try {
      if (!adminUser?.id) {
        toast.error("User not logged in");
        setSubmitting(false);
        return;
      }

      await API.post(
        "/message/send",
        {
          subject: messageForm.title.trim(),
          content: messageForm.content.trim(),
        }
      );

      await fetchMessages();

      setShowMessageModal(false);

      setMessageForm({
        title: "",
        content: "",
      });

      toast.success("Message sent 📧");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to send message"));
    } finally {
      setSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // GENERATE CERTIFICATES
  // ─────────────────────────────────────────────────────────────────────────

  const handleGenerateCertificates =
    async (driveId: number) => {
      const drive = drives.find(
        (d) => d.id === driveId
      );

      if (!drive?.completed) {
        toast.error(
          "Complete the drive first before generating certificates"
        );
        return;
      }

      try {
        const res = await API.post(
          `/certificate/generate/${driveId}`
        );

        toast.success(
          res.data.message ||
          "Certificates generated successfully"
        );

        await fetchDrives();
        await fetchDashboardStats();
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to generate certificates"));
      }
    };

  // ─────────────────────────────────────────────────────────────────────────
  // COMPLETE DRIVE
  // ─────────────────────────────────────────────────────────────────────────

  const openCompleteDriveModal = (driveId: number) => {
    setCompleteDriveId(driveId);
    setTotalWasteKg("");
    setShowCompleteDriveModal(true);
  };


  const handleCompleteDrive = async () => {
    if (completeDriveId === null) {
      return;
    }

    const drive = drives.find((item) => item.id === completeDriveId);
    const tracksWaste =
      drive?.initiative === "SAMBHAJINAGAR_PLOGGERS";
    const hasWasteAmount =
      tracksWaste && totalWasteKg.trim() !== "";
    const waste = hasWasteAmount ? Number(totalWasteKg) : undefined;

    if (
      hasWasteAmount &&
      (!Number.isFinite(waste) || waste! < 0 || !Number.isInteger(waste))
    ) {
      toast.error("Please enter a valid whole-number waste amount.");
      return;
    }

    setSubmitting(true);

    try {
      await API.patch(
        `/drive/${completeDriveId}/complete`,
        hasWasteAmount
          ? { totalWasteKg: waste }
          : {}
      );

      toast.success(
        hasWasteAmount
          ? `Drive completed. ${waste} kg waste recorded.`
          : "Drive completed successfully."
      );

      setShowCompleteDriveModal(false);
      setCompleteDriveId(null);
      setTotalWasteKg("");

      await fetchDrives();
      await fetchDashboardStats();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to complete drive"));
    } finally {
      setSubmitting(false);
    }
  };


  // ─────────────────────────────────────────────────────────────────────────
  // APPROVE ATTENDANCE
  // ─────────────────────────────────────────────────────────────────────────

  const handleApproveAttendance =
    async (id: number, hours: number, waste: number) => {
      try {
        await API.patch(
          `/attendance/approve/${id}`,
          { hours, waste },
        );

        toast.success(
          "Attendance approved"
        );

        await fetchAttendance();
        await fetchDashboardStats();
      } catch (err: unknown) {
        toast.error(
          getApiErrorMessage(err, "Failed to approve attendance")
        );
      }
    };

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION TITLES
  // ─────────────────────────────────────────────────────────────────────────

  const sectionTitle: Record<
    SectionId,
    string
  > = {
    overview:
      "Dashboard Overview",
    drives: "Drives",
    attendance:
      "Attendance",
    certificates:
      "Certificates",
    volunteers:
      "Volunteers",
    messages:
      "Messages",
    settings:
      "Settings",
  };

  const pendingBadge =
    pendingVolunteers > 0
      ? `${pendingVolunteers} Pending`
      : undefined;

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <ThemeContext.Provider
      value={{
        theme,
        accent,
        setTheme,
        setAccent,
      }}
    >
      <GlobalThemeStyle />

      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 2500,
        }}
      />

      {appLoading ? (
        <DashboardSkeleton />
      ) : (
        <div
          className="flex min-h-screen font-sans overflow-hidden"
          style={{
            background:
              "var(--bg-base)",
            color:
              "var(--text-primary)",
          }}
        >
          {/* MOBILE SIDEBAR */}

          <AnimatePresence>
            {isMobileMenuOpen && (
              <>
                <motion.div
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  onClick={() =>
                    setIsMobileMenuOpen(
                      false
                    )
                  }
                  className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 xl:hidden"
                />

                <motion.div
                  initial={{
                    x: -300,
                  }}
                  animate={{
                    x: 0,
                  }}
                  exit={{
                    x: -300,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                  className="fixed top-0 left-0 h-full z-50 xl:hidden shadow-2xl"
                >
                  <div className="flex justify-end p-4">
                    <button
                      onClick={() =>
                        setIsMobileMenuOpen(
                          false
                        )
                      }
                      className="p-2 themed-subtle rounded-full"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <Sidebar
                    mobile
                    activeNav={
                      activeNav
                    }
                    goTo={goTo}
                    pendingBadge={
                      pendingBadge
                    }
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* DESKTOP SIDEBAR */}

          <Sidebar
            activeNav={activeNav}
            goTo={goTo}
            pendingBadge={
              pendingBadge
            }
          />

          {/* MAIN */}

          <main className="flex-1 flex flex-col h-screen overflow-hidden">
            <Header
              activeNav={activeNav}
              sectionTitle={
                sectionTitle
              }
              goTo={goTo}
              handleLogout={
                handleLogout
              }
              onOpenMobileMenu={() =>
                setIsMobileMenuOpen(
                  true
                )
              }
            />

            <div className="flex-1 overflow-y-auto p-6 lg:p-10">

              {/* OVERVIEW */}

              {activeNav ===
                "overview" && (
                  <Overview
                    adminUser={
                      adminUser
                    }
                    appLoading={
                      appLoading
                    }
                    metrics={
                      METRICS
                    }
                    accent={
                      accent
                    }
                    leaderboard={
                      leaderboard
                    }
                    getRankColor={
                      getRankColor
                    }
                  />
                )}

              {/* DRIVES */}

              {activeNav ===
                "drives" && (
                  <Drives
                    drives={drives}
                    loadingDrives={loadingDrives}
                    setShowDriveModal={setShowDriveModal}
                    setSelectedDrive={setSelectedDrive}
                    handleCompleteDrive={openCompleteDriveModal}
                    handleGenerateCertificates={handleGenerateCertificates}
                  />
                )}

              {/* ATTENDANCE */}

              {activeNav ===
                "attendance" && (
                  <Attendance
                    attendance={attendance}
                    loadingAttendance={loadingAttendance}
                    handleApproveAttendance={handleApproveAttendance}
                    onAttendanceUpdated={fetchAttendance}
                  />
                )}

              {/* VOLUNTEERS */}

              {activeNav ===
                "volunteers" && (
                  <Volunteers
                    volunteers={
                      volunteers
                    }
                    loadingVolunteers={
                      loadingVolunteers
                    }
                    isSuperAdmin={isSuperAdmin}
                    volunteerSearch={
                      volunteerSearch
                    }
                    setVolunteerSearch={
                      setVolunteerSearch
                    }
                    volunteerFilter={
                      volunteerFilter
                    }
                    setVolunteerFilter={
                      setVolunteerFilter
                    }
                    filteredVolunteers={
                      filteredVolunteers
                    }
                    newVolunteers={
                      newVolunteers
                    }
                    pendingVolunteers={
                      pendingVolunteers
                    }
                    setShowVolunteerModal={
                      setShowVolunteerModal
                    }
                    setSelectedVolunteer={
                      setSelectedVolunteer
                    }
                    handleApproveVolunteer={
                      handleApproveVolunteer
                    }
                    handleRemoveVolunteer={
                      handleRemoveVolunteer
                    }
                    getStatusClass={
                      getStatusClass
                    }
                  />
                )}

              {/* MESSAGES */}

              {activeNav ===
                "messages" && (
                  <Messages
                    messages={
                      messages
                    }
                    loadingMessages={
                      loadingMessages
                    }
                    setShowMessageModal={
                      setShowMessageModal
                    }
                    setSelectedMessage={
                      setSelectedMessage
                    }
                    getStatusClass={
                      getStatusClass
                    }
                  />
                )}

              {/* CERTIFICATES */}

              {activeNav ===
                "certificates" && (
                  <Certificates />
                )}

              {/* SETTINGS */}

              {activeNav ===
                "settings" && (
                  <SettingsSection
                    volunteers={
                      volunteers
                    }
                    drives={drives}
                    attendance={
                      attendance
                    }
                    messages={
                      messages
                    }
                    onLogout={
                      handleLogout
                    }
                    onNavigate={
                      goTo
                    }
                  />
                )}
            </div>
          </main>

          {/* CREATE DRIVE */}

          <CreateDriveModal
            open={
              showDriveModal
            }
            onClose={() => {
              setShowDriveModal(false);
              setEditingDriveId(null);
            }}
            isEditing={editingDriveId !== null}
            driveForm={
              driveForm
            }
            setDriveForm={
              setDriveForm
            }
            submitting={
              submitting
            }
            handleCreateDrive={
              handleCreateDrive
            }
          />

          <CompleteDriveModal
            open={showCompleteDriveModal}
            onClose={() => {
              setShowCompleteDriveModal(false);
              setCompleteDriveId(null);
              setTotalWasteKg("");
            }}
            totalWasteKg={totalWasteKg}
            setTotalWasteKg={setTotalWasteKg}
            initiative={
              drives.find((drive) => drive.id === completeDriveId)
                ?.initiative
            }
            submitting={submitting}
            handleCompleteDrive={handleCompleteDrive}
          />

          {/* ADD VOLUNTEER */}

          <AddVolunteerModal
            open={
              showVolunteerModal
            }
            onClose={() =>
              setShowVolunteerModal(
                false
              )
            }
            volunteerForm={
              volunteerForm
            }
            setVolunteerForm={
              setVolunteerForm
            }
            submitting={
              submitting
            }
            handleAddVolunteer={
              handleAddVolunteer
            }
          />

          {/* COMPOSE MESSAGE */}

          <ComposeMessageModal
            open={
              showMessageModal
            }
            onClose={() =>
              setShowMessageModal(
                false
              )
            }
            volunteers={
              volunteers
            }
            messageForm={
              messageForm
            }
            setMessageForm={
              setMessageForm
            }
            submitting={
              submitting
            }
            handleSendMessage={
              handleSendMessage
            }
          />

          {/* MESSAGE DETAILS */}

          <MessageDetailsModal
            message={
              selectedMessage
            }
            onClose={() =>
              setSelectedMessage(
                null
              )
            }
            getStatusClass={
              getStatusClass
            }
          />

          {/* VOLUNTEER DRAWER */}

          <VolunteerDrawer
            volunteer={
              selectedVolunteer
            }
            onClose={() =>
              setSelectedVolunteer(
                null
              )
            }
            onApprove={
              handleApproveVolunteer
            }
            getStatusClass={
              getStatusClass
            }
          />

          {/* DRIVE DETAILS */}

          <DriveDetailsModal
            drive={selectedDrive}
            onClose={() => setSelectedDrive(null)}
            onEdit={(drive) => {
              setEditingDriveId(drive.id);
              setDriveForm({
                title: drive.title || "",
                location: drive.location || drive.driveLocation?.location || "",
                date: toDateTimeLocal(drive.date),
                totalHours: String(drive.totalHours),
                initiative: drive.initiative || "",
                description: drive.description || "",
                driveResourcesUrl: drive.driveResourcesUrl || "",
                certificateTemplateId: drive.certificateTemplateId
                  ? String(drive.certificateTemplateId)
                  : "",
              });

              setSelectedDrive(null);
              setShowDriveModal(true);
            }}
          />
        </div>
      )}
    </ThemeContext.Provider>
  );
}