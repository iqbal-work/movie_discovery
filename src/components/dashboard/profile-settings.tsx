// Profile settings form - update name, bio, image

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, FileText, Save, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileSettingsProps {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    bio: string | null;
    role: string;
    createdAt: Date;
  };
}

export function ProfileSettings({ user }: ProfileSettingsProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccess(false);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });

      if (res.ok) {
        setSuccess(true);
        router.refresh();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch {
      // error handled silently
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-white">Account Settings</h2>

      {/* Email (read-only) */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="email"
            value={user.email}
            disabled
            className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-400 text-sm cursor-not-allowed"
          />
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Display Name</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
          />
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Bio</label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Tell us about yourself..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm resize-none"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{bio.length}/500 characters</p>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3">
        <Button type="submit" isLoading={isLoading} className="gap-2">
          <Save className="h-4 w-4" /> Save Changes
        </Button>
        {success && (
          <span className="flex items-center gap-1.5 text-sm text-green-400">
            <CheckCircle className="h-4 w-4" /> Saved!
          </span>
        )}
      </div>

      <p className="text-xs text-gray-500 pt-4 border-t border-gray-800">
        Member since {new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
        {user.role === "ADMIN" && (
          <span className="ml-2 inline-flex items-center gap-1 text-primary-400">• Administrator</span>
        )}
      </p>
    </form>
  );
}
