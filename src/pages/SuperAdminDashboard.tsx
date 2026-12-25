"use client";

import React from "react";

import Admins from "@/components/superadmin/admins/Admins";
import Attendance from "@/components/superadmin/attendance/Attendance";
import ConfirmDialog from "@/components/superadmin/common/ConfirmDialog";
import InputField from "@/components/superadmin/common/InputField";
import Modal from "@/components/superadmin/common/Modal";
import AdminDrawer from "@/components/superadmin/drawers/AdminDrawer";
import UserDrawer from "@/components/superadmin/drawers/UserDrawer";
import Drives from "@/components/superadmin/drives/Drives";
import Header from "@/components/superadmin/layout/Header";
import Sidebar from "@/components/superadmin/layout/Sidebar";
import Overview from "@/components/superadmin/overview/Overview";
import Settings from "@/components/superadmin/settings/Settings";
import Users from "@/components/superadmin/users/Users";
import { useSuperAdminDashboard } from "@/hooks/useSuperAdminDashboard";

import type { NavSection } from "@/types/superadmin";

import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`}
    />
  );
}

function SuperAdminDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop sidebar placeholder */}
      <aside className="hidden xl:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5">
        <SkeletonBlock className="h-10 w-36 mb-10" />
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, index) => (
            <SkeletonBlock key={index} className="h-11 w-full" />
          ))}
        </div>
        <div className="mt-auto pt-8">
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Header placeholder */}
        <header className="h-[76px] border-b border-slate-200 bg-white px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 xl:hidden" />
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-36" />
              <SkeletonBlock className="h-3 w-24" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-9 w-9 rounded-full" />
            <SkeletonBlock className="h-9 w-28 hidden sm:block" />
          </div>
        </header>

        {/* Dashboard content placeholder */}
        <main className="p-4 lg:p-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-7 w-52" />
              <SkeletonBlock className="h-4 w-72 max-w-full" />
            </div>
            <SkeletonBlock className="h-10 w-32" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <SkeletonBlock className="h-4 w-24" />
                  <SkeletonBlock className="h-10 w-10 rounded-xl" />
                </div>
                <SkeletonBlock className="h-8 w-28" />
                <SkeletonBlock className="h-3 w-32" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-64 w-full" />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-64 w-full" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-9 w-28" />
            </div>
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b border-slate-100 pb-4 last:border-0"
              >
                <SkeletonBlock className="h-10 w-10 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-1/3" />
                  <SkeletonBlock className="h-3 w-1/2" />
                </div>
                <SkeletonBlock className="h-8 w-20" />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function SuperAdminDashboard() {
  const {
    settings,
    setSettings,

    active,

    isMobileMenuOpen,
    setIsMobileMenuOpen,

    admins,
    users,
    drives,
    attendance,

    adminModal,
    userModal,

    viewAdmin,
    viewUser,

    confirm,

    submitting,

    adminForm,
    userForm,

    adminSearch,
    userSearch,

    driveFilter,
    attendanceFilter,

    totalWaste,
    totalHours,
    completedDrives,
    pendingAttendance,

    filteredAdmins,
    filteredUsers,
    filteredDrives,
    filteredAttendance,

    cityData,
    wasteBarData,
    volunteerBarData,

    handleAddAdmin,
    handleAddUser,
    confirmDelete,
    toggleAdminStatus,
    toggleUserStatus,
    approveSelectedAttendance,
    goTo,
    handleLogout,

    setAdminSearch,
    setUserSearch,
    setDriveFilter,
    setAttendanceFilter,

    setAdminModal,
    setUserModal,

    setViewAdmin,
    setViewUser,

    setConfirm,
    setAdminForm,
    setUserForm,
  } = useSuperAdminDashboard();

  /*
   * The hook currently exposes no loading flag. Use the initial empty
   * collections as the first-load signal rather than a fixed timeout.
   *
   * If the application can legitimately have zero admins, users, drives,
   * and attendance records at the same time, expose `isLoading` from
   * useSuperAdminDashboard and use that value here instead.
   */
  const isInitialLoading =
    admins.length === 0 &&
    users.length === 0 &&
    drives.length === 0 &&
    attendance.length === 0;

  if (isInitialLoading) {
    return (
      <>
        <SuperAdminDashboardSkeleton />
        <Toaster position="top-right" />
      </>
    );
  }

  const pendingBadge =
    pendingAttendance > 0
      ? `${pendingAttendance} Pending`
      : undefined;

  const SECTION_COMPONENTS: Record<NavSection, React.ReactNode> = {
    overview: (
      <Overview
        drives={drives}
        admins={admins}
        users={users}
        attendance={attendance}
        totalWaste={totalWaste}
        totalHours={totalHours}
        completedDrives={completedDrives}
        wasteBarData={wasteBarData}
        volunteerBarData={volunteerBarData}
        cityData={cityData}
        goTo={goTo}
      />
    ),

    admins: (
      <Admins
        admins={admins}
        filteredAdmins={filteredAdmins}
        adminSearch={adminSearch}
        setAdminSearch={setAdminSearch}
        setAdminModal={setAdminModal}
        setViewAdmin={setViewAdmin}
        setConfirm={setConfirm}
        toggleAdminStatus={toggleAdminStatus}
      />
    ),

    users: (
      <Users
        users={users}
        filteredUsers={filteredUsers}
        userSearch={userSearch}
        setUserSearch={setUserSearch}
        setUserModal={setUserModal}
        setViewUser={setViewUser}
        setConfirm={setConfirm}
        toggleUserStatus={toggleUserStatus}
      />
    ),

    drives: (
      <Drives
        drives={drives}
        filteredDrives={filteredDrives}
        driveFilter={driveFilter}
        setDriveFilter={setDriveFilter}
        completedDrives={completedDrives}
      />
    ),

    attendance: (
      <Attendance
        attendance={attendance}
        filteredAttendance={filteredAttendance}
        attendanceFilter={attendanceFilter}
        setAttendanceFilter={setAttendanceFilter}
        pendingAttendance={pendingAttendance}
        approveSelectedAttendance={approveSelectedAttendance}
      />
    ),

    reports: null,

    settings: (
      <Settings
        settings={settings}
        setSettings={setSettings}
        goTo={goTo}
      />
    ),
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* DESKTOP SIDEBAR */}
      <Sidebar
        active={active}
        pendingBadge={pendingBadge}
        goTo={goTo}
      />

      {/* MOBILE SIDEBAR */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 xl:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{
                type: "spring",
                damping: 28,
              }}
              className="fixed left-0 top-0 h-full bg-white z-50 xl:hidden"
            >
              <Sidebar
                mobile
                active={active}
                pendingBadge={pendingBadge}
                goTo={goTo}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MAIN */}
      <div className="flex-1 min-w-0">
        <Header
          active={active}
          pendingAttendance={pendingAttendance}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onLogout={handleLogout}
        />

        <main className="p-4 lg:p-8">
          {SECTION_COMPONENTS[active]}
        </main>
      </div>

      <Toaster position="top-right" />

      {/* DRAWERS */}
      <AdminDrawer
        admin={viewAdmin}
        onClose={() => setViewAdmin(null)}
      />

      <UserDrawer
        user={viewUser}
        onClose={() => setViewUser(null)}
      />

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        open={!!confirm}
        message={`Delete ${confirm?.name}?`}
        onConfirm={confirmDelete}
        onCancel={() => setConfirm(null)}
      />

      {/* ADD ADMIN MODAL */}
      <Modal
        open={adminModal}
        onClose={() => setAdminModal(false)}
        title="Add Admin"
      >
        <InputField
          label="Name *"
          value={adminForm.name}
          onChange={(v) =>
            setAdminForm((p) => ({
              ...p,
              name: v,
            }))
          }
          placeholder="e.g. Rahul Sharma"
        />

        <InputField
          label="Email *"
          type="email"
          value={adminForm.email}
          onChange={(v) =>
            setAdminForm((p) => ({
              ...p,
              email: v,
            }))
          }
          placeholder="e.g. rahul@gmail.com"
        />

        <InputField
          label="City *"
          value={adminForm.city}
          onChange={(v) =>
            setAdminForm((p) => ({
              ...p,
              city: v,
            }))
          }
          placeholder="e.g. Pune"
        />

        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Gender *
          </label>

          <select
            value={adminForm.gender}
            onChange={(e) =>
              setAdminForm((p) => ({
                ...p,
                gender: e.target.value as "" | "Male" | "Female" | "Other",
              }))
            }
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <InputField
          label="Temporary Password *"
          type="password"
          value={adminForm.password}
          onChange={(v) =>
            setAdminForm((p) => ({
              ...p,
              password: v,
            }))
          }
          placeholder="e.g. Admin@123"
        />

        <div className="mt-2 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold text-amber-800 mb-1">
            Important: Temporary Password
          </p>
          <p className="text-xs text-amber-700 leading-relaxed">
            This is a temporary password assigned to the new Admin. The Admin
            must log in using this password and change it immediately from the{" "}
            <strong>Settings</strong> section.
          </p>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleAddAdmin}
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Admin"}
          </button>
        </div>
      </Modal>

      {/* ADD VOLUNTEER MODAL */}
      <Modal
        open={userModal}
        onClose={() => setUserModal(false)}
        title="Add Volunteer"
      >
        <InputField
          label="Name *"
          value={userForm.name}
          onChange={(v) =>
            setUserForm((p) => ({
              ...p,
              name: v,
            }))
          }
          placeholder="e.g. Priya Sharma"
        />

        <InputField
          label="Email *"
          type="email"
          value={userForm.email}
          onChange={(v) =>
            setUserForm((p) => ({
              ...p,
              email: v,
            }))
          }
          placeholder="e.g. priya@gmail.com"
        />

        <InputField
          label="City *"
          value={userForm.city}
          onChange={(v) =>
            setUserForm((p) => ({
              ...p,
              city: v,
            }))
          }
          placeholder="e.g. Pune"
        />

        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Gender *
          </label>

          <select
            value={userForm.gender}
            onChange={(e) =>
              setUserForm((p) => ({
                ...p,
                gender: e.target.value as "" | "Male" | "Female" | "Other",
              }))
            }
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <InputField
          label="Temporary Password *"
          type="password"
          value={userForm.password}
          onChange={(v) =>
            setUserForm((p) => ({
              ...p,
              password: v,
            }))
          }
          placeholder="e.g. Volunteer@123"
        />

        <div className="mt-2 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold text-amber-800 mb-1">
            Important: Temporary Password
          </p>
          <p className="text-xs text-amber-700 leading-relaxed">
            This is a temporary password assigned to the new volunteer. The
            volunteer must log in using this password and change it immediately
            from the <strong>Settings</strong> section.
          </p>
        </div>

        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-3 mt-2">
          New volunteer will be created as <strong>Pending</strong> and must be
          approved before participating in drives.
        </p>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleAddUser}
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60"
          >
            {submitting ? "Adding..." : "Add Volunteer"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
