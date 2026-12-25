"use client";

import api from "@/api/api";
import Attendance from "@/components/user/attendance/Attendance";
import Certificates from "@/components/user/certificates/Certificates";
import MyDrives from "@/components/user/drives/MyDrives";
import Header from "@/components/user/layout/Header";
import Sidebar from "@/components/user/layout/Sidebar";
import Overview from "@/components/user/overview/Overview";
import Profile from "@/components/user/profile/Profile";
import UpcomingDrives from "@/components/user/upcoming/UpcomingDrives";
import {
  calculateWeeklyStreak,
  getWeeklyHeatmapData,
} from "@/components/user/utils/activity";
import {
  createMyDrives,
  createUserMetrics,
  sectionLabel,
} from "@/components/user/utils/dashboard";
import {
  getLevelInfo,
  LEVEL_STYLES,
} from "@/components/user/utils/level";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import type {
  Participation,
  SectionId,
  UpcomingDrive,
} from "@/types/user";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// =========================
// USER DASHBOARD SKELETON
// =========================

function UserDashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#F4F7F5] text-slate-900 font-sans overflow-hidden">
      {/* SIDEBAR — mirrors the loaded dashboard */}
      <aside className="hidden lg:flex w-[263px] shrink-0 flex-col bg-white border-r border-slate-200 px-7 py-7">
        <div className="flex items-center gap-3 mb-9">
          <div className="h-10 w-10 rounded-xl bg-emerald-100 animate-pulse" />
          <div className="space-y-1.5">
            <div className="h-5 w-16 rounded bg-slate-200 animate-pulse" />
            <div className="h-2.5 w-24 rounded bg-slate-100 animate-pulse" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 mb-7 flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-emerald-100 animate-pulse shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-24 rounded bg-slate-200 animate-pulse" />
            <div className="h-2.5 w-20 rounded bg-slate-100 animate-pulse" />
          </div>
        </div>

        <nav className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className={`h-11 rounded-xl animate-pulse ${index === 0 ? "bg-emerald-100" : "bg-slate-100"
                }`}
            />
          ))}
        </nav>
      </aside>

      {/* MAIN PAGE */}
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* TOP HEADER */}
        <header className="h-[73px] shrink-0 bg-white border-b border-slate-200 px-6 lg:px-9 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-2.5 w-20 rounded bg-emerald-100 animate-pulse" />
            <div className="h-5 w-36 rounded bg-slate-200 animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-28 rounded-xl bg-emerald-100 animate-pulse hidden sm:block" />
            <div className="h-9 w-9 rounded-full bg-slate-100 animate-pulse" />
            <div className="h-9 w-9 rounded-full bg-slate-100 animate-pulse" />
          </div>
        </header>

        {/* SCROLLABLE DASHBOARD CONTENT */}
        <div className="flex-1 overflow-y-auto p-5 lg:px-9 lg:py-9 space-y-8">
          {/* HERO — same proportions and layout as the real volunteer dashboard */}
          <section className="relative min-h-[430px] lg:min-h-[530px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#064E3B] via-[#063B32] to-[#101827] p-6 lg:p-9 flex flex-col lg:flex-row lg:items-center gap-8">
            {/* Welcome and quick stats */}
            <div className="flex-1 min-w-0 flex flex-col justify-center space-y-7 lg:pr-3">
              <div className="space-y-3">
                <div className="h-3 w-28 rounded bg-emerald-300/30 animate-pulse" />
                <div className="h-9 lg:h-10 w-56 max-w-full rounded-lg bg-white/15 animate-pulse" />
                <div className="h-3 w-44 rounded bg-white/10 animate-pulse" />
                <div className="space-y-2 pt-2">
                  <div className="h-3 w-full max-w-[420px] rounded bg-white/10 animate-pulse" />
                  <div className="h-3 w-3/4 max-w-[330px] rounded bg-white/10 animate-pulse" />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="w-32 rounded-2xl border border-white/10 bg-white/[0.08] p-4 space-y-3">
                  <div className="h-3 w-16 rounded bg-amber-200/20 animate-pulse" />
                  <div className="h-6 w-20 rounded bg-white/20 animate-pulse" />
                </div>
                <div className="w-32 rounded-2xl border border-white/10 bg-white/[0.08] p-4 space-y-3">
                  <div className="h-3 w-20 rounded bg-yellow-200/20 animate-pulse" />
                  <div className="h-6 w-12 rounded bg-white/20 animate-pulse" />
                </div>
                <div className="self-center h-12 w-48 max-w-full rounded-xl bg-emerald-400/25 animate-pulse" />
              </div>
            </div>

            {/* Badge progress panel */}
            <div className="w-full lg:w-[310px] xl:w-[320px] shrink-0 rounded-[22px] border border-white/15 bg-white/[0.09] p-5 lg:p-6 space-y-5">
              <div className="h-3 w-32 rounded bg-yellow-200/30 animate-pulse" />

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-2">
                  <div className="h-2.5 w-20 rounded bg-white/15 animate-pulse" />
                  <div className="h-7 w-24 rounded bg-white/20 animate-pulse" />
                </div>
                <div className="space-y-2 text-right">
                  <div className="h-2.5 w-16 rounded bg-white/15 animate-pulse ml-auto" />
                  <div className="h-4 w-20 rounded bg-white/20 animate-pulse" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between gap-3">
                  <div className="h-3 w-20 rounded bg-white/15 animate-pulse" />
                  <div className="h-3 w-24 rounded bg-white/15 animate-pulse" />
                </div>
                <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[28%] rounded-full bg-emerald-300/40 animate-pulse" />
                </div>
              </div>

              <div className="h-14 rounded-xl border border-yellow-200/15 bg-yellow-200/[0.08] animate-pulse" />

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="h-3 w-32 rounded bg-white/15 animate-pulse" />
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="h-2 w-2 mt-1 rounded-full bg-white/20 animate-pulse shrink-0" />
                    <div className="h-2.5 flex-1 rounded bg-white/10 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SUMMARY CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="min-h-[170px] rounded-2xl border border-slate-100 bg-white p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div className="h-11 w-11 rounded-xl bg-emerald-50 animate-pulse" />
                  <div className="h-4 w-4 rounded bg-slate-100 animate-pulse" />
                </div>
                <div className="h-3 w-28 rounded bg-slate-100 animate-pulse" />
                <div className="h-8 w-24 rounded bg-slate-200 animate-pulse" />
              </div>
            ))}
          </section>

          {/* LOWER DASHBOARD PANELS */}
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 lg:gap-6">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded bg-slate-200 animate-pulse" />
                  <div className="h-8 w-20 rounded-lg bg-slate-100 animate-pulse" />
                </div>
                <div className="h-48 rounded-xl bg-slate-100 animate-pulse" />
                <div className="flex gap-3">
                  <div className="h-3 w-24 rounded bg-slate-100 animate-pulse" />
                  <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}

// =========================
// MAIN DASHBOARD
// =========================

export default function UserDashboard() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<SectionId>("overview");
  const [openNotif, setOpenNotif] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const navigate = useNavigate();

  const {
    user,
    data,
    certificates,
    upcomingDrives,
    participations,
    notifications,
    fetchUser,
    fetchParticipations,
    fetchNotifications,
  } = useUserDashboard();

  // Wait for the initial user and dashboard data instead of using a timer.
  const loading = !user || !data;

  const handleUpdateProfile = async (profile: {
    name: string;
    address?: string;
    birthDate?: string;
  }) => {
    await api.patch("/user/profile", profile);
    await fetchUser();
    toast.success("Profile updated successfully");
  };

  const handleChangePassword = async (passwords: {
    currentPassword: string;
    newPassword: string;
  }) => {
    await api.patch("/auth/change-password", passwords);
    toast.success("Password changed successfully");
  };

  const drives = data?.stats?.drivesJoined ?? 0;

  // =========================
  // PARTICIPATION HELPERS
  // =========================

  const getParticipation = (driveId: string): Participation | undefined => {
    return participations.find((p) => p.driveId === Number(driveId));
  };

  // =========================
  // LEVEL SYSTEM
  // =========================

  const streak = calculateWeeklyStreak(data?.activity || []);
  const HEATMAP_DATA = getWeeklyHeatmapData(data?.activity || []);
  const levelInfo = getLevelInfo(drives);

  // =========================
  // ACTIONS
  // =========================

  const handleJoin = async (drive: UpcomingDrive) => {
    setActionLoadingId(drive.id);

    try {
      await api.post("/attendance/join", { driveId: Number(drive.id) });
      toast.success("Drive joined successfully");
      await fetchParticipations();
    } catch (err) {
      toast.error("Could not join drive. Already joined or server error.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleMarkAttendance = async (driveId: number) => {
    setActionLoadingId(driveId.toString());

    try {
      await api.post("/attendance/mark", { driveId });
      toast.success("Attendance submitted");
      await fetchParticipations();
    } catch (err) {
      toast.error("Attendance submission failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout request failed", err);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const goToSection = (id: SectionId) => {
    setActiveNav(id);
    setIsMobileMenuOpen(false);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".notification-wrapper")) {
        setOpenNotif(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleBellClick = () => {
    setOpenNotif((prev) => !prev);

    if (!openNotif) {
      fetchNotifications();
    }
  };

  // =========================
  // DERIVED DATA
  // =========================

  const USER_METRICS = createUserMetrics(data);
  const MY_DRIVES = createMyDrives(data);

  // =========================
  // RENDER
  // =========================

  if (loading) {
    return (
      <>
        <Toaster position="bottom-center" />
        <UserDashboardSkeleton />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7F5] text-slate-900 font-sans overflow-hidden">
      <Toaster position="bottom-center" />

      <Sidebar
        activeNav={activeNav}
        goToSection={goToSection}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        user={user}
        streak={streak}
        levelInfo={levelInfo}
        levelStyles={LEVEL_STYLES}
        drives={drives}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header
          title={sectionLabel[activeNav]}
          notifications={notifications}
          openNotif={openNotif}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          handleBellClick={handleBellClick}
          handleLogout={handleLogout}
          goToSection={goToSection}
        />

        {/* PAGE CONTENT */}
        <div id="top" className="flex-1 overflow-y-auto p-6 lg:p-10">
          {activeNav === "overview" && (
            <Overview
              user={user}
              data={data}
              streak={streak}
              certificates={certificates}
              USER_METRICS={USER_METRICS}
              loading={false}
              MY_DRIVES={MY_DRIVES}
              upcomingDrives={upcomingDrives}
              HEATMAP_DATA={HEATMAP_DATA}
              getParticipation={getParticipation}
              handleJoin={handleJoin}
              handleMarkAttendance={handleMarkAttendance}
              actionLoadingId={actionLoadingId}
              goToSection={goToSection}
              levelInfo={levelInfo}
              drives={drives}
            />
          )}

          {activeNav === "upcoming" && (
            <UpcomingDrives
              upcomingDrives={upcomingDrives}
              actionLoadingId={actionLoadingId}
              getParticipation={getParticipation}
              handleJoin={handleJoin}
              handleMarkAttendance={handleMarkAttendance}
            />
          )}

          {activeNav === "drives" && <MyDrives drives={MY_DRIVES} />}

          {activeNav === "attendance" && (
            <Attendance data={data} participations={participations} />
          )}

          {activeNav === "certificates" && (
            <Certificates certificates={certificates} />
          )}

          {activeNav === "profile" && (
            <Profile
              user={user}
              data={data}
              handleLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
            />
          )}
        </div>
      </main>
    </div>
  );
}
