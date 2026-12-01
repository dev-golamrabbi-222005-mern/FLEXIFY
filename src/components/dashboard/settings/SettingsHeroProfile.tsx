"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Camera, X, Trash2, Loader2 } from "lucide-react";
import axios, { AxiosError } from "axios";
import { toast } from "react-toastify";
import ImageUpload from "@/components/ImageUpload";
import { DbUser } from "./types";

interface SettingsHeroProfileProps {
  user: DbUser;
  onPhotoUpdated?: (url: string) => void;
}

export function SettingsHeroProfile({
  user,
  onPhotoUpdated,
}: SettingsHeroProfileProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const avatarUrl = user.profileImage || user.imageUrl || "";
  const hasCustomPhoto = Boolean(avatarUrl);
  const role = (user.role || "user").toUpperCase();
  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();

  const handleSavePhoto = async (url: string) => {
    try {
      await axios.patch("/api/user/me", { profileImage: url, imageUrl: url });
      onPhotoUpdated?.(url);
      setIsModalOpen(false);
      toast.success("Profile photo updated!");
    } catch (err) {
      const msg =
        (err as AxiosError<{ message?: string }>)?.response?.data?.message ||
        "Failed to save profile photo";
      toast.error(msg);
    }
  };

  const handleRemovePhoto = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsRemoving(true);
      await axios.patch("/api/user/me", { profileImage: "", imageUrl: "" });
      onPhotoUpdated?.("");
      toast.success("Profile photo removed");
    } catch (err) {
      const msg =
        (err as AxiosError<{ message?: string }>)?.response?.data?.message ||
        "Failed to remove profile photo";
      toast.error(msg);
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <>
      <div className="card-glass p-5 rounded-2xl border border-[var(--border-color)] flex items-center gap-5">
        <div className="relative group shrink-0">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-[var(--bg-secondary)] border-2 border-[var(--border-color)] group-hover:border-[var(--primary)] transition-all cursor-pointer flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            title="Hover & click to update profile photo"
          >
            {hasCustomPhoto ? (
              <Image
                src={avatarUrl}
                alt={user.name || "User Avatar"}
                fill
                sizes="80px"
                className="object-cover transition-transform duration-300 group-hover:scale-105 group-hover:opacity-60"
              />
            ) : (
              <span className="text-xl font-black text-[var(--primary)]">
                {initial}
              </span>
            )}

            <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white">
              <Camera size={18} />
              <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">
                {hasCustomPhoto ? "Change" : "Upload"}
              </span>
            </div>
          </button>

          <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--bg-secondary)] shadow-sm pointer-events-none" />

          {hasCustomPhoto && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              disabled={isRemoving}
              title="Remove profile photo"
              className="absolute -top-1 -right-1 p-1 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-md opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 cursor-pointer"
            >
              {isRemoving ? (
                <Loader2 size={11} className="animate-spin" />
              ) : (
                <Trash2 size={11} />
              )}
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-black text-[var(--text-primary)] truncate">
            {user.name || "Flexify Member"}
          </h2>
          <p className="text-xs font-medium text-[var(--text-secondary)] truncate">
            {user.email || ""}
          </p>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              {role}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              Hover avatar to update photo
            </span>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Close upload dialog"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-black text-[var(--text-primary)] mb-4">
              Update Profile Photo
            </h3>
            <ImageUpload
              defaultImage={avatarUrl || undefined}
              onUploadSuccess={handleSavePhoto}
            />
          </div>
        </div>
      )}
    </>
  );
}
