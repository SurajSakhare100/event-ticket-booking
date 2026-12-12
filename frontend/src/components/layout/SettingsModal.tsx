import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import {
  isSoundEnabled,
  playSuccessSound,
  setSoundEnabled,
} from "../../utils/sound";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      playSuccessSound();
      toast.info("Success sound enabled", "You will hear a chime on completed actions.");
    } else {
      toast.info("Success sound muted");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Workspace Settings"
      subtitle="Manage your profile details and notification preferences."
    >
      <div className="space-y-4">
        {user && (
          <div className="rounded-xl border border-[#E7E9EE] bg-[#F8F9FB] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#6B7280]">Account Name</span>
              <span className="font-semibold text-[#111318]">{user.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6B7280]">Email</span>
              <span className="font-medium text-[#111318]">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6B7280]">Role</span>
              <Badge tone={isAdmin ? "violet" : "neutral"}>
                {isAdmin ? "Administrator" : "Customer"}
              </Badge>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl border border-[#E7E9EE] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#7C4DFF]">
              {soundOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#111318]">
                Success Toast Chime
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Play a gentle chime when bookings or actions complete
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={soundOn}
            onClick={handleToggleSound}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              soundOn ? "bg-[#7C4DFF]" : "bg-[#D1D5DB]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                soundOn ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
